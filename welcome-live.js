// The everyday pose has its own arm outline and eyelid contours.
// All coordinates are in the original 1254px square illustration.
const art = document.querySelector('.santa-art');
const picture = art.querySelector('img');
const hero = document.querySelector('#hero');
const size = 1254;
const layer = (w = size, h = size) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d');
};
function fill(ctx, path, color) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(path));
}

function rig(image) {
  const body = layer();
  body.drawImage(image,0,0,size,size);
  // Keep every pixel between the fingers and the cuff on one moving layer.
  const arm = layer(412,1020);
  const outline = new Path2D(
    'M20 340 H248 L284 519 L300 556 L319 575 Q331 566 343 540 '+
    'Q362 507 395 501 Q405 503 395 521 Q368 556 356 586 '+
    'C335 630 342 650 310 690 L308 703 Q330 722 323 749 '+
    'L317 780 Q313 813 286 822 C274 878 281 969 264 982 '+
    'Q235 1004 208 1008 Q127 980 144 916 L167 861 L175 800 '+
    'L175 774 L176 695 L148 650 L20 618Z');
  arm.save();
  arm.clip(outline);
  arm.drawImage(image,0,0,size,size);
  arm.restore();
  arm.lineWidth=2.5;
  arm.strokeStyle='#642134';
  arm.stroke(new Path2D('M304 563 L319 575 Q331 566 343 540 Q362 507 395 501 Q405 503 395 521 Q368 556 356 586 C335 630 342 650 310 690 L307 703'));
  body.save();
  body.clip(new Path2D('M0 325 H470 V906 L277 917 Q312 959 264 982 Q235 1002 208 1008 Q159 995 140 945 L0 916Z'));
  body.clip(outline);
  body.clearRect(0,0,412,1020);
  body.restore();

  // Continue the hair and shirt behind the thumb when it swings out.
  const gold = body.createLinearGradient(314,551,390,528);
  gold.addColorStop(0,'#90533b');
  gold.addColorStop(.44,'#ffdfa9');
  gold.addColorStop(.74,'#f2b57e');
  gold.addColorStop(1,'#a96140');
  fill(body,'M307 570 Q341 540 328 469 Q381 498 369 440 Q409 504 411 552 L392 538 L398 580 L305 630Z',gold);
  fill(body,'M310 573 Q340 549 328 469 Q345 548 313 580Z M340 453 Q359 530 390 576 Q356 537 340 453Z M357 438 Q376 499 407 536 Q367 497 357 438Z','#673932');
  fill(body,'M332 481 Q347 543 362 564 Q341 543 332 481Z M363 464 Q383 523 401 544 Q374 519 363 464Z','#ffe8b5');
  fill(body,'M289 606 Q336 574 378 576 Q360 583 344 658 L306 708 L278 722Z','#fff4fd');
  fill(body,'M310 603 Q349 572 381 576 Q351 576 309 606Z','#3a2331');
  fill(body,'M305 614 Q331 592 357 587 Q347 600 331 655 L307 702Z','#d4bfda');
  // Feather the join into the original strands above the thumb.
  const strands = layer(420,550);
  const fade = strands.createLinearGradient(0,435,0,509);
  fade.addColorStop(0,'#fff');
  fade.addColorStop(1,'#fff0');
  strands.fillStyle=fade;
  strands.fillRect(326,431,94,78);
  strands.globalCompositeOperation='source-in';
  strands.drawImage(image,0,0,size,size);
  body.drawImage(strands.canvas,0,0);
  fill(body,'M354 586 Q371 574 395 576 Q378 578 363 607 L341 637Z','#fff4fd');
  // Restore only the narrow strip of fabric hidden by the raised forearm.
  // Keep the original cuff in the body layer, including all of its folds.
  const cloth=body.createLinearGradient(180,830,309,860);
  cloth.addColorStop(0,'#94779a');
  cloth.addColorStop(.42,'#d5c4e1');
  cloth.addColorStop(1,'#ecdeea');
  fill(body,'M166 869 Q193 781 279 669 L315 660 L320 772 Q292 826 282 905 L157 908Z',cloth);
  fill(body,'M166 869 Q193 781 256 698 Q197 783 169 869Z','#4f304c');
  fill(body,'M185 858 Q206 807 257 786 Q205 828 185 858Z','#c4b0d2');
  fill(body,'M260 825 Q282 824 303 799 Q281 831 260 825Z','#b9a4c4');

  // The opening is fixed in shirt coordinates. The arm extends below its
  // front edge, so the rotating cut never appears on top of the fabric.
  const opening = new Path2D('M0 300 H500 V895 L293 913 Q314 953 264 983 Q235 1002 208 1009 Q159 995 139 945 L124 885 H0Z');
  const shadow=body.createRadialGradient(209,953,32,212,948,98);
  shadow.addColorStop(0,'#29172f');
  shadow.addColorStop(.8,'#584061');
  shadow.addColorStop(1,'#b8a4c7');
  body.save();
  body.clip(opening);
  fill(body,'M132 929 Q144 865 182 862 Q238 865 278 889 Q308 934 273 993 L205 1025 L132 974Z',shadow);
  body.restore();
  arm.save();
  arm.globalCompositeOperation='destination-over';
  const skin=arm.createLinearGradient(130,960,273,980);
  skin.addColorStop(0,'#ce6a4b');
  skin.addColorStop(.42,'#f89e6e');
  skin.addColorStop(.84,'#f49365');
  skin.addColorStop(1,'#af5037');
  fill(arm,'M143 936 Q163 911 270 924 Q281 978 254 1029 L162 1036 Q142 984 143 936Z',skin);
  fill(arm,'M145 916 L170 859 L219 884 L247 954 L153 955Z','#ffb180');
  arm.restore();
  arm.globalCompositeOperation='source-atop';
  arm.lineWidth=2;
  arm.strokeStyle='#542234';
  arm.stroke(new Path2D('M170 859 Q158 886 144 916 Q134 954 156 991 M286 820 C274 883 284 957 265 989'));
  return {body:body.canvas, arm:arm.canvas, opening};
}

// Cover the fixed iris from the upper lid down. The lash line follows
// the lower lid at full closure, with a separate curve for each eye.
function eyelids(ctx,t) {
  if (t <= 0) return;
  const mix = (a,b) => a+(b-a)*t;
  for (const left of [true,false]) {
    const skin = ctx.createLinearGradient(0,left?375:320,0,left?434:382);
    skin.addColorStop(0,left?'#efa27d':'#ffae85');
    skin.addColorStop(.65,'#ffb690');
    skin.addColorStop(1,'#f79478');
    if (left) {
      const y=mix(377,455), corner=mix(408,419);
      fill(ctx,`M398 407 Q412 404 410 385 L426 389 Q437 384 445 372 Q503 360 549 400 L541 412 Q484 ${y} 447 ${corner} L411 414Z`,skin);
      fill(ctx,'M413 398 Q450 362 531 389 Q471 372 445 387 Q421 394 413 398Z','#aa4938');
      fill(ctx,'M449 383 Q485 373 523 389 Q482 378 449 383Z','#ffd1aa');
      fill(ctx,`M545 406 Q489 ${y-13} 447 ${corner-8} Q429 ${corner-5} 400 ${corner-8} Q419 ${corner+5} 446 ${corner+3} Q482 ${y+7} 545 406Z`,'#260f1b');
      fill(ctx,`M457 ${corner} Q435 ${corner-3} 424 ${corner-16} Q434 ${corner+1} 447 ${corner+3} L431 ${corner+6}Z`,'#1b0a14');
    } else {
      const y=mix(324,389), corner=mix(330,362);
      fill(ctx,`M617 382 Q626 347 664 327 L679 302 Q699 312 724 297 L751 301 L720 347 L708 ${corner+2} Q690 ${y} 626 386Z`,skin);
      fill(ctx,'M673 304 Q701 328 753 293 L749 311 Q721 333 678 321Z','#edb681');
      fill(ctx,'M678 306 Q696 325 732 311 Q700 329 678 306Z','#754330');
      fill(ctx,'M618 365 Q643 318 710 321 Q648 325 618 365Z','#9e4330');
      fill(ctx,'M639 352 Q660 328 696 328 Q669 331 639 352Z','#ffd1aa');
      fill(ctx,`M621 382 Q651 ${y-14} 708 ${corner-9} Q728 ${corner-13} 746 ${corner-24} Q730 ${corner-4} 710 ${corner+3} Q672 ${y+4} 621 382Z`,'#210c18');
      fill(ctx,`M680 ${corner+1} Q699 ${corner-11} 703 ${corner-23} L702 ${corner-10} L720 ${corner-24} Q716 ${corner-9} 703 ${corner-2} L723 ${corner} L704 ${corner+3}Z`,'#180915');
    }
  }
}

function smooth(a,b,t) {
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return x*x*(3-2*x);
}

// Key the lips and corners in the tilted coordinate system of the smile.
// The upper lip leads, then the jaw follows. Preserve the original ink and highlights.
function smileFrames(image) {
  const x=524, y=438, w=177, h=124;
  const src=layer(w,h);
  src.drawImage(image,-x,-y);
  const pixels=src.getImageData(0,0,w,h).data;
  const frames=[];
  const c=Math.cos(.28), s=Math.sin(.28);
  const pulse=(a,b,end,t)=>smooth(a,b,t)-smooth(b,end,t);
  const step=25;
  for(let t=0;t<=1700;t+=step) {
    const upper=5*pulse(65,250,445,t)-2*pulse(270,445,620,t)
      +8*pulse(475,685,990,t)+3*pulse(975,1190,1530,t);
    const jaw=9*pulse(105,290,520,t)+15*pulse(515,735,1080,t)
      +6*pulse(1030,1275,1670,t);
    const round=.07*pulse(90,275,465,t)+.15*pulse(515,775,1190,t)
      +.055*pulse(1160,1330,1670,t);
    if(!upper && !jaw && !round) { frames.push(null); continue; }
    const frame=layer(w,h);
    const cel=frame.createImageData(w,h);
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
      const dx=i+x-612, dy=j+y-477;
      const u=c*dx-s*dy, v=s*dx+c*dy;
      const edge=Math.min(smooth(0,12,i),smooth(0,12,w-1-i),
        smooth(0,10,j),smooth(0,10,h-1-j));
      const side=Math.abs(u);
      const corner=round*edge*(1-smooth(55,81,side))*smooth(-19,2,v)*(1-smooth(53,78,v));
      const du=u*corner/(1-corner);
      const width=Math.abs(u+du);
      const top=upper*(1-.55*smooth(10,71,width));
      const bottom=jaw*Math.max(0,1-(width/68)**2);
      // Keep the lip outlines at full thickness while closing the space between them.
      const lift=top-(bottom+top)*Math.min(1,Math.max(0,(v-top-8)/(44-bottom-top)));
      const dv=-edge*lift*smooth(-18,0,v)*(1-smooth(52,81,v))*(1-smooth(62,80,width));
      const tx=Math.min(w-1.001,Math.max(0,i+du*c+dv*s));
      const ty=Math.min(h-1.001,Math.max(0,j-du*s+dv*c));
      const a=Math.floor(tx), b=Math.floor(ty), f=tx-a, g=ty-b;
      const k=4*(b*w+a), dst=4*(j*w+i);
      for(let ch=0;ch<4;ch++) {
        const p=k+ch, q=p+4*w;
        cel.data[dst+ch]=(pixels[p]*(1-f)+pixels[p+4]*f)*(1-g)
          +(pixels[q]*(1-f)+pixels[q+4]*f)*g;
      }
    }
    frame.putImageData(cel,0,0);
    frames.push(frame.canvas);
  }
  return (ctx,t)=>{
    const frame=frames[Math.round(t/step)];
    if(frame) ctx.drawImage(frame,x,y);
  };
}

async function start() {
  const source = new Image();
  source.src = 'welcome_1254.webp';
  await source.decode();
  const {body,arm,opening} = rig(source);
  const greeting = smileFrames(source);
  const ctx = layer();
  const canvas = ctx.canvas;
  canvas.className = 'santa-live';
  canvas.setAttribute('aria-hidden','true');
  picture.after(canvas);
  function layout() {
    const w=picture.offsetWidth, h=picture.offsetHeight;
    const side=getComputedStyle(picture).objectFit==='cover' ? Math.max(w,h) : Math.min(w,h);
    const pixels=Math.min(size, Math.round(side*devicePixelRatio));
    if(pixels && canvas.width!==pixels) {
      canvas.width=canvas.height=pixels;
      ctx.setTransform(pixels/size,0,0,pixels/size,0,0);
      ctx.imageSmoothingQuality='high';
    }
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
  function draw(ms) {
    const phase=ms%4800;
    // Two diminishing sweeps around the elbow, keeping the wrist relaxed.
    const swing = t => .5-.5*Math.cos(2*Math.PI*Math.min(1,Math.max(0,t)));
    const wave = t => swing((t-80)/835)+.76*swing((t-915)/925);
    const lift = smooth(0,400,phase)-smooth(1480,2080,phase);
    const elbow = .088*wave(phase)+.014*lift;
    const elapsed = ms-nextBlink;
    const blink = Math.max(0,Math.min(1,elapsed/78,(226-elapsed)/118));
    if (elapsed>226) nextBlink = ms+2750+Math.random()*2200;
    ctx.clearRect(0,0,size,size);
    ctx.drawImage(body,0,0);
    ctx.save();
    ctx.clip(opening);
    ctx.translate(202,930);
    ctx.rotate(elbow);
    ctx.translate(-202,-930);
    ctx.drawImage(arm,0,0);
    ctx.restore();
    greeting(ctx,phase);
    eyelids(ctx,blink*blink*(3-2*blink));
    canvas.style.transform='rotate('+(.68*Math.sin(ms/780))+'deg)';
  }
  function tick(now) {
    if(now-previous>=1000/48) {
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
