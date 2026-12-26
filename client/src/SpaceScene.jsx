// Connects React to the 3D scene in scene.js.
import { useEffect, useRef, useState } from 'react';
import { createScene } from './scene.js';

export default function SpaceScene({ planets, selectedId, onSelect }) {
  const canvas = useRef(null);
  const scene = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      scene.current = createScene(canvas.current, planets, onSelect);
    } catch {
      setFailed(true); // the browser has no 3D support; the facts still work
    }
    return () => scene.current?.dispose();
  }, [planets]);

  useEffect(() => scene.current?.focus(selectedId), [selectedId]);

  return (
    <>
      <canvas ref={canvas} aria-label="3D view of the solar system" role="img" />
      {failed && <p className="no3d">This browser cannot show 3D graphics, but you can still read about each planet.</p>}
    </>
  );
}
