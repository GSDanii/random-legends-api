// Anything else cannot be an id, and PostgreSQL rejects it with an error.
export const isUuid = (value: string): boolean =>
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

export const isChampionKey = (value: string): boolean => /^[A-Za-z0-9]+$/.test(value);

/** Within the range of a PostgreSQL integer. */
export const isItemKey = (value: number): boolean =>
  Number.isInteger(value) && value > 0 && value <= 2_147_483_647;
