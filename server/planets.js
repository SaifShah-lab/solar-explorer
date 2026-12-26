// The facts shown on the website. db.js copies them into the database.
// diameter: km, distance: million km from the Sun, day: hours, year: Earth days,
// gravity: m/s2, temperature: average in Celsius. Source: NASA planetary fact sheet.
export const PLANETS = [
  { id: 'mercury', name: 'Mercury', fact: 'The smallest planet, and the closest to the Sun.', diameter: 4879, distance: 57.9, day: 4222.6, year: 88, gravity: 3.7, temperature: 167 },
  { id: 'venus', name: 'Venus', fact: 'The hottest planet. Its thick air traps heat.', diameter: 12104, distance: 108.2, day: 2802, year: 224.7, gravity: 8.9, temperature: 464 },
  { id: 'earth', name: 'Earth', fact: 'Our home, and the only place known to have life.', diameter: 12756, distance: 149.6, day: 24, year: 365.2, gravity: 9.8, temperature: 15 },
  { id: 'mars', name: 'Mars', fact: 'A cold desert. Rust in the soil makes it red.', diameter: 6792, distance: 228, day: 24.7, year: 687, gravity: 3.7, temperature: -65 },
  { id: 'jupiter', name: 'Jupiter', fact: 'The largest planet, with a storm wider than Earth.', diameter: 142984, distance: 778.5, day: 9.9, year: 4331, gravity: 23.1, temperature: -110 },
  { id: 'saturn', name: 'Saturn', fact: 'Its rings are made mostly of ice and rock.', diameter: 120536, distance: 1432, day: 10.7, year: 10747, gravity: 9, temperature: -140 },
  { id: 'uranus', name: 'Uranus', fact: 'It is tipped over and spins on its side.', diameter: 51118, distance: 2867, day: 17.2, year: 30589, gravity: 8.7, temperature: -195 },
  { id: 'neptune', name: 'Neptune', fact: 'The farthest planet, with the fastest winds.', diameter: 49528, distance: 4515, day: 16.1, year: 59800, gravity: 11, temperature: -200 },
];
