import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';
import { DomainException } from '../exceptions/domain.exception';
import type { ApiErrorResponse } from '../types/api-response.type';
import type { RequestWithContext } from '../types/http-request.type';

interface HttpExceptionBody {
  message?: string | string[];
  error?: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<RequestWithContext>();
    const response = ctx.getResponse<Response>();

    const requestId = request.requestId ?? 'unknown';
    const path = request.originalUrl ?? request.url;
    const timestamp = new Date().toISOString();

    const mapped = this.mapException(exception, requestId, path);

    const payload: ApiErrorResponse = {
      statusCode: mapped.statusCode,
      errorCode: mapped.errorCode,
      message: mapped.message,
      ...(mapped.details ? { details: mapped.details } : {}),
      timestamp,
      path,
      requestId,
    };

    response.status(mapped.statusCode).json(payload);
  }

  private mapException(
    exception: unknown,
    requestId: string,
    path: string,
  ): {
    statusCode: number;
    errorCode: string;
    message: string;
    details?: string[] | Record<string, unknown>;
  } {
    if (exception instanceof DomainException) {
      return {
        statusCode: exception.httpStatus,
        errorCode: exception.code,
        message: exception.message,
        details: exception.details,
      };
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        return {
          statusCode,
          errorCode: this.statusToErrorCode(statusCode),
          message: exceptionResponse,
        };
      }

      const body = exceptionResponse as HttpExceptionBody;
      if (Array.isArray(body.message)) {
        return {
          statusCode,
          errorCode:
            statusCode === HttpStatus.BAD_REQUEST
              ? 'VALIDATION_ERROR'
              : this.statusToErrorCode(statusCode),
          message: 'Validation failed for one or more fields.',
          details: body.message,
        };
      }

      return {
        statusCode,
        errorCode: this.statusToErrorCode(statusCode),
        message: body.message ?? exception.message,
      };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.mapPrismaError(exception);
    }

    const errorMessage = exception instanceof Error ? exception.message : 'Unknown error';
    const errorStack = exception instanceof Error ? exception.stack : undefined;
    this.logger.error(`[${requestId}] Unhandled error on ${path}: ${errorMessage}`, errorStack);

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorCode: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected internal error occurred.',
    };
  }

  private mapPrismaError(error: Prisma.PrismaClientKnownRequestError): {
    statusCode: number;
    errorCode: string;
    message: string;
  } {
    switch (error.code) {
      case 'P2002':
        return {
          statusCode: HttpStatus.CONFLICT,
          errorCode: 'UNIQUE_CONSTRAINT_VIOLATION',
          message: 'A record with the provided unique value already exists.',
        };
      case 'P2025':
        return {
          statusCode: HttpStatus.NOT_FOUND,
          errorCode: 'ENTITY_NOT_FOUND',
          message: 'The requested record does not exist.',
        };
      case 'P2003':
        return {
          statusCode: HttpStatus.CONFLICT,
          errorCode: 'REFERENTIAL_INTEGRITY_VIOLATION',
          message: 'The operation violates a data relationship constraint.',
        };
      default:
        this.logger.error(`Unhandled Prisma error code: ${error.code}`);
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          errorCode: 'DATABASE_ERROR',
          message: 'A database error occurred while processing the request.',
        };
    }
  }

  private statusToErrorCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'RATE_LIMIT_EXCEEDED';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'SERVICE_UNAVAILABLE';
      default:
        return 'HTTP_ERROR';
    }
  }
}
