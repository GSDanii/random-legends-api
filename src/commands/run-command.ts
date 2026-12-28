export async function runCommand(name: string, main: () => Promise<void>): Promise<void> {
  try {
    await main();
  } catch (error) {
    const reason = error instanceof Error ? errorMessage(error) : 'unknown error';
    process.stderr.write(`${name} failed: ${reason}
`);
    process.exitCode = 1;
  }
}

function errorMessage(error: Error): string {
  if (error instanceof AggregateError) return error.errors.map(errorMessage).join(', ');
  return error.message || error.name;
}
