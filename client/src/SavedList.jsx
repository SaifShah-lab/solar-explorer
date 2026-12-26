// The list of planets the user has saved.
export default function SavedList({ planets, favourites, onOpen, onLogout, onClose }) {
  const nameOf = (id) => planets.find((planet) => planet.id === id)?.name;
  return (
    <aside className="drawer" aria-label="Saved planets">
      <h2>Saved planets</h2>
      {favourites.length === 0 && <p>Nothing saved yet. Visit a planet and save it.</p>}
      <ul>
        {favourites.map(({ planetId, note }) => (
          <li key={planetId}>
            <button onClick={() => onOpen(planetId)}><i className={`dot ${planetId}`} />{nameOf(planetId)}</button>
            {note && <p>{note}</p>}
          </li>
        ))}
      </ul>
      <button onClick={onLogout}>Log out</button>
      <button className="quiet" onClick={onClose}>Close</button>
    </aside>
  );
}
