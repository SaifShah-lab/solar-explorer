// The login and create-account form.
import { useState } from 'react';

export default function LoginForm({ onSubmit, onClose }) {
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const mode = event.nativeEvent.submitter?.value ?? 'login'; // which button was clicked
    setError('');
    try {
      await onSubmit(mode, { email: form.get('email'), password: form.get('password') });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <aside className="drawer" aria-label="Account">
      <form onSubmit={submit} noValidate>
        <h2>Your account</h2>
        <label>Email<input name="email" type="email" autoComplete="email" autoFocus /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" /></label>
        {error && <p role="alert">{error}</p>}
        <button className="primary" value="login">Log in</button>
        <button value="register">Create account</button>
        <button type="button" className="quiet" onClick={onClose}>Close</button>
      </form>
    </aside>
  );
}
