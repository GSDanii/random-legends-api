/** Where a page of a list ordered by creation date and id ends. */
export interface PageCursor {
  readonly createdAt: Date;
  readonly id: string;
}

export interface CursorPage<T> {
  readonly items: T[];
  /** Null on the last page. */
  readonly next: PageCursor | null;
}

/** Builds a page from up to `limit + 1` rows: the extra one only tells that there are more. */
export function cursorPage<T extends PageCursor>(rows: T[], limit: number): CursorPage<T> {
  const items = rows.slice(0, limit);
  const last = rows.length > limit ? items.at(-1) : undefined;
  return { items, next: last ? { createdAt: last.createdAt, id: last.id } : null };
}
