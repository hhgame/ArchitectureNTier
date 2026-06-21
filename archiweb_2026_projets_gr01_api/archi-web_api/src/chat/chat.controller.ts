import { Controller, Post, Body, Get, UseGuards, Request, Param } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { Chat } from './entities/chat.entity';

@ApiTags('Messagerie')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  @ApiOperation({ summary: 'Envoyer un message', description: "Permet d'envoyer un message textuel à un autre utilisateur." })
  @ApiResponse({ status: 201, description: 'Message envoyé avec succès.', type: Chat })
  @ApiResponse({ status: 400, description: 'Données invalides.' })
  @ApiResponse({ status: 401, description: 'Non authentifié.' })
  create(@Body() createChatDto: CreateChatDto, @Request() req) {
    return this.chatService.create(createChatDto, req.user.userId);
  }

  @Get('conversation/:withId')
  @ApiOperation({ summary: 'Voir la discussion avec un utilisateur', description: 'Récupère l’historique des échanges entre l’utilisateur connecté et un destinataire spécifique.' })
  @ApiParam({ name: 'withId', description: 'ID de l’interlocuteur', example: 1 })
  @ApiResponse({ status: 200, description: 'Liste des messages récupérée.', type: [Chat] })
  @ApiResponse({ status: 401, description: 'Non authentifié.' })
  findAll(@Param('withId') withId: string, @Request() req) {
    return this.chatService.findAllBetweenUsers(req.user.userId, +withId);
  }
}