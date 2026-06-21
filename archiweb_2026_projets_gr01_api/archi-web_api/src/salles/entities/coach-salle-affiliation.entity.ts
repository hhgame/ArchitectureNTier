import { Entity, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Entité de liaison représentant le Staff d'une salle (Quels coachs travaillent dans quelle salle).
 */
@Entity('coach_salle_affiliation')
export class CoachSalleAffiliation {
  @ApiProperty({ example: 1, description: 'ID de la salle' })
  @PrimaryColumn()
  salle_id: number;

  @ApiProperty({ example: 2, description: 'ID du coach affilié' })
  @PrimaryColumn()
  coach_id: number;
}