import { Logger } from '@nestjs/common';

const logger = new Logger('AiTools');

export const AI_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'get_dashboard_kpis',
      description:
        "Retourne les KPI globaux du tableau de bord : nombre total de convoyeurs, nombre d'arrêts, heures totales d'arrêt, disponibilité (%), MTTR (temps moyen de réparation en min), MTBF (temps moyen entre pannes en min), convoyeurs à risque.",
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_arrets_stats',
      description:
        'Statistiques agrégées sur les arrêts : nombre total, durée totale, durée moyenne, médiane de durée, arrêt le plus long.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_top_causes',
      description:
        "Retourne les top causes d'arrêt classées par fréquence décroissante. Chaque cause inclut le libellé, la catégorie (MAINTENANCE, METEO, QUALITE, PRODUCTION, AUTRE), le nombre d'arrêts et la durée totale.",
      parameters: {
        type: 'object',
        properties: {
          limit: {
            type: 'number',
            description: 'Nombre de causes à retourner (défaut: 10, max: 50)',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_arrets_by_date',
      description:
        'Retourne les arrêts dans une plage de dates (inclusif). Utilise des dates au format YYYY-MM-DD.',
      parameters: {
        type: 'object',
        properties: {
          start: {
            type: 'string',
            description: 'Date de début au format YYYY-MM-DD',
          },
          end: {
            type: 'string',
            description: 'Date de fin au format YYYY-MM-DD',
          },
        },
        required: ['start', 'end'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_arrets_by_poste',
      description:
        'Retourne les arrêts liés à un poste de travail spécifique (via le convoyeur associé).',
      parameters: {
        type: 'object',
        properties: {
          poste: {
            type: 'string',
            description: 'Le nom du poste de travail',
          },
        },
        required: ['poste'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_arrets_by_hall',
      description:
        "Retourne les arrêts d'un hall donné (Hall A, Hall B, etc.).",
      parameters: {
        type: 'object',
        properties: {
          hall: {
            type: 'string',
            description: 'Le nom du hall',
          },
        },
        required: ['hall'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_arrets_by_axe',
      description:
        "Retourne les arrêts d'un axe donné (Axe Nord, Axe Sud, etc.).",
      parameters: {
        type: 'object',
        properties: {
          axe: {
            type: 'string',
            description: "Le nom de l'axe",
          },
        },
        required: ['axe'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_arrets_by_qualite',
      description:
        "Retourne les arrêts liés à un type de qualité spécifique (ex: 'Fin', 'Déchet', 'Grumaux').",
      parameters: {
        type: 'object',
        properties: {
          qualite: {
            type: 'string',
            description: 'Le type de qualité',
          },
        },
        required: ['qualite'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_arrets_by_navire',
      description:
        'Retourne les arrêts liés à un navire spécifique (recherche partielle insensible à la casse).',
      parameters: {
        type: 'object',
        properties: {
          navire: {
            type: 'string',
            description: 'Le nom ou fragment du nom du navire',
          },
        },
        required: ['navire'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_maintenance_history',
      description:
        "Retourne l'historique des maintenances. Peut être filtré par convoyeur. Inclut le type (CORRECTIVE/PREVENTIVE/PREDICTIVE), le statut, les dates, le coût, le technicien, et le convoyeur associé.",
      parameters: {
        type: 'object',
        properties: {
          convoyeur_id: {
            type: 'number',
            description:
              'ID numérique du convoyeur pour filtrer (optionnel — si absent, retourne toutes les maintenances)',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_convoyeur_status',
      description:
        "Retourne le statut détaillé d'un convoyeur par son ID numérique : code, hall, axe, quai, poste, statut (ACTIF/EN_MAINTENANCE/HORS_SERVICE), date d'installation, et nombre d'arrêts et maintenances associés.",
      parameters: {
        type: 'object',
        properties: {
          convoyeur_id: {
            type: 'number',
            description: 'ID numérique du convoyeur',
          },
        },
        required: ['convoyeur_id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_weather',
      description:
        'Retourne les données météo actuelles et les prévisions 48h pour le site de site de démonstration (température, pluie, vent, humidité, niveau de risque).',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_prediction',
      description:
        "Retourne la dernière prédiction ML pour un convoyeur : score de risque (0-1), cause probable, recommandation. Si aucune prédiction n'est disponible, l'outil l'indiquera clairement.",
      parameters: {
        type: 'object',
        properties: {
          convoyeur_id: {
            type: 'number',
            description: 'ID numérique du convoyeur',
          },
        },
        required: ['convoyeur_id'],
      },
    },
  },
];

export function createToolHandlers(
  prisma,
  dashboardService,
  arretService,
  maintenanceService,
  convoyeurService,
  predictionService,
) {
  return {
    get_dashboard_kpis: async () => dashboardService.overview(),
    get_arrets_stats: async () => {
      const [agg, longest] = await Promise.all([
        prisma.arret.aggregate({
          _count: { id: true },
          _sum: { dureeMinutes: true },
          _avg: { dureeMinutes: true },
        }),
        prisma.arret.findFirst({
          orderBy: { dureeMinutes: 'desc' },
          select: { id: true, dureeMinutes: true, date: true, navire: true },
        }),
      ]);
      const medianRow = await prisma.$queryRaw<any[]>`
        SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY duree_minutes)::float AS median
        FROM arrets
      `;
      return {
        nombreTotal: agg._count.id,
        dureeTotaleMinutes: agg._sum.dureeMinutes ?? 0,
        dureeMoyenneMinutes:
          agg._avg.dureeMinutes !== null
            ? Math.round(agg._avg.dureeMinutes * 100) / 100
            : null,
        dureeMedianMinutes: medianRow[0]?.median ?? null,
        arretLePlusLong: longest,
      };
    },
    get_top_causes: async (args) => {
      const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 50);
      return dashboardService.arretsParCause(limit);
    },
    get_arrets_by_date: async (args) => {
      return arretService.findAll({
        dateFrom: args.start,
        dateTo: args.end,
        pageSize: 100,
        page: 1,
      });
    },
    get_arrets_by_poste: async (args) => {
      const convoyeurs = await prisma.convoyeur.findMany({
        where: { poste: { equals: args.poste, mode: 'insensitive' } },
        select: { id: true },
      });
      if (convoyeurs.length === 0) {
        return {
          data: [],
          meta: { total: 0 },
          message: 'Aucun convoyeur trouvé pour ce poste',
        };
      }
      const cvIds = convoyeurs.map((c) => c.id);
      const arrets = await prisma.arret.findMany({
        where: { convoyeurId: { in: cvIds } },
        include: {
          convoyeur: { select: { id: true, code: true, hall: true } },
          cause: { select: { libelle: true, categorie: true } },
        },
        orderBy: { date: 'desc' },
        take: 100,
      });
      return { data: arrets, total: arrets.length };
    },
    get_arrets_by_hall: async (args) => {
      const convoyeurs = await prisma.convoyeur.findMany({
        where: { hall: { contains: args.hall, mode: 'insensitive' } },
        select: { id: true },
      });
      if (convoyeurs.length === 0) {
        return {
          data: [],
          meta: { total: 0 },
          message: 'Aucun convoyeur trouvé pour ce hall',
        };
      }
      const cvIds = convoyeurs.map((c) => c.id);
      const arrets = await prisma.arret.findMany({
        where: { convoyeurId: { in: cvIds } },
        include: {
          convoyeur: { select: { id: true, code: true, hall: true } },
          cause: { select: { libelle: true, categorie: true } },
        },
        orderBy: { date: 'desc' },
        take: 100,
      });
      return { data: arrets, total: arrets.length };
    },
    get_arrets_by_axe: async (args) => {
      const convoyeurs = await prisma.convoyeur.findMany({
        where: { axe: { contains: args.axe, mode: 'insensitive' } },
        select: { id: true },
      });
      if (convoyeurs.length === 0) {
        return {
          data: [],
          meta: { total: 0 },
          message: 'Aucun convoyeur trouvé pour cet axe',
        };
      }
      const cvIds = convoyeurs.map((c) => c.id);
      const arrets = await prisma.arret.findMany({
        where: { convoyeurId: { in: cvIds } },
        include: {
          convoyeur: { select: { id: true, code: true, hall: true } },
          cause: { select: { libelle: true, categorie: true } },
        },
        orderBy: { date: 'desc' },
        take: 100,
      });
      return { data: arrets, total: arrets.length };
    },
    get_arrets_by_qualite: async (args) => {
      return arretService.findAll({
        qualite: args.qualite,
        pageSize: 100,
        page: 1,
      });
    },
    get_arrets_by_navire: async (args) => {
      return arretService.findAll({
        search: args.navire,
        pageSize: 100,
        page: 1,
      });
    },
    get_maintenance_history: async (args) => {
      const query: any = { pageSize: 50, page: 1 };
      if (args.convoyeur_id !== undefined) {
        query.convoyeurId = Number(args.convoyeur_id);
      }
      return maintenanceService.findAll(query);
    },
    get_convoyeur_status: async (args) => {
      return convoyeurService.findOne(Number(args.convoyeur_id));
    },
    get_weather: async () => dashboardService.meteoOverview(),
    get_prediction: async (args) => {
      const convoyeurId = Number(args.convoyeur_id);
      const prediction =
        await predictionService.computeForConvoyeur(convoyeurId);
      if (!prediction) {
        return {
          disponible: false,
          message: `Aucune donnée disponible pour le convoyeur #${convoyeurId}.`,
        };
      }
      return { disponible: true, ...prediction };
    },
  };
}

export function logToolCall(toolName, args) {
  logger.log(`Tool call: ${toolName}(${JSON.stringify(args)})`);
}
