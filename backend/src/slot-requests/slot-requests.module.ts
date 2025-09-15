import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { SlotRequestsService } from './slot-requests.service';
import { SlotRequestsController } from './slot-requests.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev-secret-key-256-bits-for-testing-only',
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    }),
  ],
  controllers: [SlotRequestsController],
  providers: [SlotRequestsService, PrismaService],
  exports: [SlotRequestsService],
})
export class SlotRequestsModule {}