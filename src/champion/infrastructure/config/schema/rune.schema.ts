import { EntitySchema } from 'typeorm';
import { Rune } from '#champion/domain/entity/rune.entity';

export const runeSchema = new EntitySchema<Rune>({
  name: 'Rune',
  target: Rune,
  tableName: 'runes',
  columns: {
    id: {
      type: 'integer',
      primary: true,
    },
    name: {
      type: 'text',
    },
    icon: {
      type: 'text',
    },
  },
});
