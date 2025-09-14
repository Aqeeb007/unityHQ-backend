import { NextFunction, Request, Response } from 'express';
import config from '../config/config';
import { ApiError } from '../utils/api_error';
import logger from '../logger/logger';
import { JwtPayload, verifyToken } from '../utils/jwt.util';

function getTokenFromRequest(req: Request): string | null {
    // Prefer cookie first
    const cookieToken = (req as unknown as { cookies?: Record<string, string> }).cookies?.accessToken;
    if (cookieToken && typeof cookieToken === 'string') return cookieToken;

    // Fallback to Authorization header
    const authHeader = req.header('authorization') || req.header('Authorization');
    if (!authHeader) return null;

    const [scheme, token] = authHeader.split(' ');
    if (scheme?.toLowerCase() !== 'bearer' || !token) return null;
    return token.trim();
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
    try {
        const token = getTokenFromRequest(req);
        if (!token) return next();

        const payload = verifyToken(token, config.JWT_SECRET_ACCESS_TOKEN);
        if (!payload || !payload.userId) return next();

        // Attach minimal user context
        (req as unknown as { user?: { id: string; email?: string } }).user = {
            id: payload.userId,
            email: payload.email
        };

        next();
    } catch (error) {
        logger.warn(`optionalAuth failed: ${error instanceof Error ? error.message : 'Unknown error'}`, {
            filename: __filename
        });
        next();
    }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
    try {
        const token = getTokenFromRequest(req);
        if (!token) {
            throw new ApiError(401, 'Unauthorized');
        }

        const payload: JwtPayload | null = verifyToken(token, config.JWT_SECRET_ACCESS_TOKEN);
        if (!payload || !payload.userId) {
            throw new ApiError(401, 'Invalid or expired token');
        }

        // Attach minimal user context
        (req as unknown as { user: { id: string; email?: string } }).user = {
            id: payload.userId,
            email: payload.email
        };

        req.orgId = req.headers['x-org-id'] as string;

        next();
    } catch (error) {
        const message = error instanceof ApiError ? error.message : 'Authentication failed';
        const status = error instanceof ApiError ? error.statusCode : 401;
        logger.warn(`requireAuth: ${message}`, { filename: __filename });
        next(new ApiError(status, message));
    }
}

export default { requireAuth, optionalAuth };
