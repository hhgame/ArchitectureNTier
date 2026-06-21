import { PartialType } from '@nestjs/swagger';
import { CreateProgrammeDto } from './create-programme.dto';

/**
 * DTO pour la mise à jour partielle d'un programme.
 * Hérite de CreateProgrammeDto en rendant tous les champs optionnels.
 */
export class UpdateProgrammeDto extends PartialType(CreateProgrammeDto) {}