import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { healthSchema } from './health.schema';

@ApiTags('health')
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
  @ApiOkResponse({
    description: 'Ready to serve requests',
    schema: healthSchema,
  })
  @ApiProblemResponse(503, 'The database is unreachable')
  async check() {
    return await this.health.check([() => this.database.pingCheck('database')]);
  }
}
