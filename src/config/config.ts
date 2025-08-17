import dotenv from 'dotenv';

// Load environment variables from a specific .env file based on NODE_ENV
if (process.env.NODE_ENV === 'production') {
    dotenv.config({ path: '.env.production' });
} else {
    dotenv.config({ path: '.env.development' });
}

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
}

const config: Config = {
    PORT: getEnv('PORT', '8081'),
    CORS_ORIGIN: getEnv('CORS_ORIGIN', 'http://localhost:3000'),
    SERVER_URL: getEnv('SERVER_URL', 'http://localhost')
};

export default config;
