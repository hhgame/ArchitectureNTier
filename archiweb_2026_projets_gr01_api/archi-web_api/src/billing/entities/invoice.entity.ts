import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Contract } from '../../contracts/entities/contracts.entity';


export enum InvoiceStatus {
  PENDING = 'en_attente',
  PAID = 'payee',
  CANCELLED = 'annulee'
}

@Entity('invoices')
export class Invoice {
  
  @ApiProperty({ example: 1, description: 'Identifiant unique de la facture (Auto-increment)' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'FAC-2026-158-9988', description: 'Référence unique séquentielle ou aléatoire' })
  @Column({ unique: true })
  reference: string;

  @ApiProperty({ example: '2026-02-07T14:00:00Z', description: 'Date d\'émission de la facture (figée)' })
  @CreateDateColumn()
  date_emission: Date;

  @ApiProperty({ example: 100.00, description: 'Montant Hors Taxe (au moment de l\'achat)' })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  montant_ht: number;

  @ApiProperty({ example: 20.00, description: 'Montant de la TVA calculée' })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  montant_tva: number;

  @ApiProperty({ example: 120.00, description: 'Montant Total TTC à payer' })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  montant_ttc: number;

  @ApiProperty({ 
    enum: InvoiceStatus, 
    description: 'État du paiement', 
    example: InvoiceStatus.PAID,
    default: InvoiceStatus.PAID
  })
  @Column({ type: 'enum', enum: InvoiceStatus, default: InvoiceStatus.PAID })
  statut: InvoiceStatus;

  @ApiProperty({ type: () => User, description: 'Le client facturé' })
  @ManyToOne(() => User)
  @JoinColumn({ name: 'client_id' })
  client: User;

  @ApiProperty({ type: () => Contract, description: 'Le contrat associé à cette facture' })
  @ManyToOne(() => Contract)
  @JoinColumn({ name: 'contract_id' })
  contract: Contract;
}