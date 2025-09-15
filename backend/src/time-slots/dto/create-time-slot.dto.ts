import { IsString, IsDateString, IsOptional, IsBoolean, IsInt, Min } from 'class-validator';

export class CreateTimeSlotDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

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
  @IsBoolean()
  allowJoin?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxParticipants?: number;
}