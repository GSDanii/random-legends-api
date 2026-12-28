import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { GetRandomBuildHandler } from '#champion/application/build/get-random-build/get-random-build.handler';
import { GetRandomBuildQuery } from '#champion/application/build/get-random-build/get-random-build.query';
import { GetRandomBuildRequest } from '#champion/infrastructure/controller/build/get-random-build/get-random-build.request';
import { getRandomBuildSchema } from '#champion/infrastructure/config/validation-schema/get-random-build.schema';
import { RandomBuildResponse } from '#champion/infrastructure/controller/build/get-random-build/get-random-build.response';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';
import { JoiRequestQueryParamValidationPipe } from '#shared/infrastructure/pipe/joi-request-query-param-validation-pipe.service';

@ApiTags('builds')
@Controller('random-build')
export class GetRandomBuildController {
  constructor(private readonly getRandomBuild: GetRandomBuildHandler) {}

  @Get()
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({
    description: 'A champion, boots and five different legendary items',
    type: RandomBuildResponse,
  })
  @ApiProblemResponse(400, 'A query parameter is not valid')
  @ApiProblemResponse(503, 'The catalog does not have enough data for a build yet')
  async get(
    @Query(new JoiRequestQueryParamValidationPipe(getRandomBuildSchema))
    query: GetRandomBuildRequest,
  ) {
    return await this.getRandomBuild.handle(new GetRandomBuildQuery(query.tag));
  }
}
