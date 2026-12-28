import { STATUS_CODES } from 'node:http';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApplicationException } from '#shared/domain/exception/application.exception';
import { BadRequestException } from '#shared/domain/exception/bad-request.exception';
import { ConflictException } from '#shared/domain/exception/conflict.exception';
import { ForbiddenException } from '#shared/domain/exception/forbidden.exception';
import { InvalidRequestException } from '#shared/domain/exception/invalid-request.exception';
import { NotFoundException } from '#shared/domain/exception/not-found.exception';
import { RiotUnavailableException } from '#shared/domain/exception/riot/riot-unavailable.exception';
import { ServiceUnavailableException } from '#shared/domain/exception/service-unavailable.exception';
import { UnauthorizedException } from '#shared/domain/exception/unauthorized.exception';
import { UnauthenticatedException } from '#shared/domain/exception/user/unauthenticated.exception';
import {
  PROBLEM_CONTENT_TYPE,
  problem,
  type ProblemDetails,
} from '#shared/infrastructure/http/problem-details';
import { databaseViolation } from './database-violation';

function statusOf(exception: ApplicationException): HttpStatus {
  if (exception instanceof BadRequestException) return HttpStatus.BAD_REQUEST;
  if (exception instanceof ConflictException) return HttpStatus.CONFLICT;
  if (exception instanceof ForbiddenException) return HttpStatus.FORBIDDEN;
  if (exception instanceof NotFoundException) return HttpStatus.NOT_FOUND;
  if (exception instanceof UnauthorizedException) return HttpStatus.UNAUTHORIZED;
  if (exception instanceof ServiceUnavailableException) return HttpStatus.SERVICE_UNAVAILABLE;
  return HttpStatus.INTERNAL_SERVER_ERROR;
}

const fromException = (exception: ApplicationException): ProblemDetails =>
  problem(
    statusOf(exception),
    exception.code,
    exception.message,
    exception instanceof InvalidRequestException ? exception.errors : undefined,
  );

// Errors raised by Express middleware, such as the body parser, carry their status.
function clientStatusOf(error: unknown): number | null {
  if (typeof error !== 'object' || error === null || !('status' in error)) return null;
  const { status } = error;
  const isClientError = typeof status === 'number' && Number.isInteger(status);
  return isClientError && status >= 400 && status < 500 ? status : null;
}

/** "Not Found" becomes "not_found". */
const codeFor = (status: number): string =>
  (STATUS_CODES[status] ?? 'Error').toLowerCase().replaceAll(/[^a-z]+/g, '_');

const fromStatus = (status: number): ProblemDetails =>
  problem(status, codeFor(status), STATUS_CODES[status] ?? 'Error');

@Catch()
export class ApplicationExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApplicationExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const body = this.toProblem(exception);
    const response = host.switchToHttp().getResponse<Response>();
    if (exception instanceof RiotUnavailableException && exception.retryAfterSeconds) {
      response.setHeader('Retry-After', exception.retryAfterSeconds);
    }
    response.status(body.status).type(PROBLEM_CONTENT_TYPE).json(body);
  }

  // Apart from our own errors, exception messages are not forwarded: they can echo parts of the request.
  private toProblem(exception: unknown): ProblemDetails {
    if (exception instanceof ApplicationException) return fromException(exception);
    if (exception instanceof HttpException) return fromStatus(exception.getStatus());

    const clientStatus = clientStatusOf(exception);
    if (clientStatus !== null) return fromStatus(clientStatus);

    const violation = databaseViolation(exception);
    if (violation === 'user-gone') return fromException(new UnauthenticatedException());
    if (violation === 'conflict') {
      return problem(HttpStatus.CONFLICT, 'conflict', 'The request conflicts with another one');
    }

    this.logger.error({ err: exception }, 'Unhandled error');
    return fromStatus(HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
