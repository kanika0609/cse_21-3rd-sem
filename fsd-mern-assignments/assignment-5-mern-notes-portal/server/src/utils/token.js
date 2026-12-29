const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../middleware/auth');

function signToken(user) {
  const userId = user._id || user;
  const payload = { id: userId };

  if (user.name) payload.name = user.name;
  if (user.email) payload.email = user.email;

  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

module.exports = { signToken };
