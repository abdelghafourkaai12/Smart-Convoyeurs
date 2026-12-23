import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';

const SITE_LAT = 33.57;

const SITE_LON = -7.59;

@Injectable()
export class MeteoService {
  logger = new Logger(MeteoService.name);

  apiKey: any;

  constructor(
    private readonly config: ConfigService,
    private readonly http: HttpService,
    private readonly prisma: PrismaService,
  ) {
    this.apiKey = this.config.get('WEATHER_API_KEY') ?? '';
  }

  onModuleInit() {
    if (!this.apiKey) {
      this.logger.warn(
        '⚠ WEATHER_API_KEY is not set in .env — weather endpoints will return an error. ' +
          'Get a free key at https://openweathermap.org/api',
      );
    } else {
      this.logger.log('MeteoService initialized with OpenWeatherMap API');
    }
  }

  computeRisk(current: any) {
    let score = 0;
    const facteurs: any = [];
    if (current.wind >= 60) {
      score += 40;
      facteurs.push('Vent très fort');
    } else if (current.wind >= 40) {
      score += 25;
      facteurs.push('Vent fort');
    } else if (current.wind >= 25) {
      score += 10;
      facteurs.push('Vent modéré');
    }
    if (current.gusts >= 80) {
      score += 30;
      facteurs.push('Rafales dangereuses');
    } else if (current.gusts >= 50) {
      score += 15;
      facteurs.push('Rafales notables');
    }
    if (current.rain >= 10) {
      score += 25;
      facteurs.push('Pluie forte');
    } else if (current.rain >= 2) {
      score += 12;
      facteurs.push('Pluie légère');
    }
    if (current.humidity >= 85) {
      score += 10;
      facteurs.push('Humidité élevée');
    }
    score = Math.min(score, 100);
    let niveau = 'Faible';
    let couleur = '#22c55e';
    if (score >= 70) {
      niveau = 'Critique';
      couleur = '#ef4444';
    } else if (score >= 40) {
      niveau = 'Élevé';
      couleur = '#f97316';
    } else if (score >= 15) {
      niveau = 'Modéré';
      couleur = '#eab308';
    }
    return { score, niveau, couleur, facteurs };
  }

  async fetchCurrent() {
    this.ensureApiKey();
    const url =
      `https://api.openweathermap.org/data/2.5/weather` +
      `?lat=${SITE_LAT}&lon=${SITE_LON}&units=metric&appid=${this.apiKey}`;
    const { data } = await firstValueFrom(this.http.get(url));
    return {
      temperature: Math.round(data.main.temp * 10) / 10,
      vent: Math.round((data.wind.speed ?? 0) * 3.6),
      pluie: data.rain?.['1h'] ?? 0,
      humidite: data.main.humidity ?? 0,
      ventRafales: Math.round((data.wind.gust ?? data.wind.speed ?? 0) * 3.6),
      description: data.weather?.[0]?.description ?? '',
      icon: data.weather?.[0]?.icon ?? '',
    };
  }

  async fetchForecast() {
    this.ensureApiKey();
    const url =
      `https://api.openweathermap.org/data/2.5/forecast` +
      `?lat=${SITE_LAT}&lon=${SITE_LON}&units=metric&appid=${this.apiKey}`;
    const { data } = await firstValueFrom(this.http.get(url));
    return (data.list ?? []).map((item) => {
      const dt = new Date(item.dt * 1000);
      return {
        date: dt.toISOString().split('T')[0],
        heure: dt.toISOString(),
        temperature: Math.round(item.main.temp * 10) / 10,
        vent: Math.round((item.wind.speed ?? 0) * 3.6),
        pluie: item.rain?.['3h'] ?? 0,
        humidite: item.main.humidity ?? 0,
      };
    });
  }

  async persistSnapshot(current: any, niveauRisque: number) {
    const now = new Date();
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const heure = now;
    try {
      await this.prisma.meteo.upsert({
        where: { date_heure: { date, heure } },
        update: {
          temperature: current.temperature,
          pluie: current.pluie,
          vent: current.vent,
          humidite: current.humidite,
          niveauRisque,
        },
        create: {
          date,
          heure,
          temperature: current.temperature,
          pluie: current.pluie,
          vent: current.vent,
          humidite: current.humidite,
          niveauRisque,
        },
      });
    } catch (err) {
      this.logger.warn(`Failed to persist meteo snapshot: ${err}`);
    }
  }

  async getCurrentWithRisk() {
    const current = await this.fetchCurrent();
    const risk = this.computeRisk({
      wind: current.vent,
      gusts: current.ventRafales,
      rain: current.pluie,
      humidity: current.humidite,
    });
    await this.persistSnapshot(
      {
        temperature: current.temperature,
        vent: current.vent,
        pluie: current.pluie,
        humidite: current.humidite,
      },
      risk.score / 100,
    );
    const now = new Date();
    return {
      dernierReleve: {
        temperature: current.temperature,
        vent: current.vent,
        pluie: current.pluie,
        humidite: current.humidite,
        niveauRisque: risk.score / 100,
        date: now,
        heure: now,
      },
      risqueActuel: risk.score,
      risqueDetail: risk,
    };
  }

  async getForecastWithRisk() {
    const forecast = await this.fetchForecast();
    return forecast.map((f) => {
      const risk = this.computeRisk({
        wind: f.vent,
        gusts: f.vent * 1.3,
        rain: f.pluie,
        humidity: f.humidite,
      });
      return { ...f, niveauRisque: risk.score / 100 };
    });
  }

  async meteoOverview() {
    try {
      const current = await this.getCurrentWithRisk();
      const forecast = await this.getForecastWithRisk();
      return {
        dernierReleve: current.dernierReleve,
        previsions: forecast,
        risqueActuel: current.risqueActuel,
      };
    } catch (err) {
      this.logger.warn(`meteoOverview failed, falling back to DB: ${err}`);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const [dernierReleve, releves24h] = await Promise.all([
        this.prisma.meteo.findFirst({
          orderBy: [{ date: 'desc' }, { heure: 'desc' }],
        }),
        this.prisma.meteo.findMany({
          where: {
            date: {
              gte: today,
              lte: new Date(today.getTime() + 48 * 60 * 60 * 1000),
            },
          },
          orderBy: [{ date: 'asc' }, { heure: 'asc' }],
          take: 48,
        }),
      ]);
      return {
        dernierReleve,
        previsions: releves24h,
        risqueActuel: dernierReleve?.niveauRisque ?? null,
      };
    }
  }

  ensureApiKey() {
    if (!this.apiKey) {
      throw new Error(
        'WEATHER_API_KEY is not configured. ' +
          'Set it in .env — get a free key at https://openweathermap.org/api',
      );
    }
  }
}
