/** What other modules can ask about users. Nothing private belongs here. */
export interface UserDirectory {
  /** Usernames by user id. Unknown ids are left out. */
  usernames(ids: readonly string[]): Promise<ReadonlyMap<string, string>>;
}

export const USER_DIRECTORY = Symbol('UserDirectory');
