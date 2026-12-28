import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { ReadyDocs } from './ready.docs';

@Controller({
  path: 'health/ready',
  version: VERSION_NEUTRAL,
})
export class ReadyController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: TypeOrmHealthIndicator,
  ) {}

  @Get()
  @Public()
  @HealthCheck({ swaggerDocumentation: false })
  @ReadyDocs()
  async checkReady() {
    return await this.health.check([() => this.database.pingCheck('database')]);
  }
}
