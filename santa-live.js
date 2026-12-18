// New Year hero: the kimono picture blinks and sways a little.
// The whole picture turns slightly as one piece (never bent), and the eyes
// blink by lowering the upper lids over the original irises.
// The image is the fallback; the canvas only replaces it once its first frame is drawn.

const art = document.querySelector(".santa-art");
const img = art?.querySelector("img");
const hero = document.getElementById("hero");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const saveData = navigator.connection?.saveData;

const SIZE = 1254;                                   // picture size the rig was made for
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

uniform vec4 uFit;      // box uv -> picture uv: scale.xy, offset.xy
uniform float uAngle;   // sway of the whole picture around the bottom middle
uniform float uBlink;
varying vec2 vUv;

const float N = ${SIZE.toFixed(1)};

vec2 turn(vec2 p, vec2 c, float a) {
  vec2 d = p - c;
  float s = sin(a), k = cos(a);
  return c + vec2(k * d.x - s * d.y, s * d.x + k * d.y) - p;
}


uniform sampler2D uLids;
vec4 blinkEye(vec2 src, vec4 original) {
  vec2 uv = (src - vec2(510.,330.)) / vec2(345.,160.);
  float frame = floor(uBlink*12.+.5);
  if(frame < 1. || any(lessThan(uv,vec2(0.))) || any(greaterThan(uv,vec2(1.)))) return original;
  vec4 lid = texture2D(uLids,vec2(uv.x,(uv.y+frame-1.)/12.));
  return original*(1.-lid.a)+lid;
}

void main() {
  vec2 uv = vUv * uFit.xy + uFit.zw;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0); return; }
  vec2 p = uv * N;

  vec2 src = p - turn(p, vec2(N * 0.5, N), uAngle);
  vec4 c = texture2D(uImage, src / N);
  gl_FragColor = blinkEye(src,c);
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

// Draw the two lids as separate animation cels. The iris, fringe and
// lower lashes stay in the base artwork. All paths use the same face crop.
function paintLids() {
  const sheet = document.createElement("canvas");
  sheet.width = 345;
  sheet.height = 160 * 12;
  const ctx = sheet.getContext("2d");
  const fill = (path, color) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  };
  for (let frame = 1; frame <= 12; frame++) {
    ctx.setTransform(.5,0,0,.5,0,160*(frame-1));
    const progress = frame / 12;
    for (const left of [true,false]) {
      // The pink eye has a taller opening. Match the time of contact.
      const t = left ? progress : progress + .29*progress*(1-progress);
      const lerp = (a,b) => a+(b-a)*t;
      const path = (a,b) => {
        const end = b.match(/\d+/g);
        let i = 0;
        return a.replace(/\d+/g,n => lerp(+n,+end[i++]));
      };
      // Curves run from the outer corner to the tear duct.
      const edge = left
        ? path("M101 109 C139 93 216 109 273 181","M92 123 C138 164 214 160 273 182")
        : path("M602 249 C548 209 478 210 416 231","M607 248 C538 303 474 275 413 231");
      const skin = ctx.createLinearGradient(...(left ? [100,95,271,113] : [598,232,420,206]));
      skin.addColorStop(0,"#b1472b");
      skin.addColorStop(.25,"#f68458");
      skin.addColorStop(.62,"#ff996b");
      skin.addColorStop(1,"#fda172");
      // Restore only the slivers of hair and skin under the open lashes.
      if (left) {
        fill("M46 47 Q82 63 106 66 L91 27 L130 57 L119 103 L109 119 Q76 97 46 47","#ffdbac");
        fill("M99 36 L124 57 L116 83 L111 78Z","#ffd198");
        fill("M122 69 L145 43 L164 66 L186 53 L193 84 L123 89Z","#fc9668");
        fill("M115 79 Q211 58 278 136 Q224 67 120 73Z","#ad4226");
        fill(edge+" Q266 124 203 89 Q155 67 120 79 L98 100Z",skin);
        fill("M170 84 Q232 94 276 146 L278 168 Q233 115 170 99Z",skin);
      } else {
        fill("M588 202 L615 182 L608 219 L632 214 L623 235 L654 244 L624 255 L589 249Z","#ffc48a");
        fill("M543 194 L571 166 L567 189 L599 187 L604 239 L531 235Z","#ed8153");
        fill(edge+" Q447 190 502 190 L591 192 L605 212Z",skin);
        fill("M417 223 Q451 190 497 190 L463 206Z","#fb996c");
      }
      if (left) {
        fill("M80 43 L49 157 L57 87 L69 43Z","#fff2c9");
        fill("M121 36 Q87 117 95 171 Q80 129 112 35Z","#ffc782");
        fill("M105 126 Q104 76 142 42 Q112 77 105 126","#9b4529");
        fill("M132 74 Q224 67 283 146 Q230 63 132 74","#99462c");
        fill("M227 92 L223 126 L231 92","#ffe7c2");
      } else {
        fill("M608 166 Q639 217 604 264 L629 191Z","#ffdc9f");
        fill("M589 179 L596 237 L605 240 L598 184Z","#ffcb88");
        fill("M566 162 Q583 197 590 232 L582 186Z","#9b4529");
      }
      // Thin tapered ends and downward-turning tips as the lids meet.
      const ink = ctx.createLinearGradient(...(left ? [107,85,268,170] : [584,236,430,219]));
      ink.addColorStop(0,"#100911");
      ink.addColorStop(.55,"#21141b");
      ink.addColorStop(1,"#0c0711");
      const top = left
        ? path(" C238 104 153 57 96 76 L50 51 Q73 83 101 109"," C220 144 147 145 104 106 L53 91 Q76 120 92 123")
        : path(" C453 188 549 174 604 229 Q629 248 648 245 L602 249"," C465 253 534 288 592 236 Q614 245 642 229 L607 248");
      fill(edge+top,ink);
      const lashes = left ? [
        ["M115 91 Q124 68 96 34 Q116 68 133 92","M102 110 Q124 131 72 129 Q95 121 102 110"],
        ["M152 88 Q164 91 147 48 Q146 69 152 88","M137 133 Q146 151 103 146 Q126 142 137 133"],
        ["M180 96 Q194 99 182 57 Q177 85 180 96","M178 146 Q177 160 155 159 Q170 153 178 146"]
      ] : [
        ["M571 222 Q582 207 603 194 Q594 211 571 222","M568 244 Q595 251 616 260 Q590 263 568 244"],
        ["M518 212 Q549 199 565 173 Q557 207 518 212","M526 264 Q552 268 573 280 Q550 282 526 264"],
        ["M556 220 Q584 236 625 220 Q585 225 556 220","M560 252 Q577 274 597 271 Q578 261 560 252"]
      ];
      for (const [open,closed] of lashes) fill(path(open,closed),ink);
      if (t > .4) {
        const base = left ? lerp(96,138) : lerp(231,259);
        for (const d of [0,1,2]) {
          ctx.save();
          ctx.translate(left?120+d*20:576-d*17,base+d*6);
          ctx.scale((left?1:-1)*Math.min(1,(t-.4)*3),.98);
          fill("M0 -3 Q-11 5 -28 6 Q-12 11 7 4Z",ink);
          ctx.restore();
        }
      }
    }
  }
  return sheet;
}

async function init() {
  if (!img.complete || !img.naturalWidth) await new Promise((r) => img.addEventListener("load", r, { once: true }));
  // A fresh copy of the picture the <img> chose (already cached): with srcset,
  // the <img>'s own natural size is divided by the screen density.
  const pic = await loadImage(img.currentSrc || img.src);

  const canvas = document.createElement("canvas");
  canvas.className = "santa-live";
  canvas.setAttribute("aria-hidden", "true");
  const opts = { alpha: true, premultipliedAlpha: true, antialias: false };
  const gl2 = canvas.getContext("webgl2", opts);
  const gl = gl2 || canvas.getContext("webgl", opts);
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
    if (gl2) gl.generateMipmap(gl.TEXTURE_2D);
  };

  // The pictures go up as they are (shrinking them first in a 2D canvas drew
  // them at the wrong size in iPhone browsers). When they are shown much
  // smaller than they are, mipmaps keep thin lines from shimmering.
  texture(0, pic, true);
  texture(1, paintLids(), true);
  const filter = (unit, ratio) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl2 && ratio < 0.7 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  };
  const upload = (px) => {
    filter(0, px / pic.naturalWidth);
    filter(1, px / SIZE);
  };

  const u = (name) => gl.getUniformLocation(prog, name);
  gl.uniform1i(u("uImage"), 0);
  gl.uniform1i(u("uLids"), 1);
  const uFit = u("uFit"), uAngle = u("uAngle"), uBlink = u("uBlink");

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
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    const cs = getComputedStyle(img);
    const fit = cs.objectFit === "cover" ? Math.max(w, h) : Math.min(w, h);
    const [px, py] = cs.objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const ox = (w - fit) * (Number.isFinite(px) ? px : 0.5);
    const oy = (h - fit) * (Number.isFinite(py) ? py : 0.5);
    gl.uniform4f(uFit, w / fit, h / fit, -ox / fit, -oy / fit);
    upload(fit * dpr);
    draw(lastT);
  };

  // A single blink with a faster downstroke.
  let nextBlink = performance.now() + 1800;
  let blinkStart = -1;
  const blinkAt = (now) => {
    if (blinkStart < 0 && now >= nextBlink) {
      blinkStart = now;
      nextBlink = now + (3400 + Math.random() * 2500);
    }
    if (blinkStart < 0) return 0;
    const e = now - blinkStart;
    if (e < 66) return e / 66;
    if (e < 94) return 1;
    if (e < 206) return 1 - (e - 94) / 112;
    blinkStart = -1;
    return 0;
  };

  const DEG = Math.PI / 180;
  const wave = (t, period, phase = 0) => Math.sin((t / period) * Math.PI * 2 + phase);
  let lastT = 0;
  function draw(t, blink = 0) {
    const s = t / 1000;
    gl.uniform1f(uAngle, t === 0 ? 0 : 0.5 * DEG * wave(s, 5.0));
    gl.uniform1f(uBlink, blink * blink * (3 - 2 * blink));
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
