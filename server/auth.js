import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 32).toString('hex')}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  return timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(password, salt, 32));
}

export const signToken = (user, secret, expiresIn = '1h') =>
  jwt.sign({ email: user.email }, secret, { subject: String(user.id), expiresIn });

export const requireAuth = (secret) => (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ error: 'Missing token' });
  try {
    req.userId = Number(jwt.verify(token, secret, { algorithms: ['HS256'] }).sub);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};
