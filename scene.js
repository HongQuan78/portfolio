/* Original HQ monogram, built from procedural geometry. Three.js (MIT). */
import * as THREE from 'three';

const el = document.querySelector('#scene-canvas');
const visual = document.querySelector('#studio-visual');
const toggle = document.querySelector('#motion-toggle');
const hint = document.querySelector('#scene-hint');
if (el && visual) init().catch(() => { hint.textContent = 'HQ · 3D monogram'; });

async function init(){
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, visible = true, frame = 0, last = 0, start = performance.now();
  const renderer = new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.4;
  renderer.domElement.setAttribute('aria-hidden','true');
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35,1,.1,60);
  camera.position.set(0,0.25,10.3);
  camera.lookAt(0,0,0);
  scene.add(new THREE.HemisphereLight(0xd9edff,0x142855,2.5));
  const key = new THREE.DirectionalLight(0xffffff,4);key.position.set(-3,5,7);scene.add(key);
  const rim = new THREE.DirectionalLight(0x46aaff,4.3);rim.position.set(4,1,-4);scene.add(rim);
  const fill = new THREE.PointLight(0x78bfff,10,16);fill.position.set(0,-3,4);scene.add(fill);
  const group = new THREE.Group();scene.add(group);
  const white = new THREE.MeshPhysicalMaterial({color:0xcde5ff,metalness:.27,roughness:.22,clearcoat:1,clearcoatRoughness:.18});
  const blue = new THREE.MeshPhysicalMaterial({color:0x2178ee,metalness:.3,roughness:.22,clearcoat:1,clearcoatRoughness:.15});
  function box(w,h,d,material,x,y,z,rotation=0){
    const r=.075; const sh=new THREE.Shape();const x0=-w/2,y0=-h/2;
    sh.moveTo(x0+r,y0);sh.lineTo(x0+w-r,y0);sh.quadraticCurveTo(x0+w,y0,x0+w,y0+r);sh.lineTo(x0+w,y0+h-r);sh.quadraticCurveTo(x0+w,y0+h,x0+w-r,y0+h);sh.lineTo(x0+r,y0+h);sh.quadraticCurveTo(x0,y0+h,x0,y0+h-r);sh.lineTo(x0,y0+r);sh.quadraticCurveTo(x0,y0,x0+r,y0);
    const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.035,curveSegments:8});geo.translate(0,0,-d/2);
    const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,z);mesh.rotation.z=rotation;group.add(mesh);
  }
  box(.34,1.64,.46,white,-1.38,0,0);
  box(.34,1.64,.46,white,-.38,0,0);
  box(.92,.31,.46,white,-.88,0,0);
  const q=new THREE.Mesh(new THREE.TorusGeometry(.70,.205,28,96),blue);q.position.set(.89,0,0);q.scale.z=1.28;group.add(q);
  box(.28,.65,.47,blue,1.37,-.51,.04,Math.PI/4);
  const dot=new THREE.Mesh(new THREE.SphereGeometry(.16,24,16),white);dot.position.set(1.95,-.78,.02);group.add(dot);
  const rings=new THREE.Group();scene.add(rings);
  const lineMaterial=new THREE.MeshBasicMaterial({color:0x588fd4,transparent:true,opacity:.36});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.4,.011,8,120),lineMaterial);ring.rotation.set(.76,.32,.35);rings.add(ring);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(2.76,.008,6,120),lineMaterial.clone());ring2.material.opacity=.23;ring2.rotation.set(1.12,.18,-.67);rings.add(ring2);
  const orbitDots=new THREE.Group();rings.add(orbitDots);
  for(let i=0;i<5;i++){const n=new THREE.Mesh(new THREE.SphereGeometry(i===0?.065:.028,12,8),new THREE.MeshBasicMaterial({color:i===0?0xa6d9ff:0x4d91e5}));const a=i*1.256;n.position.set(Math.cos(a)*2.4,Math.sin(a)*2.4,0);orbitDots.add(n)}
  orbitDots.rotation.copy(ring.rotation);
  const target=new THREE.Vector2(.1,-.12),rotation=new THREE.Vector2(.1,-.12);
  function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w/h<1?12.5:10.3;camera.updateProjectionMatrix();draw(performance.now(),true)}
  function draw(now,force=false){if(!force && now-last<30)return;last=now;const t=paused?0:(now-start)*.001;rotation.lerp(target,.055);group.rotation.x=rotation.x+.055*Math.sin(t*.6);group.rotation.y=rotation.y+.11*Math.sin(t*.72);group.rotation.z=-.045;group.position.y=paused?0:Math.sin(t*.8)*.085;rings.rotation.y=paused?.13:t*.10;renderer.render(scene,camera)}
  function loop(now){frame=0;if(!visible||paused||document.hidden)return;draw(now);frame=requestAnimationFrame(loop)}
  function restart(){if(frame)cancelAnimationFrame(frame);frame=0;if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(loop);else draw(performance.now(),true)}
  visual.addEventListener('pointermove',e=>{if(paused)return;const r=visual.getBoundingClientRect();target.set(Math.max(-.4,Math.min(.4,(.5-(e.clientY-r.top)/r.height)*.7)),Math.max(-.5,Math.min(.5,((e.clientX-r.left)/r.width-.5)*.95)));});
  visual.addEventListener('pointerleave',()=>target.set(.1,-.12));
  toggle.hidden=false;toggle.textContent=paused?'Play motion':'Pause motion';toggle.setAttribute('aria-pressed',String(paused));
  toggle.addEventListener('click',()=>{paused=!paused;toggle.textContent=paused?'Play motion':'Pause motion';toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',paused?'Play 3D motion':'Pause 3D motion');restart()});
  reduced.addEventListener('change',e=>{paused=e.matches;toggle.textContent=paused?'Play motion':'Pause motion';toggle.setAttribute('aria-pressed',String(paused));restart()});
  if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;restart()},{threshold:.02}).observe(visual);
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(el);else addEventListener('resize',resize);
  document.addEventListener('visibilitychange',restart);
  renderer.domElement.addEventListener('webglcontextlost',()=>{visible=false;restart();visual.classList.remove('scene-ready');toggle.hidden=true;hint.textContent='HQ · 3D monogram'});
  resize();visual.classList.add('scene-ready');restart();
}
