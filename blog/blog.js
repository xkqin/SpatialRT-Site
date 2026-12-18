// SpatialRT blog: theme, videos that play while they are on screen, the engine on and off slider, and the charts.
// Every chart reads its numbers from the JSON block inside its own figure, so the page holds the data in one place.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (v, d = 0) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const SVGNS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}, text) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };

// ---------------------------------------------------------------- theme (shared with the docs)
const themeBtn = $('.bh-theme');
if (themeBtn) themeBtn.addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('srt-docs-theme', t); } catch (e) { /* private mode */ }
});

// ---------------------------------------------------------------- videos: load when near, play while visible
const vids = $$('video[data-src]');
if (vids.length) {
  const near = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const v = e.target; near.unobserve(v);
    v.src = v.dataset.src;
  }), {rootMargin: '600px 0px'});
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (REDUCED) return;
    if (e.isIntersecting && e.intersectionRatio > 0.25) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), {threshold: [0, 0.25, 0.6]});
  vids.forEach((v) => { if (REDUCED) v.controls = true; near.observe(v); seen.observe(v); });
}

// ---------------------------------------------------------------- engine on, engine off: one camera path, three square panels
// side by side in the file (live engine | SplitSpace with no engine process | metric depth). Drag the line.
function compare(host) {
  const cv = $('canvas', host), cx = cv.getContext('2d');
  const img = new Image(); img.src = host.dataset.poster;
  const v = make('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.setAttribute('playsinline', '');
  const st = {x: 0.5, xt: 0.5, touched: false, depth: false, vis: false, loaded: false};
  const tagR = $('.tag.r', host);
  const rgbTag = host.dataset.tagRgb || (tagR ? tagR.innerHTML : '<b>ENGINE OFF</b>SplitSpace, pure CUDA');
  const depthTag = host.dataset.tagDepth || '<b>METRIC DEPTH</b>same operator, same pass';
  const setMode = (depth) => { st.depth = depth; if (tagR) tagR.innerHTML = depth ? depthTag : rgbTag; };
  $$('.cmp-mode button', host.parentElement).forEach((b) => b.addEventListener('click', () => {
    $$('.cmp-mode button', host.parentElement).forEach((x) => x.classList.toggle('on', x === b)); setMode(b.dataset.d === 'depth');
  }));
  const at = (ev) => { const r = host.getBoundingClientRect(); return clamp((ev.clientX - r.left) / r.width, 0.02, 0.98); };
  let drag = false;
  host.addEventListener('pointerdown', (ev) => { drag = true; st.touched = true; st.xt = at(ev); host.setPointerCapture(ev.pointerId); });
  host.addEventListener('pointermove', (ev) => { if (drag || ev.pointerType === 'mouse') { st.touched = true; st.xt = at(ev); } });
  addEventListener('pointerup', () => { drag = false; });
  host.tabIndex = 0;
  host.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { st.touched = true; st.xt = clamp(st.xt + (ev.key === 'ArrowLeft' ? -0.05 : 0.05), 0.02, 0.98); ev.preventDefault(); } });
  new IntersectionObserver((es) => es.forEach((e) => {
    st.vis = e.isIntersecting;
    if (st.vis && !st.loaded) { st.loaded = true; v.src = host.dataset.src; }
    if (st.vis && !REDUCED) v.play().catch(() => {}); else v.pause();
  }), {rootMargin: '200px 0px'}).observe(host);
  const t0 = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    if (!st.vis) return;
    const d = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * d), H = Math.round(cv.clientHeight * d);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    if (!st.touched && !REDUCED) st.xt = 0.5 + 0.3 * Math.sin((now - t0) / 1000 * 0.6);
    st.x += (st.xt - st.x) * 0.16;
    host.style.setProperty('--x', (st.x * 100).toFixed(2) + '%');
    const live = v.readyState >= 2, src = live ? v : (img.complete && img.naturalWidth ? img : null);
    host.classList.toggle('loading', st.loaded && !live);
    if (!src) { cx.fillStyle = '#05070a'; cx.fillRect(0, 0, W, H); return; }
    const sw = (src.videoWidth || src.naturalWidth) / 3, sh = src.videoHeight || src.naturalHeight;
    const sc = Math.max(W / sw, H / sh), vw = W / sc, vh = H / sc, ox = (sw - vw) / 2, oy = (sh - vh) / 2, x = st.x, k = st.depth ? 2 : 1;
    cx.drawImage(src, k * sw + ox + vw * x, oy, vw * (1 - x), vh, W * x, 0, W * (1 - x), H);
    cx.drawImage(src, ox, oy, vw * x, vh, 0, 0, W * x, H);
    cx.fillStyle = '#b9f53b'; cx.shadowColor = '#b9f53b'; cx.shadowBlur = 16 * d; cx.fillRect(W * x - d, 0, 2 * d, H); cx.shadowBlur = 0;
  };
  requestAnimationFrame(frame);
}
$$('.cmp').forEach(compare);

// ---------------------------------------------------------------- charts
// A tooltip per chart: the value leads, the name follows. Text goes in with textContent only.
function tipper(plot) {
  const tip = make('div', 'tip'); tip.setAttribute('role', 'status'); plot.append(tip);
  return {
    show(anchor, value, name, us, extra) {
      tip.replaceChildren(make('b', '', value));
      const nm = make('span', 'nm'); nm.append(make('i', us ? 'us' : ''), document.createTextNode(name)); tip.append(nm);
      if (extra) tip.append(make('div', 'ex', extra));
      const pr = plot.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
      tip.classList.add('on');
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      let left = ar.left - pr.left + ar.width / 2 - tw / 2, top = ar.top - pr.top - th - 10;
      if (top < -8) top = ar.bottom - pr.top + 10;
      tip.style.left = clamp(left, 0, pr.width - tw) + 'px'; tip.style.top = top + 'px';
    },
    hide() { tip.classList.remove('on'); },
  };
}
function bindHover(el, tip, f) {
  el.tabIndex = 0;
  const on = () => { el.classList.add('on'); f(); };
  const off = () => { el.classList.remove('on'); tip.hide(); };
  el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off);
  el.addEventListener('focus', on); el.addEventListener('blur', off);
}
function table(spec) {
  const d = make('details'), s = make('summary', '', 'Show the numbers'), wrap = make('div', 'tscroll'), t = make('table', 'tbl');
  const tr = make('tr'); spec.cols.forEach((c, i) => tr.append(make('th', i ? 'n' : '', c))); t.append(make('thead')); t.tHead.append(tr);
  const tb = make('tbody'); spec.rows.forEach((r) => { const row = make('tr', r.us ? 'us' : ''); r.cells.forEach((c, i) => row.append(make('td', i ? 'n' : '', c))); tb.append(row); }); t.append(tb);
  wrap.append(t); d.append(s, wrap); return d;
}

// log-log scatter: memory per world against frames per second
function scatter(fig, spec) {
  const plot = $('.plot', fig), tip = tipper(plot);
  const draw = () => {
    $$('svg', plot).forEach((s) => s.remove());
    const W = Math.max(300, plot.clientWidth), narrow = W < 600, H = narrow ? 350 : 430;
    const m = {l: narrow ? 40 : 46, r: 14, t: 30, b: 44}, pw = W - m.l - m.r, ph = H - m.t - m.b;
    const L = Math.log10, sx = (v) => m.l + (L(v) - L(spec.x.min)) / (L(spec.x.max) - L(spec.x.min)) * pw, sy = (v) => m.t + (1 - (L(v) - L(spec.y.min)) / (L(spec.y.max) - L(spec.y.min))) * ph;
    const svg = svgEl('svg', {viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': spec.aria});
    const grid = svgEl('g', {class: 'grid'}), axis = svgEl('g', {class: 'axis'});
    spec.x.ticks.forEach(([v, s]) => { const x = Math.round(sx(v)) + 0.5; grid.append(svgEl('line', {x1: x, x2: x, y1: m.t, y2: m.t + ph})); svg.append(svgEl('text', {class: 'tick', x, y: m.t + ph + 18, 'text-anchor': 'middle'}, s)); });
    spec.y.ticks.forEach(([v, s]) => { const y = Math.round(sy(v)) + 0.5; grid.append(svgEl('line', {x1: m.l, x2: m.l + pw, y1: y, y2: y})); svg.append(svgEl('text', {class: 'tick', x: m.l - 8, y: y + 4, 'text-anchor': 'end'}, s)); });
    axis.append(svgEl('line', {x1: m.l, x2: m.l + pw, y1: m.t + ph + 0.5, y2: m.t + ph + 0.5}), svgEl('line', {x1: m.l - 0.5, x2: m.l - 0.5, y1: m.t, y2: m.t + ph}));
    svg.prepend(grid); svg.append(axis);
    // axis titles read horizontally: y above the plot on the left, x under it on the right
    svg.append(svgEl('text', {class: 'atitle', x: m.l + pw, y: H - 4, 'text-anchor': 'end'}, narrow ? spec.x.short : spec.x.title));
    svg.append(svgEl('text', {class: 'atitle', x: 0, y: 12, 'text-anchor': 'start'}, narrow ? spec.y.short : spec.y.title));
    for (const p of spec.pts) {
      const g = svgEl('g', {class: p.us ? 'pt us' : 'pt'}), x = sx(p.x), y = sy(p.y), side = (narrow && p.sideN) || p.side || 'r';
      g.append(svgEl('circle', {class: 'dot ' + (p.us ? 'us' : 'them'), cx: x, cy: y, r: p.us ? 6.5 : 5}));
      const lab = narrow ? p.s : (p.lw || p.n);
      if (lab) {
        const o = {r: [10, 4, 'start'], l: [-10, 4, 'end'], t: [0, -11, 'middle'], b: [0, 18, 'middle']}[side];
        g.append(svgEl('text', {class: 'lbl' + (p.us ? ' us' : ''), x: x + o[0], y: y + o[1], 'text-anchor': o[2]}, lab));
      }
      const hit = svgEl('circle', {class: 'hit', cx: x, cy: y, r: 14, 'aria-label': `${p.n}: ${fmt(p.y)} FPS, ${p.x} MiB per world`});
      g.append(hit); svg.append(g);
      bindHover(hit, tip, () => { g.classList.add('on'); tip.show(hit, `${fmt(p.y)} FPS`, p.n, p.us, `${fmt(p.w)} worlds at ${p.x} MiB each` + (p.d ? `, ${p.d}.` : '.')); });
      hit.addEventListener('pointerleave', () => g.classList.remove('on')); hit.addEventListener('blur', () => g.classList.remove('on'));
    }
    plot.prepend(svg);
  };
  draw(); new ResizeObserver(() => draw()).observe(plot);
  fig.append(table({cols: spec.table.cols, rows: spec.pts.map((p) => ({us: p.us, cells: [p.n + (p.d ? ', ' + p.d : ''), fmt(p.w), String(p.x), fmt(p.y)]}))}));
}

// horizontal bars from one baseline, one hue: the value at the tip
function hbar(fig, spec) {
  const plot = $('.plot', fig), tip = tipper(plot);
  const box = make('div', 'hb');
  const ax = make('div', 'hb-ax');
  spec.ticks.forEach((t) => { const s = make('span', t[0] ? '' : 'edge', t[1]); s.style.left = (t[0] / spec.max * 100) + '%'; ax.append(s); });
  spec.rows.forEach((r) => {
    const row = make('div', 'hb-row'), lab = make('div', 'hb-l'), tr = make('div', 'hb-t'), bar = make('i', 'hb-b'), val = make('b', 'hb-v', r.s);
    lab.append(make('b', '', r.n), make('span', '', r.d));
    spec.ticks.forEach((t) => { const g = make('u'); g.style.left = (t[0] / spec.max * 100) + '%'; tr.append(g); });
    // a long bar carries its value inside its end; a short one just past it
    const w = r.v / spec.max * 100;
    bar.style.width = w + '%';
    if (w > 70) { val.classList.add('in'); val.style.left = `calc(${w}% - 10px)`; } else val.style.left = `calc(${w}% + 10px)`;
    tr.append(bar, val); row.append(lab, tr); box.append(row);
    bindHover(row, tip, () => tip.show(bar, r.s, r.n, true, r.ex));
  });
  const axr = make('div', 'hb-row hb-axr'); axr.append(make('div', 'hb-l'), ax); box.append(axr);
  plot.append(box);
  fig.append(table({cols: spec.table.cols, rows: spec.rows.map((r) => ({cells: [r.n, ...r.t]}))}));
}

// before and after on one log time axis: grey dot before, accent dot with SpatialRT
function dumbbell(fig, spec) {
  const plot = $('.plot', fig), tip = tipper(plot);
  const L = Math.log10, pos = (s) => (L(s) - L(spec.min)) / (L(spec.max) - L(spec.min)) * 100;
  const box = make('div', 'hb db');
  spec.rows.forEach((r) => {
    const row = make('div', 'hb-row'), lab = make('div', 'hb-l'), tr = make('div', 'hb-t');
    lab.append(make('b', '', r.n), make('span', '', r.d));
    spec.ticks.forEach((t) => { const g = make('u'); g.style.left = pos(t[0]) + '%'; tr.append(g); });
    const a = pos(r.a), b = pos(r.b);
    const ln = make('i', 'db-l'); ln.style.left = b + '%'; ln.style.width = (a - b) + '%';
    const da = make('i', 'db-d them'), db = make('i', 'db-d us'); da.style.left = a + '%'; db.style.left = b + '%';
    const va = make('b', 'db-v dim', r.as), vb = make('b', 'db-v', r.bs); va.style.left = `calc(${a}% + 12px)`; vb.style.left = `calc(${b}% - 12px)`; vb.style.transform = 'translate(-100%,-50%)';
    tr.append(ln, da, db, va, vb); row.append(lab, tr); box.append(row);
    bindHover(row, tip, () => tip.show(db, `${r.as} to ${r.bs}`, r.n, true, r.ex));
  });
  const ax = make('div', 'hb-ax'); spec.ticks.forEach((t) => { const s = make('span', '', t[1]); s.style.left = pos(t[0]) + '%'; ax.append(s); });
  const axr = make('div', 'hb-row hb-axr'); axr.append(make('div', 'hb-l'), ax); box.append(axr);
  plot.append(box);
  fig.append(table({cols: spec.table.cols, rows: spec.rows.map((r) => ({cells: [r.n + ', ' + r.d, r.as, r.bs, r.k]}))}));
}

const KINDS = {scatter, hbar, dumbbell};
$$('figure.chart').forEach((fig) => {
  const raw = $('script[type="application/json"]', fig);
  if (!raw) return;
  const spec = JSON.parse(raw.textContent);
  KINDS[spec.type] && KINDS[spec.type](fig, spec);
  const src = $('.src', fig); if (src) fig.append(src);
});
