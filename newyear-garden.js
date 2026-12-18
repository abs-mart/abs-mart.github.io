// A miniature shrine approach behind the four lucky charms.
export function createGarden(T, tools) {
  const { group, box, cylinder, ball, torus, mesh, textures } = tools;
  const garden = group(null, 'winter-garden');
  const cinnabar = 0xb61922, ink = 0x241928, brass = 0xffae35;
  const rand = i => .5 + .5*Math.sin(129.7*i+3);
  const bloom = (parent,x,y,z,r,color) => {
    for(let i=0;i<5;i++) {
      const a = i*Math.PI*.4;
      const petal = ball(parent,color,x+r*Math.sin(a),y+r*Math.cos(a),z,.78*r,r,.54*r);
      petal.rotation.z = -a;
    }
    ball(parent,'gold',x,y,z+.44*r,.61*r);
  };
  const paint = (size,draw) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'),size);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    textures.add(map);
    return map;
  };
  const fade = paint(128,ctx=>{
    const grad=ctx.createRadialGradient(64,64,0,64,64,64);
    for (const [r,a] of [[0,1],[.28,.75],[.62,.22],[1,0]]) grad.addColorStop(r,'rgba(255,255,255,'+a+')');
    ctx.fillStyle=grad; ctx.fillRect(0,0,128,128);
  });
  const aura = new T.SpriteMaterial({map:fade,color:0xff9c32,transparent:true,opacity:.57,
    blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const shadowMat = new T.MeshBasicMaterial({map:fade,color:0x21355a,transparent:true,depthWrite:false,opacity:.56});
  const plane = new T.PlaneGeometry(1,1);
  function shade(parent,w,d) {
    const shadow = new T.Mesh(plane,shadowMat);
    shadow.name = 'contact-shadow';
    shadow.rotation.x=-Math.PI/2; shadow.scale.set(w,d,1);
    shadow.position.y=.012; shadow.raycast=()=>{};
    parent.add(shadow);
    return shadow;
  }

  // Glowing paper panes, swept copper eaves and a cap of snow.
  const paper = new T.MeshBasicMaterial({map:paint(128,ctx=>{
    const g=ctx.createRadialGradient(64,50,2,64,50,86);
    g.addColorStop(0,'#fffde0'); g.addColorStop(.54,'#ffdb73'); g.addColorStop(1,'#f15213');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
    ctx.fillStyle='#913312';
    for (const x of [2,38,86,122]) ctx.fillRect(x,0,5,128);
    for (const y of [12,102]) ctx.fillRect(0,y,128,6);
  }),toneMapped:false});
  function lantern(parent,x,z,h) {
    const p=group(parent,'snow-lantern');
    p.position.set(x,0,z); p.rotation.y=x<0 ? .23:-.23;
    p.scale.setScalar(h);
    shade(p,2.5,1.7);
    for(const [y,w,c] of [[.11,.81,ink],[.23,.68,cinnabar],[.33,.56,brass],[1.03,.48,ink],[1.15,.92,cinnabar],[1.26,.86,brass],[2.13,1.04,ink]]) {
      box(p,c,0,y,0,w,.115,w);
    }
    box(p,cinnabar,0,.67,0,.29,.86,.29);
    box(p,ink,0,1.68,0,.79,.86,.79).material=paper;
    for (const d of [-1,1]) for(const side of [-1,1]) box(p,cinnabar,d*.386,1.7,side*.386,.085,.88,.085);
    for(const [y,r1,r2,height,c] of [[2.27,.44,1.01,.27,ink],[2.37,.43,.99,.23,'snow'],[2.54,.16,.48,.24,'snow']]) {
      cylinder(p,c,0,y,0,r1,r2,height,4).rotation.y=Math.PI/4;
    }
    ball(p,'gold',0,2.72,0,.103,.18,.103);
    const light = new T.Sprite(aura);
    light.position.set(0,1.68,.6); light.scale.setScalar(2.7); light.raycast=()=>{};p.add(light);
  }
  function rail(parent,width,n) {
    for (let i=0; i<=n; i++) {
      const x=width*(i/n-.5);
      box(parent,cinnabar,x,.46,0,.16,1,.18);
      box(parent,ink,x,.92,0,.22,.09,.23);
      ball(parent,brass,x,1.06,0,.098,.15,.098);
    }
    for (const [y,h,z,c] of [[.23,.13,0,cinnabar],[.65,.19,0,cinnabar],[.76,.05,0,ink],[.81,.063,0,'snow']]) {
      box(parent,c,0,y,z,width,h,.14);
    }
    for(let i=0;i<n*3;i++) box(parent,0x8e1824,width*((i+.5)/(n*3)-.5),.42,0,.058,.38,.072);
  }
  // The rockeries are just outside the tappable area.
  const wide=group(garden,'wide-garden'),compact=group(garden,'compact-garden');
  rail(wide,18,8);rail(compact,9.7,6);
  wide.position.z=-1.83; compact.position.z=-1.45;
  const lights = group(garden,'outer-lanterns');
  const banks = group(lights,'pine-banks');
  banks.position.z = wide.position.z;
  for(const d of [-1,1]) {
    lantern(lights,d*9.51,-.96,1.02);
    lantern(compact,d*2.53,0,.59);
    lantern(wide,d*4.24,0,.69);
    for(let i=0;i<3;i++) {
      const x=d*(8.55+i*.62);
      ball(banks,0x324862,x,.18,1.2,.58,.32,.49);
      ball(banks,'snow',x,.35,1.21,.55,.22,.47);
    }
    for (let i=0;i<7;i++){
      const x=d*(8.14+i*.22),y=.55+rand(i)*.27;
      ball(banks,i%2?0x00583e:0x107653,x,y,1.12,.24,.54,.23).rotation.z= d*(3-i)*.31;
      if(i%3===0)bloom(banks,x,y+.21,1.43,.085,i===3?'cream':'red');
    }
  }
  for(const [parent,width] of [[wide,18],[compact,9.7]]) {
    for(let i=0;i<14;i++) {
      const x=width*((i+.5)/14-.5);
      ball(parent,'snow',x,.09,.54,width*.059,.19+.13*rand(i),.48);
    }
  }
  // Individual petals scattered across the snow.
  for (let i=0;i<26;i++) {
    const x=9.8*Math.sin(i*4.732+.1),z=1.04+.83*rand(i+2);
    const petal=ball(garden,i%3?0xf99fa6:0xd82946,x,.018,z,.061,.018,.107);
    petal.rotation.y=i*1.31;
  }
  return {garden,bloom,shade,paint,layout(narrow,halfWidth) {
    wide.visible=!narrow; compact.visible=narrow; lights.visible=halfWidth>10.49;
    wide.scale.x=Math.min(1,(halfWidth-.2)/9.2);
  }};
}

// Bake immobile details that share a pivot into indexed meshes. Keep the
// original pivots for articulation and the parent chain for picking.
export function batchDetails(T,root) {
  const paints=new Map();
  const normal=new T.Matrix3(),v=new T.Vector3();
  function bake(parent) {
    const sets=new Map();
    for(const m of parent.children) {
      if(m.isGroup) { bake(m); continue; }
      const mat=m.material;
      if(!m.isMesh || m.userData.articulated || !mat.isMeshStandardMaterial || mat.map || mat.vertexColors ||
        mat.emissive.getHex() || mat.transparent || mat.side!==T.FrontSide || mat.isMeshPhysicalMaterial) continue;
      const key=mat.metalness>.35?'gold':mat.roughness<.36?'glaze':'matte';
      if(!sets.has(key)) sets.set(key,[]);
      sets.get(key).push(m);
    }
    for(const [key,meshes] of sets) {
      if(meshes.length<3)continue;
      let count=0, indices=0;
      for(const m of meshes) {
        count+=m.geometry.attributes.position.count;
        indices+=m.geometry.index?.count ?? m.geometry.attributes.position.count;
      }
      const pos=new Float32Array(count*3),norm=new Float32Array(count*3),rgb=new Float32Array(count*3);
      const idx=count>65535?new Uint32Array(indices):new Uint16Array(indices);
      let base=0,k=0;
      for(const m of meshes) {
        m.updateMatrix();normal.getNormalMatrix(m.matrix);
        const g=m.geometry,a=g.attributes,c=m.material.color;
        for(let j=0;j<a.position.count;j++) {
          const offset=(base+j)*3;
          v.fromBufferAttribute(a.position,j).applyMatrix4(m.matrix).toArray(pos,offset);
          v.fromBufferAttribute(a.normal,j).applyNormalMatrix(normal).toArray(norm,offset);
          c.toArray(rgb,offset);
        }
        for(let j=0;j<(g.index?.count??a.position.count);j++)idx[k++]=base+(g.index?g.index.getX(j):j);
        base+=a.position.count;
        parent.remove(m);
      }
      const geo=new T.BufferGeometry();
      for(const [name,data] of [['position',pos],['normal',norm],['color',rgb]]) geo.setAttribute(name,new T.BufferAttribute(data,3));
      geo.setIndex(new T.BufferAttribute(idx,1));
      if(!paints.has(key)) paints.set(key,new T.MeshStandardMaterial({vertexColors:true,roughness:key==='matte'? .58:.26,metalness:key==='gold'? .62:.025}));
      const mesh=new T.Mesh(geo,paints.get(key));
      mesh.castShadow=mesh.receiveShadow=true;
      parent.add(mesh);
    }
  }
  bake(root);
}

// Short, local effects. A shared instance buffer for each shape keeps the
// number of draw calls independent of the number of flying petals or coins.
export function createCelebration(T, root) {
  const shapes = {
    cat: new T.CylinderGeometry(1,1,.24,18),
    mochi: new T.SphereGeometry(1,8,6),
    bamboo: new T.SphereGeometry(1,9,6),
    gift: new T.OctahedronGeometry(1)
  };
  const shades = {
    cat:[0xffbb26,0xffe079], mochi:[0xfff7e3,0xffffff],
    bamboo:[0xde1438,0xff7795,0xfff3f1], gift:[0xffdf57,0x38e9ce,0xff5c73]
  };
  const effects={},dummy=new T.Object3D();
  for (const [id,geometry] of Object.entries(shapes)) {
    const count = id==='cat'?8:id==='gift'?17:23;
    const material=new T.MeshStandardMaterial({roughness:.32,metalness:id==='cat' ? .56:.12,
      emissive:id==='gift'?0x704000:0x180800});
    const batch=new T.InstancedMesh(geometry,material,count);
    batch.name='celebration-'+id;
    batch.frustumCulled=false;
    batch.visible=false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for(let i=0;i<count;i++) batch.setColorAt(i,new T.Color(shades[id][i%shades[id].length]));
    root.add(batch);effects[id]=batch;
  }

  return (id, actor, age, narrow, moving) => {
    for (const [name,batch] of Object.entries(effects)) batch.visible=false;
    if (!moving || !actor || age>=1.65 || (id==='gift' && !actor.userData.open)) return;
    const batch=effects[id];
    batch.visible=true;
    batch.position.copy(actor.userData.basePosition);
    const scale=narrow ? .84:1;
    for(let i=0;i<batch.count;i++) {
      const side=i%2?-1:1, noise=.5+.5*Math.sin(i*13.715), phase=i*2.39996;
      const delay=id==='gift' ? .22:0;
      const f=Math.max(0,Math.min(1,(age-delay-.42*noise)/(1.2-delay)));
      const envelope=Math.min(1,f*9,(1-f)*5);
      const arc=4*f*(1-f);
      let x,y,z,r,sy=1,sz=1;
      if(id==='cat') {
        x=side*(.38+.99*f);y=1.97+.24*noise+(1.49+.47*noise)*arc-1.52*f;
        z=.79+.36*Math.cos(phase);r=.14;sz=1.24;
        dummy.rotation.set(1.1+f*6.2,phase+f*1.5,.21);
      } else if(id==='mochi') {
        x=side*(.28+1.06*f);y=.58+(.8+noise)*arc-.45*f;
        z=.98+.3*Math.sin(phase);r=.05+.045*noise;
        dummy.rotation.set(0,0,0);
      } else if(id==='bamboo') {
        x=side*(.34+1.16*f)+.22*Math.sin(phase+f*9);
        y=2.42+.54*noise+1.08*arc-2.81*f;
        z=1.27+.24*Math.cos(phase+f*10);r=.084;sy=1.58;sz=.27;
        dummy.rotation.set(phase+f*6,phase*.25+f*8,phase+f*5);
      } else {
        x=side*(.28+1.02*f)*(.57+noise*.56);
        y=1.3+(1.58+noise)*arc-.67*f;
        z=.57+.38*Math.cos(phase);r=.095;sy=1.6;
        dummy.rotation.set(f*5,phase+f*6,phase+f*4);
      }
      dummy.position.set(scale*x,scale*y,scale*z);
      dummy.scale.setScalar(scale*r*envelope);
      dummy.scale.y*=sy;dummy.scale.z*=sz;
      dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
    }
    batch.instanceMatrix.needsUpdate=true;
  };
}
