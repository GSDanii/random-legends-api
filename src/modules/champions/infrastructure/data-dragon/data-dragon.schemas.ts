import { z } from 'zod';

// Only the fields the catalog uses; Data Dragon sends many more.

// Versions and ids end up in URLs, hence the strict formats. Old entries of the list use other
// formats, so only the newest one is checked.
export const versionsSchema = z.tuple([z.string().regex(/^\d+(\.\d+)+$/)], z.unknown());

const championSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9]+$/),
  key: z.coerce.number().int(),
  name: z.string().min(1),
  title: z.string(),
  lore: z.string(),
  partype: z.string(),
  info: z.object({ difficulty: z.number().int() }),
  tags: z.array(z.string()).min(1),
  allytips: z.array(z.string()),
  enemytips: z.array(z.string()),
  stats: z.record(z.string(), z.number()),
  // Entries with a parent are colour variants of another skin.
  skins: z.array(
    z.object({ num: z.number().int(), name: z.string(), parentSkin: z.number().optional() }),
  ),
});

export const championsFileSchema = z.object({ data: z.record(z.string(), championSchema) });

const itemSchema = z.object({
  // Some unused entries have an empty name.
  name: z.string(),
  gold: z.object({ total: z.number().int(), purchasable: z.boolean() }),
  tags: z.array(z.string()),
  maps: z.record(z.string(), z.boolean()),
  from: z.array(z.coerce.number().int()).default([]),
  into: z.array(z.coerce.number().int()).default([]),
  inStore: z.boolean().default(true),
  consumed: z.boolean().default(false),
  requiredChampion: z.string().optional(),
  requiredAlly: z.string().optional(),
});

export const itemsFileSchema = z.object({
  data: z.record(z.string().regex(/^\d+$/), itemSchema),
});
