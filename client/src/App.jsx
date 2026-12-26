// The main component. It keeps the data and decides which parts to show.
import { useEffect, useState } from 'react';
import { api } from './api.js';
import LoginForm from './LoginForm.jsx';
import PlanetPanel from './PlanetPanel.jsx';
import SavedList from './SavedList.jsx';
import SpaceScene from './SpaceScene.jsx';

export default function App() {
  const [planets, setPlanets] = useState([]);
  const [selectedId, setSelectedId] = useState(null); // null = show the whole solar system
  const [token, setToken] = useState(null);           // null = not logged in
  const [favourites, setFavourites] = useState([]);
  const [drawer, setDrawer] = useState(null);         // null, 'login' or 'saved'
  const [error, setError] = useState('');

  useEffect(() => {
    api('/planets').then(setPlanets).catch(() => setError('Could not load the planets. Reload the page to try again.'));
  }, []);

  const selected = planets.find((planet) => planet.id === selectedId);

  function select(id) {
    setSelectedId(id);
    setDrawer(null);
  }

  async function login(mode, credentials) {
    const { token: newToken } = await api(`/auth/${mode}`, { method: 'POST', body: credentials });
    setFavourites(await api('/favourites', { token: newToken }));
    setToken(newToken);
    setDrawer(null);
  }

  function logout() {
    setToken(null);
    setFavourites([]);
    setDrawer(null);
  }

  async function save(planetId, note) {
    const favourite = await api('/favourites', { method: 'POST', token, body: { planetId, note } });
    setFavourites([...favourites, favourite]);
  }

  async function remove(planetId) {
    await api(`/favourites/${planetId}`, { method: 'DELETE', token });
    setFavourites(favourites.filter((favourite) => favourite.planetId !== planetId));
  }

  return (
    <>
      {planets.length > 0 && <SpaceScene planets={planets} selectedId={selectedId} onSelect={select} />}

      <header>
        <button className="brand" onClick={() => select(null)}><img src="/logo.svg" alt="" />Solar Explorer</button>
        {token
          ? <button onClick={() => setDrawer(drawer ? null : 'saved')}>Saved planets ({favourites.length})</button>
          : <button onClick={() => setDrawer(drawer ? null : 'login')}>Log in</button>}
      </header>

      <main>
        {error && <p role="alert">{error}</p>}
        {!selected && !error && (
          <section className="intro">
            <h1>Fly through the solar system</h1>
            <p>Choose a planet to visit it. Drag to look around and scroll to zoom.</p>
          </section>
        )}
        {selected && (
          <PlanetPanel key={selected.id} planet={selected} loggedIn={Boolean(token)}
            favourite={favourites.find((favourite) => favourite.planetId === selected.id)}
            onSave={save} onRemove={remove} onLogin={() => setDrawer('login')} />
        )}
      </main>

      {drawer === 'login' && <LoginForm onSubmit={login} onClose={() => setDrawer(null)} />}
      {drawer === 'saved' && (
        <SavedList planets={planets} favourites={favourites} onOpen={select} onLogout={logout} onClose={() => setDrawer(null)} />
      )}

      <nav aria-label="Planets">
        {planets.map((planet) => (
          <button key={planet.id} aria-current={planet.id === selectedId ? 'true' : undefined} onClick={() => select(planet.id)}>
            <i className={`dot ${planet.id}`} />{planet.name}
          </button>
        ))}
      </nav>
    </>
  );
}
