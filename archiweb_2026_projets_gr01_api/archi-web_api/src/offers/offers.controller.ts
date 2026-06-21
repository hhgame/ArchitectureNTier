import { Controller, Post, Body, UseGuards, Request, Patch, Param, ParseIntPipe, Get, Delete } from '@nestjs/common';
import { OffersService } from './offers.service';
import { CreateOfferDto } from './dto/create-offer.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { UpdateOfferDto } from './dto/update-offer.dto';

@ApiTags('offers')
@Controller('offers')
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiOperation({ summary: 'Créer une nouvelle offre', description: 'Permet à un coach de créer une offre liée à son compte.' })
  @ApiResponse({ status: 201, description: 'L\'offre a été créée avec succès.' })
  create(@Body() createOfferDto: CreateOfferDto, @Request() req) {
    const coachId = req.user.userId; 
    return this.offersService.create(createOfferDto, coachId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  @ApiOperation({ summary: 'Modifier une offre', description: 'Modifie une offre existante (uniquement si le coach en est le propriétaire).' })
  @ApiParam({ name: 'id', description: 'Identifiant de l\'offre à modifier', type: 'number' })
  @ApiResponse({ status: 200, description: 'L\'offre a été mise à jour.' })
  update(
    @Param('id', ParseIntPipe) id: number, 
    @Body() updateOfferDto: UpdateOfferDto,
    @Request() req
  ) {
    return this.offersService.update(id, updateOfferDto, req.user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id/admin')
  @ApiOperation({ summary: 'Modifier une offre (Administrateur)', description: 'Permet à un administrateur de modifier n\'importe quelle offre du catalogue.' })
  @ApiParam({ name: 'id', description: 'Identifiant de l\'offre à modifier', type: 'number' })
  @ApiResponse({ status: 200, description: 'L\'offre a été mise à jour par l\'administrateur.' })
  updateAdmin(
    @Param('id', ParseIntPipe) id: number, 
    @Body() updateOfferDto: UpdateOfferDto,
    @Request() req
  ) {
    return this.offersService.updateAdmin(id, updateOfferDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les offres (Catalogue public)', description: 'Récupère la liste des offres disponibles pour les clients.' })
  @ApiResponse({ status: 200, description: 'Liste des offres retournée avec succès.' })
  findAll() {
    return this.offersService.findAll();
  }

  @Get('admin')
  @ApiOperation({ summary: 'Lister toutes les offres (Back-office Admin)', description: 'Récupère l\'intégralité des offres, y compris celles désactivées.' })
  @ApiResponse({ status: 200, description: 'Liste complète des offres retournée avec succès.' })
  findAllAdmin() {
    return this.offersService.findAllAdmin();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer une offre', description: 'Supprime définitivement une offre de la base de données (si propriétaire).' })
  @ApiParam({ name: 'id', description: 'Identifiant de l\'offre à supprimer', type: 'number' })
  @ApiResponse({ status: 200, description: 'L\'offre a été supprimée avec succès.' })
  remove(
    @Param('id', ParseIntPipe) id: number, 
    @Request() req
  ) {
    return this.offersService.remove(id, req.user.userId);
  }


  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id/decrease-stock')
  @ApiOperation({ summary: 'Diminuer le stock (Achat)', description: 'Diminue le stock d\'un produit physique de 1 suite à un achat. Bloque si stock insuffisant.' })
  @ApiParam({ name: 'id', description: 'Identifiant du produit physique', type: 'number' })
  @ApiResponse({ status: 200, description: 'Le stock a été diminué avec succès.' })
  @ApiResponse({ status: 400, description: 'Stock insuffisant ou erreur de type de produit.' })
  decreaseStock(
    @Param('id', ParseIntPipe) id: number
  ) {

    return this.offersService.decreaseStock(id, 1);
  }
}