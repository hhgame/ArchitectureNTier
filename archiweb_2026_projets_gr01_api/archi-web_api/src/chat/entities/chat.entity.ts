import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm'; 
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';

@Entity('messages')
export class Chat {
  @ApiProperty({ example: 1, description: 'Identifiant unique du message' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Bonjour, comment allez-vous ?', description: 'Contenu textuel du message' })
  @Column({ name: 'message_content', type: 'text' })
  content: string;

  @ApiProperty({ example: false, description: 'Statut de lecture du message' })
  @Column({ name: 'is_read', default: false })
  isRead: boolean;

  @ApiProperty({ type: () => User, description: 'Expéditeur du message' })
  @ManyToOne(() => User)
  @JoinColumn({ name: 'sender_id' })
  sender: User;

  @ApiProperty({ type: () => User, description: 'Destinataire du message' })
  @ManyToOne(() => User)
  @JoinColumn({ name: 'receiver_id' })
  receiver: User;

  @ApiProperty({ example: '2026-03-27T10:00:00.000Z', description: "Date et heure d'envoi du message" })
  @CreateDateColumn({ name: 'sent_at' })
  sentAt: Date;
}