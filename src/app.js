import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from './config/index.js'
import clubsRoutes from './routes/clubs.routes.js'
import membersRoutes from './routes/members.routes.js'
import eventsRoutes from './routes/events.routes.js'
import authRoutes from './routes/auth.routes.js'
import pool from './db.js'
import path from 'path'
import cookieParser from 'cookie-parser';
import { AppError } from './utils/AppError.js'
import { errorHandler } from './middleware/errorHandler.js';
import pinoHttp from 'pino-http';
import { logger } from './lib/logger.js'
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';

const app = express();

if (process.env.NODE_ENV !== 'test') {
    app.use(pinoHttp({ logger }));
}

app.use(helmet());

app.use(cors({
    origin: config.corsOrigin,
    credentials: true
}))

app.use(express.json());
app.use(cookieParser());

app.use(
    pinoHttp({
        logger,
        customLogLevel:( req, res, err) => {
            if(res.statusCode >= 500 || err) return 'error';
            if(res.statusCode >= 400) return 'warn';
            return 'info';
        },
        serializers: {
            req: (req) => ({
                method: req.method,
                url: req.url,
            }),
            res: (res) => ({
                statusCode: res.statusCode,
            }),
        }
    })
)

app.get('/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() AS current_time');
        res.status(200).json({status: 'ok', dbTime: result.rows[0].current_time})
    } catch (err) {
        res.status(500).json({status: 'error', message: err.message})
    }
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/clubs', clubsRoutes);
app.use('/members', membersRoutes);
app.use('/events', eventsRoutes);
app.use('/auth', authRoutes);

app.use((req, res, next) => {
    next(new AppError(`Route ${req.originalUrl} not found`, 404))
})
app.use(errorHandler)

export default app;