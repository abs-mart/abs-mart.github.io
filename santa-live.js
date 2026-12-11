// Christmas hero: gentle Live2D-style motion for the Santa picture.
// One picture is warped by soft per-part weights (head, peace hand, hair
// tips, hat tail, earrings) and the eyes blink with two painted eye frames.
// The plain <img> stays as the LCP image and the fallback; the canvas only
// replaces it once its first frame is drawn.

const art = document.querySelector(".santa-art");
const img = art?.querySelector("img");
const hero = document.getElementById("hero");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const saveData = navigator.connection?.saveData;

const SIZE = 1254;                                   // picture size the rig was made for
const WEIGHTS_URL = "santa_live_weights.png?v=1";    // left: head, hand, hair / right: hat tail, earrings
const EYES_URL = "santa_live_eyes.webp?v=1";         // top: half-closed eyes / bottom: closed eyes
const EYES = [523, 313, 338, 193];                   // x, y, w, h of the eye frames in the picture

if (art && img && !reduceMotion.matches && !saveData) {
  const start = () => {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
    idle(() => init().catch((e) => console.warn("santa-live: keeping the still picture.", e)), { timeout: 2000 });
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

const vert = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const frag = `
precision highp float;
uniform sampler2D uImage;
uniform sampler2D uWeights;
uniform sampler2D uEyes;
uniform vec4 uFit;      // box uv -> picture uv: scale.xy, offset.xy
uniform vec4 uAngle;    // head, hand, hat tail, breath (px)
uniform vec4 uMore;     // left earring, right earring, hair phase, hair amplitude (px)
uniform vec2 uBlink;    // half-closed amount, closed amount
uniform vec4 uEyeRect;
varying vec2 vUv;

const float N = ${SIZE.toFixed(1)};

vec2 turn(vec2 p, vec2 c, float a) {
  vec2 d = p - c;
  float s = sin(a), k = cos(a);
  return c + vec2(k * d.x - s * d.y, s * d.x + k * d.y) - p;
}

vec4 eyes(vec2 src, float row) {
  vec2 e = (src - uEyeRect.xy) / uEyeRect.zw;
  if (e.x < 0.0 || e.y < 0.0 || e.x > 1.0 || e.y > 1.0) return vec4(0.0);
  return texture2D(uEyes, vec2(e.x, (e.y + row) * 0.5));
}

void main() {
  vec2 uv = vUv * uFit.xy + uFit.zw;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0); return; }
  vec2 p = uv * N;

  vec2 wu = clamp(uv, 0.002, 0.998) * 0.5;
  vec3 wa = texture2D(uWeights, wu).rgb;               // head, hand, hair
  vec3 wb = texture2D(uWeights, wu + vec2(0.5, 0.0)).rgb; // hat tail, left earring, right earring

  vec2 d = wa.r * turn(p, vec2(650.0, 640.0), uAngle.x)
         + wa.g * turn(p, vec2(345.0, 655.0), uAngle.y)
         + wb.r * turn(p, vec2(905.0, 215.0), uAngle.z)
         + wb.g * turn(p, vec2(490.0, 432.0), uMore.x)
         + wb.b * turn(p, vec2(765.0, 517.0), uMore.y);
  d.x += wa.b * uMore.w * sin(uMore.z - (p.y - 560.0) / 230.0);
  d.y -= uAngle.w * smoothstep(N, 760.0, p.y);

  vec2 src = p - d;
  vec4 c = texture2D(uImage, src / N);
  vec4 h = eyes(src, 0.0) * uBlink.x;
  c = c * (1.0 - h.a) + h;
  vec4 k = eyes(src, 1.0) * uBlink.y;
  c = c * (1.0 - k.a) + k;
  gl_FragColor = c;
}`;

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = url;
  });
}

async function init() {
  if (!img.complete || !img.naturalWidth) await new Promise((r) => img.addEventListener("load", r, { once: true }));
  // A fresh copy of the picture the <img> chose (already cached): with srcset,
  // the <img>'s own natural size is divided by the screen density.
  const [pic, weights, eyesImg] = await Promise.all([loadImage(img.currentSrc || img.src), loadImage(WEIGHTS_URL), loadImage(EYES_URL)]);

  const canvas = document.createElement("canvas");
  canvas.className = "santa-live";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;

  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const textures = [];
  const texture = (unit, source, premultiply) => {
    if (textures[unit]) gl.deleteTexture(textures[unit]);
    const t = (textures[unit] = gl.createTexture());
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  texture(1, weights, false);

  // Shrink the picture and the eye frames to the size they are shown at before
  // uploading, the way the browser draws the <img>; scaling them on the GPU
  // without mipmaps makes thin lines shimmer.
  let shown = 0;
  const scaled = (source, w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(source, 0, 0, w, h);
    return c;
  };
  const upload = (px) => {
    const size = Math.max(64, Math.min(pic.naturalWidth, Math.round(px)));
    if (Math.abs(size - shown) < 2) return;
    shown = size;
    texture(0, size === pic.naturalWidth ? pic : scaled(pic, size, size), true);
    const k = size / SIZE;
    const ew = Math.max(8, Math.round(EYES[2] * k)), eh = Math.max(8, Math.round(EYES[3] * k));
    texture(2, scaled(eyesImg, ew, eh * 2), true);
  };

  const u = (name) => gl.getUniformLocation(prog, name);
  gl.uniform1i(u("uImage"), 0);
  gl.uniform1i(u("uWeights"), 1);
  gl.uniform1i(u("uEyes"), 2);
  gl.uniform4f(u("uEyeRect"), ...EYES);
  const uFit = u("uFit"), uAngle = u("uAngle"), uMore = u("uMore"), uBlink = u("uBlink");

  // Lay the canvas exactly over the <img>, following its object-fit / object-position.
  const layout = () => {
    const r = img.getBoundingClientRect(), base = art.getBoundingClientRect();
    const w = r.width, h = r.height;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.left = `${r.left - base.left - art.clientLeft}px`;
    canvas.style.top = `${r.top - base.top - art.clientTop}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const cs = getComputedStyle(img);
    const fit = cs.objectFit === "cover" ? Math.max(w, h) : Math.min(w, h);
    const [px, py] = cs.objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const ox = (w - fit) * (Number.isFinite(px) ? px : 0.5);
    const oy = (h - fit) * (Number.isFinite(py) ? py : 0.5);
    gl.uniform4f(uFit, w / fit, h / fit, -ox / fit, -oy / fit);
    upload(fit * dpr);
    draw(lastT);
  };

  // Blinks every few seconds, sometimes twice.
  let nextBlink = performance.now() + 1800;
  let blinkStart = -1;
  const blinkAt = (now) => {
    if (blinkStart < 0 && now >= nextBlink) {
      blinkStart = now;
      nextBlink = now + (Math.random() < 0.2 ? 320 : 2200 + Math.random() * 3000);
    }
    if (blinkStart < 0) return 0;
    const e = now - blinkStart;
    if (e < 70) return e / 70;
    if (e < 120) return 1;
    if (e < 230) return 1 - (e - 120) / 110;
    blinkStart = -1;
    return 0;
  };

  const DEG = Math.PI / 180;
  const wave = (t, period, phase = 0) => Math.sin((t / period) * Math.PI * 2 + phase);
  let lastT = 0;
  function draw(t, blink = 0) {
    const s = t / 1000;
    if (t === 0) {
      gl.uniform4f(uAngle, 0, 0, 0, 0);
      gl.uniform4f(uMore, 0, 0, 0, 0);
    } else {
      gl.uniform4f(uAngle,
        (1.0 * wave(s, 5.2) + 0.3 * wave(s, 2.9, 1.1)) * DEG,
        (2.0 * wave(s, 2.4, 0.6)) * DEG,
        (3.0 * wave(s, 3.0, -0.8) + 0.8 * wave(s, 5.2, -0.6)) * DEG,
        2.5 * (0.5 - 0.5 * Math.cos((s / 3.6) * Math.PI * 2)));
      gl.uniform4f(uMore,
        6 * wave(s, 1.7, 0.4) * DEG,
        6 * wave(s, 1.9, 2.0) * DEG,
        (s / 3.2) * Math.PI * 2,
        4.5);
    }
    gl.uniform2f(uBlink, Math.min(1, blink * 2), Math.max(0, blink * 2 - 1));
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  img.after(canvas);
  layout();
  // The picture can move without changing size (it sits on the bottom of its frame), so watch the frame too.
  const ro = new ResizeObserver(layout);
  ro.observe(img);
  ro.observe(art);
  window.addEventListener("resize", layout);
  art.classList.add("is-live");

  let raf = 0;
  const t0 = performance.now();
  const frame = (now) => {
    lastT = now - t0 || 1;
    draw(lastT, blinkAt(now));
    raf = requestAnimationFrame(frame);
  };
  const update = () => {
    const running = hero ? hero.classList.contains("holiday-running") : !document.hidden;
    if (running && !raf) raf = requestAnimationFrame(frame);
    if (!running && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      lastT = 0;
      draw(0);
    }
  };
  window.addEventListener("holiday-motion-change", update);
  document.addEventListener("visibilitychange", update);
  canvas.addEventListener("webglcontextlost", () => {
    cancelAnimationFrame(raf);
    art.classList.remove("is-live");
    canvas.remove();
  });
  update();
}
