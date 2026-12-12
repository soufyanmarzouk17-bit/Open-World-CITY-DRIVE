import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const $=s=>document.querySelector(s);
const menu=$('#menu'),garage=$('#garage'),hud=$('#hud'),loading=$('#loading');
const scene=new THREE.Scene();scene.background=new THREE.Color(0xaec9dc);scene.fog=new THREE.Fog(0xaec9dc,230,720);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,900);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8f3ff,0x4c5748,2.0));
const sun=new THREE.DirectionalLight(0xffe2bf,2.1);sun.position.set(-100,150,80);scene.add(sun);
const mat=(c,r=.82,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const asphalt=mat(0x30363b),sidewalk=mat(0x999b96),line=mat(0xe4d7a0),green=mat(0x526a4e),glass=mat(0x172a38,.22,.35),rubber=mat(0x101215,.95),chrome=mat(0x9da6ad,.25,.8);
function box(w,h,d,m,x,y,z,parent=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o}
function cylinder(rt,rb,h,m,x,y,z,parent=scene,seg=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);o.position.set(x,y,z);parent.add(o);return o}
box(1000,.25,1000,green,0,-.25,0);
const BLOCK=100,ROAD=25,obstacles=[];
for(let i=-5;i<=5;i++){
 const p=i*BLOCK;
 box(ROAD,.13,1000,asphalt,p,-.02,0);box(1000,.13,ROAD,asphalt,0,-.02,p);
 for(const side of [-1,1]){box(4,.18,1000,sidewalk,p+side*14.7,.04,0);box(1000,.18,4,sidewalk,0,.04,p+side*14.7);box(.28,.25,1000,mat(0xc4b7a0),p+side*12.65,.02,0);box(1000,.25,.28,mat(0xc4b7a0),0,.02,p+side*12.65)}
 for(let t=-490;t<500;t+=13){box(.16,.025,5,line,p,.08,t);box(5,.025,.16,line,t,.08,p)}
}
const facade=[0x777e83,0x9b9186,0x536b7b,0x879496,0xb3a18a,0x59616a,0x6c727b,0xa77c62,0x718b80].map(c=>mat(c,.72,.08));
const windowM=mat(0x263f50,.25,.3),litWindow=mat(0x9c9a78,.45,.1);
let seed=2417;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const windowInstances=new THREE.InstancedMesh(new THREE.BoxGeometry(2.8,1.75,.14),windowM,100000);const windowDummy=new THREE.Object3D();let windowCount=0;
for(let gx=-5;gx<5;gx++)for(let gz=-5;gz<5;gz++){
 const x=gx*BLOCK+BLOCK/2,z=gz*BLOCK+BLOCK/2,w=54+rnd()*18,d=54+rnd()*18,h=18+rnd()*72;
 const bm=facade[Math.floor(rnd()*facade.length)];box(w,h,d,bm,x,h/2,z);
 obstacles.push({x,z,hw:w/2+2,hd:d/2+2});
 const floors=Math.floor(h/4.2),cols=Math.floor(w/7);
 for(let f=1;f<floors;f++)for(let c=0;c<cols;c++){
  const wx=x-w/2+4+c*7,wy=f*4.2,wz=z+d/2+.08;
  for(const face of [0,Math.PI,Math.PI/2,-Math.PI/2]){windowDummy.position.set(face===Math.PI/2?x+w/2+.08:face===-Math.PI/2?x-w/2-.08:wx,wy,face===0?wz:face===Math.PI?z-d/2-.08:z-d/2+4+c*7);windowDummy.rotation.set(0,face,0);windowDummy.scale.set(1,1,1);windowDummy.updateMatrix();windowInstances.setMatrixAt(windowCount++,windowDummy.matrix)}
 }
 box(w+1,.6,d+1,mat(0x4a5053),x,.35,z);
}
// Roadside palms, planters and street lamps.
windowInstances.count=windowCount;windowInstances.instanceMatrix.needsUpdate=true;scene.add(windowInstances);
function tree(x,z){const g=new THREE.Group();cylinder(.24,.34,2.5,mat(0x70513a),0,1.25,0,g,7);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.65,7,6),mat(0x3e6946));crown.position.y=3.1;g.add(crown);g.position.set(x,0,z);scene.add(g)}
function lamp(x,z){cylinder(.09,.12,6,mat(0x30363a),x,3,z,scene,8);box(.12,.12,2,mat(0x30363a),x,5.8,z+1);box(.55,.15,.5,mat(0xe9dfbd),x,5.7,z+1.8)}
for(let p=-450;p<=450;p+=50){if(Math.abs(p%100)===50){tree(p,-17);tree(p,17);tree(-17,p);tree(17,p)}if(p%100===0){lamp(p+10,-20);lamp(p-10,20)}}
// Player car: licensed Mercedes-Benz 190E 2.5-16 Evolution II body and matching animated wheels.
const car=new THREE.Group();scene.add(car);
let saved={};try{saved=JSON.parse(localStorage.getItem('thander-save')||'{}')}catch{}
let chosenPaint=saved.paint||'#b52b34';
const paintMaterials=[];
function applyPaint(color){chosenPaint=color||'#b52b34';for(const m of paintMaterials)m.color.set(chosenPaint)}
const wheels=[];
let plateTexture,plateText,plateMesh;
const gltfLoader=new GLTFLoader();
let carLoadError='';
const loadGLB=url=>new Promise((resolve,reject)=>gltfLoader.load(url,resolve,undefined,error=>{const detail=error?.message||error?.target?.statusText||error?.target?.status||'request failed';reject(new Error(url+' · '+detail))}));
const carReadyPromise=Promise.all([
 loadGLB('./assets/mercedes-190e.glb'),
 loadGLB('./assets/mercedes-190e-wheel.glb')
]).then(([bodyAsset,wheelAsset])=>{
 const body=bodyAsset.scene;
 body.traverse(object=>{
  if(!object.isMesh)return;
  object.castShadow=true;object.receiveShadow=true;
  const materials=Array.isArray(object.material)?object.material:[object.material];
  for(const material of materials){
   if(material.map)material.map.colorSpace=THREE.SRGBColorSpace;
   const name=(material.name||'').toLowerCase();
   if(name==='body'){material.color.set(chosenPaint);material.metalness=.36;material.roughness=.28;paintMaterials.push(material)}
   if(name==='glass'){material.roughness=.16;material.metalness=.12}
  }
 });
 car.add(body);
 // Source model is authored in metres: +Z is the bonnet, +Y is up, wheelbase 2.672 m.
 for(const z of [1.229,-1.443])for(const x of [-.733,.733]){
  const wheel=new THREE.Group();wheel.position.set(x,.3146,z);car.add(wheel);
  const rollingWheel=wheelAsset.scene.clone(true);rollingWheel.scale.set(.28,.385,.385);wheel.add(rollingWheel);
  wheels.push(wheel);
 }
 // Editable branded plate, mounted on the rear boot.
 const plateBack=new THREE.Mesh(new THREE.BoxGeometry(.58,.15,.025),mat(0xf0f0e7,.4));
 plateBack.position.set(0,.79,-2.055);car.add(plateBack);
 const plateCanvas=document.createElement('canvas');plateCanvas.width=512;plateCanvas.height=128;
 plateText=plateCanvas.getContext('2d');plateText.fillStyle='#f1f0e9';plateText.fillRect(0,0,512,128);
 plateTexture=new THREE.CanvasTexture(plateCanvas);plateTexture.colorSpace=THREE.SRGBColorSpace;
 plateMesh=new THREE.Mesh(new THREE.PlaneGeometry(.55,.12),new THREE.MeshBasicMaterial({map:plateTexture,side:THREE.DoubleSide}));
 plateMesh.position.set(0,.79,-2.071);plateMesh.rotation.y=Math.PI;car.add(plateMesh);updatePlate(plate);
 return true;
}).catch(error=>{carLoadError=error?.message||String(error);console.error('Mercedes 190E model failed to load',error);return false});
// Traffic cars with simple lane-following AI.
const traffic=[];const trafficColors=[0xb7bec5,0x9b2927,0x263c58,0xc4a45e,0x33383e];
function makeTraffic(i){const g=new THREE.Group();const m=mat(trafficColors[i%trafficColors.length],.32,.5);box(1.8,.52,3.7,m,0,.75,0,g);box(1.45,.58,1.65,glass,0,1.28,-.15,g);for(const x of [-.95,.95])for(const z of [-1.15,1.15]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,12),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.38,z);g.add(w)}scene.add(g);const laneX=(i%2?5:-5);g.position.set(laneX,0,-390+i*92);traffic.push({group:g,speed:7+i%4*1.5,dir:i%3===0?-1:1,laneX})}
for(let i=0;i<9;i++)makeTraffic(i);$('#trafficCount').textContent=String(traffic.length).padStart(2,'0');
// Pedestrians: low-poly figures walking along sidewalks.
const pedestrians=[];const skin=[0xc58e68,0x8d6048,0xe0b38c].map(c=>mat(c));
function makePed(i){const g=new THREE.Group();const shirt=mat([0x354e70,0x6c3d3d,0x596b50,0xb7b0a2][i%4]);cylinder(.22,.28,.85,shirt,0,1.15,0,g,7);const head=new THREE.Mesh(new THREE.SphereGeometry(.19,8,7),skin[i%3]);head.position.y=1.72;g.add(head);const leg=mat(0x252b32);for(const x of [-.12,.12])cylinder(.075,.09,.7,leg,x,.42,0,g,6);g.position.set(i%2?15:-15,0,-360+i*85);scene.add(g);pedestrians.push({group:g,phase:i*.7,baseZ:g.position.z})}
for(let i=0;i<8;i++)makePed(i);
const keys={};let velocity=0,steer=0,started=false,starting=false,thirdPerson=true,plate=(saved.plate||'THANDER STATUS').slice(0,16),impactTimer=0;
let audio=null,soundOn=true;
function initSound(){
 if(audio){audio.ctx.resume();return}
 const ctx=new(window.AudioContext||window.webkitAudioContext)(),master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);
 const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=520;low.connect(master);
 const engineA=ctx.createOscillator(),engineB=ctx.createOscillator(),engineSub=ctx.createOscillator(),eg=ctx.createGain();
 engineA.type='sawtooth';engineB.type='sawtooth';engineSub.type='sine';engineA.frequency.value=48;engineB.frequency.value=96;engineSub.frequency.value=24;eg.gain.value=.22;engineA.connect(eg);engineB.connect(eg);engineSub.connect(eg);eg.connect(low);engineA.start();engineB.start();engineSub.start();
 const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.45;
 const noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;
 const cf=ctx.createBiquadFilter();cf.type='lowpass';cf.frequency.value=680;const cg=ctx.createGain();cg.gain.value=.04;noise.connect(cf).connect(cg).connect(master);
 const rf=ctx.createBiquadFilter();rf.type='bandpass';rf.frequency.value=240;rf.Q.value=.45;const rg=ctx.createGain();rg.gain.value=.001;noise.connect(rf).connect(rg).connect(master);
 const tf=ctx.createBiquadFilter();tf.type='bandpass';tf.frequency.value=330;tf.Q.value=.7;const tg=ctx.createGain();tg.gain.value=.001;const pan=ctx.createStereoPanner();noise.connect(tf).connect(tg).connect(pan).connect(master);noise.start();
 audio={ctx,master,engineA,engineB,engineSub,eg,rg,tg,pan,noise};
}
function playHorn(){if(!audio||!soundOn)return;const {ctx,master}=audio,g=ctx.createGain(),f=ctx.createBiquadFilter();g.gain.setValueAtTime(.16,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.5);f.type='lowpass';f.frequency.value=950;f.connect(g).connect(master);for(const hz of [392,494]){const o=ctx.createOscillator();o.type='square';o.frequency.value=hz;o.connect(f);o.start();o.stop(ctx.currentTime+.53)}}
function playImpact(){if(!audio||!soundOn)return;const {ctx,master}=audio,b=ctx.createBuffer(1,ctx.sampleRate*.2,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=b;f.type='lowpass';f.frequency.value=500;g.gain.value=.3;src.connect(f).connect(g).connect(master);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.2);src.start()}
function updateSound(forward,braking){
 if(!audio)return;const {ctx,engineA,engineB,engineSub,eg,rg,tg,pan}=audio,rpm=36+Math.abs(velocity)*2.4+(forward?22:0);
 engineA.frequency.setTargetAtTime(rpm,ctx.currentTime,.05);engineB.frequency.setTargetAtTime(rpm*2.01,ctx.currentTime,.06);engineSub.frequency.setTargetAtTime(rpm*.5,ctx.currentTime,.06);
 eg.gain.setTargetAtTime(soundOn?.17:0,ctx.currentTime,.08);rg.gain.setTargetAtTime(soundOn?Math.min(.12,.006+Math.abs(velocity)*.0017)+(braking?.025:0):0,ctx.currentTime,.1);
 let nearest=null,dist=180;for(const t of traffic){const d=car.position.distanceTo(t.group.position);if(d<dist){dist=d;nearest=t}}
 tg.gain.setTargetAtTime(soundOn&&nearest?Math.max(.001,(1-dist/180)**2*.06):0,ctx.currentTime,.16);
 if(nearest){const rel=nearest.group.position.clone().sub(car.position).applyAxisAngle(new THREE.Vector3(0,1,0),-car.rotation.y);pan.pan.setTargetAtTime(THREE.MathUtils.clamp(rel.x/35,-1,1),ctx.currentTime,.12)}
 audio.master.gain.setTargetAtTime(soundOn?.5:0,ctx.currentTime,.08)
}
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyC'&&!e.repeat)thirdPerson=!thirdPerson;if(e.code==='KeyH'&&!e.repeat)playHorn();if(e.code==='KeyM'&&!e.repeat)soundOn=!soundOn});
addEventListener('keyup',e=>keys[e.code]=false);document.querySelectorAll('.touch-controls button').forEach(b=>{const code=b.dataset.key;const down=e=>{e.preventDefault();keys[code]=true};const up=e=>{e.preventDefault();keys[code]=false};b.addEventListener('pointerdown',e=>{down(e);if(code==='KeyH')playHorn()});['pointerup','pointercancel','pointerleave'].forEach(evt=>b.addEventListener(evt,up))});
function updatePlate(text){plate=(text||'THANDER STATUS').trim().slice(0,16);if(plateText){plateText.clearRect(0,0,512,128);plateText.fillStyle='#f1f0e9';plateText.fillRect(0,0,512,128);plateText.fillStyle='#101820';plateText.font='bold 46px Arial';plateText.textAlign='center';plateText.textBaseline='middle';plateText.fillText(plate.toUpperCase(),256,66);plateTexture.needsUpdate=true}$('#plateDisplay').textContent=plate.toUpperCase()}
function start(){if(started||starting)return;starting=true;initSound();menu.classList.add('hidden');garage.classList.add('hidden');loading.textContent='LOADING MERCEDES 190E…';loading.classList.remove('hidden');carReadyPromise.then(ok=>{starting=false;if(!ok){$('#modelError').textContent='Mercedes model error: '+carLoadError.slice(0,150);$('#modelError').classList.remove('hidden');setTimeout(()=>{loading.classList.add('hidden');menu.classList.remove('hidden')},2200);return}loading.classList.add('hidden');hud.classList.remove('hidden');started=true})}
$('#playBtn').onclick=start;$('#garageBtn').onclick=()=>garage.classList.remove('hidden');$('#closeGarage').onclick=()=>garage.classList.add('hidden');
$('#saveGarage').onclick=()=>{updatePlate($('#plateInput').value);applyPaint($('#paint').value);localStorage.setItem('thander-save',JSON.stringify({plate,paint:chosenPaint}));garage.classList.add('hidden')};
$('#backBtn').onclick=()=>{started=false;hud.classList.add('hidden');menu.classList.remove('hidden');velocity=0;if(audio){audio.eg.gain.setTargetAtTime(.03,audio.ctx.currentTime,.15);audio.rg.gain.setTargetAtTime(0,audio.ctx.currentTime,.1);audio.tg.gain.setTargetAtTime(0,audio.ctx.currentTime,.1)}};
updatePlate(plate);$('#plateInput').value=plate;if(saved.paint){applyPaint(saved.paint);$('#paint').value=saved.paint}car.position.set(0,0,8);
const minimap=$('#minimap'),mctx=minimap.getContext('2d');
function drawMap(){mctx.clearRect(0,0,150,150);mctx.fillStyle='#18232b';mctx.fillRect(0,0,150,150);mctx.strokeStyle='#68737a';mctx.lineWidth=7;for(let i=0;i<150;i+=30){mctx.beginPath();mctx.moveTo(i,0);mctx.lineTo(i,150);mctx.stroke();mctx.beginPath();mctx.moveTo(0,i);mctx.lineTo(150,i);mctx.stroke()}mctx.fillStyle='#ed574c';mctx.beginPath();mctx.arc(75,75,5,0,Math.PI*2);mctx.fill();mctx.strokeStyle='#fff';mctx.beginPath();mctx.moveTo(75,75);mctx.lineTo(75+Math.sin(car.rotation.y)*17,75-Math.cos(car.rotation.y)*17);mctx.stroke()}
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(started){
  const forward=keys.KeyW||keys.ArrowUp,reverse=keys.KeyS||keys.ArrowDown,left=keys.KeyA||keys.ArrowLeft,right=keys.KeyD||keys.ArrowRight;
  velocity+=forward?14*dt:0;velocity-=reverse?18*dt:0;velocity*=Math.pow(keys.Space?.90:.992,dt*60);velocity=THREE.MathUtils.clamp(velocity,-13,48);
  steer=THREE.MathUtils.damp(steer,(right?1:0)-(left?1:0),5.5,dt);
  const old=car.position.clone();car.rotation.y+=steer*velocity*.024*dt;car.position.x+=Math.sin(car.rotation.y)*velocity*dt;car.position.z+=Math.cos(car.rotation.y)*velocity*dt;
  // Keep the player inside the district and stop against building footprints.
  let hit= Math.abs(car.position.x)>485||Math.abs(car.position.z)>485;
  for(const o of obstacles){if(Math.abs(car.position.x-o.x)<o.hw+1.25&&Math.abs(car.position.z-o.z)<o.hd+2.55){hit=true;break}}
  for(const t of traffic){if(car.position.distanceTo(t.group.position)<3.35){hit=true;t.speed=Math.max(2,t.speed-2);break}}
  if(hit){car.position.copy(old);velocity*=-.18;impactTimer=.65;$('#impact').classList.remove('hidden');playImpact()}
  if(impactTimer>0){impactTimer-=dt;if(impactTimer<=0)$('#impact').classList.add('hidden')}
  traffic.forEach(t=>{t.group.position.z+=t.speed*t.dir*dt;if(t.group.position.z>490)t.group.position.z=-490;if(t.group.position.z< -490)t.group.position.z=490});
  pedestrians.forEach(p=>{p.group.position.z=p.baseZ+Math.sin(clock.elapsedTime*.45+p.phase)*2;p.group.rotation.y=Math.sin(clock.elapsedTime*.45+p.phase)*.18});
  wheels.forEach((w,i)=>{w.rotation.x+=velocity*dt*2.2;if(i<2)w.rotation.y=steer*.32;else w.rotation.y=0});
  const target=car.position.clone().add(new THREE.Vector3(0,1.15,0));
  if(thirdPerson){const offset=new THREE.Vector3(0,4.15,-9.2).applyAxisAngle(new THREE.Vector3(0,1,0),car.rotation.y).add(car.position);camera.position.lerp(offset,1-Math.pow(.001,dt));camera.lookAt(target)}
  else{const cockpit=new THREE.Vector3(0,1.58,.48).applyAxisAngle(new THREE.Vector3(0,1,0),car.rotation.y).add(car.position);camera.position.copy(cockpit);camera.lookAt(cockpit.clone().add(new THREE.Vector3(Math.sin(car.rotation.y),-.03,Math.cos(car.rotation.y)).multiplyScalar(18)))}
  $('#speed').textContent=String(Math.round(Math.abs(velocity)*3.6)).padStart(3,'0');$('#gear').textContent=velocity<-.25?'R':velocity<.25?'N':'D';updateSound(forward,keys.Space);drawMap();
 }else{camera.position.set(0,60,125);camera.lookAt(0,0,0)}
 renderer.render(scene,camera)
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
