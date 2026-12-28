import { Controller, Delete, HttpCode, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { RemoveFavouriteChampionHandler } from '#champion/application/favourite-champion/remove-favourite-champion/remove-favourite-champion.handler';
import { RemoveFavouriteChampionCommand } from '#champion/application/favourite-champion/remove-favourite-champion/remove-favourite-champion.command';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '#shared/infrastructure/decorators/current-user.decorator';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

@ApiTags('favourites')
@ApiBearerAuth()
@Controller('users/me/favourite-champions/:id')
export class RemoveFavouriteChampionController {
  constructor(private readonly removeFavourite: RemoveFavouriteChampionHandler) {}

  @Delete()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The champion is not a favourite' })
  @ApiProblemResponse(401, 'A valid access token is required')
  async remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    await this.removeFavourite.handle(new RemoveFavouriteChampionCommand(user.userId, id));
  }
}
