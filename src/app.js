const express = require('express');
const helmet = require('helmet');
const authRoutes = require('./routes/auth');
const { ipLimiter } = require('./middlewares/rateLimiter');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '32kb' }));
app.use(ipLimiter);

app.use('/v1/auth', authRoutes);
app.get('/healthz', async (_req, res) => res.json({ status: 'ok' }));

app.use((_req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'resource not found' } }));
app.use(errorHandler);

module.exports = app;
