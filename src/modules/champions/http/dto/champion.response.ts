import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { LEGENDARY_ITEMS_PER_BUILD } from '#/modules/champions/domain/random-build';

const summarySchema = z.object({
  id: z.string(),
  name: z.string(),
  title: z.string(),
  tags: z.array(z.string()),
  imageUrl: z.url(),
});

const itemSchema = z.object({
  id: z.int(),
  name: z.string(),
  gold: z.int(),
  imageUrl: z.url(),
});

export class RandomBuildResponse extends createZodDto(
  z.object({
    champion: summarySchema,
    boots: itemSchema,
    items: z.array(itemSchema).length(LEGENDARY_ITEMS_PER_BUILD),
  }),
) {}

export class ChampionPageResponse extends createZodDto(
  z.object({
    items: z.array(summarySchema),
    page: z.int(),
    pageSize: z.int(),
    total: z.int(),
  }),
) {}

export class ChampionResponse extends createZodDto(
  summarySchema.extend({
    lore: z.string(),
    resource: z.string(),
    difficulty: z.int(),
    allyTips: z.array(z.string()),
    enemyTips: z.array(z.string()),
    stats: z.record(z.string(), z.number()),
    skins: z.array(z.object({ num: z.int(), name: z.string(), splashUrl: z.url() })),
  }),
) {}
