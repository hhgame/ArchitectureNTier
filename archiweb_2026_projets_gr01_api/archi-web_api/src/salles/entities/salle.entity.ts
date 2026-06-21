import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, ManyToMany, JoinTable } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from 'src/users/entities/user.entity';

/**
 * Entité représentant une Salle de sport (Structure physique).
 * @description
 * Gérée par un utilisateur ayant le rôle RESPONSABLE.
 */
@Entity('salles')
export class Salle {
  @ApiProperty({ example: 1, description: 'ID unique de la salle' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 5, description: 'ID de l\'utilisateur Responsable (Gérant)' })
  @Column()
  responsable_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'responsable_id' })
  responsable: User;

  @ApiProperty({ example: 'Fitness Park Centre', description: 'Nom de l\'établissement' })
  @Column({ length: 100 })
  nom: string;

  @ApiProperty({ example: '12 Rue de la Paix', required: false })
  @Column({ type: 'text', nullable: true })
  adresse: string;

  @ApiProperty({ example: 'Mulhouse', required: false })
  @Column({ length: 100, nullable: true })
  ville: string;

  @ApiProperty({ example: '68100', required: false })
  @Column({ length: 20, nullable: true })
  code_postal: string;

  @ApiProperty({ example: 47.7508, description: 'Latitude pour la recherche géolocalisée', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @ApiProperty({ example: 7.3358, description: 'Longitude pour la recherche géolocalisée', required: false })
  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;

  @ManyToMany(() => User)
  @JoinTable({
    name: 'coach_salle_affiliation',
    joinColumn: { name: 'salle_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'coach_id', referencedColumnName: 'id' }
  })
  coaches: User[];

  @Column({ default: true })
  is_active: boolean;
}