export interface PageCursor {
  readonly createdAt: Date;
  readonly id: string;
}

export interface CursorPage<T> {
  readonly items: T[];
  readonly next: PageCursor | null;
}

export function toCursorPage<T extends PageCursor>(rows: T[], limit: number): CursorPage<T> {
  const items = rows.slice(0, limit);
  const last = rows.length > limit ? items.at(-1) : undefined;
  return {
    items,
    next: last
      ? {
          createdAt: last.createdAt,
          id: last.id,
        }
      : null,
  };
}
