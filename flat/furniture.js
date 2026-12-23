import { tau, cos, sin, wood, cloth, metal, glow, leather, grain, paint, rug, paper } from './model.js';

const black = 0x231f1d,
  oak = 0xc18e5b,
  teak = 0x854527,
  brass = 0xba8543,
  ivory = 0xeee5cb,
  chrome = 0xadb3ad;
const palette = [0xa53221, 0xd35a27, 0x294549, 0xc59853, 0x455366, 0xe2cca3, 0x352726, 0x9f9b7a];

export function objects(m) {
  const { group, rod, disc, turn, box, grid, random, oval, action, solid } = m;
  function books(x, y, z, w) {
    let u = 0;
    while (u < w - 0.055) {
      const d = 0.016 + random() * 0.036,
        h = 0.167 + random() * 0.14;
      const c = palette[Math.floor(random() * palette.length)];
      box(x + u + d / 2, y + h / 2, z, d - 0.001, h, 0.197, c);
      for (const a of [0.12, 0.77, 0.85])
        box(
          x + u + d / 2,
          y + h * a,
          z + 0.099,
          d * 0.79,
          a === 0.77 ? 0.012 : 0.004,
          0.003,
          c === 0xe2cca3 ? black : ivory,
        );
      u += d;
    }
  }
  function vase(x, y, z, h, c) {
    turn(x, y, z, c, paint, [
      0,
      0.208 * h,
      h * 0.23,
      h * 0.32,
      h * 0.59,
      h * 0.32,
      h * 0.78,
      h * 0.132,
      h,
      0.118 * h,
      h,
      0.092 * h,
      h * 0.66,
      h * 0.099,
    ]);
    disc(x, y + h * 0.84, z, h * 0.109, 0.002, black);
  }
  function pot(x, y, z, s) {
    turn(x, y, z, 0xb45a36, paint, [
      0,
      0.15 * s,
      0.297 * s,
      0.205 * s,
      0.297 * s,
      0.222 * s,
      0.36 * s,
      0.222 * s,
      0.36 * s,
      0,
    ]);
    disc(x, y + 0.36 * s, z, 0.2 * s, 0.009, 0x453124);
    for (let i = 0; i < 19; i++) {
      const a = i * 2.4,
        r = (0.35 - i * 0.014) * s,
        H = y + (0.54 + i * 0.046) * s;
      const X = x + cos(a) * r,
        Z = z + sin(a) * r;
      rod([x, y + 0.36 * s, z], [X, H, Z], s * 0.006, 0x465723, paint, s * 0.004, 6);
      group(X, H, Z, Math.PI / 2 - a, () => {
        const c = [0x334526, 0x738339, 0x173e2b, 0x445f2c][i % 4];
        for (const side of [-1, 1])
          grid(4, 12, c, paint, (u, v) => {
            const f = Math.pow(Math.max(0, sin(Math.PI * v)), 0.7) * (1.3 - 0.59 * v);
            const w = 0.125 * s * f * (1 - 0.53 * Math.pow(Math.abs(cos(4 * Math.PI * v)), 16) * u);
            const p = [side * u * w, (0.55 * v - 0.73 * v * v) * s - 0.39 * w * u, 0.37 * v * s];
            return [p, [side * 0.4, 0.81, 1.45 * v - 0.55]];
          });
        rod([0, 0, 0], [0, 0.047 * s, 0.192 * s], 0.003 * s, 0x829244);
      });
    }
  }
  // A real five-sided drawer, moving together with the handle and contents.
  function drawer(id, name, x, y, z, w, h, c, inside, travel = 0.31) {
    group(x, y, z, 0, () =>
      action(id, name, [0, 0, 0.008, w, h, 0.058], [0, 0, travel], () => {
        box(0, 0, 0, w, h, 0.023, c, grain);
        box(0, 0.015, 0.033, w * 0.37, 0.023, 0.057, brass, metal);
        box(0, -h * 0.39, -0.165, w - 0.016, 0.016, 0.317, oak, grain);
        for (const s of [-1, 1]) box(s * (w / 2 - 0.018), -0.017, -0.165, 0.012, h * 0.7, 0.31, oak, wood);
        box(0, -0.017, -0.317, w - 0.024, h * 0.7, 0.013, oak, grain);
        group(0, -h * 0.39 + 0.008, -0.157, 0, inside);
      }),
    );
  }
  return { books, vase, pot, drawer };
}

export function furnish(m) {
  const { box, oval, disc, turn, group, solid, rod, ring, random, action } = m;
  const { books, vase, pot, drawer } = objects(m);
  const right = Math.PI / 2;
  // Three separate down-filled modules in burnt-orange wool.
  group(-2.965, 0, -3.5, right, () => {
    solid(0, 0, 2.54, 0.912);
    for (const x of [-1.09, 1.09])
      for (const z of [-0.31, 0.31]) rod([x, 0.012, z], [x, 0.217, z], 0.021, teak, wood, 0.039);
    box(0, 0.194, 0, 2.51, 0.1, 0.865, teak, grain);
    for (const x of [-0.752, 0, 0.752]) {
      oval(x, 0.36, 0.067, 0.754, 0.259, 0.826, 0xc45422, cloth, 0.246, 0, 28);
      oval(x, 0.64, -0.31, 0.757, 0.671, 0.278, 0xb7481e, cloth, 0.302, -0.14, 28);
      for (const i of [-1, 1]) oval(x + i * 0.163, 0.685, -0.164, 0.024, 0.026, 0.014, 0x893319, cloth);
      box(x, 0.326, 0.479, 0.706, 0.006, 0.006, 0x7e391d);
    }
    for (const s of [-1, 1]) {
      oval(1.19 * s, 0.46, 0, 0.172, 0.549, 0.927, 0xad4019, cloth, 0.24);
      oval(s * 0.862, 0.649, -0.016, 0.412, 0.437, 0.223, s === 1 ? 0x2f514c : 0xdf9c2c, cloth, 0.526, -0.32);
      for (let i = -2; i < 3; i++)
        oval(s * 0.862 + i * 0.062, 0.653, 0.09, 0.008, 0.314, 0.009, ivory, cloth, 0.6, -0.32);
    }
  });
  box(-1.67, 0.015, -3.52, 2.52, 0.024, 2.32, 0xd8b487, rug);
  for (let i = 0; i < 102; i++)
    for (const s of [-1, 1]) box(-2.9 + i * 0.024, 0.017, -3.52 + s * 1.185, 0.011, 0.006, 0.064, ivory, cloth);
  // Elliptical slatted coffee table. Note sits on the near edge.
  group(-1.692, 0, -3.52, 0, () => {
    solid(0, 0, 0.691, 1.25);
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        rod([s * 0.21, 0, t * 0.497], [s * 0.159, 0.366, t * 0.379], 0.022, teak, wood, 0.039);
    for (let i = -4; i <= 4; i++) box(0.061 * i, 0.177, 0, 0.04, 0.021, 0.94, teak, wood);
    oval(0, 0.39, 0, 0.812, 0.073, 1.463, 0x7c3f24, wood, 0.57, 0, 36);
    for (let i = 0; i < 3; i++) {
      box(0.013, 0.445 + i * 0.036, -0.17, 0.31, 0.033, 0.264, palette[2 + i]);
      box(0.013, 0.445 + i * 0.036, -0.17, 0.312, 0.022, 0.257, ivory);
    }
    turn(-0.125, 0.426, 0.086, 0xe8dbc2, paint, [0, 0.041, 0.104, 0.055, 0.104, 0.049, 0.022, 0.038]);
    disc(-0.125, 0.51, 0.086, 0.047, 0.003, 0x381e0f);
    group(0.055, 0.431, 0.326, 0.21, () => {
      action(
        'note_key',
        'Read handwritten note',
        [0, 0.005, 0, 0.249, 0.04, 0.199],
        [0, 0, 0],
        () => {
          box(0, 0, 0, 0.223, 0.004, 0.176, 0xffefbf, paper);
          for (let i = 0; i < 6; i++)
            box(-0.011, 0.003, i * 0.019 - 0.055, 0.1 + random() * 0.064, 0.001, 0.003, 0x35455c);
        },
        { note: true },
      );
    });
  });
  // Bent plywood shell, buttoned leather and cast aluminium star feet.
  group(-0.218, 0, -4.029, -1.02, () => {
    solid(0, 0, 0.69, 0.679);
    for (let i = 0; i < 5; i++)
      rod(
        [0, 0.145, 0],
        [0.359 * cos((i * tau) / 5), 0.036, 0.359 * sin((i * tau) / 5)],
        0.027,
        black,
        metal,
        0.016,
      );
    disc(0, 0.081, 0, 0.046, 0.213, chrome, metal);
    oval(0, 0.284, 0, 0.766, 0.123, 0.723, teak, wood, 0.46);
    oval(0, 0.391, 0, 0.76, 0.164, 0.687, black, leather, 0.42);
    for (const s of [-1, 1]) {
      rod([s * 0.291, 0.271, -0.19], [s * 0.291, 0.903, -0.474], 0.029, black, metal);
      rod([s * 0.364, 0.279, 0.151], [s * 0.364, 0.601, -0.196], 0.019, chrome, metal);
      oval(s * 0.383, 0.559, 0.059, 0.14, 0.107, 0.402, black, leather, 0.44);
    }
    for (const [y, z] of [
      [0.625, -0.292],
      [0.945, -0.416],
    ]) {
      oval(0, y, z - 0.072, 0.762, 0.351, 0.083, 0x62351f, wood, 0.49, -0.32);
      oval(0, y, z, 0.723, 0.319, 0.162, black, leather, 0.5, -0.32);
      for (const s of [-1, 1]) oval(s * 0.167, y, z + 0.085, 0.037, 0.035, 0.014, 0x493c31, leather);
    }
  });
  // Fluted brass floor lamp.
  disc(-3.023, 0, -4.966, 0.19, 0.042, black);
  disc(-3.023, 0.04, -4.966, 0.013, 1.42, brass, metal);
  turn(-3.023, 1.236, -4.966, 0xffdc99, glow, [0, 0, 0, 0.257, 0.341, 0.18, 0.341, 0]);
  for (const y of [1.235, 1.578]) ring(-3.023, y, -4.966, y < 1.3 ? 0.257 : 0.18, 0.005, brass);
  pot(-2.58, 0, -5.438, 0.91);
  pot(0.739, 0, -5.422, 0.722);
  solid(-2.58, -5.438, 0.35, 0.35);
  solid(-3.023, -4.966, 0.28, 0.28);
  solid(0.739, -5.422, 0.26, 0.26);
  // Oak pedestal table and woven-seat, Y-back dining chairs.
  group(-2.15, 0, -1.13, 0.12, () => {
    solid(0, 0, 1.06, 1.06);
    turn(0, 0, 0, teak, wood, [0, 0.31, 0.042, 0.357, 0.083, 0.203, 0.168, 0.097, 0.639, 0.075, 0.706, 0.249]);
    disc(0, 0.705, 0, 0.612, 0.052, 0x97512c, grain, 56);
    vase(0, 0.757, 0, 0.253, 0x24474a);
    for (let i = -3; i <= 3; i++) {
      const a = [i * 0.07, 1.24 + 0.09 * cos(i * 3), sin(i) * 0.103];
      rod([0, 0.983, 0], a, 0.003, 0x54683c);
      oval(...a, 0.067, 0.092, 0.067, i % 2 ? 0xc93316 : 0xf9b632, paint, 0.76, -0.3 * i, 12);
    }
    for (const angle of [0, 2.13, 4.36])
      group(0, 0, 0, angle, () => {
        disc(0, 0.758, 0.412, 0.123, 0.012, ivory);
        ring(0, 0.772, 0.412, 0.114, 0.006, 0x2e504d, paint);
        group(0, 0, 0.823, 0, () => {
          solid(0, 0, 0.46, 0.441);
          for (const s of [-1, 1])
            for (const t of [-1, 1]) {
              rod([0.202 * s, 0, 0.207 * t], [0.173 * s, 0.44, 0.173 * t], 0.016, oak, wood, 0.023);
              rod([0.171 * s, 0.147, 0.193 * t], [0.171 * s, 0.147, 0], 0.012, oak, wood);
            }
          oval(0, 0.439, 0, 0.45, 0.063, 0.417, 0xcbac75, cloth, 0.36);
          for (const s of [-1, 1]) {
            rod([0.17 * s, 0.431, 0.161], [0.183 * s, 0.761, 0.166], 0.018, oak, wood);
            rod([0, 0.53, 0.195], [0.102 * s, 0.77, 0.224], 0.016, oak, wood);
          }
          rod([0, 0.43, 0.195], [0, 0.56, 0.195], 0.022, oak, wood);
          const q = (i) => [0.26 * sin(i * 0.17), 0.782 - 0.029 * (i / 9) ** 2, 0.248 * cos(i * 0.17)];
          for (let i = -9; i < 9; i++) rod(q(i), q(i + 1), 0.024, oak, wood);
        });
      });
    disc(0, 1.688, 0, 0.005, 0.831, black);
    for (const [y, r, c] of [
      [1.51, 0.106, 0xffac59],
      [1.555, 0.18, 0xe27148],
      [1.635, 0.304, ivory],
      [1.747, 0.157, ivory],
      [1.813, 0.092, ivory],
    ]) {
      turn(0, y, 0, c, paint, [0, 0, 0, r, 0.008, r, 0.067, r * 0.651, 0.098, 0.038, 0.098, 0], 48);
    }
  });
  // Hi-fi cabinet with sliding fronts and a stack of sleeves.
  group(0.358, 0, -1.173, -right, () => {
    solid(0, 0, 1.91, 0.465);
    for (const s of [-1, 1]) {
      for (const z of [-0.146, 0.146]) rod([s * 0.856, 0, z], [s * 0.813, 0.204, z], 0.017, teak, wood, 0.033);
      box(0.92 * s, 0.449, 0, 0.035, 0.53, 0.445, teak, wood);
    }
    for (const y of [0.19, 0.718]) box(0, y, 0, 1.89, 0.043, 0.469, teak, grain);
    box(0, 0.449, -0.208, 1.844, 0.503, 0.029, black);
    for (let i = 0; i < 70; i++) box(-0.866 + i * 0.012, 0.391, 0, 0.011, 0.352, 0.333, palette[i % 8]);
    for (let i = 0; i < 8; i++) box(0.45, 0.237 + i * 0.044, 0, 0.37, 0.038, 0.313, palette[i]);
    for (const s of [-1, 1])
      action(
        s < 0 ? 'sb_l' : 'sb_r',
        'record cabinet',
        [s * 0.452, 0.455, 0.246, 0.895, 0.49, 0.04],
        [-s * 0.79, 0, 0],
        () => {
          box(s * 0.452, 0.451, 0.238 + s * 0.022, 0.899, 0.48, 0.022, teak, grain);
          box(s * 0.829, 0.46, 0.259 + s * 0.022, 0.023, 0.19, 0.027, brass, metal);
        },
      );
    box(-0.078, 0.811, 0, 0.656, 0.139, 0.349, ivory);
    disc(-0.141, 0.883, 0, 0.153, 0.021, black);
    for (let i = 0; i < 9; i++) ring(-0.141, 0.906, 0, 0.076 + i * 0.008, 0.0009, 0x484341);
    disc(-0.141, 0.906, 0, 0.05, 0.003, 0xc24c26);
    rod([0.131, 0.944, -0.104], [-0.032, 0.925, 0.068], 0.008, chrome, metal);
    for (let i = 0; i < 30; i++) box(-0.371 + i * 0.009, 0.81, 0.176, 0.004, 0.087, 0.003, black);
    for (const x of [0.089, 0.192]) rod([x, 0.805, 0.175], [x, 0.805, 0.211], 0.025, black);
    vase(0.47, 0.74, 0, 0.282, 0x693123);
    disc(-0.674, 0.741, 0, 0.115, 0.027, brass, metal);
    disc(-0.674, 0.75, 0, 0.024, 0.241, brass, metal);
    oval(-0.674, 1.016, 0, 0.334, 0.229, 0.334, 0xffdeab, glow, 0.81);
  });
  // Study wall unit and writing desk.
  group(2.16, 0, -2.41, Math.PI, () => {
    solid(0, 0, 2.47, 0.31);
    for (let i = 0; i < 4; i++) box(-1.2 + i * 0.8, 0.561, 0, 0.026, 1.12, 0.31, teak, wood);
    for (const y of [0.06, 0.407, 0.755, 1.102]) {
      box(0, y, 0, 2.46, 0.028, 0.337, teak, grain);
      if (y < 1) for (const x of [-1.17, -0.37, 0.43]) if (y < 0.75 || x < 0) books(x, y + 0.014, 0.045, 0.749);
    }
    vase(-0.836, 1.116, 0, 0.361, ivory);
    vase(-0.613, 1.116, 0, 0.201, 0x9d4324);
    drawer('pc', 'plan drawer', 0.73, 0.925, 0.176, 0.724, 0.298, teak, () =>
      box(0, 0.022, 0, 0.43, 0.04, 0.234, ivory),
    );
  });
  group(3.19, 0, -4.41, -right, () => {
    solid(0, 0, 1.907, 0.667);
    box(0, 0.744, 0, 1.94, 0.044, 0.69, teak, grain);
    for (const x of [-0.886, 0.886]) box(x, 0.36, 0, 0.043, 0.72, 0.604, teak, wood);
    drawer('dd', 'desk drawer', -0.508, 0.641, 0.303, 0.69, 0.146, teak, () =>
      box(0, 0.027, 0, 0.23, 0.052, 0.21, 0x465057),
    );
    oval(0, 0.829, 0, 0.419, 0.131, 0.344, 0xb32419, paint, 0.184);
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 4; j++)
        disc(i * 0.033 - 0.15, 0.889, 0.138 - 0.033 * j, 0.013, 0.015 + j * 0.006, black, paint, 8);
    rod([-0.219, 0.932, -0.092], [0.219, 0.932, -0.092], 0.038, black);
    box(0, 1.01, -0.115, 0.234, 0.207, 0.006, ivory);
    disc(0.653, 0.77, 0, 0.102, 0.024, black);
    rod([0.652, 0.791, 0], [0.788, 1.17, -0.092], 0.015, black);
    rod([0.788, 1.17, -0.092], [0.421, 1.364, 0.063], 0.014, black);
    turn(0.421, 1.18, 0.063, 0x2d4944, metal, [0, 0.148, 0.11, 0.079, 0.195, 0.047, 0.195, 0]);
    disc(0.421, 1.183, 0.063, 0.143, 0.007, 0xffdc94, glow);
    solid(0, 0.688, 0.44, 0.442);
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        rod([x * 0.22, 0, 0.69 + z * 0.22], [x * 0.14, 0.449, 0.69 + z * 0.14], 0.017, oak, wood, 0.026);
    oval(0, 0.451, 0.69, 0.497, 0.081, 0.46, 0xd59817, paint, 0.48);
    oval(0, 0.649, 0.9, 0.485, 0.442, 0.067, 0xd59817, paint, 0.62, 0.17);
  });
  pot(1.292, 0, -5.347, 1.056);
  solid(1.292, -5.347, 0.4, 0.4);
  box(1.64, 0.187, -3.86, 0.627, 0.374, 0.918, teak, wood);
  solid(1.64, -3.86, 0.627, 0.918);
  oval(1.64, 0.423, -3.86, 0.678, 0.178, 0.962, 0x627457, cloth, 0.26);
  oval(1.64, 0.562, -4.192, 0.663, 0.219, 0.244, 0xc57432, cloth, 0.78);
}
