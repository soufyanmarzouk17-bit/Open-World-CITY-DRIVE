import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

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
for(let p=-450;p<=450;p+=50){tree(p,-17);tree(p,17);if(p%100===0){lamp(p+10,-20);lamp(p-10,20)}}
for(let p=-450;p<=450;p+=50){tree(-17,p);tree(17,p)}
// Main player sports coupe, facing +Z.
const car=new THREE.Group();scene.add(car);
const bodyMat=new THREE.MeshStandardMaterial({color:0x10141b,metalness:.78,roughness:.24});
const trim=mat(0x090d12,.35,.65),headLamp=new THREE.MeshStandardMaterial({color:0xe9f2ff,emissive:0x8da9c7,emissiveIntensity:1.1}),tailLamp=new THREE.MeshStandardMaterial({color:0x9e1720,emissive:0x8d1018,emissiveIntensity:1.3});
const shellShape=new THREE.Shape();shellShape.moveTo(-.8,-2.28);shellShape.lineTo(.8,-2.28);shellShape.lineTo(1.04,-1.72);shellShape.lineTo(1.1,1.55);shellShape.lineTo(.92,2.25);shellShape.lineTo(-.92,2.25);shellShape.lineTo(-1.1,1.55);shellShape.lineTo(-1.04,-1.72);shellShape.closePath();
const shellGeo=new THREE.ExtrudeGeometry(shellShape,{depth:.5,steps:1,bevelEnabled:true,bevelSegments:2,bevelSize:.055,bevelThickness:.06});shellGeo.rotateX(Math.PI/2);shellGeo.translate(0,1.31,0);car.add(new THREE.Mesh(shellGeo,bodyMat));
function panel(points,material){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const mesh=new THREE.Mesh(g,material);mesh.material.side=THREE.DoubleSide;car.add(mesh);return mesh}
const windscreen=new THREE.MeshStandardMaterial({color:0x8faab7,roughness:.18,metalness:.35,transparent:true,opacity:.84});
panel([[-.81,1.12,1.02],[.81,1.12,1.02],[.69,1.77,.18],[-.69,1.77,.18]],windscreen);
panel([[-.86,1.13,-1.14],[.86,1.13,-1.14],[.72,1.76,-1.02],[-.72,1.76,-1.02]],windscreen);
for(const side of [-1,1]){panel([[side,1.16,-1.1],[side,1.16,.88],[side*.73,1.75,.16],[side*.73,1.75,-.98]],windscreen);box(.055,.045,1.25,trim,side*1.02,1.05,-.12,car);box(.06,.055,.16,chrome,side*1.04,1.43,-.2,car)}
box(1.45,.13,1.12,bodyMat,0,1.82,-.48,car);box(2.02,.26,1.5,bodyMat,0,1.05,1.58,car);
box(1.48,.2,.09,trim,0,.78,2.29,car);for(let i=0;i<5;i++)box(.035,.17,.1,chrome,-.52+i*.26,.78,2.34,car);
box(2.16,.2,.42,trim,0,.66,2.36,car);box(2.16,.2,.42,trim,0,.66,-2.36,car);box(1.85,.08,.16,chrome,0,.54,2.16,car);
for(const x of [-.76,.76])cylinder(.09,.09,.16,chrome,x,.55,-2.32,car,10).rotation.x=Math.PI/2;
box(1.78,.09,1.35,trim,0,1.95,-1.45,car);
for(const x of [-.79,.79]){box(.54,.12,.075,headLamp,x,1.02,2.34,car);box(.68,.16,.075,tailLamp,x,.99,-2.39,car);box(.12,.13,.55,chrome,x*1.3,1.18,.05,car);const lampGlow=new THREE.PointLight(0xb9d8ff,.55,18);lampGlow.position.set(x,.96,2.28);car.add(lampGlow)}
for(const side of [-1,1]){box(.04,.1,1.1,trim,side*1.09,.72,-.15,car);box(.18,.08,.28,chrome,side*1.06,1.02,-.75,car)}
// Rear spoiler and mirrors.
box(2.0,.08,.34,trim,0,1.85,-2.05,car);for(const x of [-1.25,1.25]){box(.34,.13,.38,bodyMat,x,1.3,.55,car);box(.28,.1,.32,glass,x*1.03,1.34,.58,car)}
// Plate is deliberately branded and editable in the garage.
const plateMaterial=mat(0xf0f0e7,.35);box(1.18,.25,.055,plateMaterial,0,.78,-2.43,car);
const plateText=document.createElement('canvas');plateText.width=512;plateText.height=100;const pctx=plateText.getContext('2d');pctx.fillStyle='#f0f0e7';pctx.fillRect(0,0,512,100);pctx.fillStyle='#101820';pctx.font='bold 49px Arial';pctx.textAlign='center';pctx.textBaseline='middle';pctx.fillText('THANDER STATUS',256,52);
const plateTexture=new THREE.CanvasTexture(plateText);const plateMesh=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.2),new THREE.MeshBasicMaterial({map:plateTexture}));plateMesh.position.set(0,.78,-2.465);plateMesh.rotation.y=Math.PI;car.add(plateMesh);
const wheels=[];
for(const x of [-1.13,1.13])for(const z of [-1.48,1.48]){
 const wheel=new THREE.Group();wheel.position.set(x,.47,z);car.add(wheel);wheels.push(wheel);
 const tire=new THREE.Mesh(new THREE.CylinderGeometry(.44,.44,.34,24),rubber);tire.rotation.z=Math.PI/2;wheel.add(tire);
 const rim=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.36,16),chrome);rim.rotation.z=Math.PI/2;wheel.add(rim);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.38,12),trim);hub.rotation.z=Math.PI/2;wheel.add(hub);
 for(let k=0;k<5;k++){const spoke=box(.12,.065,.31,chrome,0,.17,0,wheel);spoke.rotation.x=k*Math.PI*2/5}
}
// Traffic cars with simple lane-following AI.
const traffic=[];const trafficColors=[0xb7bec5,0x9b2927,0x263c58,0xc4a45e,0x33383e];
function makeTraffic(i){const g=new THREE.Group();const m=mat(trafficColors[i%trafficColors.length],.32,.5);box(1.8,.52,3.7,m,0,.75,0,g);box(1.45,.58,1.65,glass,0,1.28,-.15,g);for(const x of [-.95,.95])for(const z of [-1.15,1.15]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,12),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.38,z);g.add(w)}scene.add(g);const laneX=(i%2?5:-5);g.position.set(laneX,0,-390+i*92);traffic.push({group:g,speed:7+i%4*1.5,dir:i%3===0?-1:1,laneX})}
for(let i=0;i<9;i++)makeTraffic(i);$('#trafficCount').textContent=String(traffic.length).padStart(2,'0');
// Pedestrians: low-poly figures walking along sidewalks.
const pedestrians=[];const skin=[0xc58e68,0x8d6048,0xe0b38c].map(c=>mat(c));
function makePed(i){const g=new THREE.Group();const shirt=mat([0x354e70,0x6c3d3d,0x596b50,0xb7b0a2][i%4]);cylinder(.22,.28,.85,shirt,0,1.15,0,g,7);const head=new THREE.Mesh(new THREE.SphereGeometry(.19,8,7),skin[i%3]);head.position.y=1.72;g.add(head);const leg=mat(0x252b32);for(const x of [-.12,.12])cylinder(.075,.09,.7,leg,x,.42,0,g,6);g.position.set(i%2?15:-15,0,-360+i*85);scene.add(g);pedestrians.push({group:g,phase:i*.7,baseZ:g.position.z})}
for(let i=0;i<8;i++)makePed(i);
const keys={};let saved={};try{saved=JSON.parse(localStorage.getItem('thander-save')||'{}')}catch{};let velocity=0,steer=0,started=false,thirdPerson=true,plate=(saved.plate||'THANDER STATUS').slice(0,16),impactTimer=0;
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
function updatePlate(text){plate=(text||'THANDER STATUS').trim().slice(0,16);pctx.clearRect(0,0,512,100);pctx.fillStyle='#f0f0e7';pctx.fillRect(0,0,512,100);pctx.fillStyle='#101820';pctx.font='bold 49px Arial';pctx.textAlign='center';pctx.textBaseline='middle';pctx.fillText(plate.toUpperCase(),256,52);plateTexture.needsUpdate=true;$('#plateDisplay').textContent=plate.toUpperCase()}
function start(){initSound();menu.classList.add('hidden');garage.classList.add('hidden');loading.classList.remove('hidden');setTimeout(()=>{loading.classList.add('hidden');hud.classList.remove('hidden');started=true},450)}
$('#playBtn').onclick=start;$('#garageBtn').onclick=()=>garage.classList.remove('hidden');$('#closeGarage').onclick=()=>garage.classList.add('hidden');
$('#saveGarage').onclick=()=>{updatePlate($('#plateInput').value);bodyMat.color.set($('#paint').value);localStorage.setItem('thander-save',JSON.stringify({plate,paint:$('#paint').value}));garage.classList.add('hidden')};
$('#backBtn').onclick=()=>{started=false;hud.classList.add('hidden');menu.classList.remove('hidden');velocity=0;if(audio){audio.eg.gain.setTargetAtTime(.03,audio.ctx.currentTime,.15);audio.rg.gain.setTargetAtTime(0,audio.ctx.currentTime,.1);audio.tg.gain.setTargetAtTime(0,audio.ctx.currentTime,.1)}};
updatePlate(plate);$('#plateInput').value=plate;if(saved.paint){bodyMat.color.set(saved.paint);$('#paint').value=saved.paint}car.position.set(0,0,8);
const minimap=$('#minimap'),mctx=minimap.getContext('2d');
function drawMap(){mctx.clearRect(0,0,150,150);mctx.fillStyle='#18232b';mctx.fillRect(0,0,150,150);mctx.strokeStyle='#68737a';mctx.lineWidth=7;for(let i=0;i<150;i+=30){mctx.beginPath();mctx.moveTo(i,0);mctx.lineTo(i,150);mctx.stroke();mctx.beginPath();mctx.moveTo(0,i);mctx.lineTo(150,i);mctx.stroke()}mctx.fillStyle='#ed574c';mctx.beginPath();mctx.arc(75,75,5,0,Math.PI*2);mctx.fill();mctx.strokeStyle='#fff';mctx.beginPath();mctx.moveTo(75,75);mctx.lineTo(75+Math.sin(car.rotation.y)*17,75-Math.cos(car.rotation.y)*17);mctx.stroke()}
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(started){
  const forward=keys.KeyW||keys.ArrowUp,reverse=keys.KeyS||keys.ArrowDown,left=keys.KeyA||keys.ArrowLeft,right=keys.KeyD||keys.ArrowRight;
  velocity+=forward?14*dt:0;velocity-=reverse?18*dt:0;velocity*=Math.pow(keys.Space?.90:.992,dt*60);velocity=THREE.MathUtils.clamp(velocity,-13,48);
  steer=THREE.MathUtils.damp(steer,(right?1:0)-(left?1:0),5.5,dt);
  const old=car.position.clone();car.rotation.y-=steer*velocity*.024*dt;car.position.x+=Math.sin(car.rotation.y)*velocity*dt;car.position.z+=Math.cos(car.rotation.y)*velocity*dt;
  // Keep the player inside the district and stop against building footprints.
  let hit= Math.abs(car.position.x)>485||Math.abs(car.position.z)>485;
  for(const o of obstacles){if(Math.abs(car.position.x-o.x)<o.hw+1.25&&Math.abs(car.position.z-o.z)<o.hd+2.35){hit=true;break}}
  for(const t of traffic){if(car.position.distanceTo(t.group.position)<3.35){hit=true;t.speed=Math.max(2,t.speed-2);break}}
  if(hit){car.position.copy(old);velocity*=-.18;impactTimer=.65;$('#impact').classList.remove('hidden');playImpact()}
  if(impactTimer>0){impactTimer-=dt;if(impactTimer<=0)$('#impact').classList.add('hidden')}
  traffic.forEach(t=>{t.group.position.z+=t.speed*t.dir*dt;if(t.group.position.z>490)t.group.position.z=-490;if(t.group.position.z< -490)t.group.position.z=490});
  pedestrians.forEach(p=>{p.group.position.z=p.baseZ+Math.sin(clock.elapsedTime*.45+p.phase)*2;p.group.rotation.y=Math.sin(clock.elapsedTime*.45+p.phase)*.18});
  wheels.forEach((w,i)=>{w.rotation.x+=velocity*dt*2.2;if(i<2)w.rotation.y=steer*.32});
  const target=car.position.clone().add(new THREE.Vector3(0,1.15,0));
  if(thirdPerson){const offset=new THREE.Vector3(0,4.15,-9.2).applyAxisAngle(new THREE.Vector3(0,1,0),car.rotation.y).add(car.position);camera.position.lerp(offset,1-Math.pow(.001,dt));camera.lookAt(target)}
  else{const cockpit=new THREE.Vector3(0,1.58,.48).applyAxisAngle(new THREE.Vector3(0,1,0),car.rotation.y).add(car.position);camera.position.copy(cockpit);camera.lookAt(cockpit.clone().add(new THREE.Vector3(Math.sin(car.rotation.y),-.03,Math.cos(car.rotation.y)).multiplyScalar(18)))}
  $('#speed').textContent=String(Math.round(Math.abs(velocity)*3.6)).padStart(3,'0');$('#gear').textContent=velocity<-.25?'R':velocity<.25?'N':'D';updateSound(forward,keys.Space);drawMap();
 }else{camera.position.set(0,60,125);camera.lookAt(0,0,0)}
 renderer.render(scene,camera)
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
