const Joi = require('joi');
const zxcvbn = require('zxcvbn');
const { PASSWORD_MIN_SCORE } = require('../config');

const registerSchema = Joi.object({
  username: Joi.string().trim().min(3).max(64).regex(/^[A-Za-z0-9_.-]+$/).required(),
  password: Joi.string().min(8).max(1024).required(),
});

const loginSchema = Joi.object({
  username: Joi.string().trim().min(3).max(64).required(),
  password: Joi.string().min(8).max(1024).required(),
});

function passwordStrength(password) {
  const { score, feedback } = zxcvbn(password);
  if (score < PASSWORD_MIN_SCORE) {
    const fb = (feedback.warning || feedback.suggestions.join(' ')).trim();
    return `password too weak (score ${score}/4). ${fb || 'Use a longer passphrase with mixed character classes.'}`;
  }
  return null;
}

module.exports = {
  registerSchema,
  loginSchema,
  passwordStrength,
};
