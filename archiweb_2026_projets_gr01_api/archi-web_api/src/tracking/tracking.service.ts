import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { SyncTrackingDto } from './dto/sync-tracking.dto';
import { TrackingData } from './entities/tracking-data.entity';

/**
 * Service gérant la synchronisation et l'analyse des données de performance (Tracking).
 * * @description
 * Ce service permet d'intégrer des données biométriques (distance, fréquence cardiaque, calories)
 * provenant de sources variées et de générer des séries temporelles ou des résumés statistiques
 * pour le suivi de la progression des clients.
 */
@Injectable()
export class TrackingService {
  /**
   * Constructeur du service TrackingService.
   * * @param {Repository<TrackingData>} repo Dépôt pour les données de mesures.
   * @param {Repository<User>} userRepository Dépôt pour vérifier l'existence des clients.
   */
  constructor(
    @InjectRepository(TrackingData)
    private readonly repo: Repository<TrackingData>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Synchronise les données de performance d'un client.
   * * @description
   * Crée simultanément trois types d'entrées (distance, FC au repos, calories) à partir
   * d'un seul flux de synchronisation (souvent issu d'une API de montre connectée).
   * * @param {SyncTrackingDto} dto Données de synchronisation incluant le clientId et la source.
   * @returns {Promise<TrackingData[]>} La liste des enregistrements sauvegardés.
   * @throws {BadRequestException} Si l'ID client est invalide.
   * @throws {NotFoundException} Si le client n'existe pas en base.
   */
  async syncPerformance(dto: SyncTrackingDto) {
    const { clientId, source, distance, heartRate, calories } = dto;

    if (!clientId || clientId < 1) {
      throw new BadRequestException('clientId must be a valid user id.');
    }

    const clientExists = await this.userRepository.exist({ where: { id: clientId } });
    if (!clientExists) {
      throw new NotFoundException(`Client ${clientId} not found.`);
    }

    const dateNow = new Date();

    const entries = [
      {
        clientId,
        source,
        type_donnee: 'distance_hebdo',
        valeur: distance,
        date_mesure: dateNow,
      },
      {
        clientId,
        source,
        type_donnee: 'fc_repos',
        valeur: heartRate,
        date_mesure: dateNow,
      },
      {
        clientId,
        source,
        type_donnee: 'calories',
        valeur: calories,
        date_mesure: dateNow,
      },
    ];

    const newRecords = this.repo.create(entries);
    return this.repo.save(newRecords);
  }

  /**
   * Récupère les statistiques consolidées pour un client.
   * * @description
   * Génère un objet complet contenant l'historique récent, des séries hebdomadaires
   * (pour graphiques), les dernières mesures connues et un résumé global (moyennes).
   * * @param {number} clientId Identifiant du client.
   * @returns {Promise<any>} Un objet de statistiques agrégées.
   */
  async getStats(clientId: number) {
    const recentHistory = await this.repo.find({
      where: { clientId },
      order: { date_mesure: 'DESC' },
      take: 20,
    });

    const allEntries = await this.repo.find({
      where: { clientId },
      order: { date_mesure: 'ASC' },
    });

    const weeklyCalories = this.buildWeeklySeries(allEntries, 'calories');
    const weeklyDistance = this.buildWeeklySeries(allEntries, 'distance_hebdo');
    const latestWeight = this.findLatestValue(allEntries, 'poids');
    const restingHeartRate = this.findLatestValue(allEntries, 'fc_repos');

    return {
      weeklyCalories,
      weeklyDistance,
      latestWeight,
      restingHeartRate,
      points: weeklyCalories.reduce((total, value) => total + value, 0),
      summary: this.buildSummary(allEntries),
      recentHistory,
    };
  }

  /**
   * Construit une série de données sur les 7 derniers jours.
   * @private
   * @param {TrackingData[]} entries Liste complète des entrées.
   * @param {string} type Type de donnée à filtrer (ex: 'calories').
   * @returns {number[]} Tableau de 7 valeurs correspondant aux 7 derniers jours.
   */
  private buildWeeklySeries(entries: TrackingData[], type: string) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);

    const result = new Array(7).fill(0);

    for (const entry of entries) {
      if (entry.type_donnee !== type) {
        continue;
      }

      const measurementDate = new Date(entry.date_mesure);
      measurementDate.setHours(0, 0, 0, 0);

      if (measurementDate < start) {
        continue;
      }

      const diffDays = Math.floor(
        (measurementDate.getTime() - start.getTime()) / 86400000,
      );

      if (diffDays >= 0 && diffDays < 7) {
        result[diffDays] += Number(entry.valeur) || 0;
      }
    }

    return result;
  }

  /**
   * Trouve la valeur la plus récente pour un type de donnée.
   * @private
   */
  private findLatestValue(entries: TrackingData[], type: string) {
    const match = [...entries]
      .reverse()
      .find((entry) => entry.type_donnee === type);

    return match ? Number(match.valeur) || 0 : 0;
  }

  /**
   * Calcule les totaux et moyennes par type de donnée.
   * @private
   */
  private buildSummary(entries: TrackingData[]) {
    const summary = new Map<string, { total: number; count: number }>();

    for (const entry of entries) {
      const current = summary.get(entry.type_donnee) || { total: 0, count: 0 };
      current.total += Number(entry.valeur) || 0;
      current.count += 1;
      summary.set(entry.type_donnee, current);
    }

    return Array.from(summary.entries()).map(([type, data]) => ({
      type,
      total: data.total,
      moyenne: data.count ? data.total / data.count : 0,
    }));
  }
}