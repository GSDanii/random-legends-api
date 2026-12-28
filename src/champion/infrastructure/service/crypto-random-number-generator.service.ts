import { randomInt } from 'node:crypto';
import { RandomNumberGenerator } from '#champion/domain/service/random-number-generator.service';

export class CryptoRandomNumberGenerator extends RandomNumberGenerator {
  below(max: number): number {
    return randomInt(max);
  }
}
