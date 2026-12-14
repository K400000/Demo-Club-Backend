import 'dotenv/config';
const requiredEnv = ['DATABASE_URL', 'JWT_SECRET'];

for (const key of requiredEnv) {
    if(!process.env[key]) {
        throw new Error(`Missing required environtment variable: ${key}`);
    }
}

export const config = {
    port: Number(process.env.PORT),
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET,
    corsOrigin: process.env.CORS_ORIGIN
}