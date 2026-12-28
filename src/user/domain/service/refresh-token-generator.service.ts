export abstract class RefreshTokenGenerator {
  abstract generate(): { token: string; hash: string };
  abstract hash(token: string): string;
}
