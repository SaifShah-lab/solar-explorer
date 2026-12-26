// @vitest-environment jsdom
// Runs the React app against the real API and an in-memory database.
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from '../../client/src/App.jsx';
import { createApp } from '../../server/app.js';
import { createDb } from '../../server/db.js';

// This test environment cannot draw 3D, so the scene is mocked here. Playwright tests the real one.
vi.mock('../../client/src/SpaceScene.jsx', () => ({ default: () => null }));

let server, db;
beforeEach(async () => {
  db = createDb();
  server = createApp({ db, jwtSecret: 'test-secret' }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const realFetch = globalThis.fetch;
  vi.stubGlobal('fetch', (path, options) => realFetch(`http://localhost:${server.address().port}${path}`, options));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); server.closeAllConnections(); server.close(); });

const click = async (name) => userEvent.click(await screen.findByRole('button', { name }));

it('registers, saves a planet, removes it and logs out', async () => {
  render(<App />);
  await click('Mars');
  await click('Log in to save Mars');
  await userEvent.type(screen.getByLabelText('Email'), 'ali@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd!');
  await click('Create account');
  await userEvent.type(await screen.findByLabelText('Note (optional)'), 'Red');
  await click('Save Mars');
  await screen.findByRole('button', { name: 'Saved planets (1)' });
  expect(db.prepare('SELECT planet_id, note FROM favourites').all()).toEqual([{ planet_id: 'mars', note: 'Red' }]);
  await click('Remove from saved');
  await click('Saved planets (0)');
  expect(db.prepare('SELECT count(*) n FROM favourites').get().n).toBe(0);
  await click('Log out');
  expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
});
it('shows the API error after a failed login', async () => {
  render(<App />);
  await click('Log in');
  await userEvent.type(screen.getByLabelText('Email'), 'nobody@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd!');
  await userEvent.click(screen.getAllByRole('button', { name: 'Log in' })[1]);
  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password');
});
