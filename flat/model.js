// Dimensions in metres. Y is vertical. Furniture is modelled in local coordinates.
export const tau = 2 * Math.PI,
  { sin, cos } = Math;
export const norm = (v) => v.map((x) => x / (Math.hypot(...v) || 1));
export const cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
export const sub = (a, b) => a.map((x, i) => x - b[i]);
export const add = (a, b, s = 1) => a.map((x, i) => x + s * b[i]);
export const rotate = ([x, y, z], a) => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];
export const [paint, wood, cloth, metal, glow, parquet, rug, tile, stone, glass, leather, paper, grain] =
  Array.from({ length: 13 }, (_, i) => i);

export function model() {
  const solids = [],
    shade = [],
    objects = [],
    walls = [];
  const batch = () => ({ vertices: [], indices: [] });
  const fixed = batch();
  let mesh = fixed,
    offset = [0, 0, 0],
    yaw = 0,
    seed = 413;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function group(x, y, z, a, body) {
    const o = offset,
      r = yaw;
    offset = world([x, y, z]);
    yaw += a;
    body();
    offset = o;
    yaw = r;
  }
  const world = (p) => add(offset, rotate(p, yaw));
  function bounds(x, y, z, w, h, d) {
    const [X, Y, Z] = world([x, y, z]),
      c = Math.abs(cos(yaw)),
      s = Math.abs(sin(yaw));
    const W = (w * c + d * s) / 2,
      D = (w * s + d * c) / 2;
    return [X - W, Y - h / 2, Z - D, X + W, Y + h / 2, Z + D];
  }
  function solid(x, z, w, d, h = 1, wall = false) {
    const b = bounds(x, h / 2, z, w, h, d);
    solids.push(b);
    if (wall) walls.push(b);
  }
  function action(id, name, box, travel, build, options = {}) {
    const prev = mesh;
    mesh = batch();
    const item = { id, name, box: bounds(...box), travel: rotate(travel, yaw), mesh, ...options };
    objects.push(item);
    build();
    mesh = prev;
    return item;
  }
  function vertex(p, n, c, m, u = 0, v = 0) {
    mesh.vertices.push(
      ...world(p),
      ...rotate(n, yaw),
      (c >> 16) / 255,
      ((c >> 8) & 255) / 255,
      (c & 255) / 255,
      m,
      u,
      v,
    );
  }
  function grid(U, V, c, m, point) {
    const start = mesh.vertices.length / 12;
    for (let j = 0; j <= V; j++)
      for (let i = 0; i <= U; i++) {
        const u = i / U,
          v = j / V,
          [p, n, tx = u, ty = v] = point(u, v);
        vertex(p, n, c, m, tx, ty);
        const k = start + j * (U + 1) + i;
        if (i && j) mesh.indices.push(k - U - 2, k - U - 1, k, k - U - 2, k, k - 1);
      }
  }
  function box(x, y, z, w, h, d, c, m = paint) {
    if (mesh === fixed && w * h * d > 0.0006 && m !== glow) shade.push(bounds(x, y, z, w, h, d));
    const size = [w, h, d],
      center = [x, y, z];
    for (let axis = 0; axis < 3; axis++)
      for (const sign of [-1, 1]) {
        const a = (axis + 1) % 3,
          b = (axis + 2) % 3;
        grid(1, 1, c, m, (u, v) => {
          const p = center.slice(),
            n = [0, 0, 0];
          n[axis] = sign;
          p[axis] += (sign * size[axis]) / 2;
          p[a] += (u - 0.5) * size[a];
          p[b] += (v - 0.5) * size[b];
          return [p, n, u * size[a], v * size[b]];
        });
      }
  }
  // A continuous cushion or ceramic shell, with an optional tilt about X.
  function oval(x, y, z, w, h, d, c, m = paint, k = 1, tilt = 0, N = 16) {
    const pow = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);
    const rot = ([a, b, e]) => [a, b * cos(tilt) - e * sin(tilt), b * sin(tilt) + e * cos(tilt)];
    if (mesh === fixed && w * h * d > 0.004) shade.push(bounds(x, y, z, w * 0.82, h * 0.83, d * 0.82));
    grid(N, N / 2, c, m, (u, v) => {
      const a = tau * u,
        b = (v - 0.5) * Math.PI;
      const q = [cos(a) * cos(b), sin(b), sin(a) * cos(b)],
        s = [w, h, d];
      const p = rot(q.map((f, i) => pow(f, k) * s[i] * 0.5));
      const n = norm(rot(q.map((f, i) => pow(f, 2 - k) / s[i])));
      return [add(p, [x, y, z]), n];
    });
  }
  function rod(a, b, r, c, m = paint, end = r, N = 10) {
    const dir = sub(b, a),
      axis = norm(dir);
    const e = norm(cross(axis, Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      f = cross(axis, e);
    grid(N, 1, c, m, (u, v) => {
      const n = add(
        e.map((t) => t * cos(u * tau)),
        f,
        sin(u * tau),
      );
      return [add(add(a, dir, v), n, r + (end - r) * v), norm(add(n, axis, (r - end) / Math.hypot(...dir)))];
    });
  }
  function turn(x, y, z, c, m, profile, N = 28) {
    for (let i = 0; i < profile.length - 2; i += 2) {
      const [a, r, b, s] = profile.slice(i, i + 4);
      grid(N, 1, c, m, (u, v) => {
        const X = cos(u * tau),
          Z = sin(u * tau),
          R = r + (s - r) * v;
        return [[x + R * X, y + a + (b - a) * v, z + R * Z], norm([X * (b - a), r - s, Z * (b - a)])];
      });
    }
  }
  const disc = (x, y, z, r, h, c, m = paint, N) => turn(x, y, z, c, m, [0, 0, 0, r, h, r, h, 0], N);
  const ring = (x, y, z, r, t, c, m = metal) =>
    grid(32, 8, c, m, (u, v) => {
      const a = u * tau,
        b = v * tau,
        R = r + t * cos(b);
      return [
        [x + R * cos(a), y + t * sin(b), z + R * sin(a)],
        [cos(a) * cos(b), sin(b), sin(a) * cos(b)],
      ];
    });
  return {
    fixed,
    solids,
    objects,
    shade,
    walls,
    group,
    random,
    box,
    solid,
    action,
    grid,
    rod,
    turn,
    disc,
    ring,
    oval,
  };
}
