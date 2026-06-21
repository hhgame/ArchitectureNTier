import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';

@Entity('exercises')
export class Exercice {
  @ApiProperty({ description: 'Identifiant unique de l\'exercice', example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Nom de l\'exercice', example: 'Développé couché' })
  @Column({ length: 100 })
  nom: string;

  @ApiPropertyOptional({ description: 'Description détaillée ou consignes d\'exécution', example: 'Allongez-vous sur le banc, saisissez la barre...' })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiPropertyOptional({ description: 'Catégorie musculaire ou type de mouvement', example: 'Pectoraux' })
  @Column({ length: 50, nullable: true })
  categorie: string;

  @ApiPropertyOptional({ description: 'URL d\'une vidéo ou image de démonstration', example: 'https://youtube.com/...' })
  @Column({ name: 'media_url', length: 255, nullable: true })
  mediaUrl: string;

  @ApiPropertyOptional({ description: 'ID du coach créateur (null si c\'est un exercice système global)', example: 5 })
  @Column({ name: 'coach_owner_id', nullable: true })
  coachOwnerId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'coach_owner_id' })
  coach: User;
}