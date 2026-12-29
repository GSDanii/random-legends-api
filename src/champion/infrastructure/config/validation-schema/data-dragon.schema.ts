import Joi from 'joi';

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

interface SpellEntry {
  key: number;
  name: string;
  image: { full: string };
}

interface RuneEntry {
  id: number;
  name: string;
  icon: string;
}

interface RuneStyleEntry extends RuneEntry {
  slots: { runes: RuneEntry[] }[];
}

const options: Joi.ValidationOptions = {
  presence: 'required',
  convert: false,
};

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
  .items(Joi.string())
  .prefs(options) as Joi.ArraySchema<[string, ...string[]]>;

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
  name: text(),
  gold: Joi.object({
    total: Joi.number().integer(),
    purchasable: Joi.boolean(),
  }).unknown(),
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

export const spellsFileSchema = Joi.object<{ data: Record<string, SpellEntry> }>({
  data: recordOf(
    Joi.object({
      key: numericText(),
      name: Joi.string(),
      image: Joi.object({ full: Joi.string().pattern(/^\w+\.png$/) }).unknown(),
    }).unknown(),
  ),
})
  .unknown()
  .prefs(options);

const runeKeys = {
  id: Joi.number().integer(),
  name: Joi.string(),
  icon: Joi.string().pattern(/^perk-images(\/[\w-]+)+\.png$/),
};

export const runeStylesFileSchema = Joi.array()
  .items(
    Joi.object<RuneStyleEntry>({
      ...runeKeys,
      slots: Joi.array().items(
        Joi.object({ runes: Joi.array().items(Joi.object(runeKeys).unknown()) }).unknown(),
      ),
    }).unknown(),
  )
  .prefs(options);
