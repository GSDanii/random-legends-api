import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CHAMPION_TAGS } from '#/modules/champions/domain/champion';
import { paginationShape } from './pagination';

export class ListChampionsDto extends createZodDto(
  z.strictObject({
    tag: z.enum(CHAMPION_TAGS).optional(),
    search: z
      .string()
      .max(50)
      // PostgreSQL text cannot hold a null character.
      .refine((value) => !value.includes('\u0000'), 'Must not contain null characters')
      .optional(),
    ...paginationShape,
  }),
) {}
