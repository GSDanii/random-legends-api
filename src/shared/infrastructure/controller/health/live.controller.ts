import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { healthSchema } from './health.schema';

@ApiTags('health')
@Controller({
  path: 'health/live',
  version: VERSION_NEUTRAL,
})
export class LiveController {
  constructor(private readonly health: HealthCheckService) {}

  @Get()
  @Public()
  @HealthCheck({ swaggerDocumentation: false })
  @ApiOkResponse({
    description: 'The process is running',
    schema: healthSchema,
  })
  async check() {
    return await this.health.check([]);
  }
}
