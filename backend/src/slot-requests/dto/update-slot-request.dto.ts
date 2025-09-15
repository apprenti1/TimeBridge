import { IsEnum, IsOptional } from 'class-validator';
import { RequestStatus } from '@prisma/client';

export class UpdateSlotRequestDto {
  @IsOptional()
  @IsEnum(RequestStatus)
  status?: RequestStatus;
}