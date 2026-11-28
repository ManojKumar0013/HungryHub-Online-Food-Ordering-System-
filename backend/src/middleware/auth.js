import 'dotenv/config';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32 || secret === 'hungryhub_dev_secret_change_me') {
  throw new Error('Set a private JWT_SECRET of at least 32 characters.');
}

export function signToken(user) {
  return jwt.sign({}, secret, { subject: String(user.user_id), expiresIn: '12h', algorithm: 'HS256' });
}

export const authorize =
  (...roles) =>
  async (req, res, next) => {
    let id;
    try {
      const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
      id = jwt.verify(token, secret, { algorithms: ['HS256'] }).sub;
      if (!/^\d+$/.test(id)) throw new Error();
    } catch {
      return res.status(401).json({ error: 'Sign in to continue.' });
    }
    const { rows } = await query(
      'SELECT u.user_id, u.role, u.name, u.avatar_url, s.restaurant_id FROM app_user u LEFT JOIN staff s USING(user_id) WHERE u.user_id=$1',
      [id],
    );
    if (!rows.length) return res.status(401).json({ error: 'Sign in to continue.' });
    req.user = rows[0];
    if (roles.length && !roles.includes(req.user.role))
      return res.status(403).json({ error: 'Your account cannot perform this action.' });
    next();
  };
