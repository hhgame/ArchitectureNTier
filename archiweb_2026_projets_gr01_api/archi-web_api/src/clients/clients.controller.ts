import {
  Body,
  Controller,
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
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { UpdateRgpdDto } from './dto/update-rgpd.dto';

@ApiTags('Clients (CRM)')
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Post()
  @ApiOperation({ summary: 'Creer un nouveau client et generer son mot de passe' })
  @ApiBody({ type: CreateClientDto })
  @ApiResponse({
    status: 201,
    description:
      'Client cree avec succes. Retourne egalement le mot de passe temporaire.',
  })
  @ApiResponse({ status: 409, description: 'Email deja utilise.' })
  create(@Body() createClientDto: CreateClientDto) {
    return this.clientsService.create(createClientDto);
  }

  @Get('mes-clients')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.RESPONSABLE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lister les clients des salles du responsable connecte' })
  findMyClients(@Request() req: any) {
    return this.clientsService.findClientsByResponsable(req.user.userId);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.COACH)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lister tous les clients (admin et coach)' })
  @ApiResponse({ status: 200, description: 'Liste des clients avec leurs relations.' })
  findAll() {
    return this.clientsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RESPONSABLE, UserRole.COACH, UserRole.CLIENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Voir la fiche detaillee d'un client" })
  @ApiParam({ name: 'id', description: 'ID du client (User ID)' })
  @ApiResponse({ status: 200, description: 'Fiche client trouvee.' })
  @ApiResponse({ status: 404, description: 'Client introuvable.' })
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.clientsService.findOne(id, req.user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RESPONSABLE, UserRole.COACH, UserRole.CLIENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mettre a jour le profil client' })
  @ApiParam({ name: 'id', description: 'ID du client a modifier' })
  @ApiBody({ type: UpdateClientDto })
  @ApiResponse({ status: 200, description: 'Profil mis a jour.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateClientDto: UpdateClientDto,
    @Request() req: any,
  ) {
    return this.clientsService.update(id, updateClientDto, req.user);
  }

  @Patch(':id/rgpd')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RESPONSABLE, UserRole.COACH, UserRole.CLIENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mettre a jour le consentement RGPD' })
  @ApiParam({ name: 'id', description: 'ID du client (User ID)' })
  @ApiBody({ type: UpdateRgpdDto })
  @ApiResponse({ status: 200, description: 'Consentement mis a jour avec succes.' })
  @ApiResponse({ status: 404, description: 'Client introuvable.' })
  updateRgpd(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRgpdDto: UpdateRgpdDto,
    @Request() req: any,
  ) {
    return this.clientsService.updateRgpd(id, updateRgpdDto.consent, req.user);
  }
}
