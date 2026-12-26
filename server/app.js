// All API routes. The browser calls these addresses to log in and to read or save data.
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { hashPassword, requireAuth, signToken, verifyPassword } from './auth.js';
import { openapi } from './openapi.js';
import { validateCredentials, validateFavourite } from './validation.js';

const hasErrors = (errors) => Object.keys(errors).length > 0;

export function createApp({ db, jwtSecret, staticDir }) {
  const app = express();
  app.use(express.json({ limit: '10kb' }));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

  // ----- Public routes -----
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  app.get('/api/planets', (req, res) =>
    res.json(db.prepare('SELECT * FROM planets ORDER BY distance').all()));

  app.post('/api/auth/register', (req, res) => {
    const errors = validateCredentials(req.body);
    if (hasErrors(errors)) return res.status(400).json({ errors });
    const email = req.body.email.toLowerCase();
    if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    const result = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
      .run(email, hashPassword(req.body.password));
    res.status(201).json({ token: signToken({ id: result.lastInsertRowid, email }, jwtSecret) });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email ?? '').toLowerCase());
    if (!user || !verifyPassword(String(password ?? ''), user.password_hash)) {
      return res.status(401).json({ error: 'Wrong email or password' });
    }
    res.json({ token: signToken(user, jwtSecret) });
  });

  // ----- Routes that need a login -----
  const loggedIn = requireAuth(jwtSecret);

  app.get('/api/favourites', loggedIn, (req, res) =>
    res.json(db.prepare('SELECT planet_id AS planetId, note FROM favourites WHERE user_id = ?').all(req.userId)));

  app.post('/api/favourites', loggedIn, (req, res) => {
    const errors = validateFavourite(req.body);
    if (hasErrors(errors)) return res.status(400).json({ errors });
    const { planetId, note = '' } = req.body;
    if (!db.prepare('SELECT 1 FROM planets WHERE id = ?').get(planetId)) {
      return res.status(404).json({ error: 'Planet not found' });
    }
    const { changes } = db.prepare('INSERT OR IGNORE INTO favourites VALUES (?, ?, ?)').run(req.userId, planetId, note.trim());
    if (changes === 0) return res.status(409).json({ error: 'Planet already saved' });
    res.status(201).json({ planetId, note: note.trim() });
  });

  app.delete('/api/favourites/:planetId', loggedIn, (req, res) => {
    const { changes } = db.prepare('DELETE FROM favourites WHERE user_id = ? AND planet_id = ?').run(req.userId, req.params.planetId);
    if (changes === 0) return res.status(404).json({ error: 'Favourite not found' });
    res.status(204).end();
  });

  // ----- Website files and errors -----
  if (staticDir) app.use(express.static(staticDir));
  app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Malformed JSON' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request body too large' });
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });
  return app;
}
