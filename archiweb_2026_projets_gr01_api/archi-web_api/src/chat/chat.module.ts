import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { Chat } from './entities/chat.entity';

/**
 * Module gérant la messagerie interne (Chat).
 * * @description
 * Ce module centralise les fonctionnalités de communication entre les utilisateurs.
 * Il orchestre le contrôleur, le service et l'accès aux données via TypeORM 
 * pour l'entité Chat.
 */
@Module({
  /**
   * Importation du dépôt TypeORM pour l'entité Chat.
   */
  imports: [TypeOrmModule.forFeature([Chat])],
  
  /**
   * Liste des contrôleurs qui gèrent les points de terminaison de la messagerie.
   */
  controllers: [ChatController],
  
  /**
   * Liste des fournisseurs de services contenant la logique métier du chat.
   */
  providers: [ChatService],
})
export class ChatModule {}