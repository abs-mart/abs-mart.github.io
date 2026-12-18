import { createGarden, batchDetails } from './newyear-garden.js?v=2';
import { RoundedBoxGeometry } from './vendor/three/RoundedBoxGeometry.js';
import { createHolidayProps } from './christmas-props.js?v=ny27c';

// Original toy models built entirely from geometry; no model service or remote assets.
export function createNewYearModels(T) {
  const props = createHolidayProps(T);
  const palette = {
    red: 0xeb3151, darkRed: 0xb71f3b, cream: 0xfff9e5, snow: 0xf2fffc,
    green: 0x087b57, mint: 0x6ce3b2, gold: 0xffcf53, black: 0x172d37,
    skin: 0xffc696, brown: 0xac673d, tan: 0xeab77e, pink: 0xf68ba0,
  };
  const materials = new Map();
  const geometries = new Map();
  const mat = (color, glow = false) => {
    const hex = palette[color] ?? color;
    const key = `${hex}-${glow}`;
    if (!materials.has(key)) materials.set(key, new T.MeshStandardMaterial({
      color: hex, roughness: glow ? .16 : color === 'gold' ? .24 : ['cream','black','red'].includes(color) ? .27 : .62, metalness: color === 'gold' ? .42 : .02,
      emissive: glow ? hex : 0x000000, emissiveIntensity: glow ? 2.5 : 0,
    }));
    return materials.get(key);
  };
  const sphereGeo = new T.SphereGeometry(1, 24, 16);
  const beadGeo = new T.SphereGeometry(1, 10, 7);
  const boxGeo = new T.BoxGeometry(1, 1, 1);
  const mesh = (parent, geometry, color, x = 0, y = 0, z = 0, glow = false) => {
    const m = new T.Mesh(geometry, mat(color, glow));
    m.position.set(x, y, z); m.castShadow = !glow; m.receiveShadow = true;
    parent.add(m); return m;
  };
  const ball = (p, c, x, y, z, sx, sy = sx, sz = sx, glow = false) => {
    const m = mesh(p, Math.max(sx,sy,sz)<.19 ? beadGeo : sphereGeo, c, x, y, z, glow); m.scale.set(sx, sy, sz); return m;
  };
  const box = (p, c, x, y, z, sx, sy, sz) => {
    const m = mesh(p, boxGeo, c, x, y, z); m.scale.set(sx, sy, sz); return m;
  };
  const cylinder = (p, c, x, y, z, top, bottom, height, segments = 32) => {
    const key = `c-${top}-${bottom}-${height}-${segments}`;
    if (!geometries.has(key)) geometries.set(key, new T.CylinderGeometry(top, bottom, height, segments));
    return mesh(p, geometries.get(key), c, x, y, z);
  };
  const torus = (p, c, x, y, z, radius, tube) => {
    const key = `t-${radius}-${tube}`;
    if (!geometries.has(key)) geometries.set(key, new T.TorusGeometry(radius, tube, 8, 32));
    return mesh(p, geometries.get(key), c, x, y, z);
  };
  const limb = (p, c, from, to, radius) => {
    const a = new T.Vector3(...from), b = new T.Vector3(...to);
    const direction = b.clone().sub(a);
    const m = cylinder(p, c, 0, 0, 0, radius, radius * 1.08, direction.length(), 10);
    m.position.copy(a.add(b).multiplyScalar(.5));
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
    ball(p, c, ...to, radius); return m;
  };
  const group = (p, name) => { const g = new T.Group(); g.name = name; if (p) p.add(g); return g; };
  const eyes = (p, x, y, z, distance = .15, size = .047) => {
    for (const side of [-1, 1]) {
      ball(p, 'black', x + side * distance, y, z, size, size * 1.25, size * .65);
      ball(p, 'cream', x + side * distance - .012, y + .016, z + size * .6, size * .23);
    }
  };

  const garden = createGarden(T,{group,box,cylinder,ball,torus,mesh,textures:props.textures});
  const { bloom, paint } = garden;
  const cushion = (parent,color,x,y,z,w,h,d,r) =>
    mesh(parent,new RoundedBoxGeometry(w,h,d,3,r),color,x,y,z);

  // Paint the lettering once, so even small charms have a crisp gold rim.
  function medallion(parent, text, ink, paper, x, y, z, w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = 192; canvas.height = 192;
    const ctx = canvas.getContext('2d');
    ctx.beginPath(); ctx.arc(96,96,91,0,Math.PI*2);
    ctx.fillStyle = paper; ctx.fill();
    ctx.lineWidth = 9; ctx.strokeStyle = '#d99621'; ctx.stroke();
    ctx.fillStyle = ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 126px "Hiragino Sans", sans-serif';
    ctx.fillText(text,96,100);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    props.textures.add(map);
    const material = new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false });
    materials.set(text, material);
    const face = new T.Mesh(new T.PlaneGeometry(w,h),material);
    face.position.set(x,y,z); parent.add(face);
    return face;
  }

  // Alternating ridges, gilded ribs and a painted sun on folded paper.
  function fan(parent,x,y,z,size) {
    const fan = group(parent,'folding-fan');
    fan.position.set(x,y,z);
    const faces = [], colors = [];
    function point(i,r) {
      const a = (i-10)*.119;
      return [r*Math.sin(a),r*Math.cos(a),r*(i%2 ? .095 : 0)];
    }
    for (let i=0;i<20;i++) {
      for (const [lo,hi,c] of [[.32,.47,0xe7a039],[.47,.89,0xffdf80],[.89,.95,0xd82c3f],[.95,1,0xffbf3e]]) {
        const rgb = new T.Color(c).multiplyScalar(i%2 ? .72 : 1);
        const a = point(i,lo), b = point(i+1,lo), d = point(i,hi), e = point(i+1,hi);
        faces.push(...a,...b,...e,...a,...e,...d);
        for (let j=0;j<6;j++) colors.push(rgb.r,rgb.g,rgb.b);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(faces,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const paper = new T.Mesh(geo,new T.MeshStandardMaterial({ vertexColors:true, side:T.DoubleSide, metalness:.28, roughness:.5 }));
    fan.add(paper);
    ball(fan,'red',0,.68,.084,.185,.185,.038);
    fan.scale.setScalar(size);
    return fan;
  }

  function luckyBox() {
    const root = props.gift('red','gold',1.53);
    const lid = root.userData.lid;
    const hinges = group(root,'hinges');
    hinges.position.set(0,.81,-.44);
    hinges.add(lid);
    lid.position.set(0,.07,.44);
    root.userData.hinges = hinges;
    for (const d of [-1,1]) {
      cylinder(root,'gold',d*.32,.8,-.44,.045,.045,.18).rotation.z = Math.PI/2;
      for (const z of [-.4,.4]) {
        ball(root,'gold',d*.42,.015,z,.083,.062,.083);
        box(root,'gold',d*.475,.42,z,.018,.72,.046);
      }
      box(root,'gold',d*.479,.1,0,.02,.04,.82);
      box(root,'gold',d*.479,.745,0,.02,.04,.82);
    }
    // The coins are visible beneath the floating star when the lid opens.
    for (let i=0;i<5;i++) {
      const coin = cylinder(root,'gold',.24*Math.cos(i*2.4),.68+i*.013,.19*Math.sin(i*2.4),.145,.145,.035,20);
      coin.rotation.z = .22*Math.sin(i);
    }
    // Gilded edges and a vermilion seal on the front of the lacquer box.
    for (const side of [-1,1]) {
      box(root,'gold',side*.438,.41,.434,.034,.76,.025);
      for (const y of [.1,.72]) ball(root,'gold',side*.38,y,.45,.032);
    }
    box(root,'gold',0,.055,.438,.94,.05,.032);
    box(lid,'gold',0,-.052,.47,1,.027,.018);
    for(const side of [-1,1]) {
      torus(root,'gold',side*.505,.448,0,.135,.023).rotation.y=Math.PI/2;
      box(lid,'gold',side*.367,.018,.476,.116,.195,.024);
      ball(lid,'black',side*.367,.036,.494,.025);
      for(const y of [.117,.707]) {
        box(root,0x50151a,side*.357,y,.449,.178,.157,.042);
        bloom(root,side*.357,y,.481,.035,'gold');
      }
    }
    // Gilt waves on the two lacquer front panels.
    const waves=paint(256,ctx=>{
      ctx.fillStyle='#830018';ctx.fillRect(0,0,256,256);
      ctx.strokeStyle='#fda73e';ctx.lineWidth=3;
      for(let j=0;j<10;j++) for(let i=-1;i<5;i++) for(let r=11;r<=32;r+=10){
        ctx.beginPath();ctx.arc(64*i+(j%2)*32,j*32,r,Math.PI,2*Math.PI);ctx.stroke();
      }
    });
    const plaque = new T.Mesh(new T.PlaneGeometry(.844,.64),new T.MeshStandardMaterial({map:waves,roughness:.3}));
    plaque.position.set(0,.423,.445);
    root.add(plaque);
    torus(root,'gold',0,.421,.471,.289,.028);
    medallion(root,'福','#ffe08e','#521329',0,.425,.485,.555,.555);
    for (let j=0;j<9;j++) {
      const a=(j-4)*.32;
      box(lid,'gold',.213*Math.sin(a),.335,.148+.035*Math.cos(a),.024,.015,.047);
    }
    return root;
  }

  function beckoningCat() {
    const root = group(null, 'cat');
    const head = group(root, 'head');
    const ears = [];
    // A porcelain cat on a piped brocade cushion.
    cushion(root,0xbc102d,0,.115,0,1.72,.24,1.3,.118);
    for (const d of [-1,1]) {
      ball(root,'gold',d*.79,.126,.61,.082);
      cylinder(root,0xff931b,d*.79,.05,.68,.042,.083,.19,12).rotation.x = -.35;
      for (let j=0;j<3;j++) box(root,'gold',d*(.55+.067*j),.135,.651,.029,.11,.012).rotation.z=-.48;
    }
    box(root,'gold',0,.12,.65,1.53,.027,.026);
    const tail = group(root,'tail');
    tail.position.set(.47,.4,-.12);
    const curve = new T.CatmullRomCurve3([[0,0,0],[.35,.06,0],[.52,.44,.02],[.46,.7,.06]].map(pt=>new T.Vector3(...pt)));
    mesh(tail,new T.TubeGeometry(curve,18,.105,10,false),'cream');
    ball(tail,0xf89525,.46,.7,.06,.114,.16,.114).rotation.z = .25;
    torus(tail,'brown',.51,.42,.018,.093,.027).rotation.x = Math.PI/2;
    head.position.y = 1.64;
    ball(root, 'cream', 0, .7, 0, .64, .75, .55);
    ball(head, 'cream', 0, 0, 0, .72, .62, .6);
    for (const d of [-1, 1]) {
      ball(root, 'cream', d*.36, .265, .39, .28, .17, .31);
      const pivot = group(head,'ear');
      pivot.position.set(d*.48,.5,0);
      ears.push(pivot);
      for (const inner of [false, true]) {
        const ear = cylinder(pivot, inner ? 'pink' : (d>0 ? 0xf58c28 : 0x48333b), 0, 0, inner ? .2 : 0,
          .036, inner ? .14 : .28, inner ? .36 : .6, 12);
        ear.rotation.z = -d*.29;
      }
      ball(head, 'pink', d*.43, -.06, .48, .12, .065, .052);
      const smile = new T.TorusGeometry(.074,.014,6,14,Math.PI);
      mesh(head,smile,'brown',d*.072,-.044,.603).rotation.z = Math.PI;
      for (const tilt of [-.12,.18]) {
        box(head, 'brown', d*.56, -.11+tilt*.31, .46, .28, .021, .022).rotation.z = d*tilt;
      }
    }
    for (const d of [-1,1]) {
      ball(head, d>0 ? 0xf58c28 : 0x48333b, d*.48,.32,.265,.193,.21,.15);

    }
    const gaze=group(head,'cat-eyes');
    gaze.position.y=.11;
    const happy=group(head,'closed-eyes');
    happy.visible=false;
    for (const d of [-1,1]) {
      ball(gaze,0x71331c,d*.24,.004,.562,.11,.121,.049);
      const arc = new T.TorusGeometry(.083,.022,6,16,Math.PI);
      mesh(happy,arc,0x321821,d*.24,.08,.598).scale.y=.75;
    }
    eyes(gaze,0,0,.60,.24,.09);
    for(const d of [-1,1]) {
      ball(gaze,'cream',d*.24-.021,.043,.657,.027);
      ball(gaze,'cream',d*.24+.024,-.028,.656,.012);
      ball(head,0x8c4928,d*.253,.302,.507,.074,.023,.023).rotation.z=-d*.35;
    }
    bloom(head,.515,.37,.457,.094,0xcd0430);
    bloom(head,.366,.471,.419,.053,'pink');
    // Scalloped red bib, bell and porcelain paws.
    ball(root,0xad0427,0,.938,.402,.557,.354,.191);
    for (let i=0;i<9;i++) {
      const a=i*Math.PI/10+.32;
      ball(root,'gold',.493*Math.cos(a),1.022-.348*Math.sin(a),.545,.038);
    }
    ball(head, 'pink', 0, .016, .618, .075, .047, .04);
    torus(root, 'red', 0, 1.16, 0, .5, .08).rotation.x = Math.PI/2;
    ball(root, 'gold', 0, 1.14, .57, .14);
    ball(root, 'gold', .19, .57, .54, .32, .43, .1).rotation.z = -.25;
    medallion(root,'寿','#723218','#ffdc68',.19,.57,.649,.61,.8).rotation.z = -.25;
    torus(root,'gold',0,1.14,.57,.14,.02).rotation.x = Math.PI/2;
    ball(root,'brown',0,1.11,.706,.034);
    for (const d of [-1,0,1]) {
      ball(head,0xe99a41,d*.13,.47,.327,.054,d ? .104 : .139,.06).rotation.z = d*.35;
    }
    ball(root, 'cream', .53, .69, .405, .21, .29, .19);
    const wave = group(root, 'paw');
    wave.position.set(-.51, .75, .17);
    limb(wave, 'cream', [0,0,0], [-.36,.82,.12], .19);
    const paw = group(wave,'wrist');
    paw.position.set(-.36,.76,.13);
    ball(paw, 'cream', 0,.14,0,.25,.27,.24);
    ball(paw, 'pink', 0, .14, .23, .11,.09,.04);
    for (const d of [-1,0,1]) ball(paw,'pink',d*.096,.264-Math.abs(d)*.024,.2,.038);
    root.userData = { wave, head, paw, ears, tail, gaze, happy };
    return root;
  }

  function kagami() {
    const root = group(null, 'kagami');
    cushion(root,0x7b1420,0,.22,0,1.07,.44,1,.07);
    cushion(root,0x231320,0,.061,0,1.23,.121,1.12,.05);
    box(root,'gold',0,.127,.505,1.073,.027,.025);
    bloom(root,0,.27,.52,.079,'gold');

    box(root, 'red', 0,.49,0,1.51,.13,1.51);
    box(root, 'cream', 0,.56,0,1.42,.035,1.42).rotation.y = .28;
    const cake = group(root,'rice-cake');
    cake.position.y = .57;
    const body = group(cake,'mochi-body');
    body.position.y = -.57;
    fan(body,0,1.21,-.24,1.13);
    for(const d of [-1,1]) {
      for(let j=0;j<4;j++) {
        const stem=ball(body,j%2?0x07634b:0x158549,d*(.5+j*.07),.835+j*.036,.21,.079,.37,.064);
        stem.rotation.z=-d*(.54+j*.175);
      }
      bloom(body,d*.665,.812,.513,.067,d<0?'red':'cream');
      for(let j=0;j<3;j++){
        const paper=box(root,'cream',d*(.5+j*.086),.561-j*.115,.799,.181,.123,.018);
        paper.rotation.z=d*.2;
      }
    }
    for(const d of [-1,1]) {
      box(root,'gold',d*.48,.225,.505,.044,.39,.024);
      box(root,0xb12231,d*.38,.34,.756,.26,.31,.024).rotation.z = d*.16;
      box(root,'cream',d*.38,.34,.774,.19,.29,.018).rotation.z = d*.16;
    }
    ball(body, 'snow', 0,.88,0,.75,.38,.73);
    ball(body, 'snow', 0,1.36,0,.55,.34,.55);
    eyes(body,0,1.43,.523,.19,.058);
    mesh(body,new T.TorusGeometry(.068,.013,5,12,Math.PI),'brown',0,1.377,.554).rotation.z=Math.PI;
    torus(body,'red',0,1.105,0,.606,.029).rotation.x=Math.PI/2;
    for (const d of [-1,1]) {
      ball(body,'pink',d*.32,1.36,.449,.07,.036,.035);
      for (const [radius,color] of [[.17,'red'],[.123,'gold']]) {
        const cord = torus(body,color,d*.17,1.16,.582,radius,.021);
        cord.scale.y = .62;
        cord.rotation.z = d*.4;
      }
      ball(body,'green',d*.61,.71,.36,.105,.33,.075).rotation.z = -d*.98;
      limb(body, 'red', [0,1.17,.57], [d*.23,.86,.75], .024);
    }
    ball(body,'gold',0,1.1,.64,.072);
    box(body,'gold',0,.48,.756,1.49,.035,.014);
    const head = group(body, 'orange');
    head.position.y = 1.9;
    const fruit = ball(head,0xff6700,0,0,0,.313,.266,.31);
    fruit.material = new T.MeshStandardMaterial({roughness:.46, map:paint(128,ctx=>{
      ctx.fillStyle='#ff7711';ctx.fillRect(0,0,128,128);
      ctx.fillStyle='#ffbd3c';
      for(let i=0;i<460;i++)ctx.fillRect((i*79)%127,(i*i*13)%127,1.35,1.35);
    })});
    ball(head,'cream',-.123,.119,.244,.05,.021,.022).rotation.z=.58;
    ball(head, 'green',.13,.26,0,.22,.06,.1).rotation.z = .35;
    cylinder(head,0x68402a,0,.256,0,.024,.04,.114);
    ball(head,'green',-.11,.29,0,.16,.048,.083).rotation.z = -.48;
    root.userData.cake = cake;
    root.userData.head = head;
    return root;
  }

  function kadomatsu(detailed = false) {
    const root = group(null, 'kadomatsu');
    const bulbs = [];
    for (const [x,h] of [[0,3.8],[-.54,3.1],[.54,2.7]]) {
      const z = x ? .12 : -.18;
      // Cut the bamboo stalk and rim along the same slanted plane.
      const stalk = new T.CylinderGeometry(.29,.29,h,24,1,true);
      const pos = stalk.attributes.position;
      for (let i=0; i<pos.count; i++) {
        if (pos.getY(i)>0) pos.setY(i,h/2-pos.getZ(i)*Math.tan(.77));
      }
      const stalkMesh=mesh(root,stalk,0x478534,x,h/2,z);
      stalkMesh.material = new T.MeshStandardMaterial({roughness:.36,map:paint(128,ctx=>{
        const grad=ctx.createLinearGradient(0,0,0,128);
        grad.addColorStop(0,'#95cb42');grad.addColorStop(.37,'#13853e');grad.addColorStop(1,'#074631');
        ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
        ctx.fillStyle='#d5ff7880';for(let i=0;i<16;i++)ctx.fillRect(i*8,0,.41,128);
      })});
      for (const y of [h-.62,h-1.45]) cylinder(root,0x92b641,x,y,z,.31,.31,.08);
      for (const [r,c] of [[.29,0xf8dd88],[.21,0x472404]]) {
        const cap = cylinder(root,c,x,h+(r<.25?.04:0),z,r,r,.06);
        cap.rotation.x = .77;
        cap.scale.z = 1/Math.cos(.77);
      }
    }
    for (let i=0; i<13; i++) {
      const a = i*Math.PI*2/13;
      const leaf = ball(root, i%2 ? 'green' : 0x255c34,Math.sin(a)*.86,1.44,Math.cos(a)*.77,.2,.77,.21);
      leaf.rotation.z = -Math.sin(a)*.75;
      if (i%2) bulbs.push(ball(root,'gold',Math.sin(a)*1.12,1.78,Math.cos(a)*1.01,.08,.08,.08,true));
    }
    if (detailed) {
      const crest = fan(root,0,1.21,.92,1.23);
      crest.rotation.x = -.16;
      root.userData.crest = crest;
      // Birch twigs with paired buds, framing the three bamboo cuts.
      for (const d of [-1,1]) {
        const points = [[.5,1.4,0],[1.07,2.09,0],[1.16,2.57,-.08],[1.47,2.87,-.12]];
        const twig = new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(d*x,y,z)));
        mesh(root,new T.TubeGeometry(twig,10,.039,6,false),'brown');
        for (let i=0;i<3;i++) {
          const pt = twig.getPoint(.53+i*.23);
          bloom(root,pt.x,pt.y,pt.z,.112,i===1?'cream':'red');
          ball(root,'gold',pt.x,pt.y,pt.z+.115,.052);
        }
      }
    }
    cylinder(root, 0xa74b12,0,.61,0,1,.87,1.22);
    for (let i=0;i<38;i++){
      const angle=i*Math.PI/19;
      const straw=cylinder(root,i%2?0xffb640:0xd28630,0,.61,0,.075,.069,1.12,6);
      straw.position.set(.93*Math.sin(angle),.61,.93*Math.cos(angle));
      straw.rotation.order='YXZ'; straw.rotation.y=angle; straw.rotation.x=.106;
    }
    for (const y of [.15,.32,1.08]) cylinder(root,'gold',0,y,0,.91+y*.12,.91+y*.12,.075);
    cylinder(root,'red',0,.72,0,.996,.957,.36);
    for (const d of [-1,1]) {
      const knot = torus(root,'gold',d*.49,.82,.98,.32,.036);
      knot.scale.y = .56; knot.rotation.z = d*.55;
      for (let i=0; i<3; i++) {
        ball(root,'red',d*(.67+i*.13),1.85+(i%2)*.14,.66,.113);
      }
    }
    for(const d of [-1,1]) {
      for(let i=0;i<13;i++){
        const a=.18+i*.097;
        const needle=mesh(root,new T.ConeGeometry(.067,1.32+.15*Math.sin(i),6),i%2?0x0a5636:0x118e50,d*(.48+.5*Math.sin(a)),1.29+.69*Math.cos(a),.37);
        needle.rotation.z=-d*a;
      }
      bloom(root,d*.66,.79,.943,.135,'cream');
    }
    const flower = group(root, 'plum');
    flower.position.set(0,1.03,1.15);
    for (let i=0;i<5;i++) {
      const a = i*Math.PI*2/5;
      ball(flower,'red',Math.sin(a)*.32,Math.cos(a)*.32,0,.25,.25,.14);
    }
    ball(flower,'gold',0,0,.12,.16);
    for(let i=0;i<7;i++)ball(flower,'gold',Math.cos(i*.898)*.214,Math.sin(i*.898)*.214,.155,.045);
    Object.assign(root.userData, { bulbs, star: flower });
    return root;
  }

  const root = group(null, 'new-year');
  const actors = { cat: beckoningCat(), mochi: kagami(), bamboo: kadomatsu(true), gift: luckyBox() };
  root.add(garden.garden);
  for (const [id, actor] of Object.entries(actors)) {
    actor.userData.character = id;
    root.add(actor);
    actor.userData.shade = garden.shade(root,id==='bamboo'?3.7:3.35,2.48);
  }
  // Extend the snow beyond the camera's lower edge so it joins the page below.
  // Only the curved rear edge is visible; there is no floating plinth underneath.
  const snowfield = group(root, 'snowfield');
  const outline = new T.Shape();
  outline.moveTo(-18, -18);
  outline.lineTo(18, -18);
  outline.lineTo(18, -1.8);
  outline.quadraticCurveTo(16, 1.2, 10, 2.2);
  outline.quadraticCurveTo(0, 4, -10, 2.2);
  outline.quadraticCurveTo(-16, 1.2, -18, -1.8);
  outline.closePath();
  const snowfieldGeometry = new T.ShapeGeometry(outline, 32);
  snowfieldGeometry.rotateX(-Math.PI / 2);
  // Match the CSS snow exactly, independent of the scene's exposure and lights.
  const ground = new T.Mesh(snowfieldGeometry, new T.MeshBasicMaterial({ color: 0xe2f3ee, toneMapped: false }));
  ground.name = 'continuous-snow'; ground.position.y = -.01; snowfield.add(ground);
  const snowShadows = new T.Mesh(snowfieldGeometry, new T.ShadowMaterial({ color: 0x548e85, opacity: .16 }));
  snowShadows.receiveShadow = true; snowShadows.position.y = -.005; snowfield.add(snowShadows);
  const positions = {
    wide: { cat: [-6.35, 0, .2], mochi: [-2.15, 0, .45], bamboo: [2.1, 0, -.48], gift: [6.35, 0, .25] },
    narrow: { cat: [-3.57, 0, .2], mochi: [-1.33, 0, .55], bamboo: [1.18, 0, -.48], gift: [3.68, 0, .25] },
  };
  function layout(narrow) {
    for (const [id, pos] of Object.entries(positions[narrow ? 'narrow' : 'wide'])) {
      actors[id].position.set(...pos);
      actors[id].rotation.y = id === 'mochi' ? -.22 : id === 'gift' ? -.2 : 0;
      actors[id].userData.basePosition = new T.Vector3(...pos);
    }
    const scales = narrow ? {cat:1.11,mochi:1.10,bamboo:.79,gift:1.71} : {cat:1.37,mochi:1.46,bamboo:1.01,gift:2.05};
    for (const [id,actor] of Object.entries(actors)) {
      actor.scale.setScalar(scales[id]);
      actor.userData.shade.position.set(actor.position.x,.012,actor.position.z);
    }
    snowfield.scale.x = narrow ? .46 : 1;
  }
  layout(false);
  batchDetails(T,root);
  return { root, actors, layout, garden, materials, geometries, textures: props.textures, environment: props.environment };
}
