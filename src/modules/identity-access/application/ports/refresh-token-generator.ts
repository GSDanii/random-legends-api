export interface RefreshTokenGenerator {
  generate(): { token: string; hash: string };
  hash(token: string): string;
}
