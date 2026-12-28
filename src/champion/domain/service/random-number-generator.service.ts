export abstract class RandomNumberGenerator {
  /** An integer from 0 up to, but not including, max, all of them equally likely. */
  abstract below(max: number): number;
}
