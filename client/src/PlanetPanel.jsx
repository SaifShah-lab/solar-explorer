// Facts about one planet, the weight calculator and the save form.
import { useState } from 'react';
import { weightOn } from './weight.js';

const format = (number) => number.toLocaleString('en');

export default function PlanetPanel({ planet, favourite, loggedIn, onSave, onRemove, onLogin }) {
  const [kg, setKg] = useState('60');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const weight = weightOn(planet, Number(kg));

  async function run(action) {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="panel">
      <h1>{planet.name}</h1>
      <p className="fact">{planet.fact}</p>
      <dl>
        <div><dt>Diameter</dt><dd>{format(planet.diameter)} km</dd></div>
        <div><dt>From the Sun</dt><dd>{format(planet.distance)} million km</dd></div>
        <div><dt>One day</dt><dd>{format(planet.day)} hours</dd></div>
        <div><dt>One year</dt><dd>{format(planet.year)} Earth days</dd></div>
        <div><dt>Temperature</dt><dd>{format(planet.temperature)} °C</dd></div>
        <div><dt>Gravity</dt><dd>{planet.gravity} m/s²</dd></div>
      </dl>
      <p className="weight">
        <label>If you weigh <input type="number" min="1" aria-label="Your weight in kg" value={kg} onChange={(e) => setKg(e.target.value)} /> kg on Earth,</label>{' '}
        <output>{weight === null ? 'enter a weight above 0.' : `a scale here would show ${weight} kg.`}</output>
      </p>
      {!loggedIn && <button className="primary" onClick={onLogin}>Log in to save {planet.name}</button>}
      {loggedIn && favourite && <button onClick={() => run(() => onRemove(planet.id))}>Remove from saved</button>}
      {loggedIn && !favourite && (
        <form onSubmit={(e) => { e.preventDefault(); run(() => onSave(planet.id, note)); }}>
          <label>Note (optional)<input value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <button className="primary">Save {planet.name}</button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
