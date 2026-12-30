const C = window.CONTENT, $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('[data-t]').forEach(e => e.textContent = C[e.dataset.t]);

// fairy lights
$$('.lights').forEach(l => { for (let s = 0; s < 3; s++) { const arc = l.appendChild(document.createElement('span'));
  for (let i = 1; i < 6; i++) { const b = arc.appendChild(document.createElement('i')), t = i / 6;
    b.style.cssText = `left:${t*100}%;top:${26*Math.sqrt(1-(2*t-1)**2)-1}px;animation-delay:${-Math.random()*4}s`; } } });

// gallery
C.photos.forEach(([n, cap, w, h], i) => {
  const f = document.createElement('figure'); f.className = 'pol' + (w > h ? ' wide' : '');
  f.innerHTML = `<button aria-label="View photo ${i+1}"><img src="photos/photo-${n}.webp" width="${w}" height="${h}" loading="lazy" alt="Our memory ${i+1}"></button><figcaption class="script"></figcaption>`;
  f.lastChild.textContent = cap; f.firstChild.onclick = () => show(i, true); $('#gallery').append(f);
});
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .15 });
$$('.pol,.reveal').forEach(e => seen.observe(e));

// photo viewer
const V = $('#viewer'); let at = 0, sx = 0, sy = 0;
function show(i, open) {
  at = (i + C.photos.length) % C.photos.length; const [n, cap] = C.photos[at];
  const old = V.querySelector('img'), img = old.cloneNode(); img.src = `photos/photo-${n}.webp`; img.alt = cap || 'Our memory'; old.replaceWith(img);
  V.querySelector('figcaption').textContent = cap; V.querySelector('span').textContent = `${at+1} of ${C.photos.length}`;
  if (open) { V.showModal(); document.body.style.overflow = 'hidden'; }
}
V.onclose = () => document.body.style.overflow = '';
V.querySelector('.x').onclick = () => V.close();
V.querySelectorAll('[data-d]').forEach(b => b.onclick = () => show(at + +b.dataset.d));
V.onkeydown = e => { if (e.key === 'ArrowLeft') show(at-1); if (e.key === 'ArrowRight') show(at+1); };
V.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
V.addEventListener('touchend', e => { const x = e.changedTouches[0].clientX - sx, y = e.changedTouches[0].clientY - sy;
  if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y)) show(at + (x < 0 ? 1 : -1)); }, { passive: true });

// music
const A = new Audio(), seek = $('#seek'); let song = 0;
const time = s => isFinite(s) ? `${s/60|0}:${String(s%60|0).padStart(2,'0')}` : '0:00';
function load(i, go) { song = (i + C.songs.length) % C.songs.length; A.src = C.songs[song].file; $('#title').textContent = C.songs[song].title; seek.value = 0; $('#cur').textContent = '0:00'; if (go) play(); }
function play() { A.play().catch(() => {}); }
const toggle = () => A.paused ? play() : A.pause();
$('#play').onclick = $('#mini').onclick = toggle;
$('#next').onclick = () => load(song+1, true);
$('#prev').onclick = () => A.currentTime > 3 ? (A.currentTime = 0) : load(song-1, true);
A.onplay = () => document.body.classList.add('playing');
A.onpause = () => document.body.classList.remove('playing');
A.onended = () => load(song+1, true);
A.onloadedmetadata = () => $('#dur').textContent = time(A.duration);
A.ontimeupdate = () => { $('#cur').textContent = time(A.currentTime); if (A.duration) seek.value = A.currentTime / A.duration * 1000; };
seek.oninput = () => { if (A.duration) A.currentTime = seek.value / 1000 * A.duration; };
for (let i = 0; i < 27; i++) $('.wave').appendChild(document.createElement('i')).style.animationDelay = `${-Math.random()*2}s`;
load(0);

// opening, letter, finale
let opened = false;
$('#open').onclick = $('.gift').onclick = () => {
  if (opened) return; opened = true; play(); $('#gate').classList.add('opening'); burst(60);
  setTimeout(() => { $('#gate').classList.add('gone'); document.body.classList.remove('locked'); $('main').inert = false; $('#mini').hidden = false; scrollTo(0,0); }, calm ? 0 : 1100);
};
$('#read').onclick = e => { e.target.hidden = true; $('.env').classList.add('open');
  setTimeout(() => { $('.env').hidden = true; $('.card').hidden = false; }, calm ? 0 : 1300); };
$('#last').onclick = e => { e.target.hidden = true; $('.final').hidden = false; burst(160); setTimeout(() => burst(90), 700); };

// snow, confetti and stars on one canvas
const cv = $('#sky'), g = cv.getContext('2d'); let W, H, snow = [], bits = [], stars = false;
function burst(n) { if (calm) return; for (let i = 0; i < n; i++) bits.push({ x: W/2, y: H*.55, vx: (Math.random()-.5)*11, vy: -Math.random()*13-2, a: Math.random()*6, c: ['#f8e3ad','#c99a55','#fff4d6','#b8324f'][i%4] }); }
function size() { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W*d; cv.height = H*d; g.setTransform(d,0,0,d,0,0);
  snow = Array.from({ length: Math.min(90, W/6|0) }, () => ({ x: Math.random()*W, y: Math.random()*H, r: Math.random()*2+.6, s: Math.random()*.6+.25 })); }
function frame(t) {
  g.clearRect(0,0,W,H); g.fillStyle = '#fff';
  for (const f of snow) { f.y += f.s; f.x += Math.sin(t/1400 + f.r*9)*.25; if (f.y > H) { f.y = -4; f.x = Math.random()*W; }
    g.globalAlpha = .3 + f.r/6; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
  if (stars) { g.fillStyle = '#ffe7ad'; for (let i = 0; i < 22; i++) { const x = (i*137.5)%W, y = (i*211.3)%H, r = 2 + 4*Math.abs(Math.sin(t/700+i));
    g.globalAlpha = .7; g.beginPath(); g.moveTo(x,y-r); for (const [px,py] of [[r,0],[0,r],[-r,0],[0,-r]]) g.quadraticCurveTo(x,y,x+px,y+py); g.fill(); } }
  g.globalAlpha = 1;
  for (const b of bits) { b.vy += .22; b.vx *= .99; b.vy *= .98; b.x += b.vx; b.y += b.vy; b.a += .15; g.fillStyle = b.c; g.fillRect(b.x, b.y, 6, 10*Math.abs(Math.cos(b.a))+1); }
  bits = bits.filter(b => b.y < H+20);
  requestAnimationFrame(frame);
}
size();
let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; size(); } else { H = innerHeight; const d = Math.min(devicePixelRatio||1,2); cv.height = H*d; g.setTransform(d,0,0,d,0,0); } });
if (!calm) { requestAnimationFrame(frame); new IntersectionObserver(([e]) => stars = e.isIntersecting, { threshold: .2 }).observe($('#finale')); }
