import type { MigrationInterface } from 'typeorm';
import { CreateIdentityAccess1798416000000 } from './1798416000000-create-identity-access';
import { CreateChampions1798420000000 } from './1798420000000-create-champions';
import { CreateCommunity1798430000000 } from './1798430000000-create-community';
import { CreatePlayer1798440000000 } from './1798440000000-create-player';
import { CreateSpellsAndRunes1798450000000 } from './1798450000000-create-spells-and-runes';
import { DropPlayerMatches1798460000000 } from './1798460000000-drop-player-matches';

export const migrations: (new () => MigrationInterface)[] = [
  CreateIdentityAccess1798416000000,
  CreateChampions1798420000000,
  CreateCommunity1798430000000,
  CreatePlayer1798440000000,
  CreateSpellsAndRunes1798450000000,
  DropPlayerMatches1798460000000,
];
