import { z } from 'zod';

// Register DTO Schema
export const RegisterRequestSchema = z.object({
    email: z.email('Invalid email format').min(1, 'Email is required'),
    password: z.string().min(6, 'Password must be at least 6 characters long').max(100, 'Password must not exceed 100 characters'),
});

// Login DTO Schema
export const LoginRequestSchema = z.object({
    email: z.email('Invalid email format').min(1, 'Email is required'),
    password: z.string().min(1, 'Password is required')
});
