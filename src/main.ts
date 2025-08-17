import express from 'express'
import config from './config/config'
import logger from './logger/logger'

// Bootstrap application
function bootstrap() {
    const app = express()

    // Middleware
    app.use(express.json())
    app.use(express.urlencoded({ extended: true }))

    // Start server
    const PORT = config.PORT
    app.listen(PORT, () => {
        // use logger send relative path
        logger.info(`🚀 Server running on port ${PORT}`, { filename: __filename })
    })
}

try {
    bootstrap()
} catch (error) {
    logger.error(`Error bootstrapping application: ${JSON.stringify(error)}`, { filename: __filename })
    process.exit(1)
}
