const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../middleware/auth');

function signToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

module.exports = { signToken };
