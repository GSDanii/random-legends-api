import { randomInt } from 'node:crypto';
import type { RandomNumberGenerator } from '#champion/domain/service/random-number-generator.service';

export class CryptoRandomNumberGenerator implements RandomNumberGenerator {
  integerBelow(max: number): number {
    return randomInt(max);
  }
}
