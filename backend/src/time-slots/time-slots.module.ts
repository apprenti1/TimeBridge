import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TimeSlotsService } from './time-slots.service';
import { TimeSlotsController } from './time-slots.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev-secret-key-256-bits-for-testing-only',
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    }),
  ],
  controllers: [TimeSlotsController],
  providers: [TimeSlotsService, PrismaService],
  exports: [TimeSlotsService],
})
export class TimeSlotsModule {}