import Joi from 'joi';

// Only the fields the catalog uses; Data Dragon sends many more, hence the `unknown()`.

interface ChampionEntry {
  id: string;
  key: number;
  name: string;
  title: string;
  lore: string;
  partype: string;
  info: { difficulty: number };
  tags: string[];
  allytips: string[];
  enemytips: string[];
  stats: Record<string, number>;
  skins: { num: number; name: string; parentSkin?: number }[];
}

interface ItemEntry {
  name: string;
  gold: { total: number; purchasable: boolean };
  tags: string[];
  maps: Record<string, boolean>;
  from: number[];
  into: number[];
  inStore: boolean;
  consumed: boolean;
  requiredChampion?: string;
  requiredAlly?: string;
}

// Nothing is converted except the numbers that Data Dragon writes as text.
const options: Joi.ValidationOptions = { presence: 'required', convert: false };

const text = () => Joi.string().allow('');
const texts = () => Joi.array().items(text());
const numericText = () => Joi.number().integer().prefs({ convert: true });
const recordOf = (value: Joi.Schema, key: Joi.Schema = text()) => Joi.object().pattern(key, value);

// Versions and ids end up in URLs, hence the strict formats. Old entries of the list use other
// formats, so only the newest one is checked.
// Joi cannot type a tuple followed by anything, hence the assertion.
export const versionsSchema = Joi.array()
  .ordered(
    Joi.string()
      .pattern(/^\d+(\.\d+)+$/)
      .required(),
  )
  .items(Joi.any())
  .prefs(options) as Joi.ArraySchema<[string, ...unknown[]]>;

const championSchema = Joi.object<ChampionEntry>({
  id: Joi.string().pattern(/^[A-Za-z0-9]+$/),
  key: numericText(),
  name: Joi.string(),
  title: text(),
  lore: text(),
  partype: text(),
  info: Joi.object({ difficulty: Joi.number().integer() }).unknown(),
  tags: texts().min(1),
  allytips: texts(),
  enemytips: texts(),
  stats: recordOf(Joi.number()),
  // Entries with a parent are colour variants of another skin.
  skins: Joi.array().items(
    Joi.object({
      num: Joi.number().integer(),
      name: text(),
      parentSkin: Joi.number().optional(),
    }).unknown(),
  ),
}).unknown();

export const championsFileSchema = Joi.object<{ data: Record<string, ChampionEntry> }>({
  data: recordOf(championSchema),
})
  .unknown()
  .prefs(options);

const itemSchema = Joi.object<ItemEntry>({
  // Some unused entries have an empty name.
  name: text(),
  gold: Joi.object({ total: Joi.number().integer(), purchasable: Joi.boolean() }).unknown(),
  tags: texts(),
  maps: recordOf(Joi.boolean()),
  from: Joi.array().items(numericText()).default([]).optional(),
  into: Joi.array().items(numericText()).default([]).optional(),
  inStore: Joi.boolean().default(true).optional(),
  consumed: Joi.boolean().default(false).optional(),
  requiredChampion: text().optional(),
  requiredAlly: text().optional(),
}).unknown();

export const itemsFileSchema = Joi.object<{ data: Record<string, ItemEntry> }>({
  data: recordOf(itemSchema, Joi.string().pattern(/^\d+$/)),
})
  .unknown()
  .prefs(options);
