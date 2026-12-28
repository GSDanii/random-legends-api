import { ApiProperty } from '@nestjs/swagger';
import type { AuthTokens } from '#user/application/auth/auth-tokens';

export class TokensResponse {
  @ApiProperty()
  declare readonly accessToken: string;

  @ApiProperty()
  declare readonly refreshToken: string;

  @ApiProperty({
    type: String,
    enum: ['Bearer'],
  })
  declare readonly tokenType: 'Bearer';

  @ApiProperty({ type: 'integer' })
  declare readonly expiresIn: number;
}

export function toTokensResponse({
  accessToken,
  refreshToken,
  expiresIn,
}: AuthTokens): TokensResponse {
  return { accessToken, refreshToken, tokenType: 'Bearer', expiresIn };
}
