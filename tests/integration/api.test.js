import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../server/app.js';
import { signToken } from '../../server/auth.js';
import { createDb } from '../../server/db.js';

const jwtSecret = 'test-secret';
let app, db;
beforeEach(() => { db = createDb(); app = createApp({ db, jwtSecret }); }); // a fresh database for every test

async function register(email = 'ali@example.com') {
  const res = await request(app).post('/api/auth/register').send({ email, password: 'Passw0rd!' });
  return { Authorization: `Bearer ${res.body.token}` };
}
const save = (auth, body = { planetId: 'saturn', note: 'Best rings' }) => request(app).post('/api/favourites').set(auth).send(body);
const list = (auth) => request(app).get('/api/favourites').set(auth);

describe('public routes', () => {
  it('lists eight planets, starting nearest the Sun', async () => {
    const { body } = await request(app).get('/api/planets');
    expect(body).toHaveLength(8);
    expect([body[0].name, body[7].name]).toEqual(['Mercury', 'Neptune']);
  });
  it('reports health, unknown routes and malformed JSON', async () => {
    expect((await request(app).get('/api/health')).body).toEqual({ status: 'ok' });
    expect((await request(app).get('/api/nope')).status).toBe(404);
    const bad = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
    expect(bad.status).toBe(400);
  });
});

describe('accounts', () => {
  it('stores only a password hash', async () => {
    await register();
    expect(db.prepare('SELECT password_hash FROM users').get().password_hash).not.toContain('Passw0rd!');
  });
  it('rejects the same email in capital letters', async () => {
    await register();
    expect((await request(app).post('/api/auth/register').send({ email: 'ALI@example.com', password: 'Passw0rd!' })).status).toBe(409);
  });
  it('rejects invalid registration data', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'x', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveProperty('email');
  });
  it('logs in with the right password only', async () => {
    await register();
    const login = (password) => request(app).post('/api/auth/login').send({ email: 'ali@example.com', password });
    expect((await login('Passw0rd!')).body.token).toBeTruthy();
    expect((await login('wrong-password')).status).toBe(401);
  });
});

describe('favourites', () => {
  it('returns 401 for missing, forged and expired tokens', async () => {
    const user = { id: 1, email: 'a@b.co' };
    for (const token of [null, signToken(user, 'other-secret'), signToken(user, jwtSecret, -1)]) {
      expect((await list(token ? { Authorization: `Bearer ${token}` } : {})).status).toBe(401);
    }
  });
  it('saves a planet in the database and lists it', async () => {
    const auth = await register();
    expect((await save(auth)).status).toBe(201);
    expect(db.prepare('SELECT planet_id FROM favourites').get().planet_id).toBe('saturn');
    expect((await list(auth)).body).toEqual([{ planetId: 'saturn', note: 'Best rings' }]);
  });
  it('rejects a duplicate, an unknown planet and a long note', async () => {
    const auth = await register();
    await save(auth);
    expect((await save(auth)).status).toBe(409);
    expect((await save(auth, { planetId: 'pluto' })).status).toBe(404);
    expect((await save(auth, { planetId: 'mars', note: 'x'.repeat(101) })).status).toBe(400);
    expect((await list(auth)).body).toHaveLength(1);
  });
  it('removes a planet once', async () => {
    const auth = await register();
    await save(auth);
    const remove = () => request(app).delete('/api/favourites/saturn').set(auth);
    expect((await remove()).status).toBe(204);
    expect((await remove()).status).toBe(404);
  });
  it("keeps one user's favourites away from another user", async () => {
    const ali = await register();
    await save(ali);
    const sara = await register('sara@example.com');
    expect((await list(sara)).body).toEqual([]);
    expect((await request(app).delete('/api/favourites/saturn').set(sara)).status).toBe(404);
    expect((await list(ali)).body).toHaveLength(1);
  });
  it('treats SQL in a note as plain text', async () => {
    const note = "'); DROP TABLE favourites;--";
    const auth = await register();
    await save(auth, { planetId: 'mars', note });
    expect((await list(auth)).body[0].note).toBe(note);
  });
  it('rejects a body over 10 kB', async () => {
    expect((await save(await register(), { planetId: 'mars', note: 'x'.repeat(11_000) })).status).toBe(413);
  });
});
