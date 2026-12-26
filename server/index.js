// Starts the server. Run it with: npm run dev
import { randomBytes } from 'node:crypto';
import { createApp } from './app.js';
import { createDb } from './db.js';

const { PORT = 3000, DB_FILE = 'solar.db' } = process.env;
// Without JWT_SECRET a random one is used, so users must log in again after a restart.
const jwtSecret = process.env.JWT_SECRET || randomBytes(32).toString('hex');

createApp({ db: createDb(DB_FILE), jwtSecret, staticDir: 'dist' })
  .listen(PORT, () => console.log(`Solar Explorer is running at http://localhost:${PORT}`));
