import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PlanningService {
  constructor(private prisma: PrismaService) {}

  async getPublicPlanning(shareToken: string) {
    const user = await this.prisma.user.findUnique({
      where: { shareToken },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        avatar: true,
        isPublic: true,
        timeSlots: {
          select: {
            id: true,
            title: true,
            description: true,
            emoji: true,
            color: true,
            startTime: true,
            endTime: true,
            allowJoin: true,
            maxParticipants: true,
            currentParticipants: true,
            isLocked: true,
            requests: {
              select: {
                id: true,
                title: true,
                emoji: true,
                color: true,
                startTime: true,
                endTime: true,
                message: true,
                status: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Planning non trouvé');
    }

    if (!user.isPublic) {
      throw new NotFoundException('Ce planning est privé');
    }

    // Incrémenter le nombre de vues
    await this.prisma.user.update({
      where: { shareToken },
      data: {
        totalViews: {
          increment: 1,
        },
      },
    });

    return {
      owner: {
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
      },
      timeSlots: user.timeSlots,
    };
  }
}