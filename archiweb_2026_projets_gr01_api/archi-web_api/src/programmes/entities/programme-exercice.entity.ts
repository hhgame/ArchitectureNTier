import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Programme } from './programme.entity';
import { Exercice } from '../../exercices/entities/exercice.entity';

/**
 * Entité représentant un Exercice au sein d'un Programme (avec ses consignes).
 */
@Entity('programme_exercices')
export class ProgrammeExercice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  programme_id: number;

  @ApiProperty({ example: 14, description: 'ID de l\'exercice dans le catalogue global' })
  @Column()
  exercice_id: number;

  @ApiProperty({ example: 1, description: 'Ordre d\'exécution (1, 2, 3...)' })
  @Column()
  ordre: number;

  @ApiProperty({ example: 4, description: 'Nombre de séries' })
  @Column({ nullable: true })
  series: number;

  @ApiProperty({ example: '10-12', description: 'Nombre de répétitions ou temps (ex: "45 sec")' })
  @Column({ length: 50, nullable: true })
  reps: string;

  @ManyToOne(() => Programme, (prog) => prog.programme_exercices, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'programme_id' })
  programme: Programme;

  @ManyToOne(() => Exercice, { nullable: true })
  @JoinColumn({ name: 'exercice_id' })
  exercice: Exercice;
}
