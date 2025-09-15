const { registerSchema, loginSchema, passwordStrength } = require('../utils/validators');
const { createUser, verifyPassword, failKey, redis } = require('../services/authService');
const { usernameLimiter, LOGIN_WINDOW_SECONDS } = require('../middlewares/rateLimiter');

function error(res, code, httpStatus, message) {
  return res.status(httpStatus).json({ error: { code, message } });
}

async function register(req, res) {
  const { value, error: vErr } = registerSchema.validate(req.body, { abortEarly: false });
  if (vErr) return error(res, 'INVALID_INPUT', 400, vErr.details.map(d => d.message).join('; '));

  const weakMsg = passwordStrength(value.password);
  if (weakMsg) return error(res, 'WEAK_PASSWORD', 400, weakMsg);

  const result = await createUser(value.username, value.password);
  if (!result.ok && result.code === 'USERNAME_TAKEN') return error(res, 'USERNAME_TAKEN', 409, 'username already exists');
  if (!result.ok) return error(res, 'CREATE_FAILED', 500, 'could not create user');

  return res.status(200).json({ ok: true });
}

async function login(req, res) {
  const { value, error: vErr } = loginSchema.validate(req.body, { abortEarly: false });
  if (vErr) return error(res, 'INVALID_INPUT', 400, vErr.details.map(d => d.message).join('; '));

  const key = value.username.toLowerCase();

  try { await usernameLimiter.consume(key, 1); } catch { return error(res, 'TOO_MANY_ATTEMPTS', 401, 'account temporarily locked'); }

  const lockVal = await redis.get(failKey(key));
  if (lockVal && Number(lockVal) >= usernameLimiter.points) return error(res, 'ACCOUNT_LOCKED', 401, 'account temporarily locked');

  const ok = await verifyPassword(value.username, value.password);
  if (!ok) {
    const tx = redis.multi();
    tx.incr(failKey(key));
    tx.expire(failKey(key), LOGIN_WINDOW_SECONDS);
    await tx.exec();
    return error(res, 'AUTH_FAILED', 401, 'Invalid username or password');
  }

  await Promise.all([ redis.del(failKey(key)).catch(() => {}), usernameLimiter.delete(key).catch(() => {}) ]);
  return res.status(200).json({ ok: true });
}

module.exports = { register, login };
