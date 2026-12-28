import { applyDecorators } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { UserResponse } from '#user/infrastructure/controller/user/user.response';
import { ApiProblemResponse } from '#shared/infrastructure/http/problem-details';

export const RegisterUserDocs = () =>
  applyDecorators(
    ApiTags('auth'),
    ApiCreatedResponse({
      description: 'The new user',
      type: UserResponse,
    }),
    ApiProblemResponse(400, 'The request or one of its fields is not valid'),
    ApiProblemResponse(409, 'The email or the username is already in use'),
    ApiProblemResponse(429, 'Too many requests'),
  );
