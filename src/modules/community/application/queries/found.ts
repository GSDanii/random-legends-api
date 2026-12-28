/** Foreign keys make a missing entry impossible, so there is no value to make up. */
export function found<K, V>(entries: ReadonlyMap<K, V>, key: K): V {
  const entry = entries.get(key);
  if (entry === undefined) throw new Error(`A row refers to ${String(key)}, which is missing`);
  return entry;
}
