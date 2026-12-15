import 'dotenv/config';
import app from './app.js';
import { logger } from './lib/logger.js';
import { connectRedis } from './config/redis.js';

const PORT = process.env.PORT;

const startServer = async() => {
    await connectRedis();
}

app.listen(PORT, () => {
    logger.info(`Server running on port: ${PORT}`);
});

startServer();