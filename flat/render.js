import { volume, sun, frag } from './light.js';
import { prints } from './art.js';

const vertex = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 tint;
layout(location=3) in float mat;
layout(location=4) in vec2 uv;
uniform vec3 eye,shift,forward,right,up;
uniform vec2 fov;
out vec3 P,N,C;
out vec2 T;
flat out int M;
void main(){
  P=pos+shift; N=normal; C=tint; M=int(mat); T=uv;
  vec3 d=P-eye;
  float depth=dot(d,forward);
  gl_Position=vec4(dot(d,right)/fov.x,dot(d,up)/fov.y,depth*1.0006-.06,depth);
}`;

export async function renderer(canvas, scene) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true });
  if (!gl) throw Error('This flat needs WebGL 2. Enable hardware acceleration and reload.');
  function program(v, f) {
    const p = gl.createProgram();
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const s = gl.createShader(kind);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  const main = program(vertex, frag);
  const uniform = (name) => gl.getUniformLocation(main, name);
  const [eye, shift, forward, right, up, fov, pulse] = [
    'eye',
    'shift',
    'forward',
    'right',
    'up',
    'fov',
    'pulse',
  ].map(uniform);
  function upload(batch) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const count = batch.indices.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(batch.vertices), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(batch.indices), gl.STATIC_DRAW);
    batch.indices = batch.vertices = null;
    for (const [i, n] of [3, 3, 3, 1, 2].entries()) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, [0, 12, 24, 36, 40][i]);
    }
    return () => {
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    };
  }
  const draw = upload(scene.fixed);
  for (const item of scene.objects) item.draw = upload(item.mesh);
  gl.enable(gl.DEPTH_TEST);

  // Bake the sun once. Skip distant scenery outside the apartment volume.
  const shadow = program(
    `#version 300 es
    layout(location=0) in vec3 pos;
    ${sun}
    void main(){gl_Position=vec4(project(pos)*2.-1.,1.);}`,
    '#version 300 es\nprecision highp float;void main(){}',
  );
  const d = gl.TEXTURE_2D,
    tex = gl.createTexture(),
    size = 2048;
  gl.bindTexture(d, tex);
  gl.texStorage2D(d, 1, gl.DEPTH_COMPONENT24, size, size);
  gl.texParameteri(d, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(d, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, d, tex, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('Shadow buffer unavailable');
  gl.viewport(0, 0, size, size);
  gl.useProgram(shadow);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  draw();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fb);
  gl.deleteProgram(shadow);
  gl.useProgram(main);
  gl.uniform1i(uniform('depth'), 0);
  gl.activeTexture(gl.TEXTURE1);
  volume(gl, scene.shade);
  gl.uniform1i(uniform('occ'), 1);
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(d, gl.createTexture());
  const noise = Uint8Array.from({ length: 256 * 256 }, () => scene.random() * 256);
  gl.texImage2D(d, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, noise);
  gl.generateMipmap(d);
  gl.texParameteri(d, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.uniform1i(uniform('noiseMap'), 2);
  gl.activeTexture(gl.TEXTURE3);
  const array = gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(array, gl.createTexture());
  gl.texStorage3D(array, 11, gl.RGBA8, 1024, 1024, prints.length);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(array, k, gl.CLAMP_TO_EDGE);
  const page = document.createElement('canvas');
  page.width = page.height = 1024;
  const ctx = page.getContext('2d');
  await Promise.all(
    prints.map(async (art, i) => {
      const img = new Image();
      img.src = art.src;
      await img.decode();
      const [a, b, w, h] = art.crop;
      ctx.drawImage(img, a * img.width, b * img.height, w * img.width, h * img.height, 0, 0, 1024, 1024);
      gl.texSubImage3D(array, 0, 0, 0, i, 1024, 1024, 1, gl.RGBA, gl.UNSIGNED_BYTE, page);
    }),
  );
  gl.generateMipmap(array);
  gl.uniform1i(uniform('art'), 3);
  // A small planar reflection, only drawn when the bathroom is in view.
  const reflection = gl.createFramebuffer(),
    surface = gl.createTexture(),
    zbuf = gl.createRenderbuffer();
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(d, surface);
  gl.texStorage2D(d, 1, gl.RGBA8, 512, 384);
  gl.texParameteri(d, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.bindRenderbuffer(gl.RENDERBUFFER, zbuf);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 512, 384);
  gl.bindFramebuffer(gl.FRAMEBUFFER, reflection);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, d, surface, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, zbuf);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.uniform1i(uniform('mirror'), 4);
  const reflecting = uniform('reflecting'),
    screen = uniform('screen');
  gl.clearColor(0.78, 0.868, 0.94, 1);
  return (cam, time, taken) => {
    gl.uniform2f(screen, canvas.width, canvas.height);
    gl.uniform2f(fov, (cam.tan * canvas.width) / canvas.height, cam.tan);
    if (cam.eye[2] > 2.587 && cam.eye[2] < 4.72 && cam.forward[2] < 0.7) {
      gl.bindTexture(d, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, reflection);
      gl.viewport(0, 0, 512, 384);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const flip = ([x, y, z]) => [x, y, -z];
      gl.uniform3fv(eye, [cam.eye[0], cam.eye[1], 5.173 - cam.eye[2]]);
      gl.uniform3fv(forward, flip(cam.forward));
      gl.uniform3fv(right, flip(cam.right));
      gl.uniform3fv(up, flip(cam.up));
      gl.uniform1i(reflecting, 1);
      gl.uniform3f(shift, 0, 0, 0);
      draw();
      // The cupboard opposite the mirror slides with its real-world twin.
      gl.uniform3fv(shift, scene.byId.ac.shift);
      scene.byId.ac.draw();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(d, surface);
    }
    gl.uniform1i(reflecting, 0);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3fv(eye, cam.eye);
    gl.uniform3fv(forward, cam.forward);
    gl.uniform3fv(right, cam.right);
    gl.uniform3fv(up, cam.up);
    gl.uniform1f(pulse, 0);
    gl.uniform3f(shift, 0, 0, 0);
    draw();
    for (const it of scene.objects) {
      if ((it.pickup || it.decoration) && taken) continue;
      if (it.decoration && scene.byId.kd2.t > 0.06) continue;
      if (it.pickup && scene.byId.kd2.t < 0.08) continue;
      gl.uniform1f(pulse, it.decoration || it.pickup ? 0.24 * Math.sin(time / 259) : 0);
      gl.uniform3fv(shift, it.shift);
      it.draw();
    }
  };
}
