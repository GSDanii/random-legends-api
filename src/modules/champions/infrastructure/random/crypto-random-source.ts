import { randomInt } from 'node:crypto';
import type { RandomSource } from '#/modules/champions/domain/random-source';

export class CryptoRandomSource implements RandomSource {
  below(max: number): number {
    return randomInt(max);
  }
}
