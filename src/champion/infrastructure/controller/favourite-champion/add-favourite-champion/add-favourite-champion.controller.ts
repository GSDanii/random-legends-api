import { Controller, HttpCode, Param, Put } from '@nestjs/common';
import { AddFavouriteChampionHandler } from '#champion/application/favourite-champion/add-favourite-champion/add-favourite-champion.handler';
import { AddFavouriteChampionCommand } from '#champion/application/favourite-champion/add-favourite-champion/add-favourite-champion.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { AddFavouriteChampionDocs } from './add-favourite-champion.docs';

@Controller('users/me/favourite-champions/:id')
export class AddFavouriteChampionController {
  constructor(private readonly handler: AddFavouriteChampionHandler) {}

  @Put()
  @HttpCode(204)
  @AddFavouriteChampionDocs()
  async addFavouriteChampion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<void> {
    await this.handler.handle(new AddFavouriteChampionCommand(user.userId, id));
  }
}
