import 'dotenv/config';
import app from './app.js';
import { logger } from './lib/logger.js';

const PORT = process.env.PORT;

app.listen(PORT, () => {
    logger.info(`Server running on port: ${PORT}`);
});