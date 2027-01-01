/* Lightweight, original interactive constellation background. Three.js (MIT). */
import * as THREE from 'three';

const mount = document.querySelector('#intro-background');
const intro = document.querySelector('#about');
const toggle = document.querySelector('#motion-toggle');
if(mount && intro && toggle) init().catch(()=>{mount.replaceChildren();toggle.hidden=true});

async function init(){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduced.matches,visible=true,frame=0,last=0,width=1,height=1,aspect=1,clock=0;
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));
  renderer.setClearColor(0xffffff,0);
  renderer.domElement.setAttribute('aria-hidden','true');
  mount.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-5,5,3,-3,.1,40);
  camera.position.z=12;
  const N=66,positions=new Float32Array(N*3),base=[],sizes=new Float32Array(N),opacity=new Float32Array(N);
  let seed=7826;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<N;i++){
    const x=random(),y=random(),z=(random()-.5)*1.2;
    base.push({x,y,z,phase:random()*Math.PI*2,speed:.28+random()*.35});
    sizes[i]=2.8+random()*4.2;opacity[i]=.19+random()*.30;
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.BufferAttribute(positions,3));
  geom.setAttribute('aSize',new THREE.BufferAttribute(sizes,1));
  geom.setAttribute('aOpacity',new THREE.BufferAttribute(opacity,1));
  const mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{pixelRatio:{value:renderer.getPixelRatio()}},
    vertexShader:`attribute float aSize;attribute float aOpacity;varying float vOpacity;uniform float pixelRatio;void main(){vOpacity=aOpacity;gl_PointSize=aSize*pixelRatio;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float vOpacity;void main(){float d=length(gl_PointCoord-vec2(.5));float a=(1.-smoothstep(.30,.49,d))*vOpacity;gl_FragColor=vec4(.19,.46,.90,a);}`
  });
  const dots=new THREE.Points(geom,mat);dots.frustumCulled=false;scene.add(dots);
  const maxLines=N*11,linePos=new Float32Array(maxLines*6),lineCol=new Float32Array(maxLines*8);
  const lg=new THREE.BufferGeometry();
  lg.setAttribute('position',new THREE.BufferAttribute(linePos,3));
  lg.setAttribute('aColor',new THREE.BufferAttribute(lineCol,4));
  const lm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec4 aColor;varying vec4 vColor;void main(){vColor=aColor;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec4 vColor;void main(){gl_FragColor=vColor;}`});
  const lines=new THREE.LineSegments(lg,lm);lines.frustumCulled=false;scene.add(lines);
  const pointer=new THREE.Vector2(100,100),target=new THREE.Vector2(100,100);
  let active=false,pulse={x:0,y:0,time:-10};
  function update(t){
    pointer.lerp(target,.11);
    for(let i=0;i<N;i++){
      const b=base[i];let x=(b.x-.5)*aspect*9.8+Math.sin(t*b.speed+b.phase)*.27;
      let y=(.5-b.y)*5.8+Math.cos(t*b.speed*.76+b.phase)*.22;
      if(active){const dx=x-pointer.x,dy=y-pointer.y,d=Math.hypot(dx,dy);if(d<1.15&&d>.001){const push=(1-d/1.15)*.43;x+=dx/d*push;y+=dy/d*push;}}
      const age=t-pulse.time;if(age>=0&&age<1.05){const dx=x-pulse.x,dy=y-pulse.y,d=Math.hypot(dx,dy);if(d>.001){const ring=Math.exp(-Math.pow((d-age*3.1)*3.8,2))*(1-age/1.05)*.24;x+=dx/d*ring;y+=dy/d*ring;}}
      positions[i*3]=x;positions[i*3+1]=y;positions[i*3+2]=b.z;
    }
    geom.attributes.position.needsUpdate=true;
    const activeCount=aspect<.85?32:N;geom.setDrawRange(0,activeCount);
    let count=0;const limit=aspect>1.5?1.25:aspect<.85?.77:1.05;
    for(let i=0;i<activeCount;i++)for(let j=i+1;j<activeCount;j++){
      const a=i*3,b=j*3,d=Math.hypot(positions[a]-positions[b],positions[a+1]-positions[b+1]);
      if(d>limit||count>=maxLines)continue;
      const alpha=.14*(1-d/limit);
      for(let k=0;k<3;k++){linePos[count*6+k]=positions[a+k];linePos[count*6+3+k]=positions[b+k]}
      for(let k=0;k<2;k++){const p=count*8+k*4;lineCol[p]=.22;lineCol[p+1]=.49;lineCol[p+2]=.9;lineCol[p+3]=alpha}
      count++;
    }
    lg.setDrawRange(0,count*2);lg.attributes.position.needsUpdate=true;lg.attributes.aColor.needsUpdate=true;
    renderer.render(scene,camera);
  }
  function resize(){width=mount.clientWidth;height=mount.clientHeight;if(!width||!height)return;aspect=width/height;camera.left=-3*aspect;camera.right=3*aspect;camera.top=3;camera.bottom=-3;camera.updateProjectionMatrix();renderer.setSize(width,height,false);update(clock);}
  function step(now){frame=0;if(paused||!visible||document.hidden)return;if(!last||now-last>=33){clock+=last?Math.min((now-last)/1000,.08):0;last=now;update(clock)}frame=requestAnimationFrame(step)}
  function restart(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(step);else update(clock)}
  function updatePointer(e){const r=mount.getBoundingClientRect();target.set(((e.clientX-r.left)/r.width-.5)*6*aspect,(.5-(e.clientY-r.top)/r.height)*6);if(!active)pointer.copy(target);active=true}
  intro.addEventListener('pointermove',e=>{if(!paused)updatePointer(e)},{passive:true});
  intro.addEventListener('pointerleave',()=>{active=false;target.set(100,100)},{passive:true});
  intro.addEventListener('pointerdown',e=>{if(paused||e.target.closest('a,button'))return;updatePointer(e);pulse={x:target.x,y:target.y,time:clock}},{passive:true});
  function setToggle(){toggle.textContent=paused?'Play background':'Pause background';toggle.setAttribute('aria-pressed',String(paused))}
  toggle.hidden=false;setToggle();toggle.addEventListener('click',()=>{paused=!paused;setToggle();restart()});
  reduced.addEventListener('change',e=>{paused=e.matches;setToggle();restart()});
  if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;restart()},{threshold:.02}).observe(intro);
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(mount);else addEventListener('resize',resize);
  document.addEventListener('visibilitychange',restart);
  renderer.domElement.addEventListener('webglcontextlost',()=>{visible=false;restart();mount.replaceChildren();toggle.hidden=true});
  resize();intro.classList.add('background-ready');restart();
}
