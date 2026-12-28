import { Controller, Delete, HttpCode, Param } from '@nestjs/common';
import { RemoveFavouriteChampionHandler } from '#champion/application/favourite-champion/remove-favourite-champion/remove-favourite-champion.handler';
import { RemoveFavouriteChampionCommand } from '#champion/application/favourite-champion/remove-favourite-champion/remove-favourite-champion.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { RemoveFavouriteChampionDocs } from './remove-favourite-champion.docs';

@Controller('users/me/favourite-champions/:id')
export class RemoveFavouriteChampionController {
  constructor(private readonly handler: RemoveFavouriteChampionHandler) {}

  @Delete()
  @HttpCode(204)
  @RemoveFavouriteChampionDocs()
  async removeFavouriteChampion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<void> {
    await this.handler.handle(
      new RemoveFavouriteChampionCommand(user.userId, id),
    );
  }
}
