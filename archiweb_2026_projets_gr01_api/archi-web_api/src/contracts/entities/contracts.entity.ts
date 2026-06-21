import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Offer } from '../../offers/entities/offer.entity';
import { Booking } from '../../events/entities/booking.entity';

export enum ContractStatus {
  ACTIF = 'actif',
  EPUISE = 'epuise',
  EXPIRE = 'expire',
  ANNULE = 'annule',
}

@Entity('contracts')
export class Contract {
  @ApiProperty({ example: 1, description: 'Identifiant unique du contrat' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 5, description: 'ID du client souscripteur' })
  @Column()
  client_id: number;

  @ApiProperty({ example: 2, description: 'ID de l\'offre catalogue achetée' })
  @Column()
  item_id: number;

  @ApiProperty({ description: 'Date de création du contrat (Achat)', example: '2026-05-20T10:00:00Z' })
  @CreateDateColumn()
  date_achat: Date;

  @ApiProperty({ 
    description: 'Date de fin de validité (Null pour les packs de séances sans limite)', 
    example: '2026-12-31',
    nullable: true 
  })
  @Column({ type: 'date', nullable: true })
  date_expiration: Date | null;

  @ApiProperty({ description: 'Nombre total de séances dans le pack', example: 10 })
  @Column({ default: 0 })
  seances_totales: number;

  @ApiProperty({ description: 'Solde de séances restantes à consommer', example: 8 })
  @Column({ default: 0 })
  seances_restantes: number;

  @ApiProperty({ 
    enum: ContractStatus, 
    description: 'État du contrat', 
    example: ContractStatus.ACTIF,
    default: ContractStatus.ACTIF 
  })
  @Column({ type: 'enum', enum: ContractStatus, default: ContractStatus.ACTIF })
  statut: ContractStatus;

  @ApiProperty({ type: () => User, description: 'L\'utilisateur (Client) associé' })
  @ManyToOne(() => User, (user) => user.contracts, { 
    onDelete: 'CASCADE'
  })
  @JoinColumn({ name: 'client_id' })
  client: User;

  @ApiProperty({ type: () => Offer, description: 'L\'offre (Pack/Abonnement) associée' })
  @ManyToOne(() => Offer)
  @JoinColumn({ name: 'item_id' })
  offer: Offer;

  @OneToMany(() => Booking, (booking) => booking.contract)
  bookings: Booking[];
}