import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TagsService } from './tags.service';
import { TagsController } from './tags.controller';
import { Tag } from './entities/tag.entity';
import { ClientTag } from './entities/client-tag.entity';

/**
 * Module gérant la segmentation CRM (Système de Tags).
 * * @description
 * Ce module permet de classifier et de segmenter les clients via des étiquettes (tags) 
 * personnalisables (ex: "VIP", "Blessé", "Compétition"). 
 * * Il orchestre la gestion des métadonnées de segmentation et la table de liaison 
 * assurant la relation entre les tags et les profils clients.
 */
@Module({
  /**
   * Importation des entités pour l'accès aux données de segmentation.
   * * - Tag : Définition des étiquettes disponibles (nom, couleur, catégorie).
   * - ClientTag : Table de liaison gérant l'assignation des tags aux utilisateurs.
   */
  imports: [TypeOrmModule.forFeature([Tag, ClientTag])],
  
  /**
   * Contrôleur exposant les points de terminaison pour créer des tags et les assigner.
   */
  controllers: [TagsController],
  
  /**
   * Service contenant la logique métier (vérification d'existence, gestion des doublons d'assignation).
   */
  providers: [TagsService],
})
export class TagsModule {}