import { Controller, HttpCode, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { type AuthenticatedUser, CurrentUser } from '#/http/auth/current-user.decorator';
import { ApiProblemResponse } from '#/http/problem-details';
import { AddFavouriteHandler } from '#/modules/champions/application/commands/add-favourite.handler';

@ApiTags('favourites')
@ApiBearerAuth()
@Controller('users/me/favourite-champions/:id')
export class AddFavouriteController {
  constructor(private readonly addFavourite: AddFavouriteHandler) {}

  @Put()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The champion is a favourite' })
  @ApiProblemResponse(401, 'A valid access token is required')
  @ApiProblemResponse(404, 'The champion does not exist')
  async add(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    await this.addFavourite.execute({ userId: user.userId, championId: id });
  }
}
