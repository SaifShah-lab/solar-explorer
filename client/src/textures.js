// Paints the surface of each planet with code, so no image files are needed.
import * as THREE from 'three';
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';

const noise = new ImprovedNoise();

// Adds several layers of noise together: big shapes first, then finer detail.
function layers(x, y, z, count = 5) {
  let total = 0;
  for (let i = 0, size = 1, strength = 0.5; i < count; i++, size *= 2.1, strength *= 0.5) {
    total += noise.noise(x * size, y * size, z * size) * strength;
  }
  return total; // about -0.5 to 0.5
}

// Blends between a list of colours. t = 0 gives the first and t = 1 gives the last.
function blend(colours, t) {
  const position = Math.min(Math.max(t, 0), 0.9999) * (colours.length - 1);
  const i = Math.floor(position);
  const part = position - i;
  return colours[i].map((value, c) => value + (colours[i + 1][c] - value) * part);
}

const rocky = (colours, scale) => (x, y, z) => blend(colours, 0.5 + layers(x * scale, y * scale, z * scale, 6) * 1.5);

// Gas planets have stripes that follow the height (y), bent slightly by noise.
const striped = (colours, stripes, bend) => (x, y, z) => {
  const wave = layers(x * 2, y * 7, z * 2, 5) * bend;
  return blend(colours, 0.5 + 0.5 * Math.sin((y + wave) * stripes) + layers(x * 3, y * 22, z * 3, 3) * 0.35);
};

const jupiterStripes = striped([[140, 88, 58], [196, 142, 98], [232, 208, 172], [246, 234, 212]], 17, 0.13);

const PAINT = {
  sun: rocky([[214, 74, 8], [255, 140, 24], [255, 196, 70], [255, 240, 176]], 4),
  mercury: rocky([[62, 57, 54], [122, 113, 106], [176, 166, 155]], 4),
  venus: striped([[186, 122, 54], [222, 172, 96], [244, 216, 156]], 7, 0.5),
  earth(x, y, z) {
    const land = layers(x * 1.7 + 4, y * 1.7, z * 1.7, 6);
    const cloud = layers(x * 3 + 9, y * 5, z * 3, 5);
    let colour = land > 0.03
      ? blend([[48, 98, 48], [92, 116, 58], [168, 146, 96], [120, 96, 70]], (land - 0.03) * 4)
      : blend([[6, 26, 74], [14, 62, 128], [38, 116, 166]], 1 + land * 3);
    if (Math.abs(y) + land * 0.12 > 0.94) colour = [236, 243, 248];           // ice at the poles
    return blend([colour, [255, 255, 255]], (cloud - 0.06) * 4.5);            // clouds on top
  },
  mars(x, y, z) {
    if (Math.abs(y) + layers(x * 4, y * 4, z * 4) * 0.12 > 0.94) return [240, 232, 226];
    return rocky([[98, 42, 24], [176, 82, 42], [214, 124, 72], [232, 164, 112]], 2.2)(x, y, z);
  },
  jupiter(x, y, z) {
    // The Great Red Spot is an oval at one place on the surface.
    const spot = Math.hypot((Math.atan2(z, x) - 0.9) / 0.3, (y + 0.36) / 0.13);
    const base = jupiterStripes(x, y, z);
    return spot < 1.15 ? blend([[176, 66, 38], [206, 108, 70], base], spot / 1.15) : base;
  },
  saturn: striped([[176, 142, 92], [214, 184, 132], [238, 218, 174]], 13, 0.03),
  uranus: striped([[136, 202, 212], [168, 222, 228], [190, 234, 236]], 4, 0.03),
  neptune: striped([[28, 58, 158], [46, 92, 200], [96, 146, 232]], 8, 0.12),
};

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function planetTexture(id, width = 768) {
  const height = width / 2;
  return canvasTexture(width, height, (ctx) => {
    const image = ctx.createImageData(width, height);
    for (let row = 0, p = 0; row < height; row++) {
      const latitude = (row / height) * Math.PI;
      for (let column = 0; column < width; column++, p += 4) {
        // Use the matching point on a ball, so the left and right edges join up.
        const longitude = (column / width) * Math.PI * 2;
        const [r, g, b] = PAINT[id](Math.sin(latitude) * Math.cos(longitude), Math.cos(latitude), Math.sin(latitude) * Math.sin(longitude));
        image.data[p] = r;
        image.data[p + 1] = g;
        image.data[p + 2] = b;
        image.data[p + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  });
}

// Thin see-through bands, from the inner edge of Saturn's rings to the outer edge.
export function ringTexture() {
  return canvasTexture(512, 1, (ctx) => {
    for (let x = 0; x < 512; x++) {
      const gap = x > 330 && x < 358;
      const strength = gap ? 0.04 : 0.55 + layers(x * 0.045, 0, 0, 4) * 1.1;
      const edge = Math.min(1, x / 40, (511 - x) / 12);
      ctx.fillStyle = `rgba(224, 200, 160, ${Math.max(0, strength * edge)})`;
      ctx.fillRect(x, 0, 1, 1);
    }
  });
}

export function glowTexture() {
  return canvasTexture(256, 256, (ctx) => {
    const glow = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    glow.addColorStop(0, 'rgba(255, 214, 140, 1)');
    glow.addColorStop(0.25, 'rgba(255, 150, 50, 0.45)');
    glow.addColorStop(0.55, 'rgba(255, 96, 20, 0.1)');
    glow.addColorStop(1, 'rgba(255, 80, 10, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 256, 256);
  });
}
