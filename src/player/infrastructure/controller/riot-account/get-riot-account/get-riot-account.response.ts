import { ApiProperty } from '@nestjs/swagger';
import { RiotPlatform } from '#player/domain/enum/riot-platform.enum';

export class RiotAccountResponse {
  @ApiProperty()
  declare readonly gameName: string;

  @ApiProperty()
  declare readonly tagLine: string;

  @ApiProperty({ enum: RiotPlatform })
  declare readonly platform: RiotPlatform;

  @ApiProperty({ format: 'date-time' })
  declare readonly linkedAt: string;
}
