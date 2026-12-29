const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'campusnotes_dev_secret_change_me';

const isMemoryMode = () =>
  process.env.USE_MEMORY_DB === 'true' ||
  (!process.env.MONGODB_URI && Boolean(process.env.VERCEL));

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, please sign in' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    let user = await User.findById(decoded.id);

    // On serverless demo instances (in-memory MongoDB), a token issued by one
    // instance can reach another instance that has not seen the user yet.
    if (!user && isMemoryMode() && decoded.email) {
      try {
        user = await User.create({
          _id: decoded.id,
          name: decoded.name || 'CampusNotes Student',
          email: decoded.email,
          password: crypto.randomBytes(24).toString('hex')
        });
      } catch (error) {
        if (error.code === 11000) {
          user = await User.findById(decoded.id);
        } else {
          throw error;
        }
      }
    }

    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session expired, please sign in again' });
    }
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = { protect, getJwtSecret };
