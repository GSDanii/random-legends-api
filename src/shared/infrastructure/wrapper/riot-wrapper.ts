import type { HttpService } from '@nestjs/axios';
import { Logger } from '@nestjs/common';
import { type AxiosError, isAxiosError, isCancel } from 'axios';
import type Joi from 'joi';
import { firstValueFrom } from 'rxjs';
import { RiotUnavailableException } from '#shared/domain/exception/riot/riot-unavailable.exception';
import type { Json } from '#shared/infrastructure/http/json';

const TIMEOUT_MS = 5_000;
const DEFAULT_PAUSE_SECONDS = 10;
const MAX_PAUSE_SECONDS = 600;

export interface RiotApi {
  readonly url: string;
  readonly key?: string | undefined;
}

export interface RiotRequest {
  readonly host: string;
  readonly path: string;
  readonly route: string;
}

export class RiotWrapper {
  private readonly logger = new Logger(RiotWrapper.name);
  private readonly pausedUntil = new Map<string, number>();

  constructor(
    private readonly http: HttpService,
    private readonly api: RiotApi,
  ) {}

  async get<T>(request: RiotRequest, schema: Joi.AnySchema<T>): Promise<T | null> {
    const response = await this.send(request, 1);
    if (!response) return null;

    const parsed = schema.validate(response.body);
    if (!parsed.error) return parsed.value;
    const field = parsed.error.details[0]?.path.join('.');
    throw this.toUnavailableException(request.route, `has an unexpected format at "${field}"`);
  }

  private async send(request: RiotRequest, retries: number): Promise<{ body: Json } | null> {
    const { host, path, route } = request;
    const { url, key } = this.api;
    if (!key) throw new RiotUnavailableException();
    this.assertNotPaused(host);

    try {
      const response = await firstValueFrom(
        this.http.get<Json>(url.replace('{host}', host) + path, {
          headers: {
            accept: 'application/json',
            'x-riot-token': key,
          },
          responseType: 'json',
          // A redirect would carry the key along.
          maxRedirects: 0,
          // The timeout option of axios only measures inactivity, so a slow answer could go on forever.
          signal: AbortSignal.timeout(TIMEOUT_MS),
          transitional: { silentJSONParsing: false },
        }),
      );
      return { body: response.data };
    } catch (error) {
      const failure = isAxiosError(error) ? error : undefined;
      const response = failure?.response;
      if (response?.status === 404) return null;
      if (response?.status === 429) {
        throw this.pause(request, Number(response.headers['retry-after']));
      }
      if (response?.status === 401 || response?.status === 403) {
        throw this.toUnavailableException(route, 'was not answered: the API key was rejected');
      }
      if (retries > 0 && (!response || response.status >= 500)) {
        return await this.send(request, retries - 1);
      }
      throw this.toUnavailableException(route, failureReason(failure));
    }
  }

  private assertNotPaused(host: string): void {
    const remainingMs = (this.pausedUntil.get(host) ?? 0) - Date.now();
    if (remainingMs > 0) throw new RiotUnavailableException(Math.ceil(remainingMs / 1000));
  }

  private pause({ host, route }: RiotRequest, retryAfter: number): RiotUnavailableException {
    const seconds =
      retryAfter > 0 ? Math.min(Math.ceil(retryAfter), MAX_PAUSE_SECONDS) : DEFAULT_PAUSE_SECONDS;
    const until = Math.max(this.pausedUntil.get(host) ?? 0, Date.now() + seconds * 1000);
    this.pausedUntil.set(host, until);
    this.logger.warn(`${route} answered 429: no more calls to ${host} for ${seconds} seconds`);
    return new RiotUnavailableException(seconds);
  }

  private toUnavailableException(route: string, reason: string): RiotUnavailableException {
    this.logger.error(`${route} ${reason}`);
    return new RiotUnavailableException();
  }
}

// The messages of axios are left out: they can carry the URL.
function failureReason(error: AxiosError | undefined): string {
  if (!error) return 'could not be read (unknown error)';
  if (isCancel(error)) return 'could not be read in time';
  const status = error.response?.status;
  if (status !== undefined && (status < 200 || status >= 300)) return `answered ${status}`;
  if (error.cause?.name === 'SyntaxError') return 'answered a body that is not JSON';
  return `could not be read (${error.code ?? 'unknown error'})`;
}
