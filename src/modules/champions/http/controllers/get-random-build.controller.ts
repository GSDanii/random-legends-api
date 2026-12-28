import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '#/http/auth/public.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { GetRandomBuildHandler } from '#/modules/champions/application/queries/get-random-build.handler';
import { RandomBuildResponse } from '#/modules/champions/http/dto/champion.response';
import { RandomBuildDto } from '#/modules/champions/http/dto/random-build.dto';

@ApiTags('builds')
@Controller('random-build')
export class GetRandomBuildController {
  constructor(private readonly getRandomBuild: GetRandomBuildHandler) {}

  @Get()
  @Public()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({
    description: 'A champion, boots and five different legendary items',
    type: RandomBuildResponse.Output,
  })
  @ApiProblemResponse(400, 'A query parameter is not valid')
  @ApiProblemResponse(503, 'The catalog does not have enough data for a build yet')
  async get(@Query() query: RandomBuildDto) {
    return this.getRandomBuild.execute(query);
  }
}
