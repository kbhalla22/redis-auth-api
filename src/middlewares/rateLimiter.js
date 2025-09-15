const rateLimit = require('express-rate-limit');
const { RateLimiterRedis } = require('rate-limiter-flexible');
const redisClient = require('../services/authService').redis;
const { LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_SECONDS, IP_RATE_LIMIT_MAX, IP_RATE_LIMIT_WINDOW_MS } = require('../config');

// Global IP limiter
const ipLimiter = rateLimit({
  windowMs: IP_RATE_LIMIT_WINDOW_MS,
  max: IP_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
});

// Username login limiter
const usernameLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: 'rl:login',
  points: LOGIN_MAX_ATTEMPTS,
  duration: LOGIN_WINDOW_SECONDS,
  blockDuration: Math.ceil(LOGIN_WINDOW_SECONDS / 2),
});

module.exports = { ipLimiter, usernameLimiter };
