import { describe, expect, it } from 'vitest';
import { validateCredentials, validateFavourite } from '../../server/validation.js';

describe('validateCredentials', () => {
  it('accepts valid credentials', () => {
    expect(validateCredentials({ email: 'a@b.co', password: '12345678' })).toEqual({});
  });
  it('rejects a bad email and a 7-character password', () => {
    expect(Object.keys(validateCredentials({ email: 'a@b', password: '1234567' }))).toEqual(['email', 'password']);
  });
  it('handles a missing body', () => {
    expect(Object.keys(validateCredentials())).toEqual(['email', 'password']);
  });
});

describe('validateFavourite', () => {
  it('accepts a planet without a note', () => {
    expect(validateFavourite({ planetId: 'mars' })).toEqual({});
  });
  it('accepts a note of exactly 100 characters', () => {
    expect(validateFavourite({ planetId: 'mars', note: 'x'.repeat(100) })).toEqual({});
  });
  it('rejects a note of 101 characters', () => {
    expect(validateFavourite({ planetId: 'mars', note: 'x'.repeat(101) })).toHaveProperty('note');
  });
  it('rejects a missing planet', () => {
    expect(validateFavourite()).toHaveProperty('planetId');
  });
});
