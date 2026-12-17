import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { UnauthorizedActionError } from '../errors/unauthorized-action.error.js';
import {
  RestaurantClosedError,
  RestaurantNotFoundError,
} from '../../restaurants/restaurants.error.js';
import { DishNotFoundError } from '../../dishes/dishes.error.js';
import {
  CourierIdNotSuppliedError,
  OrderNotFoundError,
} from '../../orders/orders.error.js';
import { UserNotFoundError } from '../../users/users.error.js';
import { FileTypeNotAllowedError } from '../errors/file-type-not-allowed.error.js';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const { status, message } = this.translate(exception);

    if (status >= 500) {
      this.logger.error(exception);
    }

    res.status(status).json({
      statusCode: status,
      message,
      path: req.url,
      timestamp: new Date().toISOString(),
      requestId: req.headers['x-request-id'] ?? null,
    });
  }

  private translate(e: unknown): { status: number; message: unknown } {
    if (e instanceof HttpException) {
      const body = e.getResponse();
      return {
        status: e.getStatus(),
        message:
          typeof body === 'object' && body !== null && 'message' in body
            ? (body as { message: unknown }).message
            : e.message,
      };
    }

    if (e instanceof UnauthorizedActionError) {
      return { status: 403, message: e.message };
    }
    if (
      e instanceof RestaurantNotFoundError ||
      e instanceof DishNotFoundError ||
      e instanceof OrderNotFoundError ||
      e instanceof UserNotFoundError
    ) {
      return { status: 404, message: e.message };
    }

    if (e instanceof RestaurantClosedError) {
      return { status: 409, message: e.message };
    }

    if (e instanceof CourierIdNotSuppliedError) {
      return { status: 400, message: e.message };
    }

    if (e instanceof FileTypeNotAllowedError) {
      return { status: 422, message: e.message };
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
    };
  }
}
