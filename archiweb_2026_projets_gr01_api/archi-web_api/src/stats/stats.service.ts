import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from '../billing/entities/invoice.entity';
import { Contract, ContractStatus } from '../contracts/entities/contracts.entity';
import { Event, EventType } from '../events/entities/event.entity';
import { Booking, BookingStatus } from '../events/entities/booking.entity';
import { CoachStatsDto } from './dto/coach-stats.dto';

/**
 * Service dédié au calcul des indicateurs de performance (KPI) pour le Dashboard Coach.
 * * @description
 * Ce service est un point de convergence cross-modules. Il aggrège des données provenant 
 * de la facturation (Billing), des contrats, des événements et des réservations 
 * pour fournir une vue analytique précise de l'activité d'un coach.
 */
@Injectable()
export class StatsService {
  /**
   * Constructeur du service StatsService.
   * * @param {Repository<Invoice>} invoiceRepo Dépôt pour le calcul du chiffre d'affaires.
   * @param {Repository<Contract>} contractRepo Dépôt pour le suivi des clients actifs.
   * @param {Repository<Event>} eventRepo Dépôt pour l'analyse de la capacité du planning.
   * @param {Repository<Booking>} bookingRepo Dépôt pour le comptage des réservations effectives.
   */
  constructor(
    @InjectRepository(Invoice) private invoiceRepo: Repository<Invoice>,
    @InjectRepository(Contract) private contractRepo: Repository<Contract>,
    @InjectRepository(Event) private eventRepo: Repository<Event>,
    @InjectRepository(Booking) private bookingRepo: Repository<Booking>,
  ) {}

  /**
   * Calcule les statistiques globales pour un coach spécifique.
   * * @description
   * Réalise quatre opérations analytiques majeures :
   * 1. **Chiffre d'affaires** : Somme HT de toutes les factures liées aux contrats des offres du coach.
   * 2. **Portefeuille client** : Décompte des clients uniques possédant au moins un contrat actif.
   * 3. **Taux d'occupation** : Ratio entre le nombre de réservations confirmées et la capacité maximale théorique des séances (hors indisponibilités).
   * 4. **Volume d'activité** : Nombre total de séances créées dans l'agenda.
   * * @param {number} coachId Identifiant unique du coach.
   * @returns {Promise<CoachStatsDto>} Objet contenant le CA total, le nombre de clients, le taux de remplissage et le total de séances.
   */
  async getCoachStats(coachId: number): Promise<CoachStatsDto> {
    
    // 1. CHIFFRE D'AFFAIRES (Somme des factures liées aux offres de ce coach)
    const { turnover } = await this.invoiceRepo.createQueryBuilder('invoice')
      .leftJoin('invoice.contract', 'contract')
      .leftJoin('contract.offer', 'offer')
      .where('offer.coach_id = :coachId', { coachId })
      .select('SUM(invoice.montant_ht)', 'turnover')
      .getRawOne();

    // 2. CLIENTS ACTIFS (Nombre de clients uniques ayant un contrat 'ACTIF' chez ce coach)
    const activeClients = await this.contractRepo.createQueryBuilder('contract')
      .leftJoin('contract.offer', 'offer')
      .where('offer.coach_id = :coachId', { coachId })
      .andWhere('contract.statut = :status', { status: ContractStatus.ACTIF })
      .select('COUNT(DISTINCT contract.client_id)', 'count')
      .getRawOne();

    // 3. TAUX DE REMPLISSAGE
    // A. Capacité Totale : Somme des max_participants des séances de ce coach (hors indisponibilités)
    const { totalCapacity } = await this.eventRepo.createQueryBuilder('event')
      .where('event.coach_id = :coachId', { coachId })
      .andWhere('event.type_event != :type', { type: EventType.INDISPONIBILITE })
      .select('SUM(event.max_participants)', 'totalCapacity')
      .getRawOne();

    // B. Total Inscrits : Nombre de bookings confirmés pour les events de ce coach
    const { totalBookings } = await this.bookingRepo.createQueryBuilder('booking')
      .leftJoin('booking.event', 'event')
      .where('event.coach_id = :coachId', { coachId })
      .andWhere('booking.statut = :status', { status: BookingStatus.CONFIRME })
      .select('COUNT(booking.id)', 'totalBookings')
      .getRawOne();

    // C. Calcul du pourcentage
    const capacity = Number(totalCapacity) || 0;
    const bookings = Number(totalBookings) || 0;
    const occupancyRate = capacity > 0 ? (bookings / capacity) * 100 : 0;

    // 4. NOMBRE TOTAL DE SÉANCES
    const totalSessions = await this.eventRepo.count({
        where: { coach_id: coachId }
    });

    return {
      total_turnover: Number(turnover) || 0,
      active_clients: Number(activeClients.count) || 0,
      occupancy_rate: Number(occupancyRate.toFixed(2)),
      total_sessions: totalSessions
    };
  }
}