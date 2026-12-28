/** Who is asking, as the access token says. */
export interface Actor {
  readonly userId: string;
  readonly role: 'USER' | 'ADMIN';
}
