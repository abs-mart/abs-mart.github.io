import * as T from './vendor/three/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/three/RoundedBoxGeometry.js';

const stage = document.querySelector('#world-stage');
const hero = document.querySelector('#hero');
const message = document.querySelector('.world-message');
const navy = 0x182453, pink = 0xff2466, gold = 0xffbc16, aqua = 0x19e5ec, white = 0xfffaf4;

function start() {
  const renderer = new T.WebGLRenderer({ alpha:true, antialias:true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5,5,3,-3,.1,60);
  camera.position.set(0,7.5,17);
  camera.lookAt(0,1.65,0);
  scene.add(new T.HemisphereLight(0xfffeff,0xb0abff,1.85));
  for (const [x,y,z,power] of [[-5,9,6,2.1],[3,4,-5,2.5]]) {
    const light = new T.DirectionalLight(white,power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  const materials = new Map();
  function part(parent,shape,color,x,y,z) {
    if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.29}));
    const mesh = new T.Mesh(shape,materials.get(color));
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const sphere = new T.SphereGeometry(1,24,16);
  function oval(p,c,x,y,z,w,h=w,d=w) {
    const m = part(p,sphere,c,x,y,z);
    m.scale.set(w,h,d);
    return m;
  }
  const box = (p,c,x,y,z,w,h,d,r=.08) => part(p,new RoundedBoxGeometry(w,h,d,3,r),c,x,y,z);
  const disk = (p,c,x,y,z,r,h) => part(p,new T.CylinderGeometry(r,r,h,32),c,x,y,z);
  function face(p,y,z) {
    for (const s of [-1,1]) {
      oval(p,navy,s*.26,y,z,.055,.115,.04);
      oval(p,pink,s*.43,y-.12,z,.088,.043,.023);
    }
    part(p,new T.TorusGeometry(.12,.027,8,16,Math.PI),navy,0,y-.03,z).rotation.z = Math.PI;
  }
  const toys = Array.from({length:4},()=>new T.Group());
  const [stick,game,rocket,cat] = toys;
  box(stick,navy,0,.32,0,2.12,.51,1.49,.2);
  box(stick,pink,0,.46,0,2.15,.29,1.5,.13);
  box(stick,white,0,.62,0,2.08,.17,1.45);
  disk(stick,navy,-.47,.72,0,.37,.09);
  disk(stick,0x7786b5,-.47,1.12,0,.096,.77);
  oval(stick,0xff1546,-.47,1.69,0,.443);
  oval(stick,white,-.59,1.88,.35,.081,.085,.049);
  for (const [i,c] of [aqua,gold,pink,0x7654fe].entries()) {
    const x=.22+i%2*.45,z=i<2?.25:-.23;
    disk(stick,navy,x,.73,z,.206,.08);
    disk(stick,c,x,.805,z,.164,.12);
  }
  stick.rotation.x=.21;
  box(game,0xef7720,0,1.24,0,1.76,2.4,.69,.24);
  box(game,gold,0,1.27,.13,1.79,2.42,.6,.24);
  box(game,navy,0,1.67,.42,1.51,1.27,.16,.08);
  box(game,0x80ffef,0,1.68,.51,1.25,.97,.06);
  face(game,1.71,.55);
  for(const a of [0,Math.PI/2]) box(game,navy,-.44,.62,.47,.6,.203,.16).rotation.z=a;
  for (const s of [-1,1]) {
    disk(game,pink,.43+s*.164,.61+s*.108,.48,.14,.16).rotation.x=Math.PI/2;
    box(game,navy,s*.13,.22,.43,.18,.054,.04);
  }
  game.rotation.x=-.13;
  oval(rocket,white,0,1.53,0,.705,1.15,.705);
  part(rocket,new T.CylinderGeometry(.045,.58,.8,32),pink,0,2.57,0);
  oval(rocket,pink,0,2.96,0,.055);
  disk(rocket,navy,0,.59,0,.48,.26);
  disk(rocket,gold,0,.73,0,.54,.11);
  for(const s of [-1,1]) oval(rocket,pink,s*.67,.88,0,.226,.63,.25).rotation.z=s*-.43;
  part(rocket,new T.TorusGeometry(.346,.076,12,36),gold,0,1.64,.64);
  oval(rocket,0x2061bb,0,1.64,.64,.319,.319,.13);
  oval(rocket,white,-.1,1.79,.743,.075);
  const flame=oval(rocket,0xff8113,0,.354,0,.267,.33,.267);
  oval(rocket,gold,0,.35,.129,.163,.28,.163);
  rocket.rotation.z=-.23;
  oval(cat,0x55dfef,0,1,0,.93,.91,.73);
  oval(cat,white,0,.987,.385,.785,.68,.393);
  face(cat,1.09,.757);
  for(const s of [-1,1]) {
    part(cat,new T.ConeGeometry(.332,.66,4),aqua,s*.556,1.76,.12).rotation.z=-s*.29;
    part(cat,new T.ConeGeometry(.189,.385,4),pink,s*.57,1.796,.28).rotation.z=-s*.29;
    oval(cat,navy,s*.906,1,0,.231,.47,.452);
    oval(cat,pink,s*1.027,1,0,.185,.443,.415);
    oval(cat,gold,s*.42,.185,.326,.26,.174,.31);
  }
  part(cat,new T.TorusGeometry(1.035,.104,12,48,Math.PI),pink,0,1.21,-.06);
  const labels=['ジョイスティック','ゲーム機','ロケット','ヘッドホンのねこ'];
  const replies=['コマンド成功！','ハイスコア更新！','宇宙へ出発！','いいリズムにゃ♪'];
  const buttons=toys.map((toy,i)=>{
    scene.add(toy);
    const button=document.createElement('button');
    button.className='toy-target';
    button.type='button';
    button.setAttribute('aria-label',labels[i]);
    button.onclick=()=>{
      message.textContent=replies[i];
      toy.userData.start=time;
    };
    stage.append(button);
    return button;
  });
  const shadows=toys.map(()=>{
    const shadow=oval(scene,0x487ad4,0,0,0,1,.024,.59);
    shadow.material.transparent=true;
    shadow.material.opacity=.22;
    return shadow;
  });
  let time=0,last=0,frame;
  function render() {
    toys.forEach((toy,i)=>{
      const phase=time*1.65+i*2;
      const progress=Math.min(1,(time-(toy.userData.start ?? -2))/.88);
      const bounce=Math.sin(progress*Math.PI);
      const scale=toy.scale.x;
      toy.position.y=scale*(.13+.072*Math.sin(phase)+bounce*(i === 2 ? .58 : .44));
      toy.rotation.y=[.36,-.28,.17,-.33][i]+.11*Math.sin(phase)+progress*2*Math.PI;
      shadows[i].scale.set(scale*(1-.23*bounce),.018,scale*.57);
    });
    flame.scale.y=.35+.1*Math.cos(time*16);
    renderer.render(scene,camera);
  }
  function resize() {
    const w=stage.clientWidth,h=stage.clientHeight;
    if (!w || !h) return;
    const ratio=w/h;
    const scale=Math.min(1.11,ratio/2.26);
    const height=5.25,width=height*ratio;
    Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(w,h,false);
    toys.forEach((toy,i)=>{
      const x=(i-1.5)*Math.min(width/4,4.6);
      toy.position.x=shadows[i].position.x=x;
      toy.scale.setScalar(scale);
      buttons[i].style.left=(50+100*x/width)+'%';
      buttons[i].style.width=(100*2.55*scale/width)+'%';
    });
    render();
  }
  function animate(now) {
    if(now-last>=32) {
      time+=Math.min(.06,(now-last)/1000);
      last=now;
      render();
    }
    frame=requestAnimationFrame(animate);
  }
  function motion() {
    cancelAnimationFrame(frame);
    if(hero.classList.contains('holiday-running')) frame=requestAnimationFrame(animate);
  }
  resize();
  stage.querySelector('.world-fallback').replaceWith(renderer.domElement);
  stage.dataset.state='ready';
  document.querySelector('.world-controls').hidden=false;
  new ResizeObserver(resize).observe(stage);
  window.addEventListener('holiday-motion-change',motion);
  motion();
}
if(!navigator.connection?.saveData) {
  try { start(); }
  catch(error) { console.warn('3D unavailable',error); }
}
