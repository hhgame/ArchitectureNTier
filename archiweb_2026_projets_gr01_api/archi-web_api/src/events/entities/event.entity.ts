import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Booking } from './booking.entity';

export enum EventType {
  INDISPONIBILITE = 'indisponibilite',
  SEANCE_INDIVIDUELLE = 'seance_individuelle',
  SEANCE_COLLECTIVE = 'seance_collective',
}

@Entity('events')
export class Event {
  @ApiProperty({ example: 1, description: 'ID unique' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Cours de Yoga' })
  @Column()
  titre: string;

  @ApiPropertyOptional({ description: 'Description detaillee', nullable: true })
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @ApiProperty({ description: 'Date de debut' })
  @Column({ type: 'datetime' })
  start_time: Date;

  @ApiProperty({ description: 'Date de fin' })
  @Column({ type: 'datetime' })
  end_time: Date;


  @ApiProperty({
    enum: EventType,
    description: 'Type de seance',
    default: EventType.SEANCE_COLLECTIVE,
  })
  @Column({
    type: 'enum',
    enum: EventType,
    default: EventType.SEANCE_COLLECTIVE,
  })
  type_event: EventType;

  @ApiProperty({ description: 'Capacite maximale', example: 10, default: 1 })
  @Column({ default: 1 })
  max_participants: number;

  @ApiPropertyOptional({ description: 'Lieu de la seance', example: 'Salle A' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  lieu: string | null;

  @ApiProperty({ description: 'ID du coach assigne', example: 2 })
  @Column({ name: 'coach_id' })
  coach_id: number;

  @ApiPropertyOptional({ description: 'ID de la salle physique', example: 1 })
  @Column({ name: 'salle_id', type: 'int', nullable: true })
  salle_id: number | null;

  @ManyToOne(() => User, (user) => user.events, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'coach_id' })
  coach: User;

  @OneToMany(() => Booking, (booking) => booking.event)
  bookings: Booking[];
}
