// utils/jwt.util.ts
import jwt, { SignOptions } from 'jsonwebtoken';
import logger from '../logger/logger';

export interface JwtPayload {
    userId: string;
    email?: string;
}

/**
 * Generate a JWT token
 */
export const generateToken = (payload: JwtPayload, expiresIn: SignOptions['expiresIn'], secret: string): string => {
    const options: SignOptions = { expiresIn };
    return jwt.sign(payload, secret, options);
};

/**
 * Verify a JWT token
 */
export const verifyToken = (token: string, secret: string): JwtPayload | null => {
    try {
        return jwt.verify(token, secret) as JwtPayload;
    } catch (_error: unknown) {
        logger.error(`Failed to verify token: ${_error}`, { filename: __filename });
        return null;
    }
};

/**
 * Decode a JWT token without verifying
 */
export const decodeToken = (token: string): JwtPayload | null => {
    try {
        return jwt.decode(token) as JwtPayload;
    } catch (_error: unknown) {
        logger.error(`Failed to decode token: ${_error}`, { filename: __filename });
        return null;
    }
};
