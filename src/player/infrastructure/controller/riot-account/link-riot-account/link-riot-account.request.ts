import { ApiProperty } from '@nestjs/swagger';
import { RiotPlatform } from '#player/domain/enum/riot-platform.enum';

export class LinkRiotAccountRequest {
  @ApiProperty({ example: 'Hide on bush' })
  declare readonly gameName: string;

  @ApiProperty({ example: 'KR1' })
  declare readonly tagLine: string;

  @ApiProperty({ enum: RiotPlatform })
  declare readonly platform: RiotPlatform;
}
