export function parseBoundedText(input: string, min: number, max: number): string | undefined {
  const text = input.trim();
  const { length } = Array.from(text);
  return length >= min && length <= max && !text.includes('\u0000') ? text : undefined;
}
