import { EntitySchema } from 'typeorm';
import type { Item } from '#/modules/champions/domain/item';

export type ItemRecord = Item & { available: boolean };

export const itemSchema = new EntitySchema<ItemRecord>({
  name: 'Item',
  tableName: 'items',
  columns: {
    id: { type: 'integer', primary: true },
    name: { type: 'text' },
    gold: { type: 'integer' },
    kind: { type: 'varchar', length: 9 },
    available: { type: 'boolean' },
  },
});
