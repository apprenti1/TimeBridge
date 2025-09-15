import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Request,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TimeSlotsService } from './time-slots.service';
import { CreateTimeSlotDto } from './dto/create-time-slot.dto';
import { UpdateTimeSlotDto } from './dto/update-time-slot.dto';

@Controller('time-slots')
export class TimeSlotsController {
  constructor(
    private readonly timeSlotsService: TimeSlotsService,
    private jwtService: JwtService,
  ) {}

  private async getUserFromRequest(req: any): Promise<string> {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    console.log('Token reçu:', token ? `${token.substring(0, 20)}...` : 'null');
    
    if (!token) {
      throw new UnauthorizedException('Token manquant');
    }

    try {
      const decoded = await this.jwtService.verifyAsync(token);
      console.log('Token décodé:', decoded);
      return decoded.email;
    } catch (error) {
      console.error('Erreur de vérification du token:', error.message);
      throw new UnauthorizedException('Token invalide');
    }
  }

  @Post()
  async create(@Request() req, @Body() createTimeSlotDto: CreateTimeSlotDto) {
    const userEmail = await this.getUserFromRequest(req);
    
    // Get user ID from email
    const user = await this.timeSlotsService['prisma'].user.findUnique({
      where: { email: userEmail },
      select: { id: true },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    return this.timeSlotsService.create(user.id, createTimeSlotDto);
  }

  @Get()
  async findAll(
    @Request() req,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const userEmail = await this.getUserFromRequest(req);
    
    // Get user ID from email
    const user = await this.timeSlotsService['prisma'].user.findUnique({
      where: { email: userEmail },
      select: { id: true },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    return this.timeSlotsService.findAllByUser(user.id, startDate, endDate);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const userEmail = await this.getUserFromRequest(req);
    
    // Get user ID from email
    const user = await this.timeSlotsService['prisma'].user.findUnique({
      where: { email: userEmail },
      select: { id: true },
    });

    return this.timeSlotsService.findOne(id, user?.id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateTimeSlotDto: UpdateTimeSlotDto,
  ) {
    const userEmail = await this.getUserFromRequest(req);
    
    // Get user ID from email
    const user = await this.timeSlotsService['prisma'].user.findUnique({
      where: { email: userEmail },
      select: { id: true },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    return this.timeSlotsService.update(id, user.id, updateTimeSlotDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const userEmail = await this.getUserFromRequest(req);
    
    // Get user ID from email
    const user = await this.timeSlotsService['prisma'].user.findUnique({
      where: { email: userEmail },
      select: { id: true },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    return this.timeSlotsService.remove(id, user.id);
  }
}