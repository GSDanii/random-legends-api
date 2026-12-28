import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { LiveDocs } from './live.docs';

@Controller({
  path: 'health/live',
  version: VERSION_NEUTRAL,
})
export class LiveController {
  constructor(private readonly health: HealthCheckService) {}

  @Get()
  @Public()
  @HealthCheck({ swaggerDocumentation: false })
  @LiveDocs()
  async checkLive() {
    return await this.health.check([]);
  }
}
