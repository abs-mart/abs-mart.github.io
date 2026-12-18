// The regular edition carries the splash wordmark into the navigation.
const root = document.documentElement;
const splash = document.querySelector('#splash');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const events = new AbortController();
let timer;

function finish() {
  clearTimeout(timer);
  events.abort();
  root.classList.remove('splash-lock', 'splash-on', 'opening-home');
  splash.remove();
}

function reveal() {
  if (reduced.matches || !splash.animate || document.hidden) return finish();
  timer = setTimeout(finish, 950);
  window.addEventListener('resize', finish, {signal: events.signal});

  const badge = splash.querySelector('.splash-brand');
  const image = badge.querySelector('img');
  const nav = document.querySelector('#navbar .logo-img');
  const stage = splash.querySelector('.splash-stage');
  const from = image.getBoundingClientRect();
  const to = nav.getBoundingClientRect();
  const box = badge.getBoundingClientRect();
  if (!from.width || !to.width || to.bottom <= 0) return finish();

  // Scale around the image centre, not the centre of the surrounding badge.
  const scale = to.width / from.width;
  const dx = to.left + to.width/2 - from.left - from.width/2;
  const dy = to.top + to.height/2 - from.top - from.height/2;
  badge.style.transformOrigin = (from.left-box.left+from.width/2)+'px '+(from.top-box.top+from.height/2)+'px';
  root.classList.add('opening-home');
  const move = (x,y,s) => 'translateX(-50%) translate('+x+'px,'+y+'px) scale('+s+')';
  badge.animate([
    {transform:move(0,0,1), offset:0, easing:'ease-out'},
    {transform:move(0,5,1.035), offset:.17, easing:'cubic-bezier(.48,0,.14,1)'},
    {transform:move(dx,dy,scale)}
  ], {duration:770,fill:'forwards'});

  // The same line drives the opaque curtain and its bright leading edge.
  const width = splash.clientWidth, height = splash.clientHeight;
  const rise = Math.min(width*.36, height*.54);
  const tilt = Math.atan2(rise,width);
  const edge = document.createElement('div');
  edge.className = 'splash-edge';
  edge.setAttribute('aria-hidden','true');
  edge.style.width = (Math.hypot(width,rise)+120)+'px';
  splash.insertBefore(edge,badge);
  const timing = {delay:140,duration:780,easing:'cubic-bezier(.6,.02,.27,1)',fill:'both'};
  const cuts = [height+64,-rise-64];
  stage.animate(cuts.map(y=>({
    clipPath:'polygon(0 0, 100% 0, 100% '+(y+rise)+'px, 0 '+y+'px)'
  })),timing);
  edge.animate(cuts.map(y=>({
    transform:'translateY('+y+'px) rotate('+tilt+'rad) translateX(-60px)'
  })),timing);
}

if (!root.classList.contains('splash-on') || reduced.matches) finish();
else {
  for (const name of ['pointerdown','keydown','wheel']) {
    window.addEventListener(name,finish,{passive:true,signal:events.signal});
  }
  splash.querySelector('.splash-skip').addEventListener('click',finish,{signal:events.signal});
  reduced.addEventListener('change',finish,{signal:events.signal});
  splash.classList.add('is-titled');
  timer = setTimeout(reveal,1350);
}
