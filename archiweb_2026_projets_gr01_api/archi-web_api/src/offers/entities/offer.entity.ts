import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';

@Entity('catalog_items')
export class Offer {
  @ApiProperty({ description: 'Identifiant unique de l\'offre', example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Titre commercial de l\'offre', example: 'Pack 10 Séances Premium' })
  @Column({ name: 'titre' })
  name: string;

  @ApiPropertyOptional({ description: 'Description détaillée affichée aux clients', example: 'Un pack complet pour la remise en forme avec un suivi nutritionnel.' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ 
    description: 'Catégorie du produit', 
    enum: ['pack_seance', 'abonnement', 'produit_physique', 'programme_digital'],
    example: 'pack_seance' 
  })
  @Column({ 
    type: 'enum', 
    enum: ['pack_seance', 'abonnement', 'produit_physique', 'programme_digital'] 
  })
  type_item: string;

  @ApiProperty({ description: 'Prix unitaire Hors Taxe (HT)', example: 450.00 })
  @Column({ name: 'prix_ht', type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @ApiProperty({ description: 'Taux de TVA applicable en pourcentage', example: 20.00, default: 20.00 })
  @Column({ type: 'decimal', precision: 5, scale: 2, default: 20.00 })
  taux_tva: number;

  @ApiProperty({ description: 'Nombre de séances créditées lors de l\'achat (utile pour les packs)', example: 10, default: 0 })
  @Column({ name: 'credit_seances', default: 0 })
  session_count: number;

  @ApiProperty({ description: 'Durée de validité de l\'offre en jours (utile pour les abonnements)', example: 30, default: 0 })
  @Column({ default: 0 })
  duree_jours: number;

  @ApiPropertyOptional({ description: 'Quantité en stock (uniquement pour les produits physiques)', example: 50 })
  @Column({ name: 'stock_quantite', type: 'int', nullable: true })
  stock_quantite: number;

  @ApiProperty({ description: 'Statut de l\'offre. Si false, elle n\'apparait plus dans le catalogue public.', example: true, default: true })
  @Column({ default: true })
  is_active: boolean;

  @ApiProperty({ description: 'ID du coach propriétaire de cette offre', example: 5 })
  @Column()
  coach_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'coach_id' })
  coach: User;
}