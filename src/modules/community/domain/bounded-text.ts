/** The trimmed text, unless it cannot be stored or its length is out of bounds. */
export function boundedText(input: string, min: number, max: number): string | undefined {
  const text = input.trim();
  // Counted in code points, so an emoji is one character.
  const { length } = Array.from(text);
  // PostgreSQL text cannot hold a null character.
  return length >= min && length <= max && !text.includes('\u0000') ? text : undefined;
}
