import { Controller, Delete, HttpCode, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiNoContentResponse, ApiTags } from '@nestjs/swagger';
import { type AuthenticatedUser, CurrentUser } from '../../../../http/auth/current-user.decorator';
import { ApiProblemResponse } from '../../../../http/problem-details';
import { RemoveFavouriteHandler } from '../../application/commands/remove-favourite.handler';

@ApiTags('favourites')
@ApiBearerAuth()
@Controller('users/me/favourite-champions/:id')
export class RemoveFavouriteController {
  constructor(private readonly removeFavourite: RemoveFavouriteHandler) {}

  @Delete()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'The champion is not a favourite' })
  @ApiProblemResponse(401, 'A valid access token is required')
  async remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    await this.removeFavourite.execute({ userId: user.userId, championId: id });
  }
}
