import { Controller, Get, Post, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { BillingService } from './billing.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Invoice } from './entities/invoice.entity';

@ApiTags('Facturation (Billing)')
@Controller('billing')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('generate/:contractId')
  @ApiOperation({ 
    summary: 'Générer une facture pour un contrat',
    description: 'Crée une facture officielle basée sur un contrat existant. Fige les prix et la TVA.'
  })
  @ApiParam({ name: 'contractId', description: 'ID du contrat vendu', example: 12 })
  @ApiResponse({ status: 201, description: 'Facture créée avec succès.', type: Invoice })
  @ApiResponse({ status: 404, description: 'Contrat introuvable.' })
  @ApiResponse({ status: 409, description: 'Une facture existe déjà pour ce contrat.' })
  generate(@Param('contractId', ParseIntPipe) contractId: number) {
    return this.billingService.generateInvoiceForContract(contractId);
  }

  @Get('client/:clientId')
  @ApiOperation({ summary: 'Récupérer l\'historique des factures d\'un client' })
  @ApiParam({ name: 'clientId', description: 'ID du client (User ID)', example: 5 })
  @ApiResponse({ status: 200, description: 'Historique des factures du client.', type: [Invoice] })
  findAllByClient(@Param('clientId', ParseIntPipe) clientId: number) {
    return this.billingService.findAllByClient(clientId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtenir le détail d\'une facture par son ID' })
  @ApiParam({ name: 'id', description: 'ID de la facture', example: 1 })
  @ApiResponse({ status: 200, description: 'Objet Facture complet.', type: Invoice })
  @ApiResponse({ status: 404, description: 'Facture introuvable.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.billingService.findOne(id);
  }

  @Get('check-status/:contractId')
  @ApiOperation({ summary: 'Vérifier si un contrat possède déjà une facture' })
  @ApiParam({ name: 'contractId', description: 'ID du contrat à vérifier', example: 12 })
  @ApiResponse({ status: 200, description: 'Booléen indiquant si la facture existe.' })
  async checkStatus(@Param('contractId', ParseIntPipe) contractId: number): Promise<{ isInvoiced: boolean }> {
    const isInvoiced = await this.billingService.checkIfInvoiced(contractId);
    return { isInvoiced };
  }
}