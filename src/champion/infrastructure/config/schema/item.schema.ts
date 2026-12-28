import { EntitySchema } from 'typeorm';
import { Item } from '#champion/domain/entity/item.entity';

export const itemSchema = new EntitySchema<Item>({
  name: 'Item',
  target: Item,
  tableName: 'items',
  columns: {
    id: {
      type: 'integer',
      primary: true,
    },
    name: {
      type: 'text',
    },
    gold: {
      type: 'integer',
    },
    kind: {
      type: 'varchar',
      length: 9,
    },
    available: {
      type: 'boolean',
    },
  },
});
