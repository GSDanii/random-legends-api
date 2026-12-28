import { existsSync } from 'node:fs';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  JWT_SECRET: z.string().min(32),
  JWT_ISSUER: z.string().min(1).default('random-legends-api'),
  JWT_AUDIENCE: z.string().min(1).default('random-legends-api'),
  // Requests per minute and IP address on each of register, login and refresh.
  AUTH_RATE_LIMIT: z.coerce.number().int().min(1).default(10),
  DATA_DRAGON_URL: z
    .url({ protocol: /^https?$/ })
    .default('https://ddragon.leagueoflegends.com')
    // The source is public, and the URL shows up in image links and error messages.
    .refine((url) => {
      const parsed = URL.parse(url);
      return !parsed?.username && !parsed?.password;
    })
    .transform((url) => url.replace(/\/+$/, '')),
});

const syncEnvSchema = envSchema.pick({ DATABASE_URL: true, DATA_DRAGON_URL: true });

export type Env = z.infer<typeof envSchema>;
export type SyncEnv = z.infer<typeof syncEnvSchema>;

// Messages carry variable names only, never their values.
function parse<T>(schema: z.ZodType<T>, source: NodeJS.ProcessEnv): T {
  const result = schema.safeParse(source);
  if (result.success) return result.data;

  const problems = result.error.issues.map((issue) => {
    const name = issue.path.join('.');
    return source[name] === undefined ? `${name} is missing` : `${name} is invalid`;
  });
  throw new Error(`Invalid environment: ${problems.join(', ')}`);
}

function loadDotEnv(): void {
  if (existsSync('.env')) process.loadEnvFile();
}

export function parseEnv(source: NodeJS.ProcessEnv): Env {
  return parse(envSchema, source);
}

export function loadEnv(): Env {
  loadDotEnv();
  return parseEnv(process.env);
}

export function parseSyncEnv(source: NodeJS.ProcessEnv): SyncEnv {
  return parse(syncEnvSchema, source);
}

export function loadSyncEnv(): SyncEnv {
  loadDotEnv();
  return parseSyncEnv(process.env);
}

export function loadDatabaseUrl(): string {
  loadDotEnv();
  return parse(envSchema.pick({ DATABASE_URL: true }), process.env).DATABASE_URL;
}
