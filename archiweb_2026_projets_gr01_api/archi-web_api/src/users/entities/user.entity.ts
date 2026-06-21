import { Entity, PrimaryGeneratedColumn, Column, OneToOne, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ApiProperty, ApiHideProperty } from '@nestjs/swagger';
import { Client } from '../../clients/entities/client.entity';
import { Event } from '../../events/entities/event.entity';
import { Booking } from '../../events/entities/booking.entity';
import { Contract } from '../../contracts/entities/contracts.entity';

export enum UserRole {
  ADMIN = 'ADMIN',
  COACH = 'COACH',
  CLIENT = 'CLIENT',
  PROSPECT = 'PROSPECT',
  RESPONSABLE = 'RESPONSABLE'
}

@Entity('users')
export class User {
  @ApiProperty({ example: 1, description: 'Identifiant unique de l\'utilisateur' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Connor', description: 'Nom de famille' })
  @Column()
  nom: string;

  @ApiProperty({ example: 'Sarah', description: 'Prénom' })
  @Column()
  prenom: string;

  @ApiProperty({ example: 'sarah.connor@skynet.com', description: 'Email unique' })
  @Column({ unique: true })
  email: string;

  @ApiHideProperty() 
  @Column({ name: 'password_hash' })
  password_hash: string;

  @ApiProperty({ example: 3, description: 'Rôle ID : 1=ADMIN, 2=COACH, 3=CLIENT' })
  @Column()
  role_id: number;

  @OneToOne(() => Client, (profile) => profile.user, { cascade: true })
  clientProfile: Client;

  @OneToMany(() => Event, (event) => event.coach)
  events: Event[];

  @ApiProperty({ description: 'Date de création du compte' })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({ description: 'Dernière mise à jour' })
  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => Booking, (booking) => booking.client)
  bookings: Booking[];

  @OneToMany(() => Contract, (contract) => contract.client)
  contracts: Contract[];

  @ApiProperty({ description: 'Ville d\'intervention du coach', required: false })
  @Column({ nullable: true })
  ville: string;

  @ApiProperty({ description: 'Code postal', required: false })
  @Column({ length: 20, nullable: true })
  code_postal: string;

  @ApiProperty({ description: 'Latitude', example: 47.7508, required: false })
  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @ApiProperty({ description: 'Longitude', example: 7.3358, required: false })
  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;
}