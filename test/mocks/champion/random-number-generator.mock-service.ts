import type { RandomNumberGenerator } from '#champion/domain/service/random-number-generator.service';

export class RandomNumberGeneratorMockService implements RandomNumberGenerator {
  integerBelow = jest.fn();
}
