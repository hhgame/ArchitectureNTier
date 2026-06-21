import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { ProgrammeExercice } from './programme-exercice.entity';

/**
 * Entité représentant un Programme d'entraînement.
 */
@Entity('programmes')
export class Programme {
  @ApiProperty({ example: 1, description: 'ID unique du programme' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 2, description: 'ID du coach créateur' })
  @Column()
  coach_id: number;

  @ApiProperty({ example: 'Prise de Masse - Niveau 1', description: 'Titre du programme' })
  @Column({ length: 150 })
  titre: string;

  @ApiProperty({ description: 'Description détaillée et objectifs', required: false })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ example: true, description: 'Si true, le programme est visible par les prospects' })
  @Column({ default: false })
  is_public: boolean;

  // Relation pour récupérer la liste des exercices du programme automatiquement
  @OneToMany(() => ProgrammeExercice, (pe) => pe.programme, { cascade: true })
  programme_exercices: ProgrammeExercice[];
}