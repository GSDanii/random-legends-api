export interface RandomSource {
  /** An integer from 0 up to, but not including, max, all of them equally likely. */
  below(max: number): number;
}
