// Eyelid coordinates are relative to the eye area of the 1254 px artwork.
const art = document.querySelector('.santa-art');
const picture = art.querySelector('img');
const hero = document.querySelector('#hero');
const size = 1254;

function eyelids(ctx, t) {
  if (t <= 0) return;
  ctx.save();
  ctx.translate(277,352);
  const mix = (a,b) => a+(b-a)*t;
  function fill(path, paint) {
    ctx.fillStyle = paint;
    ctx.fill(new Path2D(path));
  }
  function skin(x,y) {
    const g = ctx.createLinearGradient(x,y,x+18,y+72);
    g.addColorStop(0,'#e48a63');
    g.addColorStop(.55,'#ffb887');
    g.addColorStop(1,'#ff9179');
    return g;
  }

  // Cover the upper lash line as it travels down to the lower lid.
  const outer = mix(143,167), mid = mix(106,194), inner = mix(147,158);
  fill(`M105 118 Q125 125 128 111 Q186 103 223 133 L229 ${inner}
        Q177 ${mid} 125 ${outer} L111 ${outer-4}Z`,skin(154,108));
  fill(`M107 ${outer-12} Q129 ${outer-8} 137 ${outer-19}
        L134 ${outer-11} Q177 ${mid-9} 226 ${inner}
        Q175 ${mid+5} 129 ${outer+6} L113 ${outer+10} L121 ${outer+3}
        L99 ${outer-1} L117 ${outer-4}Z`,'#340e1c');

  const high = mix(60,88), centre = mix(54,124), low = mix(114,124);
  fill(`M315 100 Q344 61 381 44 L393 35 L400 44 L421 30 L418 50
        L424 48 L418 ${high} Q393 ${centre} 325 ${low}Z`,skin(370,49));
  fill(`M318 ${low} Q367 ${centre-11} 398 ${high-10}
        L394 ${high-22} L406 ${high-13} L422 ${high-27} L418 ${high-15}
        L433 ${high-21} L422 ${high-6} L429 ${high-2} L413 ${high+3}
        Q381 ${centre+6} 326 ${low+2}Z`,'#310d1a');
  ctx.restore();
}

async function start() {
  const source = new Image();
  source.src = picture.src;
  await source.decode();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'santa-live';
  canvas.setAttribute('aria-hidden','true');
  canvas.width = canvas.height = size;
  picture.after(canvas);
  function layout() {
    const w=picture.offsetWidth, h=picture.offsetHeight;
    const side=getComputedStyle(picture).objectFit==='cover' ? Math.max(w,h) : Math.min(w,h);
    Object.assign(canvas.style,{
      top:picture.offsetTop+'px',left:picture.offsetLeft+(w-side)/2+'px',
      width:side+'px',height:side+'px'
    });
  }
  const resize = new ResizeObserver(layout);
  resize.observe(art);
  resize.observe(picture);
  layout();

  let time=0, previous=0, frame=0, nextBlink=2150;
  let lastBlink = -1;
  function draw(ms) {
    const elapsed = ms-nextBlink;
    const blink = Math.max(0,Math.min(1,elapsed/78,(226-elapsed)/118));
    if (elapsed>226) nextBlink = ms+2750+Math.random()*2200;
    if (blink !== lastBlink) {
      ctx.clearRect(0,0,size,size);
      ctx.drawImage(source,0,0);
      eyelids(ctx,blink*blink*(3-2*blink));
      lastBlink = blink;
    }
    canvas.style.transform='rotate('+(.68*Math.sin(ms/780))+'deg)';
  }
  function tick(now) {
    if(!document.documentElement.classList.contains('splash-lock') && now-previous>=1000/48) {
      time+=Math.min(50,now-previous);
      previous=now;
      draw(time);
    }
    frame=requestAnimationFrame(tick);
  }
  function update() {
    const active=hero.classList.contains('holiday-running');
    art.classList.toggle('is-live',active);
    canvas.hidden=!active;
    if(active && !frame) {
      previous=performance.now();
      draw(time);
      frame=requestAnimationFrame(tick);
    } else if (!active) {
      cancelAnimationFrame(frame);
      frame=0;
      time=0;
      nextBlink=2150;
    }
  }
  window.addEventListener('holiday-motion-change',update);
  update();
}
if (!navigator.connection?.saveData) start().catch(error=>console.warn('Keeping the still illustration',error));
