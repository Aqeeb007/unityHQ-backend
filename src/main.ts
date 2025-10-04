// Ensure Express Request type augmentation is loaded
import './types/auth.dto';
import express, { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import path from 'path';
import cookieParser from 'cookie-parser';

import config from './config/config';
import logger from './logger/logger';
import { ApiError } from './utils/api_error';
import authRoute from './routes/auth.route';
import workspaceRoute from './routes/workspaces.route';


// Bootstrap application
function bootstrap() {
    // log all config variables
    Object.entries(config).forEach(([key, value]) => {
        logger.info(`${key}: ${value}`, { filename: __filename });
    });

    const app = express();

    // Middleware
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(helmet());
    app.use(
        cors({
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD', 'PATCH'],
            origin: [config.CORS_ORIGIN],
            credentials: true
        })
    );
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(express.static(path.join(__dirname, '../', 'public')));
    app.use(cookieParser());

    // import routes
    app.use('/api/v1/auth', authRoute);
    app.use('/api/v1/workspaces', workspaceRoute);

    // add health check route
    app.get('/api/v1/health', (_req: Request, res: Response) => {
        res.status(200).json({ message: 'OK' });
    });

    // not found
    app.use((req: Request) => {
        logger.warn(`404 Not Found: ${req.originalUrl}`, { filename: __filename });
        throw new ApiError(404, 'Not Found');
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
        if (err instanceof ApiError) {
            res.status(err.statusCode).json({
                success: err.success,
                message: err.message,
                statusCode: err.statusCode
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Internal Server Error',
                statusCode: 500
            });
        }
    });

    // Start server
    const PORT = config.PORT;
    app.listen(PORT, () => {
        logger.info(`🚀 Server running on port ${PORT}`, { filename: __filename });
    });
}

try {
    bootstrap();
} catch (error) {
    logger.error(`Error bootstrapping application: ${JSON.stringify(error)}`, { filename: __filename });
    process.exit(1);
}
