import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from 'src/users/entities/user.entity';
import { ClientTag } from './client-tag.entity';

/**
 * Entité représentant un Tag CRM créé par un Coach.
 * @description
 * Permet de segmenter la clientèle (ex: "Perte de poids", "VIP", "Blessure Genou").
 */
@Entity('tags')
export class Tag {
  @ApiProperty({ example: 1, description: 'Identifiant unique du tag' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 2, description: 'ID du coach propriétaire du tag' })
  @Column()
  coach_id: number;

  @ApiProperty({ example: 'Perte de poids', description: 'Libellé du tag' })
  @Column({ length: 50 })
  libelle: string;

  @ApiProperty({ example: '#3b82f6', description: 'Couleur hexadécimale du tag pour l\'UI' })
  @Column({ length: 7, default: '#3b82f6' })
  couleur: string;

  // Relation avec le créateur du tag (Le Coach)
  @ManyToOne(() => User)
  @JoinColumn({ name: 'coach_id' })
  coach: User;

  // Relation avec la table intermédiaire pour compter les clients
  @OneToMany(() => ClientTag, (clientTag) => clientTag.tag, { cascade: true })
  client_tags: ClientTag[];
}