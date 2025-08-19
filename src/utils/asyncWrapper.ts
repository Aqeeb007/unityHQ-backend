import { Request, Response, NextFunction } from 'express';
import { ApiError } from './api_error';
import { ApiResponse } from './apiResponse';
import logger from '../logger/logger';

type AsyncFunction = (req: Request, res: Response, next: NextFunction) => Promise<void>;
type AsyncServiceFunction<T = unknown, A extends unknown[] = unknown[]> = (
    ...args: A
) => Promise<T>;

/**
 * AsyncWrapper utility class for handling async operations with consistent error handling
 */
export class AsyncWrapper {
    /**
     * Wraps an Express controller method with try-catch error handling
     * @param fn - The async controller function to wrap
     * @returns A wrapped function that handles errors automatically
     */
    static controller(fn: AsyncFunction) {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                await fn(req, res, next);
            } catch (error: unknown) {
                // Log the error with context
                logger.error(`Controller Error: ${error instanceof Error ? error.message : 'Unknown error'}`, {
                    filename: 'TryCatch.controller',
                    method: req.method,
                    url: req.originalUrl,
                    body: req.body as unknown,
                    params: req.params as unknown,
                    query: req.query as unknown,
                    error: error instanceof Error ? error.stack : error
                });

                // Pass the error to Express error handler
                next(error);
            }
        };
    }

    /**
     * Wraps a service method with try-catch error handling
     * @param fn - The async service function to wrap
     * @param context - Optional context for logging (e.g., service name, method name)
     * @returns A wrapped function that handles errors and throws ApiError
     */
    static service<T, A extends unknown[]>(fn: AsyncServiceFunction<T, A>, context?: string) {
        return async (...args: A): Promise<T> => {
            try {
                return await fn(...args);
            } catch (error: unknown) {
                const contextInfo = context || 'Service';

                // Log the error
                logger.error(`${contextInfo} Error: ${error instanceof Error ? error.message : 'Unknown error'}`, {
                    filename: 'TryCatch.service',
                    context: contextInfo,
                    args: args as unknown,
                    error: error instanceof Error ? error.stack : error
                });

                // If it's already an ApiError, rethrow it
                if (error instanceof ApiError) {
                    throw error;
                }

                // Convert database/service errors to ApiError
                if (error instanceof Error) {
                    // Handle specific database errors
                    if (error.message.includes('Unique constraint')) {
                        throw new ApiError(409, 'Resource already exists');
                    }
                    if (error.message.includes('Foreign key constraint')) {
                        throw new ApiError(400, 'Referenced resource does not exist');
                    }
                    if (error.message.includes('Record not found')) {
                        throw new ApiError(404, 'Resource not found');
                    }

                    // Generic error
                    throw new ApiError(500, `Service error: ${error.message}`);
                }

                // Unknown error type
                throw new ApiError(500, 'An unexpected error occurred');
            }
        };
    }

    /**
     * Wraps any async function with basic try-catch
     * @param fn - The async function to wrap
     * @param context - Optional context for logging
     * @returns A wrapped function that handles errors
     */
    static async execute<T>(fn: () => Promise<T>, context?: string): Promise<T> {
        try {
            return await fn();
        } catch (error: unknown) {
            const contextInfo = context || 'Async Operation';

            logger.error(`${contextInfo} Error: ${error instanceof Error ? error.message : 'Unknown error'}`, {
                filename: 'TryCatch.execute',
                context: contextInfo,
                error: error instanceof Error ? error.stack : error
            });

            if (error instanceof ApiError) {
                throw error;
            }

            throw new ApiError(500, `${contextInfo} failed`);
        }
    }

    /**
     * Helper method to send success response
     * @param res - Express response object
     * @param statusCode - HTTP status code
     * @param data - Response data
     * @param message - Success message
     */
    static sendSuccess(
        res: Response,
        statusCode: number = 200,
        data: unknown = null,
        message: string = 'Success'
    ) {
        return res.status(statusCode).json(new ApiResponse(statusCode, data, message));
    }

    /**
     * Helper method to create and throw an ApiError
     * @param statusCode - HTTP status code
     * @param message - Error message
     */
    static throwError(statusCode: number, message: string): never {
        throw new ApiError(statusCode, message);
    }
}

export default AsyncWrapper;
