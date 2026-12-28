import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CHAMPION_TAGS } from '#/modules/champions/domain/champion';

export class RandomBuildDto extends createZodDto(
  z.strictObject({ tag: z.enum(CHAMPION_TAGS).optional() }),
) {}
