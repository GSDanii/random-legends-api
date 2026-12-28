export interface AuthorDirectory {
  /** Usernames by user id. */
  usernames(ids: readonly string[]): Promise<ReadonlyMap<string, string>>;
}
