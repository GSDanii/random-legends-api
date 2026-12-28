import { Controller, Get, Param } from '@nestjs/common';
import { GetChampionHandler } from '#champion/application/champion/get-champion/get-champion.handler';
import { GetChampionQuery } from '#champion/application/champion/get-champion/get-champion.query';
import { Public } from '#shared/infrastructure/decorators/public.decorator';
import { GetChampionDocs } from './get-champion.docs';

@Controller('champions/:id')
export class GetChampionController {
  constructor(private readonly handler: GetChampionHandler) {}

  @Get()
  @Public()
  @GetChampionDocs()
  async getChampion(@Param('id') id: string) {
    return await this.handler.handle(new GetChampionQuery(id));
  }
}
