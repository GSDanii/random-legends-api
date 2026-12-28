// Anything else cannot be an id, and PostgreSQL rejects it with an error.
export const isUuid = (value: string): boolean =>
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
