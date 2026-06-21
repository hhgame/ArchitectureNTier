import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';

/**
 * Entité représentant les données de suivi (Tracking) des clients.
 * * @description
 * Cette entité centralise les indicateurs de santé et de performance (poids, FC, calories).
 * Elle permet de générer des graphiques de progression basés sur différentes sources (Objets connectés ou Manuel).
 */
@Entity('tracking_data')
export class TrackingData {
  @ApiProperty({ 
    description: "Identifiant unique de l'enregistrement de suivi", 
    example: 1 
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ 
    description: "ID de l'utilisateur (client) propriétaire de la donnée", 
    example: 12 
  })
  @Column({ name: 'client_id' })
  clientId: number;

  @ApiProperty({ 
    description: "Origine de la donnée de suivi", 
    enum: ['manuel', 'garmin', 'strava', 'apple_health'], 
    default: 'manuel' 
  })
  @Column({ 
    type: 'enum', 
    enum: ['manuel', 'garmin', 'strava', 'apple_health'], 
    default: 'manuel' 
  })
  source: string;

  @ApiProperty({ 
    description: "Type d'indicateur mesuré", 
    enum: ['poids', 'fc_repos', 'calories', 'distance_hebdo'],
    example: 'poids'
  })
  @Column({ 
    type: 'enum', 
    enum: ['poids', 'fc_repos', 'calories', 'distance_hebdo'] 
  })
  type_donnee: string;

  @ApiProperty({ 
    description: "Valeur numérique de la mesure", 
    example: 78.5, 
    type: 'number' 
  })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  valeur: number;

  @ApiProperty({ 
    description: "Date précise de la prise de mesure", 
    example: '2024-03-20' 
  })
  @Column({ type: 'date' })
  date_mesure: Date;

  /**
   * Relation avec l'utilisateur (client).
   * * @description
   * Un enregistrement de tracking appartient à un seul utilisateur.
   * La suppression de l'utilisateur entraîne la suppression en cascade de ses données.
   */
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client: User;
}