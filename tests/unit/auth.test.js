import { expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '../../server/auth.js';

it('verifies the right password and rejects a wrong one', () => {
  const stored = hashPassword('Passw0rd!');
  expect(stored).not.toContain('Passw0rd!');
  expect(verifyPassword('Passw0rd!', stored)).toBe(true);
  expect(verifyPassword('passw0rd!', stored)).toBe(false);
});
it('salts hashes, so equal passwords are stored differently', () => {
  expect(hashPassword('same-password')).not.toBe(hashPassword('same-password'));
});
