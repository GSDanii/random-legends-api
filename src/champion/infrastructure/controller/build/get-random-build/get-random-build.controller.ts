import { Controller, Get, Header, Query } from '@nestjs/common';
import { GetRandomBuildHandler } from '#champion/application/build/get-random-build/get-random-build.handler';
import { GetRandomBuildQuery } from '#champion/application/build/get-random-build/get-random-build.query';
import { GetRandomBuildRequest } from '#champion/infrastructure/controller/build/get-random-build/get-random-build.request';
import { getRandomBuildSchema } from '#champion/infrastructure/config/validation-schema/get-random-build.schema';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';
import { GetRandomBuildDocs } from './get-random-build.docs';

@Controller('random-build')
export class GetRandomBuildController {
  constructor(private readonly handler: GetRandomBuildHandler) {}

  @Get()
  @Public()
  @Header('Cache-Control', 'no-store')
  @GetRandomBuildDocs()
  async getRandomBuild(
    @Query(new JoiRequestQueryParamValidationPipe(getRandomBuildSchema))
    query: GetRandomBuildRequest,
  ) {
    return await this.handler.handle(new GetRandomBuildQuery(query.tag));
  }
}
