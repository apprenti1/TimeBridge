import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSlotRequestDto } from './dto/create-slot-request.dto';
import { UpdateSlotRequestDto } from './dto/update-slot-request.dto';
import { RequestStatus } from '@prisma/client';

@Injectable()
export class SlotRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(createSlotRequestDto: CreateSlotRequestDto, ipAddress?: string, userAgent?: string) {
    // Vérifier que le time slot existe
    const timeSlot = await this.prisma.timeSlot.findUnique({
      where: { id: createSlotRequestDto.timeSlotId },
      include: {
        user: true,
      },
    });

    if (!timeSlot) {
      throw new NotFoundException('Time slot not found');
    }

    if (!timeSlot.allowJoin) {
      throw new BadRequestException('This time slot does not allow joining');
    }

    if (timeSlot.isLocked) {
      throw new BadRequestException('This time slot is locked');
    }

    // Vérifier si le nombre maximum de participants est atteint
    if (timeSlot.maxParticipants && timeSlot.currentParticipants >= timeSlot.maxParticipants) {
      throw new BadRequestException('This time slot is full');
    }

    const slotRequest = await this.prisma.slotRequest.create({
      data: {
        ...createSlotRequestDto,
        startTime: new Date(createSlotRequestDto.startTime),
        endTime: new Date(createSlotRequestDto.endTime),
        ipAddress,
        userAgent,
      },
      include: {
        timeSlot: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Auto-approve si l'utilisateur a activé cette option
    if (timeSlot.user.autoApprove) {
      await this.updateStatus(slotRequest.id, timeSlot.userId, RequestStatus.APPROVED);
    }

    return slotRequest;
  }

  async findAllByUser(userId: string, status?: RequestStatus) {
    const where: any = {
      timeSlot: {
        userId,
      },
    };

    if (status) {
      where.status = status;
    }

    return this.prisma.slotRequest.findMany({
      where,
      include: {
        timeSlot: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const slotRequest = await this.prisma.slotRequest.findUnique({
      where: { id },
      include: {
        timeSlot: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!slotRequest) {
      throw new NotFoundException('Slot request not found');
    }

    return slotRequest;
  }

  async updateStatus(id: string, userId: string, status: RequestStatus) {
    const slotRequest = await this.prisma.slotRequest.findUnique({
      where: { id },
      include: {
        timeSlot: true,
      },
    });

    if (!slotRequest) {
      throw new NotFoundException('Slot request not found');
    }

    if (slotRequest.timeSlot.userId !== userId) {
      throw new ForbiddenException('You can only manage requests for your own time slots');
    }

    const updatedRequest = await this.prisma.slotRequest.update({
      where: { id },
      data: { status },
      include: {
        timeSlot: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    // Mettre à jour le nombre de participants si approuvé
    if (status === RequestStatus.APPROVED) {
      await this.prisma.timeSlot.update({
        where: { id: slotRequest.timeSlotId },
        data: {
          currentParticipants: {
            increment: 1,
          },
        },
      });
    } else if (status === RequestStatus.REJECTED && slotRequest.status === RequestStatus.APPROVED) {
      // Si on rejette une demande qui était approuvée, décrémenter
      await this.prisma.timeSlot.update({
        where: { id: slotRequest.timeSlotId },
        data: {
          currentParticipants: {
            decrement: 1,
          },
        },
      });
    }

    return updatedRequest;
  }

  async remove(id: string, userId: string) {
    const slotRequest = await this.prisma.slotRequest.findUnique({
      where: { id },
      include: {
        timeSlot: true,
      },
    });

    if (!slotRequest) {
      throw new NotFoundException('Slot request not found');
    }

    if (slotRequest.timeSlot.userId !== userId) {
      throw new ForbiddenException('You can only delete requests for your own time slots');
    }

    // Si la demande était approuvée, décrémenter le nombre de participants
    if (slotRequest.status === RequestStatus.APPROVED) {
      await this.prisma.timeSlot.update({
        where: { id: slotRequest.timeSlotId },
        data: {
          currentParticipants: {
            decrement: 1,
          },
        },
      });
    }

    return this.prisma.slotRequest.delete({
      where: { id },
    });
  }
}