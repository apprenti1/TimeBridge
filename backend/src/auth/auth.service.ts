import { Injectable, ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { ImageService } from '../common/services/image.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private imageService: ImageService,
  ) {}

  async register(registerDto: RegisterDto, avatarFile?: Express.Multer.File) {
    const { email, password, firstName, lastName } = registerDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Un utilisateur avec cet email existe déjà');
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Générer un shareToken unique avec cuid2
    const { createId } = await import('@paralleldrive/cuid2');
    const shareToken = createId();

    // Créer l'utilisateur d'abord pour obtenir l'ID
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        shareToken,
        avatar: null, // Sera mis à jour si une image est fournie
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatar: true,
        shareToken: true,
        createdAt: true,
      },
    });

    // Traiter l'avatar si fourni
    let avatarPath: string | null = null;
    if (avatarFile) {
      try {
        avatarPath = await this.imageService.processAvatar(avatarFile, user.id);
        
        // Mettre à jour l'utilisateur avec l'avatar en base64
        if (avatarPath) {
          await this.prisma.user.update({
            where: { id: user.id },
            data: { avatar: avatarPath },
          });
        }
      } catch (error) {
        console.error('Erreur lors du traitement de l\'avatar:', error);
        // Continuer sans avatar si le traitement échoue
      }
    }

    return {
      ...user,
      avatar: avatarPath || user.avatar,
      shareToken: user.shareToken,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const payload = { sub: user.email, email: user.email };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      access_token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        shareToken: user.shareToken,
        createdAt: user.createdAt,
      },
    };
  }

  async getProfile(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatar: true,
        shareToken: true,
        isPublic: true,
        autoApprove: true,
        emailNotifications: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    return user;
  }

  async updateProfile(email: string, updateProfileDto: UpdateProfileDto, avatarFile?: Express.Multer.File) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    const { currentPassword, newPassword, ...updateData } = updateProfileDto;

    // Si un nouveau mot de passe est fourni, vérifier l'ancien
    if (newPassword) {
      if (!currentPassword) {
        throw new BadRequestException('Le mot de passe actuel est requis pour changer le mot de passe');
      }

      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        throw new BadRequestException('Mot de passe actuel incorrect');
      }

      // Hasher le nouveau mot de passe
      updateData['password'] = await bcrypt.hash(newPassword, 12);
    }

    // Vérifier si l'email est déjà utilisé par un autre utilisateur
    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: updateData.email },
      });

      if (existingUser) {
        throw new ConflictException('Cet email est déjà utilisé');
      }
    }

    // Traiter l'avatar si fourni
    if (avatarFile) {
      try {
        const avatarPath = await this.imageService.processAvatar(avatarFile, user.id);
        if (avatarPath) {
          updateData['avatar'] = avatarPath;
        }
      } catch (error) {
        console.error('Erreur lors du traitement de l\'avatar:', error);
        // Continuer sans avatar si le traitement échoue
      }
    }

    // Mettre à jour l'utilisateur
    const updatedUser = await this.prisma.user.update({
      where: { email },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatar: true,
        shareToken: true,
        isPublic: true,
        autoApprove: true,
        emailNotifications: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  async regenerateShareToken(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    // Utiliser la fonction cuid2 pour générer un nouveau token sécurisé
    const { createId } = await import('@paralleldrive/cuid2');
    const newShareToken = createId();

    const updatedUser = await this.prisma.user.update({
      where: { email },
      data: { shareToken: newShareToken },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatar: true,
        shareToken: true,
        isPublic: true,
        autoApprove: true,
        emailNotifications: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }
}