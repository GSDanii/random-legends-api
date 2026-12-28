import { InvalidRiotIdException } from '#shared/domain/exception/player/invalid-riot-id.exception';

const GAME_NAME = /^[\p{L}\p{M}\p{N} ]{3,16}$/u;
const TAG_LINE = /^[\p{L}\p{M}\p{N}]{3,5}$/u;

export class RiotId {
  private constructor(
    readonly gameName: string,
    readonly tagLine: string,
  ) {}

  static create(gameName: string, tagLine: string): RiotId {
    const name = gameName.trim();
    if (!GAME_NAME.test(name) || !TAG_LINE.test(tagLine)) throw new InvalidRiotIdException();
    return new RiotId(name, tagLine);
  }
}
