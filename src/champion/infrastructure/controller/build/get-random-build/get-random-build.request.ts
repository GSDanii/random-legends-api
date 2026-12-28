import { ApiPropertyOptional } from '@nestjs/swagger';
import { ChampionTag } from '#champion/domain/enum/champion-tag.enum';

export class GetRandomBuildRequest {
  @ApiPropertyOptional({ enum: ChampionTag })
  declare readonly tag?: ChampionTag | undefined;
}
