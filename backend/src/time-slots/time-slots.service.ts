import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTimeSlotDto } from './dto/create-time-slot.dto';
import { UpdateTimeSlotDto } from './dto/update-time-slot.dto';

@Injectable()
export class TimeSlotsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createTimeSlotDto: CreateTimeSlotDto) {
    return this.prisma.timeSlot.create({
      data: {
        ...createTimeSlotDto,
        startTime: new Date(createTimeSlotDto.startTime),
        endTime: new Date(createTimeSlotDto.endTime),
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        requests: true,
      },
    });
  }

  async findAllByUser(userId: string, startDate?: string, endDate?: string) {
    const where: any = { userId };

    if (startDate && endDate) {
      where.startTime = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    return this.prisma.timeSlot.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        requests: true,
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }

  async findOne(id: string, userId?: string) {
    const timeSlot = await this.prisma.timeSlot.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        requests: true,
      },
    });

    if (!timeSlot) {
      throw new NotFoundException('Time slot not found');
    }

    return timeSlot;
  }

  async update(id: string, userId: string, updateTimeSlotDto: UpdateTimeSlotDto) {
    const timeSlot = await this.prisma.timeSlot.findUnique({
      where: { id },
    });

    if (!timeSlot) {
      throw new NotFoundException('Time slot not found');
    }

    if (timeSlot.userId !== userId) {
      throw new ForbiddenException('You can only update your own time slots');
    }

    const updateData: any = { ...updateTimeSlotDto };

    if (updateTimeSlotDto.startTime) {
      updateData.startTime = new Date(updateTimeSlotDto.startTime);
    }

    if (updateTimeSlotDto.endTime) {
      updateData.endTime = new Date(updateTimeSlotDto.endTime);
    }

    return this.prisma.timeSlot.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        requests: true,
      },
    });
  }

  async remove(id: string, userId: string) {
    const timeSlot = await this.prisma.timeSlot.findUnique({
      where: { id },
    });

    if (!timeSlot) {
      throw new NotFoundException('Time slot not found');
    }

    if (timeSlot.userId !== userId) {
      throw new ForbiddenException('You can only delete your own time slots');
    }

    return this.prisma.timeSlot.delete({
      where: { id },
    });
  }
}