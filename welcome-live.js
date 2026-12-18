// The everyday pose has its own wrist pivot and eyelid contours.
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
  const hand = layer(412,780);
  const outline = new Path2D('M20 340 H248 L284 519 L300 556 L319 575 Q331 566 343 540 Q362 507 395 501 Q405 503 395 521 Q368 556 356 586 C335 630 342 650 310 690 L297 733 Q255 760 214 732 L194 682 L20 618 Z');
  hand.save();
  hand.clip(outline);
  hand.clip(new Path2D('M0 0 H412 V780 H219 L210 700 L171 642 L0 627Z'));
  hand.drawImage(image,0,0,size,size);
  hand.restore();
  hand.lineWidth=2.5;
  hand.strokeStyle='#642134';
  hand.stroke(new Path2D('M304 563 L319 575 Q331 566 343 540 Q362 507 395 501 Q405 503 395 521 Q368 556 356 586 C335 630 342 650 310 690 L300 724'));
  body.save();
  body.clip(outline);
  body.clearRect(0,0,412,780);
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
  fill(body,'M359 579 Q378 571 399 578 Q379 577 365 604 L341 637Z','#fff4fd');
  fill(body,'M205 696 Q226 716 259 708 L294 722 L295 759 L216 757Z','#ed956f');
  // Keep the bracelet in front of the rotating base of the palm.
  const beads = layer(340,810);
  beads.clip(new Path2D('M182 724 L200 702 Q210 746 251 744 Q298 746 309 705 L330 727 V790 H180Z'));
  beads.drawImage(image,0,0,size,size);
  // The forearm carries the bracelets. Its base stays inside the cuff.
  const arm = layer(340,1020);
  const sleeveEdge = new Path2D('M179 687 L211 696 Q252 734 303 682 Q328 699 325 749 L318 785 Q313 812 286 822 C274 878 281 969 264 987 Q211 1022 185 1001 Q126 973 144 916 L175 851 L193 800 L175 774Z');
  arm.save();
  arm.clip(sleeveEdge);
  arm.drawImage(body.canvas,0,0);
  arm.restore();
  body.save();
  body.clip(sleeveEdge);
  body.clearRect(0,0,340,1020);
  body.restore();
  // The inside of the cuff and back of the sleeve are revealed on the upswing.
  const cloth=body.createLinearGradient(165,815,325,853);
  cloth.addColorStop(0,'#86678b');
  cloth.addColorStop(.48,'#dacbe6');
  cloth.addColorStop(1,'#fff3f9');
  fill(body,'M167 870 Q199 735 286 624 L328 626 L338 702 Q304 774 290 858 L270 912 L147 940Z',cloth);
  fill(body,'M165 870 Q188 772 241 698 Q188 781 169 870Z','#492341');
  fill(body,'M199 848 Q243 790 306 764 Q243 806 199 848Z','#fdf1fa');
  fill(body,'M131 931 Q151 846 206 858 Q276 861 291 957 Q259 996 209 1007 Q134 991 131 931Z','#695074');
  fill(body,'M139 928 Q168 864 216 884 Q268 886 285 966 Q191 1050 139 928Z','#352037');
  fill(body,'M165 868 Q198 827 261 850 Q220 837 190 870 L151 906Z','#c9b3d7');
  fill(body,'M132 931 Q133 861 206 859 Q155 863 132 931Z','#391c38');
  fill(body,'M265 863 Q303 899 304 961 L274 979 Q304 943 265 863Z','#f7edff');
  fill(body,'M266 866 Q302 901 296 951 L276 973 Q304 926 266 866Z','#b59cc0');
  arm.save();
  arm.globalCompositeOperation='source-atop';
  arm.lineWidth=4;
  arm.strokeStyle='#632d32';
  arm.stroke(new Path2D('M194 797 Q166 869 146 915 Q132 949 157 975'));
  arm.restore();
  return {body:body.canvas, arm:arm.canvas, hand:hand.canvas, beads:beads.canvas};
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

// Ease between a smile, the brief catch in "ya", and the rounded "ho".
function smooth(a,b,t) {
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return x*x*(3-2*x);
}

function greeting(ctx,t) {
  if (t<110 || t>=1760) return;
  const catchBreath = smooth(110,280,t)-smooth(280,470,t);
  const pause = smooth(480,630,t)-smooth(630,825,t);
  const round = smooth(660,900,t)-smooth(1210,1540,t);
  const settle = smooth(1220,1460,t)-smooth(1460,1760,t);
  const w=61-25*round-4*pause;
  const h=59-34*catchBreath-49*pause-12*round-22*settle;
  const y=7*round+5*pause;
  ctx.save();
  ctx.translate(612,477);
  ctx.rotate(-.28);
  // Feather the paint into the cheek, keeping the nose and jaw outline.
  const skin=ctx.createRadialGradient(0,24,42,0,24,83);
  skin.addColorStop(0,'#ffa17e');
  skin.addColorStop(.84,'#ffa17e');
  skin.addColorStop(1,'rgba(255,161,126,0)');
  ctx.shadowBlur=5;
  ctx.shadowColor='#ffa17e';
  fill(ctx,'M-72 -6 Q-5 -4 68 -9 Q59 71 0 69 Q-46 73 -72 -6Z',skin);
  ctx.shadowBlur=0;
  ctx.shadowColor='transparent';
  ctx.translate(0,y);
  const top=round*19;
  const lips = new Path2D(`M${-w} 0 Q0 ${7-top} ${w} 0 C${w*.81} ${h*.85} ${w*.42} ${h} 0 ${h} Q${-w*.63} ${h} ${-w} 0Z`);
  ctx.strokeStyle='#c45a55';
  ctx.lineWidth=5;
  ctx.stroke(lips);
  ctx.save();
  ctx.clip(lips);
  ctx.fillStyle='#541827';
  ctx.fillRect(-70,-10,140,82);
  const tongue=ctx.createLinearGradient(0,h*.35,0,h);
  tongue.addColorStop(0,'#d44957');
  tongue.addColorStop(1,'#ff9290');
  fill(ctx,`M${-w*.78} ${h} Q${-w*.85} ${h*.42} 0 ${h*.4} Q${w} ${h*.28} ${w*.75} ${h}Z`,tongue);
  const teeth = Math.min(h*.52,12)-round*9;
  fill(ctx,`M${-w*.88} -4 L${w*.86} -4 L${w*.68} ${teeth-3} Q0 ${teeth+3} ${-w*.66} ${teeth}Z`,'#fff6fe');
  ctx.restore();
  ctx.lineWidth=2;
  ctx.strokeStyle='#621d29';
  ctx.stroke(lips);
  fill(ctx,`M${-w-1} -2 Q0 ${6-top} ${w+1} -2 L${w} 3 Q0 ${7-top} ${-w} 2Z`,'#421322');
  fill(ctx,`M-12 ${h+5} Q3 ${h+9} 15 ${h+3} Q6 ${h+13} -12 ${h+5}`,'#ffd7c6');
  ctx.restore();
}

async function start() {
  const source = new Image();
  source.src = 'welcome_1254.webp';
  await source.decode();
  const {body,arm,hand,beads} = rig(source);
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
    // Two diminishing sweeps. The wrist trails the elbow by 85 ms.
    const swing = t => .5-.5*Math.cos(2*Math.PI*Math.min(1,Math.max(0,t)));
    const wave = t => swing((t-80)/835)+.76*swing((t-915)/925);
    const lift = smooth(0,400,phase)-smooth(1480,2080,phase);
    const elbow = .098*wave(phase)+.028*lift;
    const wrist = .075*wave(phase-85)-.036*lift;
    const elapsed = ms-nextBlink;
    const blink = Math.max(0,Math.min(1,elapsed/78,(226-elapsed)/118));
    if (elapsed>226) nextBlink = ms+2750+Math.random()*2200;
    ctx.clearRect(0,0,size,size);
    ctx.drawImage(body,0,0);
    ctx.save();
    ctx.translate(207,977);
    ctx.rotate(elbow);
    ctx.translate(-207,-977);
    ctx.drawImage(arm,0,0);
    ctx.save();
    ctx.translate(255,714);
    ctx.rotate(wrist);
    ctx.drawImage(hand,-255,-714);
    ctx.restore();
    ctx.drawImage(beads,0,0);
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
