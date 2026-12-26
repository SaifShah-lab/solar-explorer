// Builds the 3D solar system with Three.js.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { glowTexture, planetTexture, ringTexture } from './textures.js';

// Sizes and distances are changed so that everything fits on the screen.
// tilt is in degrees. start is where the planet begins on its orbit.
const LOOK = {
  mercury: { size: 0.38, orbit: 5.5, speed: 0.16, start: 3.5, tilt: 0 },
  venus: { size: 0.68, orbit: 7.6, speed: 0.12, start: 2.6, tilt: 3 },
  earth: { size: 0.74, orbit: 10.2, speed: 0.1, start: 5.3, tilt: 23 },
  mars: { size: 0.5, orbit: 12.8, speed: 0.08, start: 0.2, tilt: 25 },
  jupiter: { size: 1.9, orbit: 17.6, speed: 0.045, start: 3.7, tilt: 3 },
  saturn: { size: 1.55, orbit: 23.5, speed: 0.033, start: 5.9, tilt: 27 },
  uranus: { size: 1, orbit: 28.5, speed: 0.024, start: 5, tilt: 98 },
  neptune: { size: 0.98, orbit: 33, speed: 0.019, start: 4.1, tilt: 28 },
};
const OVERVIEW = new THREE.Vector3(6, 21, 36);

function makeStars() {
  const positions = [];
  const colours = [];
  const tints = [[1, 1, 1], [0.72, 0.82, 1], [1, 0.86, 0.7]];
  for (let i = 0; i < 6000; i++) {
    const direction = new THREE.Vector3().randomDirection();
    if (i % 2) direction.y *= 0.22; // half of the stars form a band, like the Milky Way
    direction.applyAxisAngle(new THREE.Vector3(0, 0, 1), 0.5).setLength(300);
    positions.push(...direction);
    const brightness = 0.25 + Math.random() ** 4 * 0.75;
    colours.push(...tints[i % 3].map((value) => value * brightness));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true }));
}

function makeSun() {
  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.6, 64, 48), new THREE.MeshBasicMaterial({ map: planetTexture('sun') }));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.setScalar(15);
  sun.add(glow);
  return sun;
}

function makeRings(size) {
  const inner = size * 1.3;
  const outer = size * 2.35;
  const geometry = new THREE.RingGeometry(inner, outer, 128);
  // Stretch the ring picture from the inner edge to the outer edge.
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (Math.hypot(position.getX(i), position.getY(i)) - inner) / (outer - inner), 0.5);
  }
  const rings = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: ringTexture(), side: THREE.DoubleSide, transparent: true, depthWrite: false }));
  rings.rotation.x = Math.PI / 2;
  return rings;
}

function makeOrbit(radius) {
  const points = new THREE.EllipseCurve(0, 0, radius, radius).getPoints(200).map((p) => new THREE.Vector3(p.x, 0, p.y));
  return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: 0x8fa3c8, transparent: true, opacity: 0.22 }));
}

export function createScene(canvas, planets, onSelect) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05060a);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  camera.position.copy(OVERVIEW).multiplyScalar(2);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.maxDistance = 110;

  // The light comes from the Sun, so each planet has a day side and a night side.
  const sun = makeSun();
  scene.add(makeStars(), sun, new THREE.PointLight(0xfff3e0, 3.4, 0, 0), new THREE.AmbientLight(0x8fa8ff, 0.12));

  const bodies = planets.map(({ id }) => {
    const look = LOOK[id];
    const ball = new THREE.Mesh(new THREE.SphereGeometry(look.size, 64, 48), new THREE.MeshStandardMaterial({ map: planetTexture(id), roughness: 0.9 }));
    ball.name = id;
    const holder = new THREE.Group(); // the holder moves and tilts, and the ball inside it spins
    holder.rotation.z = THREE.MathUtils.degToRad(look.tilt);
    holder.add(ball);
    if (id === 'saturn') holder.add(makeRings(look.size));
    const orbit = makeOrbit(look.orbit);
    scene.add(holder, orbit);
    return { id, look, ball, holder, orbit, angle: look.start };
  });

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let selected = null;
  let flight = null; // where the camera is flying to

  function placeBodies() {
    for (const { holder, look, angle } of bodies) holder.position.set(Math.cos(angle) * look.orbit, 0, Math.sin(angle) * look.orbit);
  }

  function resize() {
    const { innerWidth: width, innerHeight: height } = window;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const phone = width < 760;
    // Move the picture aside so the text does not cover the planet.
    if (selected && phone) camera.setViewOffset(width, height, 0, height * 0.25, width, height);
    else if (selected) camera.setViewOffset(width, height, -width * 0.2, 0, width, height);
    else camera.setViewOffset(width, height, phone ? 0 : -width * 0.08, phone ? -height * 0.06 : 0, width, height);
  }

  function focus(id) {
    selected = bodies.find((body) => body.id === id) ?? null;
    for (const body of bodies) {
      body.orbit.visible = body !== selected;
      body.holder.visible = !selected || body === selected; // hide the others, so none sits behind this one
    }
    controls.minDistance = selected ? selected.look.size * 1.8 : 6;
    resize();
    if (!selected) {
      flight = { target: new THREE.Vector3(), position: OVERVIEW.clone().multiplyScalar(camera.aspect < 1 ? 1.9 : 1) };
      return;
    }
    // Stop on the sunny side and a little to one side, so some of the night side shows.
    const target = selected.holder.position.clone();
    const toSun = target.clone().negate().normalize();
    const side = new THREE.Vector3(-toSun.z, 0, toSun.x);
    const distance = selected.look.size * (id === 'saturn' ? 7.5 : 4.6) * (camera.aspect < 1 ? 1.5 : 1);
    const view = toSun.multiplyScalar(0.62).addScaledVector(side, 0.8).add(new THREE.Vector3(0, 0.3, 0)).setLength(distance);
    flight = { target, position: target.clone().add(view) };
  }

  // A click (not a drag) on a planet selects it.
  let pressed = null;
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  function planetAt(event) {
    pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(bodies.filter((body) => body.holder.visible).map((body) => body.ball), false)[0]?.object.name;
  }
  const down = (event) => { pressed = [event.clientX, event.clientY]; };
  const move = (event) => { canvas.style.cursor = planetAt(event) ? 'pointer' : 'grab'; };
  const up = (event) => {
    const moved = pressed && Math.hypot(event.clientX - pressed[0], event.clientY - pressed[1]) > 5;
    const id = planetAt(event);
    if (pressed && !moved && id) onSelect(id);
    pressed = null;
  };
  const stopFlight = () => { flight = null; };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  controls.addEventListener('start', stopFlight); // the user takes control of the camera
  window.addEventListener('resize', resize);

  const clock = new THREE.Timer();
  renderer.setAnimationLoop((time) => {
    clock.update(time);
    const seconds = Math.min(clock.getDelta(), 0.1);
    if (!calm) {
      sun.rotation.y += seconds * 0.04;
      for (const body of bodies) {
        body.ball.rotation.y += seconds * 0.12;
        if (!selected) body.angle += seconds * body.look.speed * 0.6; // planets wait while you visit one
      }
      placeBodies();
    }
    if (flight) {
      const step = calm ? 1 : 1 - Math.exp(-seconds * 2.6); // fast at first, then slows down
      controls.target.lerp(flight.target, step);
      camera.position.lerp(flight.position, step);
      if (camera.position.distanceTo(flight.position) < 0.01) flight = null;
    }
    controls.update();
    renderer.render(scene, camera);
  });

  placeBodies();
  focus(null);

  function dispose() {
    renderer.setAnimationLoop(null);
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    controls.dispose();
    renderer.dispose();
  }
  return { focus, dispose };
}
