import express from 'express';
import clubsRoutes from './routes/clubs.routes.js'
import membersRoutes from './routes/members.routes.js'
import eventsRoutes from './routes/events.routes.js'
import pool from './db.js'

const app = express();

app.use(express.json())

app.get('/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() AS current_time');
        res.status(200).json({status: 'ok', dbTime: result.rows[0].current_time})
    } catch (err) {
        res.status(500).json({status: 'error', message: err.message})
    }
});

app.use('/clubs', clubsRoutes);
app.use('/members', membersRoutes);
app.use('/events', eventsRoutes);

app.use((req, res) => {
    res.status(404).json( {
        error: `ไม่พบเส้นทาง ${req.method} ${req.originUrl}`
    })
})

export default app;