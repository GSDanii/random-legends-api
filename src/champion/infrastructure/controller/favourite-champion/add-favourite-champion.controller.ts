import { Controller, HttpCode, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { AddFavouriteChampionHandler } from '#champion/application/favourite-champion/add-favourite-champion/add-favourite-champion.handler';
import { AddFavouriteChampionCommand } from '#champion/application/favourite-champion/add-favourite-champion/add-favourite-champion.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('favourites')
@ApiBearerAuth()
@Controller('users/me/favourite-champions/:id')
export class AddFavouriteChampionController {
  constructor(private readonly addFavourite: AddFavouriteChampionHandler) {}

  @Put()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The champion is a favourite' })
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(404, 'The champion does not exist')
  async add(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    await this.addFavourite.handle(new AddFavouriteChampionCommand(user.userId, id));
  }
}
