import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  message?: string;
  error?: string;
  errors?: string[];
  status?: string;
  database?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let errorResponse: ErrorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
    };

    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();

      // Handle object responses (including validation errors and custom responses)
      if (isRecord(exceptionResponse)) {
        // Preserve the entire response object, adding our metadata
        errorResponse = {
          ...exceptionResponse,
          ...errorResponse,
        };
      } else {
        // Handle string responses
        errorResponse = {
          ...errorResponse,
          message:
            typeof exceptionResponse === 'string'
              ? exceptionResponse
              : 'Http Exception',
        };
      }
    } else {
      // Handle unknown errors
      if (process.env.NODE_ENV === 'production') {
        errorResponse = {
          ...errorResponse,
          message: 'Internal server error',
        };
      } else {
        errorResponse = {
          ...errorResponse,
          message: 'Internal server error',
          error:
            exception instanceof Error ? exception.message : 'Unknown error',
        };
      }
    }

    this.logger.error(
      `${request.method} ${request.url} - Status: ${status} - Message: ${errorResponse.message || 'Http Exception'}`,
    );

    response.status(status).json(errorResponse);
  }
}
