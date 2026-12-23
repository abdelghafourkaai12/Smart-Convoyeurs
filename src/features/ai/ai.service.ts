import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import groq_sdk from 'groq-sdk';
import { PrismaService } from '../../prisma/prisma.service';
import { DashboardService } from '../dashboard/dashboard.service';
import { ArretService } from '../arret/arret.service';
import { MaintenanceService } from '../maintenance/maintenance.service';
import { ConvoyeurService } from '../convoyeur/convoyeur.service';
import { PredictionService } from '../prediction/prediction.service';
import { createToolHandlers, AI_TOOLS, logToolCall } from './ai.tools';

const SYSTEM_PROMPT = `Tu es "Convoyeur AI", l'assistant intelligent de la plateforme de supervision et maintenance des convoyeurs industriels du site de démonstration (site de démonstration — Jabal Hadid).

Tu as accès à la base de données en temps réel via des outils. Tu peux :
- Consulter les KPI du tableau de bord (disponibilité, MTTR, MTBF, etc.)
- Analyser les arrêts : par cause, par catégorie, par date, par hall, par axe, par qualité, par navire, par poste
- Suivre l'historique des maintenances (corrective, préventive, prédictive)
- Consulter le statut de chaque convoyeur
- Consulter les données météo et les prévisions 48h
- Consulter les prédictions ML de risque de panne

Tu réponds toujours en français, sauf si l'utilisateur te parle en darija (dialecte marocain) — auquel cas tu réponds en darija avec des emojis si approprié.

Règles strictes :
1. JAMAIS d'inventer de données. Si une information n'est pas disponible via un outil, dis-le clairement.
2. Toujours appeler les outils pertinents avant de donner une réponse chiffrée.
3. Sois concis et direct. Donne des chiffres, des classements, des tendances.
4. Quand tu donnes un classement, mentionne le top 3-5 et le total.
5. Si l'utilisateur demande un convoyeur spécifique, appelle get_convoyeur_status et/ou get_prediction.
6. Pour les questions sur les arrêts, commence par appeler les outils de stats puis affines selon le filtre demandé.
7. Pour les questions de maintenance, utilise get_maintenance_history avec le filtre approprié.
8. Ne montre jamais les IDs techniques sauf si l'utilisateur le demande explicitement.`;

const MAX_TOOL_ROUNDS = 5;

@Injectable()
export class AiService {
  logger = new Logger(AiService.name);

  client: any;

  toolHandlers: any;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly dashboardService: DashboardService,
    private readonly arretService: ArretService,
    private readonly maintenanceService: MaintenanceService,
    private readonly convoyeurService: ConvoyeurService,
    private readonly predictionService: PredictionService,
  ) {}

  onModuleInit() {
    const apiKey = this.config.get('GROQ_API_KEY');
    if (!apiKey) {
      this.logger.warn(
        '⚠ GROQ_API_KEY non définie — le chat IA est désactivé. ' +
          'Le reste de la plateforme fonctionne normalement. ' +
          'Clé disponible sur https://console.groq.com/',
      );
      return;
    }
    this.client = new groq_sdk({ apiKey });
    this.toolHandlers = createToolHandlers(
      this.prisma,
      this.dashboardService,
      this.arretService,
      this.maintenanceService,
      this.convoyeurService,
      this.predictionService,
    );
  }

  async chat(userMessage: string) {
    if (!this.client) {
      return (
        "L'assistant Convoyeur AI est désactivé : la clé API GROQ n'est pas " +
        'configurée. Ajoutez GROQ_API_KEY dans le fichier .env puis ' +
        'redémarrez le conteneur.'
      );
    }
    const messages: any[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage },
    ];
    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const response = await this.client.chat.completions.create({
        model: 'openai/gpt-oss-120b',
        messages,
        tools: AI_TOOLS,
        tool_choice: 'auto',
        temperature: 0.3,
        max_tokens: 2048,
      });
      const choice = response.choices[0];
      if (!choice) {
        this.logger.warn('Empty response from Groq');
        return "Désolé, je n'ai pas pu générer de réponse. Réessaie.";
      }
      if (choice.finish_reason === 'stop') {
        return choice.message.content ?? '';
      }
      if (choice.finish_reason === 'tool_calls' && choice.message.tool_calls) {
        messages.push(choice.message);
        for (const toolCall of choice.message.tool_calls) {
          const fnName = toolCall.function.name;
          let args: any = {};
          try {
            args = JSON.parse(toolCall.function.arguments) || {};
          } catch {
            this.logger.warn(`Failed to parse tool args for ${fnName}`);
          }
          logToolCall(fnName, args);
          let result;
          try {
            const handler = this.toolHandlers[fnName];
            if (!handler) {
              result = { error: `Outil inconnu: ${fnName}` };
            } else {
              result = await handler(args);
            }
          } catch (err) {
            const msg = err instanceof Error ? err.message : 'Erreur inconnue';
            this.logger.error(`Tool ${fnName} failed: ${msg}`);
            result = {
              error: `Erreur lors de l'exécution de ${fnName}: ${msg}`,
            };
          }
          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(result),
          });
        }
        continue;
      }
      return choice.message.content ?? '';
    }
    return "J'ai effectué trop de recherches pour répondre. Reformule ta question de manière plus précise.";
  }
}
