// Creates the database tables and fills in the planets.
import Database from 'better-sqlite3';
import { PLANETS } from './planets.js';

export function createDb(file = ':memory:') {
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS planets (
      id TEXT PRIMARY KEY, name TEXT, fact TEXT, diameter REAL, distance REAL,
      day REAL, year REAL, gravity REAL, temperature REAL);
    CREATE TABLE IF NOT EXISTS favourites (
      user_id INTEGER NOT NULL REFERENCES users(id),
      planet_id TEXT NOT NULL REFERENCES planets(id),
      note TEXT NOT NULL,
      PRIMARY KEY (user_id, planet_id));`);
  const insert = db.prepare(`INSERT OR IGNORE INTO planets
    VALUES (@id, @name, @fact, @diameter, @distance, @day, @year, @gravity, @temperature)`);
  PLANETS.forEach((planet) => insert.run(planet));
  return db;
}
