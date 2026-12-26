// Checks data sent by the user. An empty result means the data is fine.
export function validateCredentials({ email, password } = {}) {
  const errors = {};
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'A valid email is required';
  if (typeof password !== 'string' || password.length < 8) errors.password = 'Password must be at least 8 characters';
  return errors;
}

export function validateFavourite({ planetId, note = '' } = {}) {
  const errors = {};
  if (typeof planetId !== 'string' || !planetId) errors.planetId = 'Choose a planet';
  if (typeof note !== 'string' || note.trim().length > 100) errors.note = 'Note must be 100 characters or fewer';
  return errors;
}
