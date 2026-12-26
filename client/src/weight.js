// Your weight on another planet = your weight on Earth x (its gravity / Earth's gravity)
const EARTH_GRAVITY = 9.8;

export function weightOn(planet, earthKg) {
  if (!(earthKg > 0)) return null;
  return Math.round(((earthKg * planet.gravity) / EARTH_GRAVITY) * 10) / 10;
}
