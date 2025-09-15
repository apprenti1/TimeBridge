import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { PlanningService } from './planning.service';

@Controller('planning')
export class PlanningController {
  constructor(private planningService: PlanningService) {}

  @Get(':shareToken')
  async getPublicPlanning(@Param('shareToken') shareToken: string) {
    return this.planningService.getPublicPlanning(shareToken);
  }
}