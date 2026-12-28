export async function runCommand(name: string, main: () => Promise<void>): Promise<void> {
  try {
    await main();
  } catch (error) {
    const reason = error instanceof Error ? describe(error) : 'unknown error';
    process.stderr.write(`${name} failed: ${reason}
`);
    process.exitCode = 1;
  }
}

function describe(error: Error): string {
  if (error instanceof AggregateError) return error.errors.map(describe).join(', ');
  return error.message || error.name;
}
