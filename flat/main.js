import { buildFlat } from './scene.js';
import { createEngine } from './engine.js';

const loading = document.querySelector('#loading');
try {
  const engine = await createEngine(document.querySelector('#c'), buildFlat());
  window.__flat = engine;
  engine.start();
  loading.remove();
  document.querySelector('#dot').hidden = false;
} catch (error) {
  loading.textContent = error.message;
  console.error(error);
}
