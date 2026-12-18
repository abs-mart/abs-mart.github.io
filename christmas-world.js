// One locally bundled Three.js scene. Motion stops when hidden, offscreen, or paused.
const stage = document.getElementById('world-stage');
const heroSection = document.getElementById('hero');
const controls = document.querySelector('.world-controls');
const message = document.querySelector('.world-message');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const connection = navigator.connection;

if (stage) splashDone().then(initWorld).catch(showFallback);

// The opening splash runs its own WebGL scene. Build this one only after the splash is gone,
// so the two never compete for the main thread or the GPU (on phones that caused a visible hitch).
function splashDone() {
  const root = document.documentElement;
  if (!root.classList.contains('splash-on')) return Promise.resolve();
  return new Promise((resolve) => {
    const observer = new MutationObserver(() => {
      if (root.classList.contains('splash-on')) return;
      observer.disconnect();
      resolve();
    });
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
  });
}

// Let the page paint between the heavy setup steps instead of freezing once for a long time.
const breathe = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));

function showFallback(error) {
  console.warn('New Year scene unavailable; keeping the static New Year scene.', error);
  stage.querySelector('canvas')?.remove();
  stage.querySelector('.world-fallback').hidden = false;
  stage.querySelector('.fallback-message').textContent = 'お正月の広場へようこそ！ゲームとツールも楽しんでね。';
  stage.dataset.state = 'fallback';
  controls.hidden = true;
}

async function initWorld() {
  const [T, { createNewYearModels }, { createCelebration }] = await Promise.all([
    import('./vendor/three/three.module.min.js'),
    import('./christmas-models.js?v=ny27e'),
    import('./newyear-garden.js?v=2'),
  ]);
  await breathe();
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-11, 11, 3.5, -3.5, .1, 80);
  camera.position.set(0, 7.5, 17);
  camera.lookAt(0, 1.9, 0);
  scene.add(new T.HemisphereLight(0xe9e4ff, 0xe89875, 1.12));
  const key = new T.DirectionalLight(0xffecd2, 3.15);
  key.position.set(-5, 10, 7); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 7, bottom: -7, near: .5, far: 35 });
  key.shadow.normalBias = .04;
  key.shadow.bias = -.0003;
  scene.add(key);
  const rim = new T.DirectionalLight(0xffb46d, 2.26); rim.position.set(6, 5, -5); scene.add(rim);

  await breathe();
  const models = createNewYearModels(T);
  const snowfield = models.root.getObjectByName('snowfield');
  scene.add(models.root);
  await breathe();
  // Prefilter the reflections now rather than inside the first render.
  const pmrem = new T.PMREMGenerator(renderer);
  const environmentMap = pmrem.fromEquirectangular(models.environment()).texture;
  pmrem.dispose();
  scene.environment = environmentMap;
  scene.environmentIntensity = .78;
  const { actors } = models;
  const celebrate = createCelebration(T,models.root);
  const bambooLight = new T.PointLight(0xffd369, 7, 7); bambooLight.position.set(.45, 3.8, .4); scene.add(bambooLight);
  const raycaster = new T.Raycaster();
  const pointer = new T.Vector2();
  const cameraTarget = new T.Vector2();
  let inView = true, destroyed = false, contextLost = false, ready = false;
  let frame = 0, elapsed = 0, lastTime = 0, narrow = false;
  let activeCharacter = '', effectStarted = -10;
  let giftProgress = 0;
  const moving = () => heroSection?.dataset.holidayPaused !== 'true' && !reduceMotion.matches && !connection?.saveData;

  // Camera-facing optical halos: bright white cores, warm light falloff, one draw call.
  const glowCanvas = document.createElement('canvas'); glowCanvas.width = glowCanvas.height = 128;
  const glowContext = glowCanvas.getContext('2d');
  const glowGradient = glowContext.createRadialGradient(64, 64, 0, 64, 64, 64);
  glowGradient.addColorStop(0, '#ffffff');
  glowGradient.addColorStop(.06, '#fffffff0');
  glowGradient.addColorStop(.15, '#ffffffa0');
  glowGradient.addColorStop(.38, '#ffffff30');
  glowGradient.addColorStop(1, '#ffffff00');
  glowContext.fillStyle = glowGradient; glowContext.fillRect(0, 0, 128, 128);
  const glowTexture = new T.CanvasTexture(glowCanvas);
  const bulbs = actors.bamboo.userData.bulbs;
  const glowPositions = new Float32Array(bulbs.length * 3);
  const glowColors = new Float32Array(bulbs.length * 3);
  bulbs.forEach((bulb, i) => {
    bulb.position.toArray(glowPositions, i * 3);
    bulb.material.color.toArray(glowColors, i * 3);
  });
  const glowGeometry = new T.BufferGeometry();
  glowGeometry.setAttribute('position', new T.BufferAttribute(glowPositions, 3));
  glowGeometry.setAttribute('color', new T.BufferAttribute(glowColors, 3));
  const glowMaterial = new T.PointsMaterial({ map: glowTexture, vertexColors: true, size: 24, sizeAttenuation: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .9, toneMapped: false });
  const bulbGlows = new T.Points(glowGeometry, glowMaterial);
  bulbGlows.name = 'bamboo-light-halos'; bulbGlows.raycast = () => {};
  actors.bamboo.add(bulbGlows);
  const starGlowMaterial = new T.SpriteMaterial({ map: glowTexture, color: 0xffcf66, transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
  const starGlow = new T.Sprite(starGlowMaterial); starGlow.scale.set(1.8, 1.8, 1);
  starGlow.position.copy(actors.bamboo.userData.star.position); starGlow.position.z += .1;
  starGlow.raycast = () => {}; actors.bamboo.add(starGlow);

  // One particle draw call for the whole snowfield.
  const snowCount = 150;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSeeds = [];
  for (let i = 0; i < snowCount; i++) {
    snowSeeds.push({ x: Math.sin(i * 127.1) * 11, y: (i * 1.713) % 7, z: Math.cos(i * 93.7) * 4, speed: .18 + (i % 7) * .04 });
  }
  const snowGeometry = new T.BufferGeometry();
  snowGeometry.setAttribute('position', new T.BufferAttribute(snowPositions, 3));
  const dotCanvas = document.createElement('canvas'); dotCanvas.width = dotCanvas.height = 32;
  const ctx = dotCanvas.getContext('2d');
  const gradient = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
  gradient.addColorStop(0, '#ffffff'); gradient.addColorStop(.4, '#ffffffe6'); gradient.addColorStop(1, '#ffffff00');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 32, 32);
  const snowTexture = new T.CanvasTexture(dotCanvas);
  // Orthographic points use CSS pixels; sub-pixel world-unit sizes would vanish.
  const snowMaterial = new T.PointsMaterial({ color: 0xf5fffc, size: 2.6, sizeAttenuation: false, map: snowTexture, transparent: true, opacity: .85, depthWrite: false });
  const snow = new T.Points(snowGeometry, snowMaterial); scene.add(snow);

  function resize() {
    if (destroyed || contextLost) return;
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    const nextNarrow = width / height < 2.4;
    narrow = nextNarrow;
    models.layout(narrow);
    glowMaterial.size = narrow ? 17 : 24;
    bambooLight.position.set(actors.bamboo.position.x, 3.3, .7);
    const viewHeight = narrow
      ? Math.max(6.4, 10.4 / (width / height))
      : Math.max(5.6, 18.4 / (width / height));
    const halfWidth = viewHeight * width / height / 2;
    models.garden.layout(narrow,halfWidth);
    Object.assign(camera, { left: -halfWidth, right: halfWidth, top: viewHeight / 2, bottom: -viewHeight / 2 });
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    alignSnowBank(width, height);
    render();
  }

  // The CSS snow bank continues the 3D snow past the stage edges. Put its curve exactly where the 3D horizon meets the edge.
  function alignSnowBank(width, height) {
    const world = stage.closest('.christmas-world');
    const ground = scene.getObjectByName('continuous-snow');
    if (!world || !ground) return;
    scene.updateMatrixWorld(); camera.updateMatrixWorld(); // the camera is not in the scene; before the first render its lookAt is not in matrixWorldInverse yet
    const sx = camera.right / ground.getWorldScale(new T.Vector3()).x;
    const ax = Math.abs(sx);
    let sy;
    if (ax <= 10) { const t = (ax + 10) / 20; sy = (1 - t) ** 2 * 2.2 + 2 * t * (1 - t) * 4 + t * t * 2.2; }
    else if (ax <= 18) { const t = (-1 + Math.sqrt(19 - ax)) / 2; sy = (1 - t) ** 2 * -1.8 + 2 * t * (1 - t) * 1.2 + t * t * 2.2; }
    else { world.style.removeProperty('--snow-bank-top'); return; }
    const p = new T.Vector3(ax, 0, -sy).applyMatrix4(ground.matrixWorld).project(camera);
    const edgeY = stage.offsetTop + (1 - p.y) / 2 * height;
    const k = Math.min(1, width / window.innerWidth);
    const radius = 30; // matches the bank's 30px vertical corner radius in CSS
    world.style.setProperty('--snow-bank-top', `${edgeY - radius * (1 - Math.sqrt(1 - k * k))}px`);
  }

  function pose() {
    const animation = moving();
    const t = elapsed;
    const progress = Math.min((t - effectStarted) / 1.65, 1);
    const effect = progress < 1 ? Math.sin(progress * Math.PI) : 0;
    celebrate(activeCharacter,actors[activeCharacter],t-effectStarted,narrow,animation);
    for (const [id, actor] of Object.entries(actors)) {
      actor.position.copy(actor.userData.basePosition);
      actor.rotation.z = 0;
      if (animation && activeCharacter === id) {
        // The bases rest on the snow. Only the cat rocks on its cushion.
        if (id==='cat') actor.rotation.z = Math.sin(progress*Math.PI*4)*effect*.038;
      }
    }
    const cat = actors.cat.userData;
    const beckon = animation && activeCharacter==='cat' ? effect : 0;
    const pulse = animation ? Math.sin(t*2.4) : 0;
    cat.wave.rotation.z = -.045 + pulse*.075 - beckon*.13;
    cat.paw.rotation.x = .13 + pulse*.19 + beckon*(.36+.48*Math.sin(t*12));
    cat.head.rotation.z = pulse*.022 + beckon*.09;
    cat.gaze.visible = beckon < .61;
    cat.gaze.scale.y = 1 - Math.min(1,beckon/.61)*.64;
    cat.happy.visible = !cat.gaze.visible;
    cat.tail.rotation.z = pulse*.13 - beckon*.24;
    cat.ears.forEach((ear,i) => {
      ear.rotation.z = beckon*(i ? -1 : 1)*(.16+.14*Math.sin(t*13+i));
    });
    const mochi = actors.mochi.userData;
    const bounce = animation && activeCharacter==='mochi' ? effect : 0;
    const rise = Math.sin(progress*Math.PI*5)*bounce;
    const hop = Math.min(1, Math.max(0,(progress-.12)*2.8));
    const rebound = Math.min(1, Math.max(0,(progress-.48)*4.2));
    const stretch = 1 + rise*.14;
    mochi.cake.scale.set(1/Math.sqrt(stretch),stretch,1/Math.sqrt(stretch));
    mochi.head.position.y = 1.90 + (bounce ? 4*hop*(1-hop)*.94 + 4*rebound*(1-rebound)*.27 : 0);
    mochi.head.rotation.z = -.38*rise;
    const fan = actors.bamboo.userData.crest;
    const spread = activeCharacter==='bamboo' && animation ? effect : 0;
    fan.scale.x = 1.23*(.82+.28*spread);
    fan.rotation.z = .11*spread*Math.sin(progress*12);
    const star = actors.bamboo.userData.star;
    star.rotation.y = animation ? Math.sin(t * .8) * .22 : 0;
    star.scale.setScalar(activeCharacter === 'bamboo' ? 1.08 + (animation ? effect * .24 : 0) : 1);
    const shimmer = animation ? .82 + Math.sin(t * 1.7) * .12 : .9;
    glowMaterial.opacity = activeCharacter === 'bamboo' ? 1 : shimmer;
    starGlowMaterial.opacity = activeCharacter === 'bamboo' ? .95 : shimmer * .8;
    bambooLight.intensity = activeCharacter === 'bamboo' ? 18 : 10;
    const target = actors.gift.userData.open ? 1 : 0;
    giftProgress = animation ? T.MathUtils.lerp(giftProgress, target, .13) : target;
    const chest = actors.gift.userData;
    chest.hinges.rotation.x = -giftProgress*1.78;
    chest.surprise.visible = giftProgress > .3;
    chest.surprise.position.y = .64 + giftProgress*.78 + (animation ? Math.sin(t*3)*.08 : 0);
    chest.surprise.rotation.y = animation ? Math.sin(t*2)*.55 : 0;
    for (let i = 0; i < snowCount; i++) {
      const seed = snowSeeds[i];
      snowPositions[i * 3] = seed.x * (narrow ? .43 : 1) + Math.sin(t * .3 + i) * .12;
      snowPositions[i * 3 + 1] = ((seed.y - t * seed.speed) % 7 + 7) % 7;
      snowPositions[i * 3 + 2] = seed.z;
    }
    snow.visible = animation;
    snowGeometry.attributes.position.needsUpdate = true;
    models.root.rotation.y = animation ? T.MathUtils.lerp(models.root.rotation.y, cameraTarget.x * .06, .035) : 0;
    // Only the characters sway with the mouse; the snow stays put so it keeps meeting the CSS snow bank.
    snowfield.rotation.y = -models.root.rotation.y;
  }

  function render() {
    if (!ready || destroyed || contextLost) return;
    pose(); renderer.render(scene, camera);
  }
  function tick(now) {
    frame = 0;
    if (destroyed || contextLost || !moving() || !inView || document.hidden) { lastTime = 0; return; }
    if (lastTime) elapsed += Math.min((now - lastTime) / 1000, .05);
    lastTime = now;
    render(); frame = requestAnimationFrame(tick);
  }
  function updateMotion() {
    cancelAnimationFrame(frame); frame = 0; lastTime = 0;
    render();
    if (!destroyed && !contextLost && moving() && inView && !document.hidden) frame = requestAnimationFrame(tick);
  }
  const responses = {
    cat: '招き猫「今年もたくさん福を招くにゃ！」',
    mochi: '鏡餅「もちっと近くにおいで〜！」',
    bamboo: '門松の梅が咲いたよ。今年もいい年になりますように！',
  };
  function interact(id) {
    if (!actors[id] || destroyed || contextLost) return;
    activeCharacter = id; effectStarted = elapsed;
    if (id === 'gift') {
      actors.gift.userData.open = !actors.gift.userData.open;
      message.textContent = actors.gift.userData.open ? '福箱から一番星！今年の運勢は大吉！' : '福箱を閉じたよ。また開けてみてね！';
    } else message.textContent = responses[id];
    document.querySelectorAll('[data-character]').forEach(button => {
      button.classList.toggle('is-active', button.dataset.character === id);
    });
    render();
  }
  document.querySelectorAll('[data-character]').forEach(button => button.addEventListener('click', () => interact(button.dataset.character)));
  let down = null;
  canvas.addEventListener('pointerdown', event => { down = { x: event.clientX, y: event.clientY }; });
  canvas.addEventListener('pointercancel', () => { down = null; });
  canvas.addEventListener('pointerup', event => {
    if (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 8) { down = null; return; }
    down = null;
    const bounds = canvas.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    for (const hit of raycaster.intersectObjects(Object.values(actors), true)) {
      if (hit.object.name === 'contact-shadow') continue;
      let selected = hit.object;
      while (selected && !selected.userData.character) selected = selected.parent;
      if (selected) { interact(selected.userData.character); break; }
    }
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const bounds = canvas.getBoundingClientRect();
    cameraTarget.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
  });
  canvas.addEventListener('pointerleave', () => { cameraTarget.set(0, 0); down = null; });

  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(stage);
  const visibilityObserver = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updateMotion(); }, { rootMargin: '80px' });
  visibilityObserver.observe(stage);
  reduceMotion.addEventListener('change', updateMotion);
  connection?.addEventListener('change', updateMotion);
  window.addEventListener('holiday-motion-change', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault(); contextLost = true; cancelAnimationFrame(frame);
    stage.querySelector('.world-fallback').hidden = false; canvas.hidden = true; controls.hidden = true;
    stage.dataset.state = 'fallback';
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false; canvas.hidden = false; controls.hidden = false;
    resize(); stage.querySelector('.world-fallback').hidden = true; stage.dataset.state = 'ready'; updateMotion();
  });

  // Compile the shaders off the main thread where the browser allows it, then draw the first frame.
  await breathe();
  if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  await breathe();
  if (destroyed) return;
  stage.append(canvas);
  ready = true;
  resize();
  stage.querySelector('.world-fallback').hidden = true;
  controls.hidden = false;
  stage.dataset.state = 'ready';
  updateMotion();

  function dispose(event) {
    if (event.persisted) return;
    destroyed = true; cancelAnimationFrame(frame);
    resizeObserver.disconnect(); visibilityObserver.disconnect();
    reduceMotion.removeEventListener('change', updateMotion);
    connection?.removeEventListener('change', updateMotion);
    window.removeEventListener('holiday-motion-change', updateMotion);
    document.removeEventListener('visibilitychange', updateMotion);
    const geometries = new Set(), materials = new Set();
    scene.traverse(object => {
      if (object.geometry) geometries.add(object.geometry);
      if (object.material) for (const material of [].concat(object.material)) materials.add(material);
      if (object.isInstancedMesh) object.dispose();
    });
    for (const geometry of geometries) geometry.dispose();
    for (const material of materials) material.dispose();
    for (const texture of models.textures) texture.dispose();
    snowTexture.dispose(); glowTexture.dispose(); environmentMap.dispose(); renderer.dispose();
  }
  window.addEventListener('pagehide', dispose);
  window.addEventListener('pageshow', event => { if (event.persisted) updateMotion(); });
}
