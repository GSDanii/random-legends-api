import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { type AxiosError, isAxiosError, isCancel } from 'axios';
import type Joi from 'joi';
import { firstValueFrom } from 'rxjs';
import { DataDragonUnavailableException } from '#shared/domain/exception/champion/data-dragon-unavailable.exception';
import type { Json } from '#shared/infrastructure/http/json';

const TIMEOUT_MS = 15_000;

@Injectable()
export class DataDragonWrapper {
  private readonly logger = new Logger(DataDragonWrapper.name);

  constructor(private readonly http: HttpService) {}

  async get<T>(path: string, schema: Joi.AnySchema<T>): Promise<T> {
    const url = this.http.axiosRef.getUri({ url: path });

    let body: Json;
    try {
      const response = await firstValueFrom(
        this.http.get<Json>(path, {
          headers: { accept: 'application/json' },
          responseType: 'json',
          // The timeout option of axios only measures inactivity, so a slow answer could go on forever.
          signal: AbortSignal.timeout(TIMEOUT_MS),
          transitional: { silentJSONParsing: false },
        }),
      );
      body = response.data;
    } catch (error) {
      throw this.toUnavailableException(
        url,
        failureReason(isAxiosError(error) ? error : undefined),
      );
    }

    const parsed = schema.validate(body);
    if (!parsed.error) return parsed.value;
    const field = parsed.error.details[0]?.path.join('.');
    throw this.toUnavailableException(url, `has an unexpected format at "${field}"`);
  }

  private toUnavailableException(url: string, reason: string): DataDragonUnavailableException {
    this.logger.error(`${url} ${reason}`);
    return new DataDragonUnavailableException(`${url} ${reason}`);
  }
}

function failureReason(error: AxiosError | undefined): string {
  if (!error) return 'could not be read (unknown error)';
  if (isCancel(error)) return 'could not be read in time';
  const status = error.response?.status;
  if (status !== undefined && (status < 200 || status >= 300)) return `answered ${status}`;
  // The message of a parse error quotes the body.
  if (error.cause?.name === 'SyntaxError') return 'answered a body that is not JSON';
  return `could not be read (${error.message || error.code || 'unknown error'})`;
}
