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
  Ip,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { SlotRequestsService } from './slot-requests.service';
import { CreateSlotRequestDto } from './dto/create-slot-request.dto';
import { UpdateSlotRequestDto } from './dto/update-slot-request.dto';
import { RequestStatus } from '@prisma/client';

@Controller('slot-requests')
export class SlotRequestsController {
  constructor(
    private readonly slotRequestsService: SlotRequestsService,
    private jwtService: JwtService,
  ) {}

  private async getUserFromRequest(req: any): Promise<{ email: string; id: string }> {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      throw new UnauthorizedException('Token manquant');
    }

    try {
      const decoded = await this.jwtService.verifyAsync(token);
      
      // Get user ID from email
      const user = await this.slotRequestsService['prisma'].user.findUnique({
        where: { email: decoded.email },
        select: { id: true, email: true },
      });

      if (!user) {
        throw new UnauthorizedException('Utilisateur non trouvé');
      }

      return user;
    } catch (error) {
      throw new UnauthorizedException('Token invalide');
    }
  }

  @Post()
  async create(
    @Body() createSlotRequestDto: CreateSlotRequestDto,
    @Request() req,
    @Ip() ip: string,
  ) {
    const userAgent = req.headers['user-agent'];
    return this.slotRequestsService.create(createSlotRequestDto, ip, userAgent);
  }

  @Get()
  async findAll(
    @Request() req,
    @Query('status') status?: RequestStatus,
  ) {
    const user = await this.getUserFromRequest(req);
    return this.slotRequestsService.findAllByUser(user.id, status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.slotRequestsService.findOne(id);
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Request() req,
    @Body() updateSlotRequestDto: UpdateSlotRequestDto,
  ) {
    const user = await this.getUserFromRequest(req);
    
    if (!updateSlotRequestDto.status) {
      throw new UnauthorizedException('Status is required');
    }

    return this.slotRequestsService.updateStatus(id, user.id, updateSlotRequestDto.status);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    const user = await this.getUserFromRequest(req);
    return this.slotRequestsService.remove(id, user.id);
  }
}