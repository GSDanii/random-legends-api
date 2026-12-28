import { existsSync } from 'node:fs';
import Joi from 'joi';

export interface Env {
  NODE_ENV: 'development' | 'test' | 'production';
  PORT: number;
  LOG_LEVEL: 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' | 'silent';
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_ISSUER: string;
  JWT_AUDIENCE: string;
  AUTH_RATE_LIMIT: number;
  DATA_DRAGON_URL: string;
  RIOT_API_KEY?: string;
  RIOT_API_URL: string;
  RIOT_RATE_LIMIT: number;
}

export type SyncEnv = Pick<Env, 'DATABASE_URL' | 'DATA_DRAGON_URL'>;

const url = (...scheme: string[]) => Joi.string().trim().uri({ scheme });

const keys = {
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development')
    .optional(),
  PORT: Joi.number().integer().min(1).max(65535).default(3000).optional(),
  LOG_LEVEL: Joi.string()
    .valid('fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent')
    .default('info')
    .optional(),
  DATABASE_URL: url('postgres', 'postgresql'),
  JWT_SECRET: Joi.string().min(32),
  JWT_ISSUER: Joi.string().default('random-legends-api').optional(),
  JWT_AUDIENCE: Joi.string().default('random-legends-api').optional(),
  // Requests per minute and IP address on each of register, login and refresh.
  AUTH_RATE_LIMIT: Joi.number().integer().min(1).default(10).optional(),
  DATA_DRAGON_URL: url('http', 'https')
    // The source is public, and the URL shows up in image links and error messages.
    .custom((value: string, helpers) => {
      const parsed = URL.parse(value);
      if (!parsed || parsed.username || parsed.password) return helpers.error('any.invalid');
      return value.replace(/\/+$/, '');
    })
    .default('https://ddragon.leagueoflegends.com')
    .optional(),
  // Without it the app starts and the endpoints that call Riot answer 503.
  RIOT_API_KEY: Joi.string().trim().empty('').optional(),
  // `{host}` stands for the platform or region of each request.
  RIOT_API_URL: Joi.string()
    .trim()
    .pattern(/^https?:\/\/\S*\{host\}\S*$/)
    .default('https://{host}.api.riotgames.com')
    .optional(),
  // Requests per minute and IP address on each route that calls Riot.
  RIOT_RATE_LIMIT: Joi.number().integer().min(1).default(30).optional(),
};

// The rest of the environment is none of the application's business.
const options: Joi.ValidationOptions = {
  abortEarly: false,
  presence: 'required',
  stripUnknown: true,
};

const envSchema = Joi.object<Env, true>(keys).prefs(options);
const syncEnvSchema = Joi.object<SyncEnv, true>({
  DATABASE_URL: keys.DATABASE_URL,
  DATA_DRAGON_URL: keys.DATA_DRAGON_URL,
}).prefs(options);
const databaseEnvSchema = Joi.object<Pick<Env, 'DATABASE_URL'>, true>({
  DATABASE_URL: keys.DATABASE_URL,
}).prefs(options);

// Messages carry variable names only, never their values.
function parse<T>(schema: Joi.ObjectSchema<T>, source: NodeJS.ProcessEnv): T {
  const result = schema.validate(source);
  if (!result.error) return result.value;

  const names = new Set(result.error.details.map((detail) => detail.path.join('.')));
  const problems = [...names].map((name) =>
    source[name] === undefined ? `${name} is missing` : `${name} is invalid`,
  );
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
  return parse(databaseEnvSchema, process.env).DATABASE_URL;
}
