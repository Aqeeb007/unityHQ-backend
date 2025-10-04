import { z } from 'zod';

// Create Workspace DTO Schema
export const CreateWorkspaceSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters long').max(100, 'Name must not exceed 100 characters'),
    description: z.string().max(255, 'Description must not exceed 255 characters').optional()
});
