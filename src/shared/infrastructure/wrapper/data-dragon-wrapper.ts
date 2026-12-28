import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { isAxiosError, isCancel } from 'axios';
import type Joi from 'joi';
import { firstValueFrom } from 'rxjs';
import { DataDragonUnavailableException } from '#shared/domain/exception/champion/data-dragon-unavailable.exception';

const TIMEOUT_MS = 15_000;

/** Every request to Data Dragon goes through here. The base URL comes with the client. */
@Injectable()
export class DataDragonWrapper {
  private readonly logger = new Logger(DataDragonWrapper.name);

  constructor(private readonly http: HttpService) {}

  async get<T>(path: string, schema: Joi.AnySchema<T>): Promise<T> {
    const url = this.http.axiosRef.getUri({ url: path });

    let body: unknown;
    try {
      const response = await firstValueFrom(
        this.http.get<unknown>(path, {
          headers: { accept: 'application/json' },
          responseType: 'json',
          // The timeout option of axios only measures inactivity, so a slow answer could go on forever.
          signal: AbortSignal.timeout(TIMEOUT_MS),
          // Otherwise a body that is not JSON comes back as a string.
          transitional: { silentJSONParsing: false },
        }),
      );
      body = response.data;
    } catch (error) {
      throw this.failure(url, describe(error));
    }

    const parsed = schema.validate(body);
    if (!parsed.error) return parsed.value;
    const field = parsed.error.details[0]?.path.join('.');
    throw this.failure(url, `has an unexpected format at "${field}"`);
  }

  // Only the URL and the reason: what the provider sent stays out of the log.
  private failure(url: string, reason: string): DataDragonUnavailableException {
    this.logger.error(`${url} ${reason}`);
    return new DataDragonUnavailableException(`${url} ${reason}`);
  }
}

function describe(error: unknown): string {
  if (isCancel(error)) return 'could not be read in time';
  if (!isAxiosError(error)) return 'could not be read (unknown error)';
  const status = error.response?.status;
  if (status !== undefined && (status < 200 || status >= 300)) return `answered ${status}`;
  // The message of a parse error quotes the body.
  if (error.cause?.name === 'SyntaxError') return 'answered a body that is not JSON';
  // A refused connection can come without a message.
  return `could not be read (${error.message || error.code || 'unknown error'})`;
}
