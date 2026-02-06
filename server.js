import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

import taskRouter from './src/routes/taskRoutes.js';
import { securityHeaders } from './src/middleware/security.js';

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ═════════════════════════════════════════════════════════════════════════════
// MIDDLEWARE
// ═════════════════════════════════════════════════════════════════════════════

app.use(helmet());
app.use(securityHeaders);
app.use(cors());
app.use(morgan(NODE_ENV === 'development' ? 'dev' : 'combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use('/api/', limiter);

// ═════════════════════════════════════════════════════════════════════════════
// ROUTES
// ═════════════════════════════════════════════════════════════════════════════

app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Welcome to TaskFlow API',
        version: '1.0.0',
        status: 'running',
        endpoints: {
            health: '/health',
            tasks: '/api/v1/tasks'
        }
    });
});

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'TaskFlow API is running',
        timestamp: new Date().toISOString()
    });
});

app.use('/api/v1/tasks', taskRouter);

// ═════════════════════════════════════════════════════════════════════════════
// ERROR HANDLING
// ═════════════════════════════════════════════════════════════════════════════

app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Resource '${req.originalUrl}' not found`,
        statusCode: 404
    });
});

app.use((err, req, res, next) => {
    console.error('❌ Error:', err);
    res.status(err.status || 500).json({
        error: err.name || 'Error',
        message: err.message || 'Internal Server Error',
        statusCode: err.status || 500
    });
});

// ═════════════════════════════════════════════════════════════════════════════
// START SERVER
// ═════════════════════════════════════════════════════════════════════════════

app.listen(PORT, () => {
    console.log('');
    console.log('╔════════════════════════════════════════════════════════════════╗');
    console.log('║           TaskFlow API - Server Started Successfully           ║');
    console.log('╚════════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`🚀 Server running on: http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${NODE_ENV}`);
    console.log(`📡 CORS: Enabled`);
    console.log('');
    console.log('Available Endpoints:');
    console.log(`  • GET  http://localhost:${PORT}/`);
    console.log(`  • GET  http://localhost:${PORT}/health`);
    console.log(`  • GET  http://localhost:${PORT}/api/v1/tasks`);
    console.log(`  • POST http://localhost:${PORT}/api/v1/tasks`);
    console.log(`  • PUT  http://localhost:${PORT}/api/v1/tasks/:id`);
    console.log(`  • DELETE http://localhost:${PORT}/api/v1/tasks/:id`);
    console.log('');
    console.log('✅ Ready to accept requests');
    console.log('Press Ctrl+C to stop');
    console.log('');
});

export default app;