// 3D 诗境地图：three.js 低多边形渲染（零素材，全几何体+顶点色）
// WebGL 不可用时由 map.js 回退到 DOM 竖排地图
import * as THREE from '../vendor/three.module.min.js';

const REGION3D = {
  w1: { sky:'#CFEBDF', fog:'#DFF0E9', ground:'#8FC2A9', path:'#FFF7E8', treeA:'#2E8B57', treeB:'#52A875', label:'#177E6B' },
  w2: { sky:'#CBDFEF', fog:'#DCE9F5', ground:'#8FB3CF', path:'#F3F8FD', treeA:'#3E7CA6', treeB:'#5C99C2', label:'#2C6E9E' },
  w3: { sky:'#F6DFC8', fog:'#F8EBD9', ground:'#D9A876', path:'#FFF6E8', treeA:'#C77B3F', treeB:'#D99A5E', label:'#B26A2C' },
  w4: { sky:'#F6E7C6', fog:'#FAF0DC', ground:'#D9B76B', path:'#FFFBEF', treeA:'#C9A04B', treeB:'#DBBB6F', label:'#A8842E' },
};
export function regionKey(day){ return day<=7?'w1':day<=14?'w2':day<=21?'w3':'w4'; }

let live = null;
let sharedRenderer = null;

export function webglOK(){
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch(e){ return false; }
}

function labelSprite(text, sub, color){
  const cv = document.createElement('canvas');
  cv.width = 320; cv.height = 150;
  const ctx = cv.getContext('2d');
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Microsoft YaHei", sans-serif';
  ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.95)';
  ctx.strokeText(text, 160, 62);
  ctx.fillStyle = color; ctx.fillText(text, 160, 62);
  ctx.font = '30px "Microsoft YaHei", sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeText(sub, 160, 116);
  ctx.fillStyle = 'rgba(70,90,80,.95)'; ctx.fillText(sub, 160, 116);
  const tex = new THREE.CanvasTexture(cv);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(3.4, 1.6, 1);
  return sp;
}

function meeple(color){
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.5, 4, 10), new THREE.MeshLambertMaterial({ color }));
  body.position.y = 0.55;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), new THREE.MeshLambertMaterial({ color: '#F5D0A9' }));
  head.position.y = 1.22;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.3, 12), new THREE.MeshLambertMaterial({ color }));
  hat.position.y = 1.45;
  g.add(body, head, hat);
  return g;
}

function tree(color, h){
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, h*0.4, 6), new THREE.MeshLambertMaterial({ color: '#8A6A4A' }));
  trunk.position.y = h*0.2;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(h*0.34, h, 6), new THREE.MeshLambertMaterial({ color, flatShading: true }));
  crown.position.y = h*0.65;
  g.add(trunk, crown);
  return g;
}

export function mountMap3D(container, opts){
  disposeMap3D();
  const region = REGION3D[opts.region] || REGION3D.w1;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(region.sky);
  scene.fog = new THREE.Fog(region.fog, 26, 46);

  const camera = new THREE.PerspectiveCamera(46, container.clientWidth / Math.max(container.clientHeight, 480), 0.1, 120);
  camera.position.set(0, 13.5, 21);
  camera.lookAt(0, 0, -3);

  if(!sharedRenderer){
    sharedRenderer = new THREE.WebGLRenderer({ antialias: true });
    sharedRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }
  const renderer = sharedRenderer;
  renderer.setSize(container.clientWidth, Math.max(container.clientHeight, 480));
  container.appendChild(renderer.domElement);

  // 灯光
  scene.add(new THREE.HemisphereLight(0xffffff, region.ground, 0.95));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.1);
  sun.position.set(-8, 16, 6);
  scene.add(sun);

  // 地面（低多边形圆盘）
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(46, 14),
    new THREE.MeshLambertMaterial({ color: region.ground, flatShading: true })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -10;
  scene.add(ground);

  // 路径：7 站蜿蜒（前→后）
  const pts = [];
  for(let i = 0; i < 7; i++){
    pts.push(new THREE.Vector3((i % 2 ? 1.6 : -1.6) + Math.sin(i * 2.1) * 0.5, 0, 13 - i * 3.8));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 64, 0.34, 8),
    new THREE.MeshLambertMaterial({ color: region.path })
  );
  tube.position.y = 0.12;
  scene.add(tube);

  // 关卡驿站 + 标签
  const nodeMeshes = [];
    opts.lessons.forEach((les, i) => {
    const p = pts[i];
    const done = !!opts.done[i + 1];
    const today = (i + 1) === opts.today;
    const plat = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.55, 0.42, 6),
      new THREE.MeshLambertMaterial({ color: done ? '#BFE3D4' : (today ? '#FFE9B8' : '#E8EFE9'), flatShading: true })
    );
    plat.position.set(p.x, 0.21, p.z);
    plat.userData.d = i + 1;
    nodeMeshes.push(plat);
    scene.add(plat);
    if(today){
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.09, 8, 26), new THREE.MeshBasicMaterial({ color: 0x177E6B }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(p.x, 0.45, p.z);
      ring.userData.pulse = true;
      scene.add(ring);
      nodeMeshes.push(ring);
    }
    const mp = meeple(opts.avatar || '#177E6B');
    mp.position.set(p.x + (today ? 0 : 0.85), 0.42, p.z + (today ? 0.9 : 0));
    if(today) mp.userData.bob = true;
    scene.add(mp);
    const label = labelSprite((done ? '✓ ' : '') + les.t + ' ' + les.emo, (done ? '★'.repeat(opts.stars[i + 1] || 1) + ' · ' : '') + les.grade, region.label);
    label.position.set(p.x, 2.35, p.z);
    label.userData.d = i + 1;
    nodeMeshes.push(label);
    scene.add(label);
    const hit = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.3, 3.2, 8),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.position.set(p.x, 1.5, p.z);
    hit.userData.d = i + 1;
    nodeMeshes.push(hit);
    scene.add(hit);
    if(i === 6){
      const flag = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 4), new THREE.MeshLambertMaterial({ color: '#E67E22', flatShading: true }));
      flag.position.set(p.x, 1.9, p.z);
      scene.add(flag);
    }
  });

  // 树与云（确定性散布）
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for(let i = 0; i < 16; i++){
    const tr = tree(rnd() > 0.5 ? region.treeA : region.treeB, 1.4 + rnd() * 1.6);
    const ang = rnd() * Math.PI * 2;
    const rad = 12 + rnd() * 26;
    tr.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad * 0.7 - 8);
    if(Math.abs(tr.position.x) < 4 && tr.position.z > 6) continue;
    scene.add(tr);
  }
  for(let i = 0; i < 5; i++){
    const cl = new THREE.Mesh(new THREE.SphereGeometry(1.4 + rnd(), 8, 6), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, flatShading: true }));
    cl.position.set(-24 + i * 12 + rnd() * 6, 10 + rnd() * 4, -14 + rnd() * 8);
    cl.scale.y = 0.45;
    cl.userData.drift = true;
    scene.add(cl);
  }

  // 交互
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let lastHover = 0;
  const onMove = e => {
    const now = Date.now();
    if(now - lastHover < 80) return;
    lastHover = now;
    const rect = renderer.domElement.getBoundingClientRect();
    ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(ptr, camera);
    renderer.domElement.style.cursor = ray.intersectObjects(nodeMeshes).length ? 'pointer' : 'default';
  };
  renderer.domElement.addEventListener('pointermove', onMove);
  const onDown = e => {
    const rect = renderer.domElement.getBoundingClientRect();
    ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(nodeMeshes)[0];
    if(hit){
      const d = hit.object.userData.d;
      if(d && opts.onNodeClick) opts.onNodeClick(d);
    }
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  const onResize = () => {
    if(!container.isConnected) return;
    camera.aspect = container.clientWidth / Math.max(container.clientHeight, 480);
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, Math.max(container.clientHeight, 480));
  };
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  let raf = 0;
  const animate = () => {
    raf = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    scene.traverse(o => {
      if(o.userData.pulse){ const s = 1 + Math.sin(t * 2.4) * 0.12; o.scale.set(s, s, s); }
      if(o.userData.bob){ o.position.y = 0.42 + Math.sin(t * 2.2) * 0.12; }
      if(o.userData.drift){ o.position.x += 0.006; if(o.position.x > 30) o.position.x = -30; }
    });
    camera.position.x = Math.sin(t * 0.25) * 0.9;
    camera.lookAt(0, 0, -3);
    renderer.render(scene, camera);
  };
  animate();

  // 诊断钩子（保留无害）：定位点击链路问题用
  window.__map3d = {
    canvas: renderer.domElement,
    project(d){
      const p = pts[d-1].clone(); p.y = 0.5;
      p.project(camera);
      const rect = renderer.domElement.getBoundingClientRect();
      return { x: rect.left + (p.x+1)/2*rect.width, y: rect.top + (1-(p.y+1)/2)*rect.height };
    },
    raycastAt(clientX, clientY){
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(nodeMeshes).map(h => ({ d: h.object.userData.d, dist: Math.round(h.distance*100)/100 }));
      return hits;
    }
  };

  live = {
    dispose(){
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      if(renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
      scene.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material){ (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if(m.map) m.map.dispose(); m.dispose(); }); } });
      live = null;
    }
  };
  return live;
}

export function disposeMap3D(){ if(live){ live.dispose(); live = null; } }
export function hasLive3D(){ return !!live; }
