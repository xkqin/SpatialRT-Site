// SpatialRT site: effects library. No dependencies.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const QS = new URLSearchParams(location.search);
export const LITE = QS.has('lite');
export const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
export function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
export function cssVar(n, e = document.body) { return getComputedStyle(e).getPropertyValue(n).trim(); }
export function rgb(c) {
  c = (c || '#ffffff').trim();
  if (c[0] === '#') { if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const n = parseInt(c.slice(1, 7), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  const m = c.match(/[\d.]+/g) || [255, 255, 255]; return [m[0] / 255, m[1] / 255, m[2] / 255];
}
export const accent = () => rgb(cssVar('--acc'));

// ---------------------------------------------------------------- one frame loop for everything that is on screen
const loops = new Set(), watches = new Set();
function onScreen(e, pad = 120) { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > -pad && r.top < innerHeight + pad; }
export function loop(elm, fn) { const o = {elm, fn, n: 0}; loops.add(o); return () => loops.delete(o); }
export function watch(elm, enter, leave) { const o = {elm, enter, leave, on: false}; watches.add(o); return o; }
let last = performance.now();
function frame(t) {
  const dt = Math.min(0.1, (t - last) / 1000); last = t;
  for (const w of watches) { const v = onScreen(w.elm, 0); if (v !== w.on) { w.on = v; (v ? w.enter : w.leave)?.(); } }
  for (const o of loops) { if (LITE && o.n > 3) continue; if (onScreen(o.elm)) { o.n++; try { o.fn(t / 1000, dt); } catch (e) { console.error(e); loops.delete(o); } } }
}
const raf = (t) => { frame(t); requestAnimationFrame(raf); };
requestAnimationFrame(raf);
setInterval(() => { if (performance.now() - last > 400) frame(performance.now()); }, 500);   // keeps things alive when frames are throttled

// runs init the first time the element is on screen, so modules further down the page hold no WebGL context until they are seen
function first(elm, init) { const w = watch(elm, () => { watches.delete(w); init(); }); }

// reveal on scroll: adds .in once
export function reveals(root = document) { for (const e of $$('[data-rv]', root)) { const w = watch(e, () => { e.classList.add('in'); watches.delete(w); }); } }

// ---------------------------------------------------------------- video helpers
export function video(src, {poster, loop: lp = true} = {}) {
  const v = document.createElement('video');
  v.muted = true; v.loop = lp; v.playsInline = true; v.preload = LITE ? 'none' : 'auto'; v.disablePictureInPicture = true;
  v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  if (poster) v.poster = poster;
  if (src) v.src = src;
  return v;
}
// true when the video already holds the data around second t (a seek there starts no new download)
const holds = (v, t) => { const b = v.buffered; for (let i = 0; i < b.length; i++) if (b.start(i) <= t && (t + 0.4 <= b.end(i) || b.end(i) >= v.duration - 0.05)) return true; return false; };
export function image(src) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
// One <video> per file for the whole page. Modules that show the same file (the comparison in the hero and in its own section, the
// raster) share it: one download, one decoder, one clock. It plays while at least one of them is on screen.
const clips = new Map();
// A file with a light first pass starts with that one: it plays within seconds on a slow line, and the full file takes over (see upgrade)
function clip(src, poster) {
  if (!clips.has(src)) {
    const lt = !LITE && LIGHT.get(src), c = {v: video(lt || src, {poster}), users: new Set()};
    if (lt) c.v.addEventListener('playing', () => upgrade(c.v, src, (nv) => {
      const old = c.v; c.v = nv; if (!c.users.size) nv.pause();
      old.pause(); old.removeAttribute('src'); old.load();
    }), {once: true});
    clips.set(src, c);
  }
  return clips.get(src);
}
function clipOn(c, who) { c.users.add(who); if (!LITE) c.v.play().catch(() => {}); }
function clipOff(c, who) { c.users.delete(who); if (!c.users.size) c.v.pause(); }

// ---------------------------------------------------------------- light first passes
const LIGHT = new Map();
export function light(map) { for (const [k, v] of Object.entries(map || {})) LIGHT.set(k, v); }
// The full file is fetched while the light one plays. Once it is held from end to end (or 20 s after the browser says it can play
// through), it starts at the moment the light one has reached and takes over as soon as it shows a frame.
function upgrade(v, src, swap) {
  const f = video(null); f.preload = 'auto';
  let cpt = 0, done = false;
  f.addEventListener('canplaythrough', () => { cpt = cpt || performance.now(); });
  f.src = src;
  const id = setInterval(() => {
    if (done) return;
    const whole = f.duration > 0 && f.buffered.length === 1 && holds(f, 0) && holds(f, f.duration - 0.3);
    if (!whole && !(cpt && performance.now() - cpt > 20000)) return;
    done = true; clearInterval(id);
    const at = (t) => Math.min(Math.max(0, t), f.duration - 0.05);
    if (v.paused) { f.currentTime = at(v.currentTime); swap(f); return; }
    f.currentTime = at(v.currentTime + 0.12);
    f.addEventListener('playing', () => swap(f), {once: true});
    f.play().catch(() => swap(f));
  }, 500);
}

// ---------------------------------------------------------------- WebGL2: one full-screen triangle and a fragment shader
export function GL(canvas, frag) {
  const gl = canvas.getContext('webgl2', {antialias: false, alpha: false, powerPreference: 'high-performance'});
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;precision highp sampler2DArray;\n' + frag));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const locs = {};
  const U = (n) => locs[n] ?? (locs[n] = gl.getUniformLocation(p, n));
  return {
    gl,
    set(n, ...v) { const l = U(n); if (!l) return; if (v.length === 1) gl.uniform1f(l, v[0]); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else gl.uniform3f(l, v[0], v[1], v[2]); },
    tex(unit, name, {mip = false} = {}) {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([4, 5, 7, 255]));
      gl.uniform1i(U(name), unit);
      return {t, unit, mip, ok: false, time: -1};
    },
    // uploads a video frame (only when it has a new one) or an image
    put(tx, src) {
      if (!src) return false;
      const isV = src instanceof HTMLVideoElement;
      if (isV) { if (src.readyState < 2) return tx.ok; if (src.currentTime === tx.time && tx.ok) return true; tx.time = src.currentTime; }
      else if (tx.ok) return true;
      gl.activeTexture(gl.TEXTURE0 + tx.unit); gl.bindTexture(gl.TEXTURE_2D, tx.t);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (tx.mip) gl.generateMipmap(gl.TEXTURE_2D); tx.ok = true; } catch (e) { tx.ok = false; }
      return tx.ok;
    },
    size(maxDpr = 2) {
      const d = Math.min(maxDpr, devicePixelRatio || 1), w = Math.max(2, Math.round(canvas.clientWidth * d)), h = Math.max(2, Math.round(canvas.clientHeight * d));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); return [w, h, d];
    },
    draw() { gl.drawArrays(gl.TRIANGLES, 0, 3); },
  };
}

// ---------------------------------------------------------------- the camera wall: 8,192 cameras -> 512 -> 64 -> 1
const WALL_FRAG = `
uniform sampler2D tW, tM, tH; uniform vec2 R, Hv; uniform float S, D, T; uniform vec3 A, on; out vec4 o;
float fd(float x, float a, float b){ return clamp((x-a)/(b-a), 0., 1.); }
void main(){
  vec2 p = gl_FragCoord.xy - .5*R; p.y = -p.y;
  vec2 t = p/S + vec2(63.5, 31.5);
  vec3 c = vec3(.012,.016,.02);
  float fx = (p.x + .5*R.x) + p.y*.11 - (D*1.3 - .15)*R.x;
  float dm = smoothstep(1.5, -1.5, fx);
  if (t.x > 0. && t.x < 128. && t.y > 0. && t.y < 64.) {
    vec2 uw = t/vec2(128., 64.);
    float vy = clamp(uw.y*.5, .0008, .4992);
    c = mix(texture(tW, vec2(uw.x, vy)).rgb, texture(tW, vec2(uw.x, vy + .5)).rgb, dm) * mix(.35, 1., on.x);
    vec2 um = (t - vec2(48., 24.))/vec2(32., 16.);
    if (um.x > 0. && um.x < 1. && um.y > 0. && um.y < 1.) {
      float my = clamp(um.y*.5, .0008, .4992);
      c = mix(c, mix(texture(tM, vec2(um.x, my)).rgb, texture(tM, vec2(um.x, my + .5)).rgb, dm), fd(S, 12., 20.)*on.y);
    }
    vec2 uh = (t - vec2(60., 28.))/8.;
    if (uh.x > 0. && uh.x < 1. && uh.y > 0. && uh.y < 1.) c = mix(c, texture(tH, vec2(clamp(uh.x*.5, .0005, .4995), uh.y)).rgb, fd(S, 40., 64.)*on.z*(1. - dm));
    vec2 u1 = t - vec2(63., 31.);
    if (u1.x > 0. && u1.x < 1. && u1.y > 0. && u1.y < 1.) c = mix(c, texture(tH, vec2(.5 + clamp(u1.x*.5, .0005, .4995), u1.y)).rgb, fd(S, 120., 220.)*on.z*(1. - dm));
    vec2 g = abs(fract(t) - .5); float px = (.5 - max(g.x, g.y))*S;
    c = mix(c, vec3(0.), (1. - smoothstep(0., 1.3, px))*fd(S, 14., 40.)*.6);
    vec2 ti = floor(t);
    if (ti == Hv) c = mix(c, A, max(1. - smoothstep(0., max(1.5, S*.06), px), .14));
    if (ti == vec2(63., 31.)) c = mix(c, A, (1. - smoothstep(1., 2.6, px))*(1. - fd(S, 320., 640.))*fd(S, 10., 16.));
    float sw = fract(T*.07); float band = exp(-pow((uw.x + uw.y*.25 - sw*1.6 + .2)*9., 2.));
    c += A*band*.05*(1. - fd(S, 20., 60.));
  }
  c += A*(1. - smoothstep(0., 2.2, abs(fx)))*.9*step(.002, D)*step(D, .998);
  vec2 q = gl_FragCoord.xy/R - .5; c *= 1. - .9*dot(q, q);
  o = vec4(c, 1.);
}`;
export function wall(host, m, opt = {}) {
  const st = {z: 0, zt: 0, d: 0, dt: 0, hov: [-1, -1], s: 10, auto: 0};
  first(host, () => wallInit(host, m, opt, st));
  return st;
}
function wallInit(host, m, {onZoom, cover = false}, st) {
  const cv = host.querySelector('canvas');
  let g = null;
  try { g = GL(cv, WALL_FRAG); } catch (e) { console.error(e); }
  if (!g) { host.classList.add('nogl'); host.style.backgroundImage = `url(${m.poster})`; return; }
  // Three files at once would share a slow line and all stutter. The wall is fetched first; each nested render follows when the
  // one before it is in completely (at once on a fast line), or as soon as the zoom needs it.
  const vW = video(m.wall, {poster: m.poster}), vM = video(null);
  let vH = video(null);
  const tW = g.tex(0, 'tW', {mip: true}), tM = g.tex(1, 'tM'), tH = g.tex(2, 'tH');
  image(m.poster).then((i) => { if (i && !tW.ok) { g.put(tW, i); tW.ok = false; st.poster = true; } });
  const vids = [vW, vM, vH];
  let vis = false;
  // a render with a light first pass (the single camera) starts with it; the full file takes over once it is in
  const feed = (v, src) => {
    if (LITE || v.getAttribute('src')) return;
    const lt = LIGHT.get(src); v.src = lt || src; if (vis) v.play().catch(() => {});
    if (lt && v === vH) v.addEventListener('playing', () => upgrade(v, src, (nv) => {
      vids[2] = vH = nv; tH.time = -1; if (!vis) nv.pause();
      v.pause(); v.removeAttribute('src'); v.load();
    }), {once: true});
  };
  const full = (v) => v.buffered.length === 1 && holds(v, 0) && holds(v, v.duration - 0.3);
  // if a browser never reports the whole file as held, 20 s after "can play through" is late enough
  for (const v of [vW, vM]) v.addEventListener('canplaythrough', () => { v.cpt = performance.now() / 1000; }, {once: true});
  const due = (v, t) => full(v) || t - (v.cpt || Infinity) > 20;
  watch(host, () => { vis = true; if (!LITE) vids.forEach((v) => { if (v.getAttribute('src')) v.play().catch(() => {}); }); }, () => { vis = false; vids.forEach((v) => v.pause()); });
  let W = 2, H = 2, dpr = 1;
  cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); const px = (e.clientX - r.left - r.width / 2) * dpr, py = (e.clientY - r.top - r.height / 2) * dpr; st.hov = [Math.floor(px / st.s + 63.5), Math.floor(py / st.s + 31.5)]; });
  cv.addEventListener('pointerleave', () => { st.hov = [-1, -1]; });
  loop(host, (t, dt) => {
    [W, H, dpr] = g.size(1.5);
    if (st.auto) { st.zt = clamp(st.zt + st.auto * dt * 0.22); if (st.zt >= 1 || st.zt <= 0) st.auto = st.zt >= 1 ? -1 : 0; }
    st.z = lerp(st.z, st.zt, 1 - Math.exp(-dt * 7)); st.d = lerp(st.d, st.dt, 1 - Math.exp(-dt * 5));
    const s0 = cover ? Math.max(W / 128, H / 64) : Math.min(W / 128, H / 64) * 0.965, s1 = Math.min(W, H) * 0.94;
    st.s = s0 * Math.pow(s1 / s0, st.z);
    if (st.s > 26 || due(vW, t)) feed(vM, m.mid);
    if (st.s > 36 || (vM.getAttribute('src') && due(vM, t))) feed(vH, m.hero);
    // drift the nested renders back in step with the wall. One that is waiting for data is left alone: a seek would restart its download
    if (vW.readyState > 2) for (const v of [vM, vH]) {
      if (v.paused || v.seeking || v.readyState < 3) continue;
      const d = Math.abs(v.currentTime - vW.currentTime);
      if (d > 0.12 && d < 9.5 && t - (v.syncAt || 0) > 0.5 && holds(v, vW.currentTime)) { v.syncAt = t; v.currentTime = vW.currentTime; }
    }
    const a = g.put(tW, vW) || st.poster, b = st.s > 11 ? g.put(tM, vM) : tM.ok, c = st.s > 36 ? g.put(tH, vH) : tH.ok;
    g.set('R', W, H); g.set('S', st.s); g.set('D', st.d); g.set('T', t); g.set('Hv', st.hov[0], st.hov[1]);
    g.set('A', ...accent()); g.set('on', a ? 1 : 0, b ? 1 : 0, c ? 1 : 0);
    g.draw();
    onZoom?.(st);
  });
}

// ---------------------------------------------------------------- engine on | engine off: one stacked video, one canvas
// opt.warm lists every pair the comparison can show: their stills are fetched at once, so a switch never leaves the frame empty, and
// their files follow once the pair on screen plays, so the next pair moves as soon as it is chosen.
export function compare(host, pair, opt = {}) {
  const cv = host.querySelector('canvas'), cx = cv.getContext('2d');
  const st = {x: 0.5, xt: 0.5, depth: false, killed: false, touched: false, pair: null, c: null, img: null, vis: false, drawn: false, warmed: false};
  const stills = new Map();
  const still = (p) => { if (!stills.has(p.poster)) stills.set(p.poster, image(p.poster)); return stills.get(p.poster); };
  (opt.warm || []).forEach(still);
  // a pair's file is fetched once the comparison is on screen with that pair chosen, not at page load: until it plays, its still stands in
  const open = () => { if (!st.pair) return; if (!st.c) st.c = clip(st.pair.src, st.pair.poster); clipOn(st.c, st); };
  const shut = () => { if (st.c) clipOff(st.c, st); };
  const setPair = (p) => {
    if (st.pair === p) return;
    shut(); st.c = null;
    st.pair = p; st.img = null;
    still(p).then((i) => { if (st.pair === p) st.img = i; });
    if (st.vis) open();
  };
  watch(host, () => { st.vis = true; open(); }, () => { st.vis = false; shut(); });
  // the line is dragged only while there are two sides to compare
  const pos = (e) => { if (st.killed) return; const r = cv.getBoundingClientRect(); st.xt = clamp((e.clientX - r.left) / r.width, 0.02, 0.98); st.touched = true; };
  let drag = false;
  host.addEventListener('pointerdown', (e) => { if (st.killed || e.target.closest('button')) return; drag = true; host.setPointerCapture?.(e.pointerId); pos(e); });
  host.addEventListener('pointermove', (e) => { if (drag) pos(e); });
  host.addEventListener('pointerup', () => { drag = false; });
  host.addEventListener('pointercancel', () => { drag = false; });
  // The engine switch. Off: the line leaves by the left edge and the side drawn with no engine has the whole frame. Nothing stops and
  // nothing loses its colour: the picture keeps coming, which is the point. It stays off until it is switched on again, whatever else
  // is pressed in between; then the line comes back to where it was.
  st.kill = (k) => { st.killed = k; drag = false; host.classList.toggle('killed', k); };
  const srcW = (s) => s.videoWidth || s.naturalWidth || s.width, srcH = (s) => s.videoHeight || s.naturalHeight || s.height;
  setPair(pair);
  st.setPair = setPair;
  loop(host, (t) => {
    const d = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; st.drawn = false; }
    if (!st.touched && !LITE) st.xt = 0.5 + 0.32 * Math.sin(t * 0.7);
    const goal = st.killed ? 0 : st.xt;
    st.x = Math.abs(st.x - goal) < 0.0005 ? goal : lerp(st.x, goal, 0.14);
    const x = st.x, k = st.depth ? 2 : 1;
    host.style.setProperty('--x', (x * 100).toFixed(2) + '%');
    const v = st.c && st.c.v, moving = !!v && v.readyState > 2;
    host.classList.toggle('loading', !LITE && st.vis && !moving);
    if (moving && !st.warmed && v.readyState > 3) { st.warmed = true; for (const p of opt.warm || []) clip(p.src, p.poster); }
    // nothing of this pair has arrived yet: the picture that is up stays up (the frame is dark only when there has never been one)
    const src = v && v.readyState >= 2 ? v : st.img; if (!src) { if (!st.drawn) { cx.fillStyle = '#05070a'; cx.fillRect(0, 0, W, H); } return; }
    // cover-fit one square panel into the canvas
    const pw = srcW(src) / 3, ph = srcH(src), sc = Math.max(W / pw, H / ph), vw = W / sc, vh = H / sc, ox = (pw - vw) / 2, oy = (ph - vh) / 2;
    // right of the line: the side drawn with no engine, or its depth. Left of it: the engine's side.
    cx.drawImage(src, k * pw + ox + vw * x, oy, vw * (1 - x), vh, W * x, 0, W * (1 - x), H);
    if (x > 0) {
      cx.drawImage(src, ox, oy, vw * x, vh, 0, 0, W * x, H);
      const ac = cssVar('--acc') || '#fff';
      cx.globalAlpha = clamp(x / 0.03);
      cx.fillStyle = ac; cx.shadowColor = ac; cx.shadowBlur = 18 * d; cx.fillRect(W * x - d, 0, 2 * d, H); cx.shadowBlur = 0;
      cx.globalAlpha = 1;
    }
    st.drawn = true;
  });
  return st;
}

// ---------------------------------------------------------------- inside one probe: six faces, colour and radial depth
const PANO_FRAG = `
uniform sampler2DArray tF; uniform vec2 R; uniform float Y, P, F, D; uniform vec3 A; out vec4 o;
vec3 smp(vec3 d, float k){
  vec3 a = abs(d); float f; vec2 u;
  if (a.x >= a.y && a.x >= a.z) { if (d.x > 0.) { f = 0.; u = vec2(d.y, -d.z)/a.x; } else { f = 1.; u = vec2(-d.y, -d.z)/a.x; } }
  else if (a.y >= a.z) { if (d.y > 0.) { f = 2.; u = vec2(-d.x, -d.z)/a.y; } else { f = 3.; u = vec2(d.x, -d.z)/a.y; } }
  else { if (d.z > 0.) { f = 4.; u = vec2(d.y, d.x)/a.z; } else { f = 5.; u = vec2(d.y, -d.x)/a.z; } }
  return texture(tF, vec3(u*.5 + .5, f + k*6.)).rgb;
}
void main(){
  vec2 q = (gl_FragCoord.xy - .5*R)/R.y;
  float cy = cos(Y), sy = sin(Y), cp = cos(P), sp = sin(P);
  vec3 fw = vec3(cp*cy, cp*sy, sp), rt = vec3(-sy, cy, 0.), up = cross(fw, rt);
  vec3 d = normalize(fw + (q.x*rt + q.y*up)*F*2.);
  float fx = gl_FragCoord.x - (R.y - gl_FragCoord.y)*.11 - (D*1.3 - .15)*R.x;
  vec3 c = mix(smp(d, 0.), smp(d, 1.), smoothstep(1.5, -1.5, fx));
  c += A*(1. - smoothstep(0., 2.2, abs(fx)))*.9*step(.002, D)*step(D, .998);
  vec2 v = gl_FragCoord.xy/R - .5; c *= 1. - .8*dot(v, v);
  o = vec4(c, 1.);
}`;
export function pano(host, faceUrl) {
  const st = {y: 0.6, p: 0.02, vy: 0.12, d: 0, dt: 0, grab: false, ready: false, face: 0};
  first(host, () => panoInit(host, faceUrl, st));
  return st;
}
function panoInit(host, faceUrl, st) {
  const cv = host.querySelector('canvas');
  let g = null; try { g = GL(cv, PANO_FRAG); } catch (e) { console.error(e); }
  if (!g) { host.classList.add('nogl'); host.style.backgroundImage = `url(${faceUrl('rgb', 0)})`; return; }
  const gl = g.gl, tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, 512, 512, 12);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  Promise.all([...Array(12)].map((_, i) => image(faceUrl(i < 6 ? 'rgb' : 'dep', i % 6)))).then((im) => {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    im.forEach((i, n) => { if (!i) return; x.drawImage(i, 0, 0, 512, 512); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, n, 512, 512, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); });
    st.ready = true;
  });
  let lx = 0, ly = 0;
  cv.addEventListener('pointerdown', (e) => { st.grab = true; lx = e.clientX; ly = e.clientY; cv.setPointerCapture?.(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!st.grab) return; const k = 0.0045; st.vy = -(e.clientX - lx) * k * 30; st.y -= (e.clientX - lx) * k; st.p = clamp(st.p + (e.clientY - ly) * k, -1.2, 1.2); lx = e.clientX; ly = e.clientY; });
  const up = () => { st.grab = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  loop(host, (t, dt) => {
    const [W, H] = g.size(1.5);
    if (!st.grab) { st.y += st.vy * dt; st.vy = lerp(st.vy, 0.1, 1 - Math.exp(-dt * 1.2)); st.p = lerp(st.p, 0.02, 1 - Math.exp(-dt * 0.4)); }
    st.d = lerp(st.d, st.dt, 1 - Math.exp(-dt * 4));
    g.set('R', W, H); g.set('Y', st.y); g.set('P', st.p); g.set('F', 0.62); g.set('D', st.d); g.set('A', ...accent());
    if (st.ready) g.draw();
    // which face is the centre of the view
    const fx = Math.cos(st.p) * Math.cos(st.y), fy = Math.cos(st.p) * Math.sin(st.y), fz = Math.sin(st.p), ax = Math.abs(fx), ay = Math.abs(fy), az = Math.abs(fz);
    const f = ax >= ay && ax >= az ? (fx > 0 ? 0 : 1) : ay >= az ? (fy > 0 ? 2 : 3) : (fz > 0 ? 4 : 5);
    if (f !== st.face) { st.face = f; host.dataset.face = f; }
  });
}

// ---------------------------------------------------------------- tile raster: a clip assembled 16 x 16 tile by tile
const RASTER_FRAG = `
uniform sampler2D tV; uniform vec2 R, VS, Cr; uniform float Pg, T, G, on; uniform vec3 A; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); }
void main(){
  vec2 f = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  float sc = max(R.x/VS.x, R.y/VS.y); vec2 uv = (f - .5*R)/(VS*sc) + .5;
  vec3 v = texture(tV, vec2(Cr.x + clamp(uv.x, .002, .998)*Cr.y, uv.y)).rgb*on;
  vec2 ti = floor(f/G), n = ceil(R/G);
  float thr = mix(h(ti), (ti.y*n.x + ti.x)/(n.x*n.y), .72);
  float k = Pg*1.22 - thr;
  vec2 g = abs(fract(f/G) - .5); float edge = 1. - smoothstep(0., 1.2, (.5 - max(g.x, g.y))*G);
  vec3 dark = vec3(.02,.026,.032) + edge*.05;
  vec2 c3 = fract(f/G) - .5; float dots = 0.;
  for (int i = 0; i < 3; i++) { vec2 dp = vec2(float(i - 1)*.2, 0.); dots += (1. - smoothstep(.03, .06, length(c3 - dp)))*step(h(ti + float(i)*7.3), .75); }
  dark += A*dots*.35*step(G, 40.)*step(18., G) + A*dots*.5*step(40., G);
  vec3 c = k > .12 ? v : k > 0. ? mix(mix(A, vec3(1.), .25), v, k/.12) : dark;
  c = mix(c, c*(1. - edge*.5), step(k, .3)*step(0., k));
  o = vec4(c, 1.);
}`;
export function raster(host, src, opt = {}) {
  const st = {p: 0, t0: null, tiles: 0, done: 0};
  first(host, () => rasterInit(host, src, opt, st));
  return st;
}
function rasterInit(host, src, {poster, tile = 16, period = 6.5, once = false, crop = [0, 1]}, st) {
  const cv = host.querySelector('canvas');
  let g = null; try { g = GL(cv, RASTER_FRAG); } catch (e) { console.error(e); }
  if (!g) { host.classList.add('nogl'); if (poster) host.style.backgroundImage = `url(${poster})`; return; }
  const c = clip(src, poster), v = c.v, tx = g.tex(0, 'tV');
  let img = null; if (poster) image(poster).then((i) => { img = i; });
  if (!LITE) watch(host, () => clipOn(c, st), () => clipOff(c, st));
  loop(host, (t) => {
    const [W, H, d] = g.size(1.5);
    if (st.t0 == null) st.t0 = t;
    const u = (t - st.t0) / period;
    st.p = LITE ? 1 : once ? clamp(u * 2.2) : clamp((u % 1) * 2.4);
    let ok = g.put(tx, v), vw = v.videoWidth, vh = v.videoHeight;
    if (!ok && img) { ok = g.put(tx, img); tx.ok = false; vw = img.naturalWidth; vh = img.naturalHeight; }
    const G = tile * d; st.tiles = Math.ceil(W / G) * Math.ceil(H / G); st.done = Math.round(st.tiles * clamp(st.p * 1.1));
    g.set('R', W, H); g.set('VS', (vw || 16) * crop[1], vh || 9); g.set('Cr', crop[0], crop[1]); g.set('Pg', st.p); g.set('T', t); g.set('G', G); g.set('on', ok ? 1 : 0); g.set('A', ...accent());
    g.draw();
  });
}

// ---------------------------------------------------------------- light field: probes, a camera, the three probes each tile reads
export function field(host, {n = 306, calm = false} = {}) {
  const cv = host.querySelector('canvas'), cx = cv.getContext('2d');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const P = [];
  for (let i = 0; i < n; i++) { const gx = i % 18, gz = Math.floor(i / 18); P.push([(gx - 8.5) * 1.15 + (rnd() - .5) * .7, (rnd() - .5) * 2.2 + Math.sin(gx * .7) * .4, (gz - 8) * 1.1 + (rnd() - .5) * .7, rnd()]); }
  const m = {x: 0, y: 0, tx: 0, ty: 0};
  addEventListener('pointermove', (e) => { m.tx = e.clientX / innerWidth - .5; m.ty = e.clientY / innerHeight - .5; });
  const spr = document.createElement('canvas'); spr.width = spr.height = 64;
  let sprCol = '';
  const mkSpr = (c) => { const s = spr.getContext('2d'); s.clearRect(0, 0, 64, 64); const gr = s.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, c); gr.addColorStop(.25, c + '99'); gr.addColorStop(1, c + '00'); s.fillStyle = gr; s.fillRect(0, 0, 64, 64); sprCol = c; };
  loop(host, (t) => {
    const d = Math.min(1.5, devicePixelRatio || 1), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    let ac = cssVar('--acc'); if (ac.length === 4) ac = '#' + ac[1] + ac[1] + ac[2] + ac[2] + ac[3] + ac[3]; if (ac[0] !== '#') ac = '#9aa4ff';
    if (ac !== sprCol) mkSpr(ac);
    m.x = lerp(m.x, m.tx, .04); m.y = lerp(m.y, m.ty, .04);
    const ry = t * (calm ? .03 : .06) + m.x * .9, rx = .42 + m.y * .35, cy = Math.cos(ry), sy = Math.sin(ry), cxr = Math.cos(rx), sxr = Math.sin(rx);
    const f = Math.min(W, H) * 1.05, cz = 17;
    const pr = (p) => { const x = p[0] * cy - p[2] * sy, z0 = p[0] * sy + p[2] * cy, y = p[1] * cxr - z0 * sxr, z = p[1] * sxr + z0 * cxr + cz; return [W / 2 + x * f / z, H * .52 + y * f / z, z]; };
    cx.clearRect(0, 0, W, H);
    cx.globalCompositeOperation = 'lighter';
    // the agent camera flies a slow figure through the probes
    const a = t * .32, cam = [Math.sin(a) * 7.5, .15 * Math.sin(a * 2.1), Math.sin(a * 2) * 4.2], hd = Math.atan2(Math.cos(a * 2) * 8.4, Math.cos(a) * 7.5);
    const cp = pr(cam);
    // nine tiles look out; each reads its three nearest probes
    const used = new Map();
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const an = hd + i * .34, hit = [cam[0] + Math.cos(an) * 5.2, cam[1] + j * 1.1, cam[2] + Math.sin(an) * 5.2], hp = pr(hit);
      cx.strokeStyle = ac + '88'; cx.lineWidth = 1.2 * d; cx.beginPath(); cx.moveTo(cp[0], cp[1]); cx.lineTo(hp[0], hp[1]); cx.stroke();
      const near = P.map((p, k) => [(p[0] - hit[0]) ** 2 + (p[1] - hit[1]) ** 2 + (p[2] - hit[2]) ** 2, k]).sort((u, v) => u[0] - v[0]).slice(0, 3);
      for (const [, k] of near) { const q = pr(P[k]); used.set(k, 1); cx.strokeStyle = ac + '66'; cx.lineWidth = .8 * d; cx.beginPath(); cx.moveTo(hp[0], hp[1]); cx.lineTo(q[0], q[1]); cx.stroke(); }
      const s = 60 * d / hp[2]; cx.strokeStyle = ac + 'aa'; cx.strokeRect(hp[0] - s, hp[1] - s, s * 2, s * 2);
    }
    for (let k = 0; k < P.length; k++) {
      const q = pr(P[k]); if (q[2] < 1) continue;
      const on = used.has(k), tw = .6 + .4 * Math.sin(t * 1.3 + P[k][3] * 40), s = (on ? 170 : 78) * d / q[2] * (on ? 1 : tw);
      cx.globalAlpha = on ? 1 : .5 + .4 * tw; cx.drawImage(spr, q[0] - s, q[1] - s, s * 2, s * 2); if (!on) { const b2 = 13 * d / q[2]; cx.globalAlpha = .5; cx.fillStyle = '#ffffff'; cx.fillRect(q[0] - b2, q[1] - b2, b2 * 2, b2 * 2); }
      if (on) { const b = 34 * d / q[2]; cx.globalAlpha = .9; cx.strokeStyle = '#ffffff'; cx.lineWidth = 1 * d; cx.strokeRect(q[0] - b, q[1] - b, b * 2, b * 2); }
    }
    cx.globalAlpha = 1;
    const cs = 190 * d / cp[2]; cx.drawImage(spr, cp[0] - cs, cp[1] - cs, cs * 2, cs * 2);
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(cp[0], cp[1], 3.2 * d, 0, 7); cx.fill();
    cx.globalCompositeOperation = 'source-over';
  });
}

// ---------------------------------------------------------------- streets and interiors: 528 pictures, the city plan, one take
// One stage, three states that follow each other while it is on screen (a choice by hand stops the round):
//   0  the interiors arrive one by one from the centre outwards, the view pulling back as the wall fills; then one picture after
//      another comes forward (or the one under the pointer)
//   1  the city plan: building footprints, then one dot per indoor venue spreading out from the centre; then a sweep goes round
//   2  the street-to-lobby take, played to its end
// ui: {num, lab, prog, segs} elements, modes: [{n, l}], lobby: {src, poster}
export function rooms(host, R, ui, modes, lobby) {
  const st = {mode: 0, auto: !LITE, t0: null, set: null};
  first(host, () => roomsInit(host, R, ui, modes, lobby, st));
  return st;
}
function roomsInit(host, R, ui, modes, lobby, st) {
  const cv = host.querySelector('canvas'), cx = cv.getContext('2d');
  const N = R.n, C = R.cols, RW = R.rows, TW = 160, TH = 73, AW = C * TW, AH = RW * TH;   // atlas units: the full wall's pixels
  // the order: rings around the centre, each ring walked round by angle
  const order = [];
  for (let r = 0; r < RW; r++) for (let c = 0; c < C; c++) { const dc = c - (C - 1) / 2, dr = r - (RW - 1) / 2; order.push({c, r, k: Math.max(Math.abs(dc), Math.abs(dr)), a: Math.atan2(dr, dc)}); }
  order.sort((p, q) => p.k - q.k || p.a - q.a);
  const D = 7;                                                  // seconds until the wall is full
  order.forEach((p, i) => { p.t = D * Math.sqrt(i / N); });
  let wall = null, wallFull = false, base = null, dots = null, tint = '', tb = null, td = null, tg = null, poster = null;
  image(R.small).then((i) => { if (i && !wallFull) wall = i; image(R.wall).then((j) => { if (j) { wall = j; wallFull = true; } }); });
  Promise.all([image(R.base), image(R.dots)]).then(([b, d]) => { base = b; dots = d; tint = ''; });
  if (lobby.poster) image(lobby.poster).then((i) => { poster = i; });
  const lc = clip(lobby.src, lobby.poster);
  let vis = false;
  // grey levels times a colour, on a canvas of their own: black stays black, so the layer can be added onto the stage
  const paint = (img, col) => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; };
  const view = {x: AW / 2, y: AH / 2, s: 0, k: 1};
  let hover = -1, spot = -1, spotT = 0, lastSpot = -1;
  const toAtlas = (e) => { const r = cv.getBoundingClientRect(), d = cv.width / r.width; return [(e.clientX - r.left) * d - cv.width / 2, (e.clientY - r.top) * d - cv.height / 2].map((v, k) => v / view.k + (k ? view.y : view.x)); };
  cv.addEventListener('pointermove', (e) => { if (st.mode !== 0) return; const [x, y] = toAtlas(e), c = Math.floor(x / TW), r = Math.floor(y / TH); hover = c >= 0 && c < C && r >= 0 && r < RW ? r * C + c : -1; });
  cv.addEventListener('pointerleave', () => { hover = -1; });
  const go = (m, byHand) => {
    if (byHand) st.auto = false;
    st.mode = m; st.t0 = null; spot = -1; hover = -1;
    ui.segs.forEach((b, k) => b.classList.toggle('on', k === m));
    ui.lab.textContent = modes[m].l;
    if (m === 2) { lc.v.currentTime = 0; if (vis) clipOn(lc, st); } else clipOff(lc, st);
  };
  st.set = go;
  ui.segs.forEach((b, k) => b.addEventListener('click', () => go(k, true)));
  watch(host, () => { vis = true; if (st.mode === 2) clipOn(lc, st); }, () => { vis = false; clipOff(lc, st); });
  // the round goes on after the take; chosen by hand, the take starts over, so the stage never stands still
  lc.v.addEventListener('ended', () => { if (st.mode !== 2) return; if (st.auto) go(0); else { lc.v.currentTime = 0; if (vis) lc.v.play().catch(() => {}); } });
  lc.v.loop = false;
  go(0);
  const HOLD = [D + 6, 12, 0];
  loop(host, (t, dt) => {
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    // a state's clock starts once its pictures are in: on a slow line the round waits instead of running past an empty stage
    const m = st.mode, ready = m === 0 ? !!wall : m === 1 ? !!(base && dots) : lc.v.readyState >= 2 || !!poster;
    host.classList.toggle('loading', !ready);
    if (!ready) { st.t0 = null; return; }
    if (st.t0 == null) st.t0 = t;
    const u = LITE ? 99 : t - st.t0;
    if (st.auto && m < 2 && u > HOLD[m]) { go(m + 1); return; }
    const ac = cssVar('--accd') || cssVar('--acc') || '#b9f53b';   // the stage is dark in every colourway
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.fillStyle = '#05070a'; cx.fillRect(0, 0, W, H);
    let n = 0;
    if (m === 0) n = drawWall(u, W, H, dpr, ac, dt);
    else if (m === 1) n = drawPlan(u, W, H, dpr, ac);
    else n = drawLobby(W, H);
    ui.num.textContent = fmt(Math.round(n));
    const span = m === 2 ? (lc.v.duration || 7.2) : HOLD[m];
    ui.prog.style.width = (st.auto ? clamp((m === 2 ? lc.v.currentTime : u) / span) * 100 : 0) + '%';
    const q = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.55)'); cx.fillStyle = q; cx.fillRect(0, 0, W, H);
  });

  function drawWall(u, W, H, dpr, ac, dt) {
    const shown = order.filter((p) => p.t <= u), k = shown.length ? shown[shown.length - 1].k : 0;
    // the view: the filled rings and one more, never closer than about six pictures across, nor so close that a picture is
    // shown larger than its own pixels (one CSS pixel per pixel of the full wall)
    const sFull = Math.min(W / AW, H / AH), half = k + 1.5;
    const sFit = Math.min(W / (2 * half * TW), H / (2 * half * TH)), sClose = Math.max(sFull, Math.min(dpr, W / (6 * TW)));
    const sGoal = u > D + 0.6 ? sFull : Math.max(sFull, Math.min(sFit, sClose));
    if (!view.s) view.s = sGoal;
    view.s = lerp(view.s, sGoal, 1 - Math.exp(-dt * 3));
    // once full, the wall drifts a little, so it is never still
    const drift = u > D ? ease((u - D) / 2) : 0;
    view.x = AW / 2 + Math.sin(u * 0.21) * AW * 0.012 * drift; view.y = AH / 2 + Math.cos(u * 0.17) * AH * 0.012 * drift;
    const s = view.k = view.s * (1 + 0.025 * drift * (1 + Math.sin(u * 0.13))), gap = Math.max(1, dpr);
    const X = (x) => (x - view.x) * s + W / 2, Y = (y) => (y - view.y) * s + H / 2;
    if (!wall) return 0;
    const iw = wall.naturalWidth / C, ih = wall.naturalHeight / RW;
    // the picture that comes forward: the one under the pointer, else a new one every 1.6 s once the wall is full
    if (hover >= 0) { if (spot !== hover) { spot = hover; spotT = u; } }
    else if (u > D + 0.8 && (spot < 0 || u - spotT > 1.6)) { do { spot = Math.floor(Math.random() * N); } while (spot === lastSpot); lastSpot = spot; spotT = u; }
    for (const p of shown) {
      const a = clamp((u - p.t) / 0.35), sc = 1 - 0.18 * (1 - ease(a));
      const w = TW * s * sc, h = TH * s * sc, x = X((p.c + 0.5) * TW) - w / 2, y = Y((p.r + 0.5) * TH) - h / 2;
      if (x > W || y > H || x + w < 0 || y + h < 0) continue;
      cx.globalAlpha = ease(a);
      cx.drawImage(wall, p.c * iw, p.r * ih, iw, ih, x + gap / 2, y + gap / 2, w - gap, h - gap);
      const f = 1 - clamp((u - p.t) / 0.6);
      if (f > 0) { cx.globalAlpha = f; cx.strokeStyle = ac; cx.lineWidth = 1.5 * dpr; cx.strokeRect(x + gap, y + gap, w - 2 * gap, h - 2 * gap); }
    }
    cx.globalAlpha = 1;
    if (spot >= 0 && u > D * 0.5) {
      const c = spot % C, r = Math.floor(spot / C), life = hover >= 0 ? 1 : Math.sin(Math.PI * clamp((u - spotT) / 1.6));
      const g = 1 + 2.2 * ease(clamp(hover >= 0 ? (u - spotT) / 0.25 : life * 1.6)), w = TW * s * g, h = TH * s * g;
      const x = clamp(X((c + 0.5) * TW) - w / 2, 4 * dpr, W - w - 4 * dpr), y = clamp(Y((r + 0.5) * TH) - h / 2, 4 * dpr, H - h - 4 * dpr);
      cx.shadowColor = 'rgba(0,0,0,.7)'; cx.shadowBlur = 24 * dpr;
      cx.drawImage(wall, c * iw, r * ih, iw, ih, x, y, w, h); cx.shadowBlur = 0;
      cx.strokeStyle = ac; cx.lineWidth = 2 * dpr; cx.strokeRect(x, y, w, h);
    }
    // the number is the city's count of interiors, not of the pictures: it counts up while the wall fills
    return modes[0].n * ease(clamp(u / D));
  }

  function drawPlan(u, W, H, dpr, ac) {
    if (!base || !dots) return 0;
    if (tint !== ac) {
      tint = ac; tb = paint(base, 'rgb(56,76,70)'); td = paint(dots, ac); tg = null;
      // a soft halo under the dots, drawn once (skipped where a canvas cannot blur)
      if ('filter' in CanvasRenderingContext2D.prototype) { tg = document.createElement('canvas'); tg.width = td.width; tg.height = td.height; const g = tg.getContext('2d'); g.filter = 'blur(7px)'; g.drawImage(td, 0, 0); }
    }
    const ph = H * 0.9, pw = ph * base.naturalWidth / base.naturalHeight, x0 = Math.min(W - pw - H * 0.05, W * 0.6 - pw / 2), y0 = (H - ph) / 2;
    const cxp = x0 + pw / 2, cyp = y0 + ph / 2, rMax = Math.hypot(pw, ph) / 2;
    const a = ease(u / 1.1);
    cx.globalCompositeOperation = 'lighter';
    cx.globalAlpha = a; cx.drawImage(tb, x0 + (1 - a) * pw * 0.02, y0 + (1 - a) * ph * 0.02, pw * (1 - (1 - a) * 0.04), ph * (1 - (1 - a) * 0.04));
    // the venues spread out from the centre; the count follows the share of the plan that is lit
    const p = clamp((u - 0.6) / 5), r = rMax * ease(p);
    if (r > 0) {
      cx.save(); cx.beginPath(); cx.arc(cxp, cyp, r, 0, 7); cx.clip();
      if (tg) { cx.globalAlpha = 0.55; cx.drawImage(tg, x0, y0, pw, ph); }
      cx.globalAlpha = 1; cx.drawImage(td, x0, y0, pw, ph); cx.restore();
      if (p < 1) { cx.globalAlpha = 0.5 * (1 - p); cx.strokeStyle = ac; cx.lineWidth = 2 * dpr; cx.beginPath(); cx.arc(cxp, cyp, r, 0, 7); cx.stroke(); }
    }
    // then a sweep goes round the city and the venues it passes light up
    if (u > 5.8) {
      const ang = (u - 5.8) * 1.1 - Math.PI / 2, f = ease((u - 5.8) / 0.8), rl = pw * 0.5;
      cx.save(); cx.beginPath(); cx.moveTo(cxp, cyp); cx.arc(cxp, cyp, rMax, ang - 0.55, ang); cx.closePath(); cx.clip();
      cx.globalAlpha = 0.9 * f; cx.drawImage(td, x0, y0, pw, ph); if (tg) cx.drawImage(tg, x0, y0, pw, ph); cx.restore();
      cx.globalAlpha = 0.5 * f; cx.strokeStyle = ac; cx.lineWidth = 1.5 * dpr; cx.beginPath(); cx.moveTo(cxp, cyp); cx.lineTo(cxp + Math.cos(ang) * rl, cyp + Math.sin(ang) * rl); cx.stroke();
    }
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
    return modes[1].n * p * p;
  }

  function drawLobby(W, H) {
    const v = lc.v, src = v.readyState >= 2 ? v : poster;
    if (src) { const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight, sc = Math.max(W / sw, H / sh); cx.drawImage(src, (W - sw * sc) / 2, (H - sh * sc) / 2, sw * sc, sh * sc); }
    const p = v.duration ? clamp(v.currentTime / v.duration / 0.6) : 0;
    return modes[2].n * ease(p);
  }
}

// ---------------------------------------------------------------- one frame taken apart: the operator's layers next to its result
// cells: four canvases. The first three show the panels of the layers clip, the fourth the engine-off panel of the aerial pair; the
// layers clip is held in step with the pair (same flight, same frame count).
export function layers(host, cells, L, P) {
  first(host, () => {
    const cl = clip(L.src, L.poster), cp = clip(P.src, P.poster), who = {};
    const cs = cells.map((c) => c.getContext('2d'));
    let pl = null, pp = null; image(L.poster).then((i) => { pl = i; }); image(P.poster).then((i) => { pp = i; });
    watch(host, () => { clipOn(cl, who); clipOn(cp, who); }, () => { clipOff(cl, who); clipOff(cp, who); });
    let syncAt = 0;
    loop(host, (t) => {
      const a = cl.v, b = cp.v;
      if (a.readyState > 2 && b.readyState > 2 && !a.seeking && !a.paused && t - syncAt > 0.6) {
        const d = Math.abs(a.currentTime - b.currentTime);
        if (d > 0.1 && d < (a.duration || 10) - 0.3 && holds(a, b.currentTime)) { syncAt = t; a.currentTime = b.currentTime; }
      }
      const sa = a.readyState >= 2 ? a : pl, sb = b.readyState >= 2 ? b : pp;
      cells.forEach((c, i) => {
        const d = Math.min(2, devicePixelRatio || 1), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d);
        if (!W || !H) return;
        if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
        const s = i < 3 ? sa : sb; if (!s) return;
        const sw = (s.videoWidth || s.naturalWidth) / 3, sh = s.videoHeight || s.naturalHeight, k = i < 3 ? i : 1;
        cs[i].drawImage(s, k * sw, 0, sw, sh, 0, 0, W, H);
      });
    });
  });
}

// a clip in a frame of its own, playing while it is on screen
export function panel(host, src, poster) {
  first(host, () => {
    const c = clip(src, poster), who = {};
    c.v.className = 'pv'; host.prepend(c.v);
    watch(host, () => clipOn(c, who), () => clipOff(c, who));
    clipOn(c, who);
  });
}

// ---------------------------------------------------------------- numbers that roll into place
export function odometer(e) {
  const txt = e.dataset.v; e.textContent = ''; e.setAttribute('aria-label', txt);
  [...txt].forEach((ch, i) => {
    if (/\d/.test(ch)) { const c = el(`<span class="od"><span class="od-r" style="transition-delay:${i * 45}ms">${'0123456789'.split('').map((x) => `<i>${x}</i>`).join('')}</span></span>`); c.firstChild.dataset.n = ch; e.append(c); }
    else e.append(el(`<span class="od-s">${ch}</span>`));
  });
  const go = () => $$('.od-r', e).forEach((r) => { r.style.transform = `translateY(-${r.dataset.n * 10}%)`; });
  if (LITE) go(); else { const w = watch(e, () => { setTimeout(go, 120); watches.delete(w); }); }
}
export function odometers(root = document) { $$('[data-v]', root).forEach(odometer); }

// a live counter that hovers around a measured value
export function liveNumber(e, mid, lo, hi) {
  let v = mid, next = 0;
  loop(e, (t) => { if (t < next) return; next = t + 0.12; v = clamp(v + (Math.random() - .5) * (hi - lo) * .05 + (mid - v) * .2, lo, hi); e.textContent = fmt(Math.round(v)); });
}

// types lines of code once it is on screen
export function typer(root) {
  const rows = $$('[data-type]', root);
  rows.forEach((r) => { r.dataset.full = r.textContent; if (!LITE) r.textContent = ''; });
  if (LITE) return;
  const w = watch(root, () => {
    watches.delete(w);
    let i = 0, k = 0;
    const step = () => { if (i >= rows.length) return; const r = rows[i], full = r.dataset.full; k += 3; r.textContent = full.slice(0, k); r.classList.add('typing'); if (k >= full.length) { r.classList.remove('typing'); i++; k = 0; setTimeout(step, 160); } else setTimeout(step, 14); };
    step();
  });
}

// progress of a tall section through the viewport: 0 when its top reaches the top, 1 when its bottom reaches the bottom
export function pinProgress(sec) { const r = sec.getBoundingClientRect(), span = r.height - innerHeight; return span > 0 ? clamp(-r.top / span) : 0; }
