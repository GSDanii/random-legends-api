import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { RiotAccountResponse } from '#player/infrastructure/controller/riot-account/get-riot-account/get-riot-account.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const GetRiotAccountDocs = () =>
  applyDecorators(
    ApiTags('player'),
    ApiBearerAuth(),
    ApiOkResponse({
      description: 'The linked account',
      type: RiotAccountResponse,
    }),
    ApiProblemResponse(401, 'A valid access token is required'),
    ApiProblemResponse(404, 'No Riot account is linked'),
  );
