// SpatialRT site: the film player. Chapters on the rail, a glow that follows the picture, theatre mode, quality switch.
import {el, clamp, loop, image, LITE, $, $$} from './fx.js';

const I = {
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z" fill="currentColor"/></svg>',
  vol: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.6L12.5 5v14l-4.9-4.5H4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.6L12.5 5v14l-4.9-4.5H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  full: '<svg viewBox="0 0 24 24"><path d="M4.5 9.5v-5h5M14.5 4.5h5v5M19.5 14.5v5h-5M9.5 19.5h-5v-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  wide: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6.5" width="17" height="11" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
};
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function player(host, F) {
  const url = (f) => F.base + F.dir + f;
  const ch = F.chapters.map(([t, n], i) => ({t, n, e: i + 1 < F.chapters.length ? F.chapters[i + 1][0] : F.duration}));
  const fp = el(`<div class="fp" data-state="idle" tabindex="0">
    <canvas class="fp-glow" width="64" height="36"></canvas>
    <div class="fp-frame">
      <video class="fp-v" playsinline preload="none" poster="${url(F.poster)}" controlslist="nodownload noremoteplayback noplaybackrate" disablepictureinpicture></video>
      <button class="fp-big" aria-label="Play the film">${I.play}<span>Play the film<small>${mmss(F.duration)}, ${F.sound || 'with sound'}</small></span></button>
      <div class="fp-chip"><b></b><span></span></div>
      <div class="fp-err">The film could not be loaded. Check the connection and press play again.</div>
      <div class="fp-bar">
        <button class="fp-b fp-pp" aria-label="Play or pause">${I.play}</button>
        <span class="fp-time">0:00 / ${mmss(F.duration)}</span>
        <div class="fp-rail" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="${Math.round(F.duration)}">
          ${ch.map((c, i) => `<i style="flex-grow:${(c.e - c.t).toFixed(2)}" data-i="${i}"><u></u></i>`).join('')}
          <div class="fp-tip"></div>
        </div>
        <button class="fp-b fp-mute" aria-label="Mute">${I.vol}</button>
        <div class="fp-q">${F.sources.map((s, i) => `<button data-q="${i}" class="${i ? '' : 'on'}">${s.label}</button>`).join('')}</div>
        <button class="fp-b fp-th" aria-label="Theatre mode" title="Theatre mode">${I.wide}</button>
        <button class="fp-b fp-fs" aria-label="Full screen" title="Full screen">${I.full}</button>
      </div>
    </div>
    <ol class="fp-ch">${ch.map((c, i) => `<li data-i="${i}"><button><em>${mmss(c.t)}</em>${c.n}</button></li>`).join('')}</ol>
    <p class="fp-credit">${F.music}</p>
  </div>`);
  host.append(fp);
  const v = $('.fp-v', fp), glow = $('.fp-glow', fp), gx = glow.getContext('2d'), rail = $('.fp-rail', fp), tip = $('.fp-tip', fp), frame = $('.fp-frame', fp);
  const segs = $$('.fp-rail > i', fp), items = $$('.fp-ch li', fp), chip = $('.fp-chip', fp);
  let q = 0, cur = -1, started = false, want = 0;
  v.addEventListener('contextmenu', (e) => e.preventDefault());
  image(url(F.poster)).then((i) => { if (i && !started) gx.drawImage(i, 0, 0, 64, 36); });

  // The poster stays up with preload="none", and a browser does not fetch such a file until play() is called. So from the first
  // press on the file is opened with preload="auto" (a chapter pressed before play, or a quality switched while paused, still
  // loads), and play() is called inside the press itself, where every browser lets the sound start.
  const open = (t, go) => { want = t; v.preload = 'auto'; v.src = url(F.sources[q].file); if (go) v.play().catch(() => {}); };
  v.addEventListener('loadedmetadata', () => { if (want > 0.05) v.currentTime = clamp(want, 0, F.duration - 0.05); want = 0; });
  const start = () => { if (!started) { started = true; open(0, true); } else v.play().catch(() => {}); };
  const toggle = () => { if (!started || v.paused) start(); else v.pause(); };
  const seek = (t) => {
    if (!started) { started = true; open(t, true); return; }
    if (v.readyState < 1) want = t; else v.currentTime = clamp(t, 0, F.duration - 0.05);
    if (v.paused) v.play().catch(() => {});
  };
  $('.fp-big', fp).onclick = start; $('.fp-pp', fp).onclick = toggle; v.onclick = toggle;
  $('.fp-mute', fp).onclick = () => { v.muted = !v.muted; $('.fp-mute', fp).innerHTML = v.muted ? I.mute : I.vol; };
  $('.fp-fs', fp).onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else frame.requestFullscreen?.().catch(() => {}); };
  const theatre = (on) => { document.documentElement.classList.toggle('theatre', on); fp.classList.toggle('th', on); };
  $('.fp-th', fp).onclick = () => theatre(!fp.classList.contains('th'));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') theatre(false); });
  fp.addEventListener('keydown', (e) => {
    if (e.target.closest('button') && e.key === ' ') return;
    if (e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowRight') seek(v.currentTime + 5); else if (e.key === 'ArrowLeft') seek(v.currentTime - 5);
    else if (e.key === 'f') $('.fp-fs', fp).click(); else if (e.key === 'm') $('.fp-mute', fp).click(); else if (e.key === 't') $('.fp-th', fp).click();
  });
  $$('.fp-q button', fp).forEach((b) => b.onclick = () => {
    const n = +b.dataset.q; if (n === q) return; q = n;
    $$('.fp-q button', fp).forEach((x) => x.classList.toggle('on', x === b));
    if (!started) return;
    open(v.readyState < 1 ? want : v.currentTime, !v.paused);
  });
  items.forEach((li) => li.firstChild.onclick = () => seek(ch[+li.dataset.i].t + 0.01));
  const at = (e) => { const r = rail.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * F.duration; };
  let drag = false;
  rail.addEventListener('pointerdown', (e) => { drag = true; rail.setPointerCapture?.(e.pointerId); seek(at(e)); });
  rail.addEventListener('pointermove', (e) => {
    const t = at(e), c = ch.findLast((x) => x.t <= t) || ch[0];
    tip.textContent = `${mmss(t)}  ${c.n}`; tip.style.left = (t / F.duration * 100) + '%'; rail.classList.add('hov');
    if (drag && started) v.currentTime = t;
  });
  rail.addEventListener('pointerup', () => { drag = false; }); rail.addEventListener('pointerleave', () => rail.classList.remove('hov'));
  v.addEventListener('play', () => { fp.dataset.state = 'playing'; $('.fp-pp', fp).innerHTML = I.pause; });
  v.addEventListener('pause', () => { fp.dataset.state = 'paused'; $('.fp-pp', fp).innerHTML = I.play; });
  v.addEventListener('ended', () => { fp.dataset.state = 'idle'; });
  v.addEventListener('error', () => { if (started) { fp.dataset.state = 'error'; started = false; } });
  v.addEventListener('waiting', () => fp.classList.add('wait')); v.addEventListener('playing', () => fp.classList.remove('wait'));
  let hide = 0; frame.addEventListener('pointermove', () => { fp.classList.add('ui'); clearTimeout(hide); hide = setTimeout(() => fp.classList.remove('ui'), 2200); });

  let n = 0;
  loop(fp, () => {
    if (!started) return;
    const t = v.currentTime;
    $('.fp-time', fp).textContent = `${mmss(t)} / ${mmss(F.duration)}`;
    const i = Math.max(0, ch.findLastIndex((x) => x.t <= t + 0.001));
    segs.forEach((s, k) => { const c = ch[k]; s.firstChild.style.width = (clamp((t - c.t) / (c.e - c.t)) * 100) + '%'; });
    if (i !== cur) { cur = i; items.forEach((li, k) => li.classList.toggle('on', k === i)); chip.firstChild.textContent = mmss(ch[i].t); chip.lastChild.textContent = ch[i].n; chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop'); }
    if (!LITE && (n++ % 4 === 0) && v.readyState >= 2) { try { gx.drawImage(v, 0, 0, 64, 36); } catch (e) { /* not drawable yet */ } }
  });
  return {seek, start, el: fp};
}
