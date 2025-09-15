import { IsString, IsDateString, IsOptional } from 'class-validator';

export class CreateSlotRequestDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  emoji?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsString()
  timeSlotId: string;
}