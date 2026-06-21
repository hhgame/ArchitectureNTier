import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Chat } from './entities/chat.entity';
import { CreateChatDto } from './dto/create-chat.dto';

/**
 * Service gérant la logique métier de la messagerie instantanée.
 * * @description
 * Ce service permet de créer de nouveaux messages et de récupérer l'historique
 * des conversations entre les utilisateurs en interagissant avec la base de données via TypeORM.
 */
@Injectable()
export class ChatService {
  /**
   * Constructeur du service ChatService.
   * * @param {Repository<Chat>} chatRepository Le dépôt TypeORM injecté pour l'entité Chat.
   */
  constructor(
    @InjectRepository(Chat)
    private chatRepository: Repository<Chat>,
  ) {}

  /**
   * Enregistre un nouveau message dans la base de données.
   * * @description
   * Crée une instance de message à partir du DTO, associe l'expéditeur (via son ID de session)
   * et le destinataire, puis persiste l'objet en base.
   * * @param {CreateChatDto} createChatDto Objet contenant le contenu et le destinataire du message.
   * @param {number} senderId Identifiant de l'utilisateur qui envoie le message.
   * @returns {Promise<Chat>} Le message sauvegardé avec son identifiant et sa date d'envoi.
   */
  async create(createChatDto: CreateChatDto, senderId: number) {
    const newMessage = this.chatRepository.create({
      content: createChatDto.content,
      sender: { id: senderId } as any,
      receiver: { id: createChatDto.receiverId } as any,
    });
    return await this.chatRepository.save(newMessage);
  }

  /**
   * Récupère l'historique complet des échanges entre deux utilisateurs.
   * * @description
   * Effectue une recherche bidirectionnelle (A vers B ou B vers A) pour reconstruire
   * le fil de la conversation. Les messages sont triés par ordre chronologique croissant.
   * * @param {number} user1Id Identifiant du premier utilisateur (généralement l'utilisateur connecté).
   * @param {number} user2Id Identifiant du second utilisateur (l'interlocuteur).
   * @returns {Promise<Chat[]>} Liste des messages échangés, incluant les relations sender et receiver.
   */
  async findAllBetweenUsers(user1Id: number, user2Id: number) {
    return await this.chatRepository.find({
      where: [
        { sender: { id: user1Id }, receiver: { id: user2Id } },
        { sender: { id: user2Id }, receiver: { id: user1Id } },
      ],
      relations: ['sender', 'receiver'],
      order: { sentAt: 'ASC' },
    });
  }
}