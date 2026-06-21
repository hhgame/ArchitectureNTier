import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Tag } from './tag.entity';
import { User } from 'src/users/entities/user.entity';

/**
 * Entité de liaison (Many-to-Many) entre un Client et un Tag.
 */
@Entity('client_tags')
export class ClientTag {
  @ApiProperty({ example: 5, description: 'ID du client tagué' })
  @PrimaryColumn()
  client_id: number;

  @ApiProperty({ example: 1, description: 'ID du tag assigné' })
  @PrimaryColumn()
  tag_id: number;

  // Si on supprime le Tag, ça supprime cette ligne (Cascade)
  @ManyToOne(() => Tag, (tag) => tag.client_tags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tag_id' })
  tag: Tag;

  // Lien vers le client (Optionnel mais recommandé)
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'client_id' })
  client: User;
}