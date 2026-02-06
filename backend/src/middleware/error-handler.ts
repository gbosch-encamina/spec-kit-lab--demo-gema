import { Request, Response, NextFunction } from 'express';
import { DiceError, ValidationError, ParsingError, RollingError } from '../models/errors';

/**
 * Error response format
 */
interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}

/**
 * Centralized error handler middleware
 * Converts errors to consistent JSON responses
 */
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  const response: ErrorResponse = {
    error: err.name,
    message: err.message,
    statusCode: 500,
  };

  // Map error types to HTTP status codes
  if (err instanceof ValidationError) {
    response.statusCode = 400; // Bad Request
  } else if (err instanceof ParsingError) {
    response.statusCode = 400; // Bad Request
  } else if (err instanceof RollingError) {
    response.statusCode = 500; // Internal Server Error
  } else if (err instanceof DiceError) {
    response.statusCode = 500; // Internal Server Error
  }

  // Log error for debugging (in production, use proper logging)
  if (response.statusCode === 500) {
    console.error('Internal error:', err);
  }

  res.status(response.statusCode).json(response);
}
