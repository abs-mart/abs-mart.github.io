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

// Four held drawings at 24 fps. The open smile is the untouched artwork.
// Paint the other cels once, in the local coordinate system of the face.
function mouthCels() {
  function paint(pose) {
    const ctx=layer(176,126);
    ctx.translate(88,42);
    ctx.rotate(-.28);
    const shade=(y0,y1,...colors)=>{
      const g=ctx.createLinearGradient(0,y0,0,y1);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    };
    const path=(d,color)=>fill(ctx,d,color);
    // A common matte hides the original smile without touching the jaw or nose.
    ctx.save();
    ctx.shadowBlur=5;
    ctx.shadowColor='#faa377';
    path('M-66 -6 Q0 -10 67 -6 Q62 32 34 54 Q18 74 0 74 Q-20 74 -39 52 Q-64 28 -66 -6Z',
      shade(-7,74,'#fba57b','#f9a376','#f8a177'));
    ctx.restore();

    const ink='#390e17';
    const lip='#ed8974';
    const pink='#ffd0b1';
    const teeth=shade(5,16,'#c2b9ca','#fffaff','#fffaff');
    const mouth=shade(3,45,'#31090e','#741e27','#9d4354');
    const tongue=shade(15,50,'#b64450','#fa827e','#ff9995');
    if (pose==='closed') {
      path('M-49 13 Q-9 36 48 12 Q11 41 -31 25Z',lip);
      path('M-50 11 Q-10 34 49 10 C40 19 -19 39 -50 11Z',ink);
      path('M-51 13 Q-52 9 -47 10 L-43 15Z M45 11 Q53 6 48 13 L43 15Z',ink);
      path('M-22 29 Q0 34 21 27 Q2 40 -22 29Z','#f78c80');
      path('M-10 31 Q1 34 13 30 Q6 35 -10 31Z',pink);
    } else if (pose==='half') {
      path('M-58 5 Q-15 10 56 4 Q36 43 0 44 Q-37 43 -58 5Z',lip);
      path('M-56 7 Q-14 11 55 6 Q34 38 0 39 Q-35 38 -56 7Z',mouth);
      path('M-39 23 Q-33 12 -6 15 Q27 12 38 22 Q0 55 -39 23Z',tongue);
      path('M-32 28 Q-21 21 1 22 Q25 21 30 29 Q1 48 -32 28Z','#fa827b');
      path('M-49 8 Q0 11 48 7 L36 16 L33 14 Q0 20 -32 15 L-35 17Z',ink);
      path('M-46 9 Q-3 12 45 8 L36 14 L33 13 Q0 18 -32 14 L-35 16Z',teeth);
      path('M-57 6 Q-2 10 56 5 L53 8 Q-4 11 -55 9Z',ink);
      path('M-57 6 Q-5 68 56 5 Q39 38 0 40 Q-36 38 -57 6Z',shade(8,40,ink,'#852a36'));
      path('M-57 6 Q-55 4 -50 7 L-54 12Z M49 6 Q58 2 56 8 L51 13Z',ink);
      path('M-21 40 Q0 46 22 39 Q1 51 -21 40Z','#ff9a89');
      path('M-12 37 Q0 38 10 36 Q0 40 -12 37Z','#ffb6aa');
      path('M-10 42 Q0 45 12 41 Q3 46 -10 42Z',pink);
    } else {
      // Rounded vowel: a curved upper lip, little visible enamel, lower tongue.
      path('M-35 12 C-28 5 19 4 35 11 Q32 52 0 54 Q-31 51 -35 12Z',lip);
      path('M-33 13 Q-5 4 33 11 Q29 47 0 48 Q-29 47 -33 13Z',mouth);
      path('M-26 29 C-19 17 21 17 26 28 Q17 46 0 47 Q-19 45 -26 29Z',tongue);
      path('M-21 34 Q-5 26 21 32 Q14 45 0 46 Q-15 45 -21 34Z','#fc8883');
      path('M-24 10 Q0 5 24 9 L18 13 Q-2 11 -19 15Z',teeth);
      path('M-34 12 Q-6 2 34 10 L32 14 Q9 7 -31 15Z',ink);
      path('M-34 12 Q-28 45 0 46 Q26 45 34 10 Q31 46 0 49 Q-30 47 -34 12Z',shade(12,48,ink,'#95394a'));
      path('M-14 46 Q1 48 13 44 Q4 48 -14 46Z','#ffb6aa');
      path('M-12 49 Q0 53 13 48 Q4 54 -12 49Z',pink);
    }
    return ctx.canvas;
  }
  const half=paint('half'), closed=paint('closed'), round=paint('round');
  // Start "ya" on the existing smile and bridge both sides of the pause.
  // Hold "ho" through the return swing, then settle on the original smile.
  const sheet=[
    [8,null],[11,half],[14,closed],[17,half],[27,round],[31,half]
  ];
  return (ctx,t)=>{
    const frame=Math.floor(t*24/1000);
    const cel=sheet.find(([end])=>frame<end)?.[1];
    if(cel) ctx.drawImage(cel,524,435);
  };
}

async function start() {
  const source = new Image();
  source.src = 'welcome_1254.webp';
  await source.decode();
  const {body,arm,opening} = rig(source);
  const greeting = mouthCels();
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
