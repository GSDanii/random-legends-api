import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { type AuthenticatedUser, CurrentUser } from '../../../../http/auth/current-user.decorator';
import { ApiProblemResponse } from '../../../../http/problem-details';
import { ListFavouritesHandler } from '../../application/queries/list-favourites.handler';
import { ChampionPageResponse } from '../dto/champion.response';
import { ListFavouritesDto } from '../dto/list-favourites.dto';

@ApiTags('favourites')
@ApiBearerAuth()
@Controller('users/me/favourite-champions')
export class ListFavouritesController {
  constructor(private readonly listFavourites: ListFavouritesHandler) {}

  @Get()
  @ApiOkResponse({
    description: 'Favourite champions, most recently added first',
    type: ChampionPageResponse.Output,
  })
  @ApiProblemResponse(400, 'A query parameter is not valid')
  @ApiProblemResponse(401, 'A valid access token is required')
  async list(@CurrentUser() user: AuthenticatedUser, @Query() query: ListFavouritesDto) {
    const { items, total } = await this.listFavourites.execute({ userId: user.userId, ...query });
    return { items, page: query.page, pageSize: query.pageSize, total };
  }
}
