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
import { ZodValidationException } from 'nestjs-zod';
import { z, ZodError } from 'zod';
import type { AppErrorKind } from '../building-blocks/domain/app-error';
import { AppErrorException } from './app-error.exception';
import { PROBLEM_CONTENT_TYPE, problem, type ProblemDetails } from './problem-details';

const STATUS_BY_KIND: Record<AppErrorKind, HttpStatus> = {
  validation: HttpStatus.BAD_REQUEST,
  unauthorized: HttpStatus.UNAUTHORIZED,
  forbidden: HttpStatus.FORBIDDEN,
  'not-found': HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
  unavailable: HttpStatus.SERVICE_UNAVAILABLE,
};

// Errors raised by Express middleware, such as the body parser.
const clientErrorSchema = z.object({ status: z.number().int().min(400).max(499) });

/** "Not Found" becomes "not_found". */
const codeFor = (status: number): string =>
  (STATUS_CODES[status] ?? 'Error').toLowerCase().replaceAll(/[^a-z]+/g, '_');

const fromStatus = (status: number): ProblemDetails =>
  problem(status, codeFor(status), STATUS_CODES[status] ?? 'Error');

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const body = this.toProblem(exception);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(body.status)
      .type(PROBLEM_CONTENT_TYPE)
      .json(body);
  }

  // Apart from AppError, exception messages are not forwarded: they can echo parts of the request.
  private toProblem(exception: unknown): ProblemDetails {
    if (exception instanceof ZodValidationException) {
      return this.validationProblem(exception.getZodError());
    }
    if (exception instanceof AppErrorException) {
      const status = STATUS_BY_KIND[exception.error.kind];
      return problem(status, exception.error.code, exception.error.message);
    }
    if (exception instanceof HttpException) return fromStatus(exception.getStatus());

    const clientError = clientErrorSchema.safeParse(exception);
    if (clientError.success) return fromStatus(clientError.data.status);

    this.logger.error({ err: exception }, 'Unhandled error');
    return fromStatus(HttpStatus.INTERNAL_SERVER_ERROR);
  }

  private validationProblem(error: unknown): ProblemDetails {
    const errors =
      error instanceof ZodError
        ? error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }))
        : undefined;
    return problem(HttpStatus.BAD_REQUEST, 'validation_failed', 'The request is not valid', errors);
  }
}
