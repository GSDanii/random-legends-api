/** For keys that rows refer to: foreign keys make a missing entry impossible. */
export function getOrFail<K, V>(entries: ReadonlyMap<K, V>, key: K): V {
  const entry = entries.get(key);
  if (entry === undefined) throw new Error(`A row refers to ${String(key)}, which is missing`);
  return entry;
}
