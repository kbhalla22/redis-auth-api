const app = require('./app');
const { PORT } = require('./config');
const pino = require('pino');
const logger = pino();

app.listen(PORT, () => logger.info({ PORT }, `Auth API listening on :${PORT}`));
