import type { HttpService } from '@nestjs/axios';
import { Logger } from '@nestjs/common';
import { isAxiosError, isCancel } from 'axios';
import type Joi from 'joi';
import { firstValueFrom } from 'rxjs';
import { RiotUnavailableException } from '#shared/domain/exception/riot/riot-unavailable.exception';

const TIMEOUT_MS = 5_000;
const DEFAULT_PAUSE_SECONDS = 10;
// A wrong header cannot stop the calls for longer.
const MAX_PAUSE_SECONDS = 600;

export interface RiotApi {
  /** With a `{host}` placeholder. */
  readonly url: string;
  readonly key?: string | undefined;
}

export interface RiotRequest {
  /** A platform or a region, such as `euw1` or `europe`. */
  readonly host: string;
  readonly path: string;
  /** The path with placeholders: the only one that is logged, as the real one carries player data. */
  readonly route: string;
}

/** Every request to the Riot API goes through here. */
export class RiotWrapper {
  private readonly logger = new Logger(RiotWrapper.name);
  private readonly pausedUntil = new Map<string, number>();

  constructor(
    private readonly http: HttpService,
    private readonly api: RiotApi,
  ) {}

  /** Null when Riot answers that there is no such thing. */
  async get<T>(request: RiotRequest, schema: Joi.AnySchema<T>): Promise<T | null> {
    const response = await this.send(request, 1);
    if (!response) return null;

    const parsed = schema.validate(response.body);
    if (!parsed.error) return parsed.value;
    const field = parsed.error.details[0]?.path.join('.');
    throw this.failure(request.route, `has an unexpected format at "${field}"`);
  }

  private async send(request: RiotRequest, retries: number): Promise<{ body: unknown } | null> {
    const { host, path, route } = request;
    const { url, key } = this.api;
    if (!key) throw new RiotUnavailableException();
    this.assertNotPaused(host);

    try {
      const response = await firstValueFrom(
        this.http.get<unknown>(url.replace('{host}', host) + path, {
          headers: { accept: 'application/json', 'x-riot-token': key },
          responseType: 'json',
          // A redirect would carry the key along.
          maxRedirects: 0,
          // The timeout option of axios only measures inactivity, so a slow answer could go on forever.
          signal: AbortSignal.timeout(TIMEOUT_MS),
          // Otherwise a body that is not JSON comes back as a string.
          transitional: { silentJSONParsing: false },
        }),
      );
      return { body: response.data };
    } catch (error) {
      const response = isAxiosError(error) ? error.response : undefined;
      if (response?.status === 404) return null;
      if (response?.status === 429) {
        throw this.pause(request, response.headers['retry-after']);
      }
      if (response?.status === 401 || response?.status === 403) {
        throw this.failure(route, 'was not answered: the API key was rejected');
      }
      // Only a network failure or an error of Riot can go better the second time.
      if (retries > 0 && (!response || response.status >= 500)) {
        return this.send(request, retries - 1);
      }
      throw this.failure(route, describe(error));
    }
  }

  private assertNotPaused(host: string): void {
    const remainingMs = (this.pausedUntil.get(host) ?? 0) - Date.now();
    if (remainingMs > 0) throw new RiotUnavailableException(Math.ceil(remainingMs / 1000));
  }

  // Calling again before Riot says so only makes the limit last longer.
  private pause({ host, route }: RiotRequest, retryAfter: unknown): RiotUnavailableException {
    const asked = Number(retryAfter);
    const seconds =
      asked > 0 ? Math.min(Math.ceil(asked), MAX_PAUSE_SECONDS) : DEFAULT_PAUSE_SECONDS;
    // Of several refusals in flight, the longest one counts.
    const until = Math.max(this.pausedUntil.get(host) ?? 0, Date.now() + seconds * 1000);
    this.pausedUntil.set(host, until);
    this.logger.warn(`${route} answered 429: no more calls to ${host} for ${seconds} seconds`);
    return new RiotUnavailableException(seconds);
  }

  private failure(route: string, reason: string): RiotUnavailableException {
    this.logger.error(`${route} ${reason}`);
    return new RiotUnavailableException();
  }
}

// The messages of axios are left out: they can carry the URL.
function describe(error: unknown): string {
  if (isCancel(error)) return 'could not be read in time';
  if (!isAxiosError(error)) return 'could not be read (unknown error)';
  const status = error.response?.status;
  if (status !== undefined && (status < 200 || status >= 300)) return `answered ${status}`;
  if (error.cause?.name === 'SyntaxError') return 'answered a body that is not JSON';
  return `could not be read (${error.code ?? 'unknown error'})`;
}
