import type { Clock } from '#/building-blocks/application/clock';

export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
