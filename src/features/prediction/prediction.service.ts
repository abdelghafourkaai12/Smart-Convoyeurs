import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { DashboardService } from '../dashboard/dashboard.service';

@Injectable()
export class PredictionService {
  logger = new Logger(PredictionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly dashboardService: DashboardService,
  ) {}

  async getReferenceDate() {
    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT MAX(date) AS max_date FROM arrets
    `;
    return rows[0]?.max_date ?? new Date();
  }

  daysBetween(a: any, b: any) {
    return Math.round(Math.abs(a.getTime() - b.getTime()) / 86_400_000);
  }

  computeScore(
    refDate: any,
    arretsAll: any,
    arrets30jCount: any,
    arrets60jCount: any,
    lifetimeDays: any,
    overduePreventive: any,
    totalPreventive: any,
    meteoRisk: any,
  ) {
    const totalArrets = arretsAll.length;
    const facteurs: any = [];
    const avgPer30j = lifetimeDays > 0 ? (totalArrets / lifetimeDays) * 30 : 0;
    const ratioFreq =
      avgPer30j > 0
        ? arrets30jCount / Math.max(avgPer30j, 0.5)
        : arrets30jCount > 0
          ? 2
          : 0;
    const freqScore = Math.min(Math.round(ratioFreq * 12.5), 25);
    let freqDetail = '';
    if (ratioFreq >= 1.2) {
      facteurs.push({
        label: `Fréquence d'arrêts en hausse (${arrets30jCount} sur 30j vs ${avgPer30j.toFixed(1)} attendus)`,
        poids: freqScore,
      });
      freqDetail = `${arrets30jCount} arrêts/30j vs ${avgPer30j.toFixed(1)} attendus (ratio ${ratioFreq.toFixed(2)})`;
    }
    const arretsJ60 = arrets60jCount - arrets30jCount;
    const tendance = arrets30jCount - arretsJ60;
    const tendanceScore = Math.min(
      Math.max(Math.round(tendance * 2.5 + 10), 0),
      20,
    );
    let tendanceDetail = '';
    if (tendance >= 2) {
      facteurs.push({
        label: `Accélération des arrêts (+${tendance} en 30j vs période précédente)`,
        poids: tendanceScore,
      });
      tendanceDetail = `+${tendance} arrêts vs période précédente`;
    }
    const refDate30 = new Date(refDate.getTime() - 30 * 86_400_000);
    const recentArrets = arretsAll.filter(
      (a) => a.date >= refDate30 && a.date <= refDate,
    );
    const avgDuration =
      recentArrets.length > 0
        ? recentArrets.reduce((s, a) => s + a.dureeMinutes, 0) /
          recentArrets.length
        : arretsAll.length > 0
          ? arretsAll.reduce((s, a) => s + a.dureeMinutes, 0) / arretsAll.length
          : 0;
    const dureeMoyenneMin = Math.round(avgDuration);
    const severiteScore = Math.min(Math.round(avgDuration / 12), 20);
    let severiteDetail = '';
    if (avgDuration >= 120) {
      facteurs.push({
        label: `Durée d'arrêt moyenne élevée (${dureeMoyenneMin} min)`,
        poids: severiteScore,
      });
      severiteDetail = `Moyenne ${dureeMoyenneMin} min`;
    }
    const ratioOverdue =
      totalPreventive > 0 ? overduePreventive / totalPreventive : 0;
    const maintScore = Math.min(Math.round(ratioOverdue * 60), 20);
    let maintDetail = '';
    if (overduePreventive > 0) {
      facteurs.push({
        label: `Maintenance préventive en retard (${overduePreventive}/${totalPreventive})`,
        poids: maintScore,
      });
      maintDetail = `${overduePreventive} sur ${totalPreventive} maintenances préventives en retard`;
    }
    const meteoScore = Math.round(meteoRisk * 15);
    let meteoDetail = '';
    if (meteoRisk >= 0.4) {
      facteurs.push({
        label: `Conditions météo défavorables (risque ${Math.round(meteoRisk * 100)}%)`,
        poids: meteoScore,
      });
      meteoDetail = `Niveau de risque ${Math.round(meteoRisk * 100)}%`;
    }
    const score = Math.min(
      freqScore + tendanceScore + severiteScore + maintScore + meteoScore,
      100,
    );
    let niveau;
    let couleur;
    let action;
    let typeMaintenance;
    if (score >= 70) {
      niveau = 'Critique';
      couleur = '#ef4444';
      action = 'Intervention immédiate recommandée';
      typeMaintenance = 'Prédictif urgent';
    } else if (score >= 45) {
      niveau = 'Élevé';
      couleur = '#f97316';
      action = 'Planifier maintenance sous 7 jours';
      typeMaintenance = 'Préventif rapproché';
    } else if (score >= 20) {
      niveau = 'Modéré';
      couleur = '#eab308';
      action = 'Surveillance renforcée';
      typeMaintenance = 'Préventif standard';
    } else {
      niveau = 'Faible';
      couleur = '#22c55e';
      action = 'Aucune action requise';
      typeMaintenance = 'Suivi normal';
    }
    let causeProbable;
    if (maintScore >= 10) causeProbable = 'Maintenance préventive en retard';
    else if (freqScore >= 15) causeProbable = "Fréquence d'arrêts en hausse";
    else if (severiteScore >= 12)
      causeProbable = "Durée moyenne d'arrêt élevée";
    else if (tendanceScore >= 15) causeProbable = 'Tendance à la dégradation';
    else if (meteoScore >= 10) causeProbable = 'Conditions météo défavorables';
    else causeProbable = 'Pas de facteur dominant identifié';
    let recommandation;
    if (score >= 70) {
      recommandation = `Inspection immédiate requise — ${causeProbable}. Planifier une maintenance préventive dans les 48h.`;
    } else if (score >= 45) {
      recommandation = `Maintenance préventive recommandée sous 7 jours — ${causeProbable}.`;
    } else if (score >= 20) {
      recommandation = `Surveillance renforcée. ${causeProbable}. Revoir le planning de maintenance.`;
    } else {
      recommandation =
        'Aucune intervention nécessaire. Continuer le suivi habituel.';
    }
    const causeCounts = new Map<any, any>();
    for (const a of arretsAll) {
      if (a.cause?.libelle) {
        causeCounts.set(
          a.cause.libelle,
          (causeCounts.get(a.cause.libelle) ?? 0) + 1,
        );
      }
    }
    let causeTop = '—';
    let maxCount = 0;
    for (const [cause, count] of causeCounts) {
      if (count > maxCount) {
        maxCount = count;
        causeTop = cause;
      }
    }
    const totalCorrective = totalArrets;
    const intervalleCorrectifJours =
      totalArrets > 0 ? Math.round(lifetimeDays / totalArrets) : null;
    return {
      riskScore: score,
      niveau,
      couleur,
      causeProbable,
      recommandation,
      action,
      typeMaintenance,
      tauxCorrectif: '0.0',
      intervalleCorrectifJours,
      totalArrets,
      arrets30j: arrets30jCount,
      dureeMoyenneMin,
      causeTop,
      facteurs,
      factors: {
        freqScore,
        tendanceScore,
        severiteScore,
        maintScore,
        meteoScore,
        freqDetail,
        tendanceDetail,
        severiteDetail,
        maintDetail,
        meteoDetail,
      },
    };
  }

  async computeAll() {
    const refDate = await this.getReferenceDate();
    this.logger.log(`Reference date for prediction: ${refDate.toISOString()}`);
    const refDate30 = new Date(refDate.getTime() - 30 * 86_400_000);
    const refDate60 = new Date(refDate.getTime() - 60 * 86_400_000);
    const lifetimeDays = Math.max(
      this.daysBetween(refDate, new Date('2024-12-31')),
      1,
    );
    const [convoyeurs, allArrets, meteoRow, overdueMaints, totalMaintsPerCv] =
      await Promise.all([
        this.prisma.convoyeur.findMany({
          select: { id: true, code: true, hall: true, axe: true, statut: true },
          orderBy: { id: 'asc' },
        }),
        this.prisma.arret.findMany({
          select: {
            convoyeurId: true,
            date: true,
            dureeMinutes: true,
            cause: { select: { libelle: true } },
          },
          orderBy: { date: 'desc' },
        }),
        this.prisma.meteo.findFirst({
          orderBy: [{ date: 'desc' }, { heure: 'desc' }],
          select: { niveauRisque: true },
        }),
        this.prisma.$queryRaw<any[]>`
          SELECT convoyeur_id, COUNT(*)::bigint AS cnt
          FROM maintenances
          WHERE type = 'PREVENTIVE'
            AND statut = 'PLANIFIEE'
            AND date_planifiee < ${refDate}
            AND date_reelle IS NULL
          GROUP BY convoyeur_id
        `,
        this.prisma.$queryRaw<any[]>`
          SELECT convoyeur_id, COUNT(*)::bigint AS cnt
          FROM maintenances
          WHERE type = 'PREVENTIVE'
          GROUP BY convoyeur_id
        `,
      ]);
    const meteoRisk = meteoRow?.niveauRisque ?? 0;
    const overdueMap = new Map<any, any>(
      overdueMaints.map((r) => [r.convoyeur_id, Number(r.cnt)]),
    );
    const totalPreventiveMap = new Map<any, any>(
      totalMaintsPerCv.map((r) => [r.convoyeur_id, Number(r.cnt)]),
    );
    const arretsByCv = new Map<any, any>();
    for (const a of allArrets) {
      if (a.convoyeurId == null) continue;
      const list = arretsByCv.get(a.convoyeurId) ?? [];
      list.push(a);
      arretsByCv.set(a.convoyeurId, list);
    }
    const correctivePerCv = await this.prisma.$queryRaw<any[]>`
      SELECT convoyeur_id, COUNT(*)::bigint AS cnt
      FROM maintenances
      WHERE type = 'CORRECTIVE'
      GROUP BY convoyeur_id
    `;
    const correctiveMap = new Map<any, any>(
      correctivePerCv.map((r) => [r.convoyeur_id, Number(r.cnt)]),
    );
    const totalMaintPerCv = await this.prisma.$queryRaw<any[]>`
      SELECT convoyeur_id, COUNT(*)::bigint AS cnt
      FROM maintenances
      GROUP BY convoyeur_id
    `;
    const totalMaintMap = new Map<any, any>(
      totalMaintPerCv.map((r) => [r.convoyeur_id, Number(r.cnt)]),
    );
    const results: any = [];
    for (const cv of convoyeurs) {
      const arrets = arretsByCv.get(cv.id) ?? [];
      if (arrets.length < 3) {
        results.push({
          convoyeurId: cv.id,
          code: cv.code,
          hall: cv.hall,
          axe: cv.axe,
          statut: cv.statut,
          riskScore: 0,
          niveau: 'Faible',
          couleur: '#22c55e',
          causeProbable: 'Données insuffisantes',
          recommandation: "Pas assez d'historique pour évaluer le risque.",
          action: 'Collecte de données en cours',
          typeMaintenance: 'Suivi normal',
          tauxCorrectif: '0.0',
          intervalleCorrectifJours: null,
          totalArrets: arrets.length,
          arrets30j: 0,
          dureeMoyenneMin: 0,
          causeTop: '—',
          facteurs: [],
          datePrediction: new Date(),
        });
        continue;
      }
      const arrets30j = arrets.filter(
        (a) => a.date >= refDate30 && a.date <= refDate,
      ).length;
      const arrets60j = arrets.filter(
        (a) => a.date >= refDate60 && a.date <= refDate,
      ).length;
      const scored = this.computeScore(
        refDate,
        arrets,
        arrets30j,
        arrets60j,
        lifetimeDays,
        overdueMap.get(cv.id) ?? 0,
        totalPreventiveMap.get(cv.id) ?? 0,
        meteoRisk,
      );
      const totalCorrective = correctiveMap.get(cv.id) ?? 0;
      const totalMaint = totalMaintMap.get(cv.id) ?? 0;
      const tauxCorrectif =
        totalMaint > 0
          ? ((totalCorrective / totalMaint) * 100).toFixed(1)
          : '0.0';
      const intervalleCorrectifJours =
        totalCorrective > 0 ? Math.round(lifetimeDays / totalCorrective) : null;
      results.push({
        convoyeurId: cv.id,
        code: cv.code,
        hall: cv.hall,
        axe: cv.axe,
        statut: cv.statut,
        ...scored,
        tauxCorrectif,
        intervalleCorrectifJours,
        datePrediction: new Date(),
      });
    }
    results.sort((a, b) => b.riskScore - a.riskScore);
    await this.persistResults(results);
    return results;
  }

  async persistResults(results: any) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      await this.prisma.prediction.deleteMany({
        where: {
          datePrediction: { gte: today, lt: tomorrow },
        },
      });
      await this.prisma.prediction.createMany({
        data: results.map((r) => ({
          convoyeurId: r.convoyeurId,
          riskScore: r.riskScore / 100,
          causeProbable: r.causeProbable,
          recommandation: r.recommandation,
          datePrediction: r.datePrediction,
        })),
      });
      this.logger.log(`Persisted ${results.length} predictions`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error(`Failed to persist predictions: ${msg}`);
    }
  }

  async computeForConvoyeur(convoyeurId: number) {
    const all = await this.computeAll();
    return all.find((r) => r.convoyeurId === convoyeurId) ?? null;
  }

  async overview() {
    const all = await this.computeAll();
    const critiques = all.filter((r) => r.riskScore >= 70).length;
    const eleves = all.filter(
      (r) => r.riskScore >= 45 && r.riskScore < 70,
    ).length;
    const moderes = all.filter(
      (r) => r.riskScore >= 20 && r.riskScore < 45,
    ).length;
    const faibles = all.filter((r) => r.riskScore < 20).length;
    const meteoRow = await this.prisma.meteo.findFirst({
      orderBy: [{ date: 'desc' }, { heure: 'desc' }],
      select: { niveauRisque: true },
    });
    const niveauRisque = meteoRow?.niveauRisque ?? null;
    let impactMeteo = 'Inconnu';
    if (niveauRisque !== null) {
      if (niveauRisque >= 0.7) impactMeteo = 'Élevé';
      else if (niveauRisque >= 0.4) impactMeteo = 'Modéré';
      else impactMeteo = 'Faible';
    }
    return {
      critiques,
      eleves,
      moderes,
      faibles,
      impactMeteo,
      niveauRisque,
      total: all.length,
    };
  }
}
