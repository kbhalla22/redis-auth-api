const { createClient } = require('redis');
const argon2 = require('argon2');
const { REDIS_URL } = require('../config');

const redis = createClient({ url: REDIS_URL });
redis.on('error', console.error);
(async () => await redis.connect())();

const userKey = (u) => `user:${u.toLowerCase()}`;
const claimKey = (u) => `user:claim:${u.toLowerCase()}`;
const failKey = (u) => `auth:fail:${u.toLowerCase()}`;

async function userExists(username) {
  return (await redis.exists(userKey(username))) === 1;
}

async function createUser(username, password) {
  const claim = await redis.set(claimKey(username), '1', { NX: true, EX: 60 });
  if (!claim) return { ok: false, code: 'USERNAME_TAKEN' };
  try {
    const exists = await userExists(username);
    if (exists) return { ok: false, code: 'USERNAME_TAKEN' };

    const hash = await argon2.hash(password, { type: argon2.argon2id });
    const now = Date.now().toString();
    await redis.hSet(userKey(username), { username: username.toLowerCase(), password_hash: hash, created_at: now, updated_at: now });
    return { ok: true };
  } finally {
    await redis.del(claimKey(username)).catch(() => {});
  }
}

async function verifyPassword(username, password) {
  const data = await redis.hGetAll(userKey(username));
  if (!data || !data.password_hash) return false;
  try { return await argon2.verify(data.password_hash, password); } catch { return false; }
}

module.exports = { redis, userExists, createUser, verifyPassword, userKey, failKey };
