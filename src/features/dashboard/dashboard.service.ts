import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MeteoService } from '../meteo/meteo.service';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly meteoService: MeteoService,
  ) {}

  async overview() {
    const [
      totalConvoyeurs,
      totalArrets,
      dureeAgg,
      predictionCount,
      highRiskPredictions,
    ] = await Promise.all([
      this.prisma.convoyeur.count(),
      this.prisma.arret.count(),
      this.prisma.arret.aggregate({ _sum: { dureeMinutes: true } }),
      this.prisma.prediction.count(),
      this.prisma.prediction.count({ where: { riskScore: { gte: 0.7 } } }),
    ]);
    const totalArretMinutes = dureeAgg._sum.dureeMinutes ?? 0;
    const perCv = await this.prisma.$queryRaw<any[]>`
      SELECT
        convoyeur_id,
        COUNT(*)::bigint        AS nb_arrets,
        SUM(duree_minutes)::bigint AS total_minutes,
        MIN(date)               AS first_date,
        MAX(date)               AS last_date
      FROM arrets
      WHERE convoyeur_id IS NOT NULL
      GROUP BY convoyeur_id
    `;
    let sumDisponibilite = 0;
    let sumMtbf = 0;
    let cvWithSpan = 0;
    let cvWithMtbf = 0;
    for (const row of perCv) {
      const spanMs = row.last_date.getTime() - row.first_date.getTime();
      const spanMinutes = spanMs / 60_000;
      if (spanMinutes <= 0) continue;
      const arretMin = Number(row.total_minutes);
      cvWithSpan++;
      sumDisponibilite += Math.max(0, (spanMinutes - arretMin) / spanMinutes);
      const nbArrets = Number(row.nb_arrets);
      if (nbArrets > 1) {
        cvWithMtbf++;
        sumMtbf += (spanMinutes - arretMin) / (nbArrets - 1);
      }
    }
    const mttr = totalArrets > 0 ? totalArretMinutes / totalArrets : null;
    const disponibilite =
      cvWithSpan > 0 ? (sumDisponibilite / cvWithSpan) * 100 : null;
    const mtbf = cvWithMtbf > 0 ? sumMtbf / cvWithMtbf : null;
    const convoyeursARisque = predictionCount > 0 ? highRiskPredictions : null;
    return {
      totalConvoyeurs,
      totalArrets,
      totalArretHeures: Math.round((totalArretMinutes / 60) * 10) / 10,
      disponibilite:
        disponibilite !== null ? Math.round(disponibilite * 100) / 100 : null,
      mttr: mttr !== null ? Math.round(mttr * 100) / 100 : null,
      mtbf: mtbf !== null ? Math.round(mtbf * 100) / 100 : null,
      disponibiliteNote:
        disponibilite === null
          ? 'Pas assez de données pour calculer la disponibilité'
          : 'Moyenne disponibilité par convoyeur (1 - temps_arret / span)',
      mtbfNote:
        mtbf !== null
          ? 'MTBF moyen par convoyeur en minutes (temps_opération / nb_arrets-1)'
          : undefined,
      convoyeursARisque,
      predictionNote:
        predictionCount === 0
          ? 'Tableau de prédictions vide — scoring ML non encore implémenté'
          : undefined,
    };
  }

  async arretsParCause(limit: any = 15) {
    const rows = await this.prisma.arret.groupBy({
      by: ['causeId'],
      _count: { id: true },
      _sum: { dureeMinutes: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });
    const causeIds = rows.map((r) => r.causeId).filter(Boolean);
    const causes = await this.prisma.cause.findMany({
      where: { id: { in: causeIds } },
      select: { id: true, libelle: true, categorie: true },
    });
    const causeMap = new Map<any, any>(causes.map((c) => [c.id, c]));
    return rows
      .filter((r) => r.causeId !== null)
      .map((r) => ({
        causeId: r.causeId,
        libelle: causeMap.get(r.causeId)?.libelle ?? 'Inconnu',
        categorie: causeMap.get(r.causeId)?.categorie ?? 'AUTRE',
        nombreArrets: r._count.id,
        totalDureeMinutes: r._sum.dureeMinutes ?? 0,
      }));
  }

  async arretsParCategorie() {
    const rows = await this.prisma.arret.groupBy({
      by: ['causeId'],
      _count: { id: true },
      _sum: { dureeMinutes: true },
    });
    const causeIds = rows.map((r) => r.causeId).filter(Boolean);
    const causes = await this.prisma.cause.findMany({
      where: { id: { in: causeIds } },
      select: { id: true, categorie: true },
    });
    const causeMap = new Map<any, any>(causes.map((c) => [c.id, c.categorie]));
    const agg = new Map<any, any>();
    for (const r of rows) {
      if (r.causeId === null) continue;
      const cat = causeMap.get(r.causeId) ?? 'AUTRE';
      const existing = agg.get(cat) ?? {
        nombreArrets: 0,
        totalDureeMinutes: 0,
      };
      existing.nombreArrets += r._count.id;
      existing.totalDureeMinutes += r._sum.dureeMinutes ?? 0;
      agg.set(cat, existing);
    }
    return Array.from(agg.entries())
      .map(([categorie, v]) => ({
        categorie,
        nombreArrets: v.nombreArrets,
        totalDureeHeures: Math.round((v.totalDureeMinutes / 60) * 10) / 10,
      }))
      .sort((a, b) => b.nombreArrets - a.nombreArrets);
  }

  async arretsParMois() {
    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT
        TO_CHAR(date, 'YYYY-MM') AS mois,
        COUNT(*)::int             AS nombre,
        SUM(duree_minutes)::bigint AS duree_minutes
      FROM arrets
      GROUP BY TO_CHAR(date, 'YYYY-MM')
      ORDER BY mois ASC
    `;
    return rows.map((r) => ({
      mois: r.mois,
      nombreArrets: r.nombre,
      dureeHeures: Math.round((Number(r.duree_minutes) / 60) * 10) / 10,
    }));
  }

  async topConvoyeurs(limit: any = 10) {
    const rows = await this.prisma.arret.groupBy({
      by: ['convoyeurId'],
      _count: { id: true },
      _sum: { dureeMinutes: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });
    const cvIds = rows.map((r) => r.convoyeurId).filter(Boolean);
    const convoyeurs = await this.prisma.convoyeur.findMany({
      where: { id: { in: cvIds } },
      select: { id: true, code: true, hall: true, axe: true, statut: true },
    });
    const cvMap = new Map<any, any>(convoyeurs.map((c) => [c.id, c]));
    return rows
      .filter((r) => r.convoyeurId !== null)
      .map((r, index) => ({
        rang: index + 1,
        convoyeur: cvMap.get(r.convoyeurId) ?? null,
        nombreArrets: r._count.id,
        totalDureeHeures:
          Math.round(((r._sum.dureeMinutes ?? 0) / 60) * 10) / 10,
      }));
  }

  async maintenanceOverview() {
    const [repartition, prochainesMaintenances] = await Promise.all([
      this.prisma.maintenance.groupBy({
        by: ['type'],
        _count: { id: true },
      }),
      this.prisma.maintenance.findMany({
        where: {
          statut: 'PLANIFIEE',
          datePlanifiee: { gte: new Date() },
        },
        select: {
          id: true,
          datePlanifiee: true,
          type: true,
          description: true,
          convoyeur: { select: { id: true, code: true, hall: true } },
        },
        orderBy: { datePlanifiee: 'asc' },
        take: 10,
      }),
    ]);
    const [planifiees, enCours, terminees, annulees] = await Promise.all([
      this.prisma.maintenance.count({ where: { statut: 'PLANIFIEE' } }),
      this.prisma.maintenance.count({ where: { statut: 'EN_COURS' } }),
      this.prisma.maintenance.count({ where: { statut: 'TERMINEE' } }),
      this.prisma.maintenance.count({ where: { statut: 'ANNULEE' } }),
    ]);
    const totalMaintenances = planifiees + enCours + terminees + annulees;
    return {
      totalMaintenances,
      repartitionParType: repartition.map((r) => ({
        type: r.type,
        nombre: r._count.id,
      })),
      statuts: { planifiees, enCours, terminees, annulees },
      prochainesMaintenances,
    };
  }

  async meteoOverview() {
    return this.meteoService.meteoOverview();
  }
}
