import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { PlanningModule } from './planning/planning.module';
import { TimeSlotsModule } from './time-slots/time-slots.module';
import { SlotRequestsModule } from './slot-requests/slot-requests.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    CommonModule,
    PlanningModule,
    TimeSlotsModule,
    SlotRequestsModule,
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
  ],
})
export class AppModule {}