import { ZodError } from 'zod';

export function extractZodErrors(error: ZodError) {
    return error.issues.map((issue) => {
        const path = issue.path.join('.');
        return path ? `${path}: ${issue.message}` : issue.message;
    });
}
