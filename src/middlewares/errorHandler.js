const pino = require('pino');
const logger = pino();

function errorHandler(err, _req, res, _next) {
  logger.error({ err }, 'Unhandled error');
  if (!res.headersSent) {
    res.status(500).json({ error: { code: 'INTERNAL', message: err.message || 'internal server error' } });
  }
}

module.exports = errorHandler;
