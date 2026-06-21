import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { Booking } from './entities/booking.entity';
import { EventsService } from './events.service';

@ApiTags('Agenda (Events)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.COACH, UserRole.ADMIN, UserRole.RESPONSABLE)
  @ApiOperation({ summary: 'Creer une nouvelle seance' })
  @ApiBody({ type: CreateEventDto })
  @ApiResponse({ status: 201, description: 'Seance creee avec succes.' })
  create(@Body() createEventDto: CreateEventDto, @Request() req: any) {
    return this.eventsService.create(createEventDto, req.user);
  }

  @Get()
  @ApiOperation({ summary: 'Recuperer les seances selon le role connecte' })
  @ApiResponse({ status: 200, description: 'Liste des seances retournee.' })
  findAll(@Request() req: any) {
    return this.eventsService.findAll(req.user);
  }

  @Get(':id')
  @ApiOperation({ summary: "Recuperer le detail d'une seance" })
  @ApiParam({ name: 'id', description: 'ID de la seance' })
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.eventsService.findOne(id, req.user);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.COACH, UserRole.ADMIN, UserRole.RESPONSABLE)
  @ApiOperation({ summary: 'Mettre a jour une seance' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEventDto: UpdateEventDto,
    @Request() req: any,
  ) {
    return this.eventsService.update(id, updateEventDto, req.user);
  }

  @Patch(':id/book/:bookingId/promote')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COACH, UserRole.RESPONSABLE)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      "Promouvoir un client de la liste d'attente vers les participants confirmes",
  })
  @ApiParam({ name: 'id', description: 'ID de la seance' })
  @ApiParam({
    name: 'bookingId',
    description: "ID de la reservation en liste d'attente",
  })
  @ApiResponse({
    status: 200,
    description: 'Participant promu avec succes.',
    type: Booking,
  })
  promoteWaitingBooking(
    @Param('id', ParseIntPipe) eventId: number,
    @Param('bookingId', ParseIntPipe) bookingId: number,
  ) {
    return this.eventsService.promoteWaitingBooking(eventId, bookingId);
  }

  @Post(':eventId/book')
  @UseGuards(RolesGuard)
  @Roles(UserRole.CLIENT, UserRole.ADMIN, UserRole.RESPONSABLE)
  @ApiOperation({ summary: 'Reserver une seance pour le client connecte' })
  book(@Param('eventId', ParseIntPipe) eventId: number, @Request() req: any) {
    return this.eventsService.bookForCurrentClient(eventId, req.user.userId);
  }

  @Delete(':eventId/book')
  @UseGuards(RolesGuard)
  @Roles(UserRole.CLIENT, UserRole.ADMIN, UserRole.RESPONSABLE)
  @ApiOperation({ summary: 'Annuler la reservation du client connecte' })
  cancel(@Param('eventId', ParseIntPipe) eventId: number, @Request() req: any) {
    return this.eventsService.cancelForCurrentClient(eventId, req.user.userId);
  }

  @Post(':eventId/book-admin')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COACH, UserRole.RESPONSABLE)
  @ApiOperation({ summary: 'Ajouter un client a une seance' })
  addBookingAdmin(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Body('client_id', ParseIntPipe) clientId: number,
  ) {
    return this.eventsService.addBookingAdmin(eventId, clientId);
  }

  @Delete(':eventId/book/:bookingId')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COACH, UserRole.RESPONSABLE)
  @ApiOperation({ summary: 'Retirer un participant d une seance' })
  removeBooking(
    @Param('eventId', ParseIntPipe) eventId: number,
    @Param('bookingId', ParseIntPipe) bookingId: number,
  ) {
    return this.eventsService.removeBooking(eventId, bookingId);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COACH, UserRole.RESPONSABLE)
  @ApiOperation({ summary: 'Supprimer une seance' })
  @ApiParam({ name: 'id', description: 'ID de la seance a supprimer' })
  remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.eventsService.remove(id, req.user);
  }
}
