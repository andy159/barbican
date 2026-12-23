import { add, cross } from './model.js';
import { renderer } from './render.js';

export const storageKey = 'barbican.keys.artsCentre';
const R = 0.191;
export function camera(player) {
  const { pos, yaw, pitch } = player;
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    h = Math.cos(pitch);
  const forward = [s * h, Math.sin(pitch), -c * h],
    right = [c, 0, s];
  return { eye: add(pos, [0, 1.54, 0]), forward, right, up: cross(right, forward), tan: 0.557 };
}
export function step(pos, axis, delta, solids) {
  if (!delta) return;
  const other = 2 - axis;
  let end = pos[axis] + delta;
  for (const b of solids) {
    const gap = Math.max(0, b[other] - pos[other], pos[other] - b[other + 3]);
    if (gap >= R) continue;
    const r = Math.sqrt(R * R - gap * gap);
    if (delta > 0 && pos[axis] <= b[axis] - r + 0.00001) end = Math.min(end, b[axis] - r);
    if (delta < 0 && pos[axis] >= b[axis + 3] + r - 0.00001) end = Math.max(end, b[axis + 3] + r);
  }
  pos[axis] = end;
}
function ray({ eye, forward }, box, shift = [0, 0, 0]) {
  let lo = 0,
    hi = Infinity;
  for (let i = 0; i < 3; i++) {
    const a = box[i] + shift[i] - eye[i],
      b = box[i + 3] + shift[i] - eye[i],
      d = forward[i];
    if (Math.abs(d) < 1e-7) {
      if (a > 0 || b < 0) return Infinity;
    } else {
      lo = Math.max(lo, Math.min(a / d, b / d));
      hi = Math.min(hi, Math.max(a / d, b / d));
    }
    if (lo > hi) return Infinity;
  }
  return lo;
}
export function prepare(scene) {
  scene.byId = Object.fromEntries(scene.objects.map((o) => [o.id, o]));
  for (const it of scene.objects) Object.assign(it, { t: 0, open: false, shift: [0, 0, 0] });
}
export function target(cam, scene, taken) {
  let found = null,
    nearest = 3.4;
  for (const wall of scene.walls) nearest = Math.min(nearest, ray(cam, wall) + 0.01);
  for (const item of scene.objects) {
    if (item.decoration || (item.pickup && (taken || scene.byId[item.parent].t < 0.94))) continue;
    // The open drawer includes its tray, so looking into it still offers
    // the pickup after the front has slid out of the centre of the view.
    const tray = item.id === 'kd2' && item.t > 0.94 && !taken;
    const box = tray ? item.box.slice() : item.box;
    if (tray) {
      box[0] -= 0.285;
      box[4] -= 0.006;
    }
    const d = ray(cam, box, item.shift);
    if (d < nearest && d < (item.art ? 3.4 : 1.83)) {
      nearest = d;
      found = tray ? scene.byId.arts_key : item;
    }
  }
  return found;
}
export async function createEngine(canvas, scene) {
  prepare(scene);
  const draw = await renderer(canvas, scene);
  const player = { pos: [-0.23, 0, -0.39], yaw: -0.296, pitch: -0.112 };
  const keys = new Set(),
    prompt = document.querySelector('#prompt'),
    dialog = document.querySelector('dialog');
  let taken = false,
    aimed = null,
    until = 0,
    message = '',
    drag = null,
    running = false,
    last = 0;
  try {
    taken = localStorage.getItem(storageKey) === '1';
  } catch {}
  function flash(text, ms = 2400) {
    message = text;
    until = performance.now() + ms;
  }
  function mark() {
    document.querySelector('#keymark').textContent = taken ? '◆  ARTS CENTRE KEY' : '';
  }
  mark();
  async function inspect(art) {
    keys.clear();
    document.exitPointerLock?.();
    const img = new Image();
    img.src = art.src;
    await img.decode();
    const [x, y, w, h] = art.crop,
      pic = dialog.querySelector('canvas');
    pic.width = Math.round(img.width * w);
    pic.height = Math.round(img.height * h);
    pic
      .getContext('2d')
      .drawImage(img, x * img.width, y * img.height, pic.width, pic.height, 0, 0, pic.width, pic.height);
    dialog.querySelector('h2').textContent = art.title;
    dialog.querySelector('small').textContent = [art.artist, art.date].filter(Boolean).join(' · ');
    dialog.showModal();
  }
  function interact() {
    if (dialog.open) {
      dialog.close();
      return true;
    }
    const it = target(camera(player), scene, taken);
    if (!it) return false;
    until = 0;
    if (it.art) inspect(it.art);
    else if (it.note)
      flash('The Arts Centre key is in the kitchen. Second drawer from the left, beneath the hob.  x', 5500);
    else if (it.exit) location.href = 'index.html?at=343,46';
    else if (it.pickup) {
      try {
        localStorage.setItem(storageKey, '1');
      } catch {
        flash('Enable local storage to carry the key back to the estate.');
        return false;
      }
      taken = true;
      mark();
      flash('Arts Centre key collected. The front door is in the hall.');
    } else it.open = !it.open;
    return true;
  }
  function look(dx, dy) {
    player.yaw += dx;
    player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch + dy));
  }
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyE' || e.code === 'Enter') {
      if (!e.repeat) interact();
      e.preventDefault();
      return;
    }
    if (dialog.open) return;
    keys.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => {
    keys.clear();
    drag = null;
  });
  canvas.onpointerdown = (e) => {
    if (document.pointerLockElement === canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, total: 0 };
  };
  canvas.onpointermove = (e) => {
    if (!drag || document.pointerLockElement) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.total += Math.abs(dx) + Math.abs(dy);
    look(dx * 0.004, -dy * 0.004);
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerup = () => {
    if (drag && drag.total < 4) {
      try {
        canvas.requestPointerLock?.()?.catch(() => flash('Drag or use the arrow keys to look around.'));
      } catch {}
    }
    drag = null;
  };
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === canvas) look(e.movementX * 0.0025, -e.movementY * 0.0025);
  });
  const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
  function update(dt) {
    look(axis('ArrowRight', 'ArrowLeft') * dt * 1.79, axis('ArrowUp', 'ArrowDown') * dt * 1.27);
    const x = axis('KeyD', 'KeyA'),
      z = axis('KeyW', 'KeyS');
    const speed = (dt * 2.12) / Math.max(1, Math.hypot(x, z)),
      s = Math.sin(player.yaw),
      c = Math.cos(player.yaw);
    step(player.pos, 0, (x * c + z * s) * speed, scene.solids);
    step(player.pos, 2, (x * s - z * c) * speed, scene.solids);
    for (const it of scene.objects) {
      it.t = Math.max(0, Math.min(1, it.t + (it.open ? 1 : -1) * dt * 3.2));
      it.shift = it.parent ? scene.byId[it.parent].shift : it.travel.map((v) => v * it.t * it.t * (3 - 2 * it.t));
    }
  }
  let slow = 0,
    scale = 1,
    lastMove = 0,
    previous = '',
    lastDraw = -Infinity;
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const elapsed = now - last;
    last = now;
    if (dialog.open) return;
    // Lower the cost of movement on software WebGL and older GPUs.
    if (elapsed > 41 && performance.now() > 1300) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow > 8 && scale > 0.52) {
      scale *= 0.78;
      slow = 0;
    }
    update(Math.min(0.09, elapsed / 1000));
    const cam = camera(player);
    aimed = target(cam, scene, taken);
    const label =
      aimed &&
      (aimed.art ? 'View ' : aimed.travel.some(Boolean) ? (aimed.open ? 'Close ' : 'Open ') : '') + aimed.name;
    const text = now < until ? message : label ? 'E  ·  ' + label : '';
    if (prompt.textContent !== text) prompt.textContent = text;
    const view = [
      ...player.pos,
      player.yaw,
      player.pitch,
      innerWidth,
      innerHeight,
      taken,
      ...scene.objects.map((it) => it.t),
    ].join();
    if (view !== previous || scene.objects.some((it) => it.t > 0 && it.t < 1)) lastMove = now;
    previous = view;
    // Restore full detail when still. Only the kitchen glint needs idle frames.
    const moving = now - lastMove < 300;
    const nearGlint = player.pos[2] > 0 && player.pos[2] < 2.4 && player.pos[0] < 0.55 && cam.forward[0] < 0;
    if (!moving && lastDraw >= lastMove + 300 && (taken || !nearGlint || now - lastDraw < 110)) return;
    lastDraw = now;
    const factor = (moving ? scale : 1) * Math.min(devicePixelRatio, 1920 / innerWidth, 1200 / innerHeight);
    const w = Math.round(innerWidth * factor),
      h = Math.round(innerHeight * factor);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    draw(cam, now, taken);
  }
  return {
    player,
    interactables: scene.objects,
    aimedId: () => aimed?.id,
    tryInteract: interact,
    start() {
      if (!running) {
        running = true;
        last = performance.now();
        requestAnimationFrame(frame);
      }
    },
    stop() {
      running = false;
    },
  };
}
