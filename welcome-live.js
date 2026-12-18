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
  return {body:body.canvas, hand:hand.canvas, beads:beads.canvas};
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

async function start() {
  const source = new Image();
  source.src = 'welcome_1254.webp';
  await source.decode();
  const {body,hand,beads} = rig(source);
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
    const phase = ms%4800;
    const envelope = phase<2400 ? Math.sin(Math.PI*phase/2400) : 0;
    const angle = envelope*(.098+.181*Math.sin(2*Math.PI*phase/930));
    const elapsed = ms-nextBlink;
    const blink = Math.max(0,Math.min(1,elapsed/78,(226-elapsed)/118));
    if (elapsed>226) nextBlink = ms+2750+Math.random()*2200;
    ctx.clearRect(0,0,size,size);
    ctx.drawImage(body,0,0);
    ctx.save();
    ctx.translate(255,714);
    ctx.rotate(angle);
    ctx.drawImage(hand,-255,-714);
    ctx.restore();
    ctx.drawImage(beads,0,0);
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
