import { Controller, Post, Body, Get, Patch, Put, UseGuards, Request, UnauthorizedException, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private jwtService: JwtService,
  ) {}

  @Post('register')
  @UseInterceptors(FileInterceptor('avatar', {
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: (req, file, cb) => {
      if (file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
        cb(null, true);
      } else {
        cb(new Error('Seuls les fichiers JPG, PNG et WebP sont acceptés'), false);
      }
    },
  }))
  async register(
    @Body() registerDto: RegisterDto,
    @UploadedFile() avatar: Express.Multer.File
  ) {
    return this.authService.register(registerDto, avatar);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  async getProfile(@Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      throw new UnauthorizedException('Token manquant');
    }

    try {
      const decoded = await this.jwtService.verifyAsync(token);
      return this.authService.getProfile(decoded.email);
    } catch (error) {
      throw new UnauthorizedException('Token invalide');
    }
  }

  @Patch('profile')
  @UseInterceptors(FileInterceptor('avatar', {
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    fileFilter: (req, file, cb) => {
      if (file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
        cb(null, true);
      } else {
        cb(new Error('Seuls les fichiers JPG, PNG et WebP sont acceptés'), false);
      }
    },
  }))
  async updateProfile(
    @Request() req,
    @Body() updateProfileDto: UpdateProfileDto,
    @UploadedFile() avatar?: Express.Multer.File
  ) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      throw new UnauthorizedException('Token manquant');
    }

    try {
      const decoded = await this.jwtService.verifyAsync(token);
      
      // Transformer manuellement les valeurs boolean depuis FormData
      const transformedDto = {
        ...updateProfileDto,
        isPublic: updateProfileDto.isPublic === 'true' || updateProfileDto.isPublic === true,
        autoApprove: updateProfileDto.autoApprove === 'true' || updateProfileDto.autoApprove === true,
        emailNotifications: updateProfileDto.emailNotifications === 'true' || updateProfileDto.emailNotifications === true,
      };
      
      return this.authService.updateProfile(decoded.email, transformedDto, avatar);
    } catch (error) {
      throw new UnauthorizedException('Token invalide');
    }
  }

  @Put('profile/regenerate-share-token')
  async regenerateShareToken(@Request() req) {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      throw new UnauthorizedException('Token manquant');
    }

    try {
      const decoded = await this.jwtService.verifyAsync(token);
      return this.authService.regenerateShareToken(decoded.email);
    } catch (error) {
      throw new UnauthorizedException('Token invalide');
    }
  }
}