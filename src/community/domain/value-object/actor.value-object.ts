export interface Actor {
  readonly userId: string;
  readonly role: 'USER' | 'ADMIN';
}
