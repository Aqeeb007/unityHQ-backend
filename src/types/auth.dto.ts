// Extend Express Request type to include user property

export interface AuthUser {
    id: string;
    email?: string;
}

declare module 'express-serve-static-core' {
    interface Request {
        user: AuthUser;
        orgId: string; // Add this line
    }
}

import { z } from 'zod';

// Register DTO Schema
export const RegisterRequestSchema = z.object({
    email: z.email('Invalid email format').min(1, 'Email is required'),
    password: z.string().min(6, 'Password must be at least 6 characters long').max(100, 'Password must not exceed 100 characters'),
    username: z
        .string()
        .min(3, 'Username must be at least 3 characters long')
        .max(30, 'Username must not exceed 30 characters')
        .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
        .optional(),
    name: z.string().min(1, 'Name cannot be empty').max(100, 'Name must not exceed 100 characters').optional()
});

// Login DTO Schema
export const LoginRequestSchema = z.object({
    email: z.email('Invalid email format').min(1, 'Email is required'),
    password: z.string().min(1, 'Password is required')
});

// Export types inferred from schemas
export type RegisterRequestDto = z.infer<typeof RegisterRequestSchema>;
export type LoginRequestDto = z.infer<typeof LoginRequestSchema>;
