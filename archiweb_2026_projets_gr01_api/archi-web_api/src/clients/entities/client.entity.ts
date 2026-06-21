import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn, ManyToOne } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Salle } from 'src/salles/entities/salle.entity';

export enum ClientLevel {
  DEBUTANT = 'debutant',
  INTERMEDIAIRE = 'intermediaire',
  AVANCE = 'avance',
  ATHLETE = 'athlete',
}

@Entity('client_profiles')
export class Client {

  @ApiProperty({ description: 'ID unique (identique à celui du User)', example: 12 })
  @PrimaryColumn({ name: 'user_id' }) 
  user_id: number;

  @OneToOne(() => User, (user) => user.clientProfile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' }) 
  user: User;

  @ApiPropertyOptional({ description: 'ID de la salle d\'inscription' })
  @Column({ nullable: true })
  salle_id: number;

  @ManyToOne(() => Salle)
  @JoinColumn({ name: 'salle_id' })
  salle: Salle;

  @ApiPropertyOptional({ description: 'ID du coach assigné' })
  @Column({ nullable: true })
  coach_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'coach_id' })
  coach: User;

  @ApiProperty({ description: 'Antécédents médicaux', example: 'Rien à signaler', nullable: true })
  @Column({ type: 'text', nullable: true }) 
  pathologies: string;

  @ApiProperty({ description: 'Objectifs', example: 'Courir 10km', nullable: true })
  @Column({ type: 'text', nullable: true }) 
  objectifs: string;

  @ApiProperty({ 
    description: 'Niveau sportif', 
    enum: ClientLevel, 
    example: ClientLevel.INTERMEDIAIRE,
    default: ClientLevel.DEBUTANT 
  })
  @Column({ 
    type: 'enum', 
    enum: ClientLevel, 
    default: ClientLevel.DEBUTANT,
    nullable: true 
  })
  niveau_sportif: ClientLevel;

  @ApiProperty({ description: 'Adresse postale complète', nullable: true })
  @Column({ type: 'text', nullable: true })
  adresse: string;

  @ApiProperty({ description: 'Téléphone', nullable: true })
  @Column({ length: 20, nullable: true })
  telephone: string;

  @ApiProperty({ description: 'Date de naissance', example: '1995-05-20', nullable: true })
  @Column({ type: 'date', nullable: true })
  date_naissance: Date;

  @ApiProperty({ description: 'Consentement RGPD (Obligatoire)', example: true })
  @Column({ default: false })
  rgpd_consent: boolean;

  @ApiPropertyOptional({ description: 'Date du consentement RGPD' })
  @Column({ type: 'datetime', nullable: true })
  rgpd_date: Date | null;

  @ApiPropertyOptional({ description: 'Notes privées visibles uniquement par le coach' })
  @Column({ type: 'text', nullable: true, name: 'notes_privees_coach' })
  notes_privees_coach: string;
}
