import { model, wood, grain, metal, tile, stone, parquet, glow, glass, cloth, paint } from './model.js';
import { prints } from './art.js';
import { furnish } from './furniture.js';
import { serviceRooms } from './rooms.js';

export function buildFlat() {
  const m = model();
  const { box, solid, group, action, grid, rod, disc, oval } = m;
  const H = 2.52,
    plaster = 0xeee9db,
    teak = 0x77472b,
    trim = 0x342721,
    steel = 0xc6c9c6;
  const PI = Math.PI;
  function frame(id, x, y, z, a, w, mat = 0.06) {
    const art = prints.find((p) => p.id === id),
      h = w * art.ratio;
    const W = w + 2 * mat,
      D = h + 2 * mat;
    group(x, y, z, a, () => {
      box(0, 0, 0.022, W + 0.045, D + 0.045, 0.043, 0x33231c, wood);
      box(0, 0, 0.044, W + 0.008, D + 0.008, 0.007, 0xc29452, metal);
      box(0, 0, 0.048, W, D, 0.004, 0xf5edd7);
      action(
        id,
        art.title,
        [0, 0, 0.055, W, D, 0.035],
        [0, 0, 0],
        () => {
          grid(1, 1, 0xffffff, art.layer, (u, v) => [[(u - 0.5) * w, (v - 0.5) * h, 0.052], [0, 0, 1], u, 1 - v]);
        },
        { art },
      );
    });
  }
  function wall(x, z, w, d, h = H, c = plaster, y = 0) {
    box(x, y + h / 2, z, w, h, d, c);
    if (y < 1.6) solid(x, z, w, d, y + h, true);
    if (y === 0) {
      box(x, 0.048, z, w + 0.014, 0.096, d + 0.014, 0xb7a591, grain);
      box(x, 0.094, z, w + 0.018, 0.013, d + 0.018, 0xf9f4e5);
    }
  }
  function trimDoor(x, z, a, w) {
    group(x, 0, z, a, () => {
      for (const s of [-1, 1]) {
        box((s * w) / 2, 1.045, 0, 0.049, 2.09, 0.138, teak, wood);
        box(s * (w / 2 + 0.026), 1.05, 0, 0.013, 2.1, 0.151, trim, wood);
      }
      box(0, 2.093, 0, w + 0.06, 0.052, 0.147, teak, grain);
      box(0, 0.006, 0, w, 0.012, 0.1, 0xbf9451, metal);
    });
  }
  // The south half steps out into the study. Kitchen hatch and bathroom
  // share a central service core. The bedroom looks onto the access gallery.
  for (const [x, z, w, d] of [
    [-1.45, -2.95, 4.1, 5.9],
    [2.075, -4.075, 2.95, 3.65],
    [-1.25, 4.125, 4.5, 8.25],
  ]) {
    box(x, -0.07, z, w, 0.14, d, 0xb98051, parquet);
    box(x, H + 0.082, z, w, 0.164, d, 0xf8f4ed);
  }
  wall(-3.56, 1.175, 0.12, 14.15);
  wall(0.66, -1.125, 0.12, 2.25, H, 0x425955);
  wall(2.075, -2.19, 3.07, 0.12, H, 0x425955);
  wall(3.61, -4.075, 0.12, 3.65);
  wall(1.06, 4.125, 0.12, 8.25);
  wall(0.8, 0, 0.4, 0.12);
  wall(-1.495, 0, 0.91, 0.12);
  wall(-3.4, 0, 0.2, 0.12);
  wall(-2.625, 0, 1.35, 0.12, 0.993);
  wall(-2.625, 0, 1.35, 0.12, 0.54, plaster, 1.98);
  box(-2.625, 1, 0, 1.43, 0.042, 0.36, teak, grain);
  trimDoor(-2.625, 0, 0, 1.35);
  wall(-0.22, 0, 1.64, 0.12, 0.42, plaster, 2.1);
  trimDoor(-0.22, 0, 0, 1.64);
  for (const [start, end] of [
    [0, 0.62],
    [1.78, 3],
    [3.93, 4.65],
  ])
    wall(-0.62, (start + end) / 2, 0.105, end - start);
  for (const [z, w] of [
    [1.2, 1.16],
    [3.465, 0.93],
  ]) {
    wall(-0.62, z, 0.105, w, 0.42, plaster, 2.1);
    trimDoor(-0.62, z, PI / 2, w);
  }
  wall(-2.09, 2.32, 2.82, 0.106);
  wall(-1.81, 4.65, 3.38, 0.106);
  wall(0.94, 4.65, 0.12, 0.106);
  wall(0.38, 4.65, 1, 0.106, 0.42, plaster, 2.1);
  trimDoor(0.38, 4.65, 0, 1);
  // Linen runner and Bakelite entry-phone, with a coiled cord.
  box(0.13, 0.012, 2.245, 0.84, 0.021, 3.46, 0x6e352d, cloth);
  for (const x of [-0.248, -0.192, 0.452, 0.508]) box(x, 0.025, 2.245, 0.02, 0.005, 3.44, 0xeac786, cloth);
  for (let i = 0; i < 9; i++) {
    const z = 0.698 + i * 0.383;
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        group(0.13 + s * 0.096, 0, z + t * 0.06, s * t * 0.576, () => {
          box(0, 0.025, 0, 0.217, 0.005, 0.025, 0xd38241, cloth);
        });
  }
  box(0.973, 1.413, 2.225, 0.049, 0.268, 0.129, 0xbba477);
  box(0.917, 1.415, 2.235, 0.049, 0.204, 0.045, trim);
  for (const y of [1.302, 1.526]) oval(0.915, y, 2.235, 0.093, 0.072, 0.074, trim);
  for (let i = 0; i < 22; i++) disc(0.954, 1.016 + i * 0.013, 2.231, 0.016, 0.008, trim, paint, 8);
  // Folding screen, parked against the return. Glazed amber transom.
  box(0.6, 2.43, -4.075, 0.12, 0.17, 3.65, 0xe8e2d4);
  box(0.6, 2.343, -4.075, 0.045, 0.014, 3.65, trim);
  for (let i = 0; i < 3; i++) {
    const x = 0.585 + i * 0.055,
      z = -2.62 - i * 0.116;
    box(x, 1.17, z, 0.051, 2.32, 0.729, teak, wood);
    box(x - 0.028, 1.17, z, 0.008, 2.19, 0.636, 0xb27445, wood);
    box(x - 0.043, 1.08, z - 0.247, 0.027, 0.197, 0.025, 0xaf844c, metal);
  }
  solid(0.65, -2.74, 0.19, 0.99, 2.32, true);
  box(0.6, 0.008, -4.075, 0.045, 0.016, 3.65, 0xbb935a, metal);
  // Entry door and brass furniture.
  group(0.996, 0, 1.41, -PI / 2, () => {
    trimDoor(0, 0, 0, 0.976);
    action(
      'front_door',
      'Leave flat',
      [0, 1, 0.063, 0.95, 2, 0.14],
      [0, 0, 0],
      () => {
        box(0, 1.03, 0.036, 0.937, 2.06, 0.06, 0x934728, wood);
        for (const y of [0.155, 1.97]) box(0, y, 0.073, 0.92, 0.055, 0.014, teak, grain);
        box(0, 0.56, 0.084, 0.32, 0.082, 0.022, 0xae854c, metal);
        box(0, 0.565, 0.098, 0.26, 0.021, 0.01, trim);
        box(0.357, 1.04, 0.094, 0.069, 0.217, 0.035, steel, metal);
        rod([0.36, 1.06, 0.157], [0.219, 1.06, 0.157], 0.019, steel, metal);
        box(0.36, 1.06, 0.13, 0.026, 0.027, 0.072, steel, metal);
        oval(0, 1.56, 0.075, 0.045, 0.045, 0.027, 0xad894a, metal);
      },
      { exit: true },
    );
  });
  for (const z of [1.95, 4.04]) {
    disc(0.18, 2.403, z, 0.171, 0.085, 0xffe3ae, glow);
    disc(0.18, 2.48, z, 0.18, 0.04, trim);
  }
  // Sliding hardwood windows. Leave a genuine gap onto the loggia.
  function windows(z, spans, open) {
    box((spans.at(-1) + spans[0]) / 2, 2.432, z, spans.at(-1) - spans[0], 0.176, 0.202, trim, grain);
    for (let i = 0; i < spans.length - 1; i++) {
      const a = spans[i],
        b = spans[i + 1],
        x = (a + b) / 2;
      box(a, 1.19, z, 0.066, 2.38, 0.151, trim, wood);
      box(a + 0.037, 1.19, z, 0.01, 2.38, 0.098, 0xaa7d4c, metal);
      box(x, 0.024, z, b - a, 0.048, 0.155, steel, metal);
      if (i === open) continue;
      solid(x, z, b - a, 0.12, 2.39, true);
      box(x, 0.104, z, b - a, 0.146, 0.12, trim, grain);
      box(x, 2.31, z, b - a, 0.093, 0.12, teak, grain);
      box(x, 1.01, z, b - a, 0.044, 0.08, teak, grain);
      for (const h of [0.4, 1.74]) box(a + 0.049, h, z, 0.014, 0.139, 0.16, 0xb69467, metal);
    }
    box(spans.at(-1), 1.19, z, 0.082, 2.38, 0.15, trim, wood);
  }
  windows(-5.9, [-3.5, -2.43, -1.37, -0.31, 0.64, 1.63, 2.6, 3.55], 3);
  windows(8.25, [-3.5, -2.31, -1.14, -0.02, 1], -1);
  // Pleated linen curtains in the reveals.
  for (const [x, z, w] of [
    [-3.24, -5.68, 0.43],
    [3.31, -5.67, 0.38],
    [-3.13, 8, 0.63],
    [0.68, 8, 0.55],
  ]) {
    grid(96, 10, 0xd6bd94, cloth, (u, v) => {
      const a = u * 8 * 2 * PI;
      return [
        [x + (u - 0.5) * w * (1.13 - 0.18 * v), 0.038 + 2.39 * v, 0.055 * Math.sin(a) + z],
        [Math.cos(a) * -0.87, 0, z > 0 ? -0.5 : 0.5],
      ];
    });
  }
  // Real, recessed pictures with a narrow brass slip.
  frame('lake', -3.5, 1.568, -3.51, PI / 2, 1.37, 0.073);
  frame('portrait', 0.6, 1.56, -1.05, -PI / 2, 0.67, 0.059);
  frame('angel', -0.565, 1.5, 2.392, PI / 2, 0.88, 0.065);
  frame('garden', -3.5, 1.53, -1.12, PI / 2, 0.85);
  frame('snow', 0.995, 1.5, 3.28, -PI / 2, 0.56);
  frame('autumn', 2.17, 1.65, -2.25, PI, 1.89, 0.081);
  frame('cloud', 3.55, 1.61, -3.42, -PI / 2, 0.694);
  frame('paris', -3.5, 1.57, 6.41, PI / 2, 1.27);
  frame('apples', -0.982, 1.55, 4.703, 0, 0.77);
  furnish(m);
  serviceRooms(m);
  balcony(m);
  return m;
}

function balcony({ box, solid, group, rod, disc, oval, random }) {
  const cement = 0xb7aca0,
    blue = 0x293f4b;
  for (const z of [-6.69, 9.02]) {
    box(0.025, -0.095, z, 7.06, 0.15, 1.59, 0xa85238, tile);
    box(0.025, 2.632, z, 7.18, 0.223, 1.61, cement, stone);
  }
  for (const x of [-3.55, 3.6]) {
    box(x, 1.26, -6.69, 0.156, 2.52, 1.63, cement, stone);
    solid(x, -6.69, 0.156, 1.63, 2.52, true);
  }
  solid(0.025, -7.391, 7.15, 0.19, 1.13, true);
  box(0.025, 0.201, -7.391, 7.1, 0.566, 0.181, cement, stone);
  box(0.025, 0.514, -7.37, 7.1, 0.103, 0.27, cement, stone);
  for (const y of [0.68, 1.035]) rod([-3.55, y, -7.34], [3.6, y, -7.34], 0.025, blue, metal);
  for (let i = 0; i <= 32; i++) box(-3.51 + 0.22 * i, 0.816, -7.339, 0.015, 0.487, 0.022, blue, metal);
  for (const x of [-2.83, -1.5, 1.59, 2.92]) {
    box(x, 0.763, -7.215, 1.195, 0.241, 0.226, 0xa14d32, stone);
    box(x, 0.879, -7.215, 1.24, 0.041, 0.25, 0xbf6948);
    box(x, 0.906, -7.215, 1.18, 0.02, 0.208, 0x452615);
    for (let i = 0; i < 26; i++) {
      const X = x + random() * 1.1 - 0.55,
        y = 0.91 + random() * 0.123,
        z = -7.12 - random() * 0.18;
      oval(X, y, z, 0.17, 0.157, 0.16, i % 2 ? 0x486631 : 0x29462a, paint, 1, 0, 8);
      const h = y + 0.086 + random() * 0.152;
      rod([X, y, z], [X, h, z], 0.004, 0x4f7829, paint, 0.003, 5);
      const c = [0xbc1c28, 0xd43c56, 0xffddd2, 0xe86473][i % 4];
      for (let j = -1; j <= 1; j++)
        oval(
          X + j * 0.029,
          h + 0.023 * (1 - Math.abs(j)),
          z + 0.02 * j,
          0.063,
          0.067,
          0.062,
          c,
          paint,
          0.76,
          0,
          6,
        );
    }
  }
  // A pair of folding chairs on the quarry tiles.
  for (const x of [-2.91, -1.6])
    group(x, 0, -6.665, x < -2 ? 1.04 : -1.04, () => {
      solid(0, 0, 0.401, 0.396);
      for (const s of [-1, 1]) {
        rod([s * 0.196, 0, -0.201], [s * 0.196, 0.462, 0.192], 0.014, blue, metal);
        rod([s * 0.196, 0, 0.206], [s * 0.196, 0.822, -0.237], 0.014, blue, metal);
      }
      for (let i = 0; i < 6; i++) box(0, 0.45, -0.154 + i * 0.067, 0.428, 0.027, 0.056, 0xb47138, grain);
      for (let i = 0; i < 3; i++)
        box(0, 0.646 + i * 0.077, -0.163 - i * 0.038, 0.434, 0.062, 0.019, 0xb47138, grain);
    });
  solid(-2.269, -6.729, 0.47, 0.47);
  disc(-2.269, 0, -6.729, 0.189, 0.031, blue);
  disc(-2.269, 0.031, -6.729, 0.027, 0.628, blue);
  disc(-2.269, 0.651, -6.729, 0.306, 0.037, 0xd8d6bd);
  disc(-2.269, 0.689, -6.729, 0.055, 0.084, 0xf6eedc);
  // Lake, west terrace, tall towers and rear access deck.
  box(0, -4.12, -27, 130, 0.1, 42, 0x56878a);
  for (let i = 0; i < 130; i++)
    box(random() * 35 - 18, -4.057, -8 - random() * 25, 0.15 + random(), 0.01, 0.055, 0x8fb4ae);
  box(0, -3.9, 16, 70, 0.21, 21, 0x6c7554);
  for (const [x, z, w, h] of [
    [-18, -41, 38, 6],
    [21, -39, 39, 6],
    [-12, -62, 9, 15],
    [6, -67, 9, 18],
    [2, 21, 48, 5],
  ]) {
    const side = z > 0 ? -1 : 1;
    box(x, h * 1.42 - 4, z, w, h * 2.86, 5, 0x576265);
    for (let i = 0; i < h; i++) {
      const y = i * 2.86 - 3.7;
      box(x, y, z + side * 3, w + 0.64, 0.55, 1.45, 0xc5bcaa);
      box(x, y + 0.71, z + side * 3.64, w, 0.117, 0.14, blue);
      box(x, y + 2.41, z + side * 2.73, w, 0.47, 0.56, 0x80796f);
      for (let j = 0; j < w; j += 2.18) {
        box(x - w / 2 + j, y + 1.34, z + side * 2.673, 0.11, 2.71, 0.36, cement);
        if (random() < 0.42) box(x - w / 2 + j + 0.64, y + 1.36, z + side * 2.529, 0.74, 2, 0.047, 0xb0a899);
      }
    }
  }
  for (const [x, z] of [
    [-6, -17],
    [17, -22],
    [1.7, -26],
  ]) {
    disc(x, -4.101, z, 2.763, 0.621, 0x98533d);
    disc(x, -3.48, z, 2.713, 0.163, 0x466735);
    for (let i = 0; i < 19; i++)
      oval(x + 2 * Math.cos(i), -3.12, z + 2 * Math.sin(i), 1.1, 0.606, 1.1, 0x547145, paint, 1, 0, 10);
  }
  for (let i = 0; i < 68; i++) {
    const x = random() * 52 - 26,
      z = i < 33 ? -33 + random() * 5 : 13 + random() * 5;
    rod([x, -4, z], [x, 1, z], 0.159, 0x5f4531);
    for (let j = 0; j < 5; j++)
      oval(
        x + random() * 2,
        random() * 3 - 1.6,
        z,
        2.95,
        2.79,
        3.12,
        [0x466239, 0x78904c, 0x344f33][j % 3],
        paint,
        1,
        0,
        8,
      );
  }
}
