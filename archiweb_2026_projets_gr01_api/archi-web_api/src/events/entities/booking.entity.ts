import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Event } from './event.entity';
import { Contract } from '../../contracts/entities/contracts.entity'

export enum BookingStatus {
  CONFIRME = 'confirme',
  LISTE_ATTENTE = 'liste_attente',
  ANNULE_CLIENT = 'annule_client',
  ANNULE_COACH = 'annule_coach',
  REALISE = 'realise',
}

@Entity('bookings')
export class Booking {
  @ApiProperty({ example: 1, description: 'Identifiant unique de la réservation' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 10, description: 'ID de la séance associée' })
  @Column()
  event_id: number;

  @ApiProperty({ example: 5, description: 'ID du client qui a réservé' })
  @Column()
  client_id: number;

  @ApiProperty({ example: 12, description: 'ID du contrat utilisé pour payer (Pack ou Abo)', nullable: true })
  @Column({ type: 'int', nullable: true }) 
  contract_id: number | null; 

  @ApiProperty({ 
    enum: BookingStatus, 
    description: 'Statut de la réservation', 
    example: BookingStatus.CONFIRME,
    default: BookingStatus.CONFIRME
  })
  @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.CONFIRME })
  statut: BookingStatus;

  @ApiProperty({ description: 'Date de création de la réservation' })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({ type: () => Event, description: 'L\'objet Séance complet' })
  @ManyToOne(() => Event, (event) => event.bookings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'event_id' })
  event: Event;

  @ApiProperty({ type: () => User, description: 'L\'objet Client complet (User)' })
  @ManyToOne(() => User, (user) => user.bookings, { 
    onDelete: 'CASCADE'
})
  @JoinColumn({ name: 'client_id' })
  client: User;

  @ApiProperty({ type: () => Contract, description: 'Le contrat débité' })
  @ManyToOne(() => Contract, (contract) => contract.bookings, { 
    onDelete: 'CASCADE', 
    nullable: true 
  })
  @JoinColumn({ name: 'contract_id' })
  contract: Contract;
}
