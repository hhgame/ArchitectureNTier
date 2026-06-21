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
import { ContractsService } from './contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { Contract } from './entities/contracts.entity';

@ApiTags('Contrats (Achat & Souscription)')
@Controller('contracts')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Post()
  @Roles(UserRole.COACH, UserRole.ADMIN,UserRole.PROSPECT, UserRole.CLIENT)
  @ApiOperation({ summary: 'Souscrire un client a une offre (Creation contrat)' })
  @ApiBody({ type: CreateContractDto })
  @ApiResponse({
    status: 201,
    description: 'Contrat cree avec succes (solde/date initialises).',
    type: Contract,
  })
  @ApiResponse({ status: 400, description: 'Donnees invalides ou offre inactive.' })
  @ApiResponse({
    status: 403,
    description: 'Interdit : seul un coach peut creer un contrat.',
  })
  @ApiResponse({ status: 404, description: 'Client ou offre introuvable.' })
  create(@Body() createContractDto: CreateContractDto) {
    return this.contractsService.create(createContractDto);
  }

  @Get()
  @Roles(UserRole.COACH, UserRole.ADMIN)
  @ApiOperation({ summary: 'Lister tous les contrats existants' })
  @ApiResponse({ status: 200, description: 'Liste des contrats.', type: [Contract] })
  findAll() {
    return this.contractsService.findAll();
  }

  @Get('client/:clientId')
  @Roles(UserRole.ADMIN, UserRole.RESPONSABLE, UserRole.COACH, UserRole.CLIENT)
  @ApiOperation({ summary: "Recuperer les contrats d'un client specifique" })
  findContractsByClient(
    @Param('clientId', ParseIntPipe) clientId: number,
    @Request() req: any,
  ) {
    return this.contractsService.findByClient(clientId, req.user);
  }

  @Get(':id')
  @Roles(UserRole.COACH, UserRole.CLIENT, UserRole.ADMIN, UserRole.RESPONSABLE)
  @ApiOperation({ summary: "Voir le detail d'un contrat specifique" })
  @ApiParam({ name: 'id', description: 'ID du contrat' })
  @ApiResponse({ status: 200, description: 'Details du contrat.', type: Contract })
  @ApiResponse({
    status: 403,
    description: 'Interdit : vous ne pouvez voir que vos propres contrats.',
  })
  @ApiResponse({ status: 404, description: 'Contrat introuvable.' })
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    return this.contractsService.findOne(id, req.user);
  }

  @Patch(':id/cancel')
  @Roles(UserRole.COACH, UserRole.ADMIN)
  @ApiOperation({ summary: 'Annuler un contrat' })
  @ApiParam({ name: 'id', description: 'ID du contrat' })
  @ApiResponse({ status: 200, description: 'Contrat annule avec succes.', type: Contract })
  @ApiResponse({ status: 404, description: 'Contrat introuvable.' })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.contractsService.cancel(id);
  }
}
