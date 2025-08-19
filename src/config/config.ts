import dotenv from 'dotenv';

// Load environment variables from a specific .env file based on NODE_ENV
dotenv.config();

function getEnv(key: string, defaultValue?: string): string {
    const value = process.env[key];
    if (value === undefined) {
        if (defaultValue !== undefined) return defaultValue;
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}

interface Config {
    PORT: string;
    CORS_ORIGIN: string;
    SERVER_URL: string;

    // Jwt
    JWT_SECRET_ACCESS_TOKEN: string;
    JWT_SECRET_REFRESH_TOKEN: string;
    JWT_SECRET_ACCESS_TOKEN_EXPIRES_IN: string;
    JWT_SECRET_REFRESH_TOKEN_EXPIRES_IN: string;
}

const config: Config = {
    PORT: getEnv('PORT', '8081'),
    CORS_ORIGIN: getEnv('CORS_ORIGIN', 'http://localhost:3000'),
    SERVER_URL: getEnv('SERVER_URL', 'http://localhost'),

    // Jwt
    JWT_SECRET_ACCESS_TOKEN: getEnv('JWT_SECRET_ACCESS_TOKEN', 'your-secret-key'),
    JWT_SECRET_REFRESH_TOKEN: getEnv('JWT_SECRET_REFRESH_TOKEN', 'your-secret-key'),
    JWT_SECRET_ACCESS_TOKEN_EXPIRES_IN: getEnv('JWT_SECRET_ACCESS_TOKEN_EXPIRES_IN', '1h'),
    JWT_SECRET_REFRESH_TOKEN_EXPIRES_IN: getEnv('JWT_SECRET_REFRESH_TOKEN_EXPIRES_IN', '7d')
};

export default config;
