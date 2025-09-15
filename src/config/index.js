require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 8080,
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  PASSWORD_MIN_SCORE: Number(process.env.PASSWORD_MIN_SCORE || 3),
  LOGIN_MAX_ATTEMPTS: Number(process.env.LOGIN_MAX_ATTEMPTS || 5),
  LOGIN_WINDOW_SECONDS: Number(process.env.LOGIN_WINDOW_SECONDS || 300),
  IP_RATE_LIMIT_WINDOW_MS: Number(process.env.IP_RATE_LIMIT_WINDOW_MS || 60000),
  IP_RATE_LIMIT_MAX: Number(process.env.IP_RATE_LIMIT_MAX || 120),
  TRUST_PROXY: String(process.env.TRUST_PROXY || 'false').toLowerCase() === 'true',
};
