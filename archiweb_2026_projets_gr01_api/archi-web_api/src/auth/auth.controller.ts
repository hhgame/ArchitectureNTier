import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Get, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBody, 
  ApiBearerAuth 
} from '@nestjs/swagger';

@ApiTags('Authentification')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Inscrire un nouvel utilisateur' })
  @ApiResponse({ status: 201, description: 'Utilisateur créé avec succès.' })
  @ApiResponse({ status: 400, description: 'Email déjà utilisé ou données invalides.' })
  @ApiResponse({ status: 403, description: 'Interdit : Droits insuffisants pour créer ce type de compte.' })
  @ApiBody({ type: CreateUserDto })
  register(@Request() req, @Body() createUserDto: CreateUserDto) { 
    const authHeader = req.headers.authorization;
    return this.authService.register(createUserDto, authHeader);
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  @ApiOperation({ summary: 'Se connecter et récupérer un Token JWT' })
  @ApiResponse({ status: 200, description: 'Connexion réussie (renvoie le token).' })
  @ApiResponse({ status: 401, description: 'Identifiants incorrects.' })
  @ApiBody({ type: LoginDto })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }


  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth() 
  @Get('profile')
  @ApiOperation({ summary: 'Récupérer mon profil via le Token (Test du Guard)' })
  @ApiResponse({ status: 200, description: 'Profil utilisateur retourné.' })
  @ApiResponse({ status: 401, description: 'Non autorisé (Token manquant ou invalide).' })
  getProfile(@Request() req) {
    return req.user;
  }
}