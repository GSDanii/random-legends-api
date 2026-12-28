import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { cursorPageShape } from '#/http/cursor';
import { isChampionKey } from '#/modules/community/domain/identifiers';

export class ListPostsDto extends createZodDto(
  z.strictObject({
    championId: z.string().refine(isChampionKey, 'Must be a champion id').optional(),
    ...cursorPageShape,
  }),
) {}
