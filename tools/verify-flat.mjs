// Run with node tools/verify-flat.mjs. Walk the real collision map, then
// find a reachable, unobstructed viewpoint for every interaction.
import assert from 'node:assert/strict';
import { buildFlat } from '../flat/scene.js';
import { camera, prepare, step, target } from '../flat/engine.js';
import { prints } from '../flat/art.js';
import { readFileSync } from 'node:fs';
const scene = buildFlat();
prepare(scene);
const { objects, solids, byId } = scene;
for (const mesh of [scene.fixed, ...objects.map((it) => it.mesh)]) {
  assert(mesh.vertices.every(Number.isFinite));
  assert(mesh.indices.every((i) => i >= 0 && i < mesh.vertices.length / 12));
}
for (const p of prints) assert(readFileSync(new URL(p.src)).length > 100);
assert.equal(objects.filter((it) => it.art).length, 9);
assert.equal(new Set(objects.map((it) => it.id)).size, objects.length);
const player = { pos: [-0.23, 0, -0.39], yaw: 0, pitch: 0 };
const move = (axis, end) => {
  const d = (end - player.pos[axis]) / 100;
  for (let i = 0; i < 100; i++) step(player.pos, axis, d, solids);
  assert(Math.abs(player.pos[axis] - end) < 1e-5, 'blocked at ' + player.pos + ' heading to ' + end);
};
function aim(pos, it, taken = false) {
  const mid = it.shift.map((s, i) => s + 0.5 * (it.box[i] + it.box[i + 3]));
  const dx = mid[0] - pos[0],
    dz = mid[2] - pos[2];
  return target(
    camera({ pos, yaw: Math.atan2(dx, -dz), pitch: Math.atan2(mid[1] - 1.54, Math.hypot(dx, dz)) }),
    scene,
    taken,
  )?.id;
}
move(2, 1.43);
move(0, -1.98);
assert.equal(aim(player.pos, byId.kd2), 'kd2');
assert.notEqual(aim(player.pos, byId.arts_key), 'arts_key');
byId.kd2.t = 1;
byId.kd2.shift = byId.arts_key.shift = byId.kd2.travel;
assert.equal(aim(player.pos, byId.arts_key), 'arts_key');
assert.notEqual(aim(player.pos, byId.arts_key, true), 'arts_key');
move(0, 0.02);
assert.equal(aim(player.pos, byId.front_door), 'front_door');
assert.notEqual(aim([-0.898, 0, 2.057], byId.angel), 'angel');
// Flood from the corridor on a 10 cm grid. Colliding moves do not add cells.
const visited = new Set(),
  queue = [player.pos],
  seen = new Set();
for (const p of queue) {
  const key = p.map((n) => Math.round(n * 10)).join(',');
  if (visited.has(key)) continue;
  visited.add(key);
  assert(p[0] > -3.51 && p[0] < 3.56 && p[2] > -7.4 && p[2] < 8.25, 'escaped flat at ' + p);
  for (const it of objects)
    if (!seen.has(it.id) && (aim(p, it) === it.id || aim(p, it, true) === it.id)) seen.add(it.id);
  for (const axis of [0, 2])
    for (const d of [-0.1, 0.1]) {
      const next = p.slice();
      step(next, axis, d, solids);
      if (Math.abs(next[axis] - p[axis] - d) < 1e-6) queue.push(next);
    }
}
assert(queue.some((p) => p[2] < -6.5));
assert.deepEqual(
  objects.filter((it) => !it.decoration && !seen.has(it.id)).map((it) => it.id),
  [],
);
console.log(visited.size, 'walkable cells,', seen.size, 'interactions reachable, key and exit OK');
