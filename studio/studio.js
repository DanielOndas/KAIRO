import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const $ = id => document.getElementById(id);
const finishes = {
  shell: {title:'Enclosure', choices:{ivory:['Ivory','#e1d8c3'],smoke:['Light smoke','#84898a'],graphite:['Graphite','#343638'],clear:['Crystal','#d8e5e7']}},
  controls:{title:'Controls',choices:{graphite:['Graphite','#292b2d'],ivory:['Ivory','#e4dac3'],gold:['Muted gold','#b6a075'],silver:['Silver','#a9afb0']}},
  metal:{title:'Fasteners & hardware',choices:{silver:['Silver','#b8bec0'],gold:['Champagne','#c3a778'],black:['Black','#313337']}},
  board:{title:'Circuit board',choices:{white:['Warm white','#e2dfd2'],black:['Black','#242729'],green:['Forest','#526d5b']}},
  screen:{title:'OLED tint',choices:{white:['Monochrome','#e6e9e3'],amber:['Amber','#f2b66f'],green:['Phosphor','#a3e6ba'],blue:['Ice','#a6dcf6']}},
  led:{title:'Status light',choices:{amber:['Amber','#ffb04e'],white:['White','#f5eee0'],blue:['Ice blue','#68bfff'],red:['Red','#ff5a4d']}}
};
const presets={
  ivory:{title:'IVORY',label:'Founder Edition',color:'#e4dac3',shell:'ivory',controls:'graphite',metal:'gold',board:'white',screen:'white',led:'amber'},
  smoke:{title:'SMOKE',label:'Original Concept',color:'#707779',shell:'smoke',controls:'graphite',metal:'silver',board:'white',screen:'white',led:'amber'},
  stealth:{title:'STEALTH',label:'Graphite Edition',color:'#242527',shell:'graphite',controls:'graphite',metal:'black',board:'black',screen:'amber',led:'red'},
  crystal:{title:'CRYSTAL',label:'Transparent Edition',color:'#c6d9db',shell:'clear',controls:'ivory',metal:'silver',board:'white',screen:'blue',led:'blue'}
};
const partSpecs=[
 ['front','Front enclosure',/Face.molding/i,[-9,40,0],true],
 ['lens','Display lens',/Recessed.lens/i,[-5,62,0],true],
 ['keys','Keycaps',/Keycaps/i,[25,52,-3],false],
 ['display','Display module',/Display.carrier/i,[-11,25,0],false],
 ['switches','Switch deck',/Switch.deck/i,[15,12,0],false],
 ['board','Logic board',/Logic.board/i,[0,-5,0],false],
 ['battery','Battery & harness',/Cell.and.harness/i,[0,-29,0],false],
 ['rear','Rear enclosure',/Lower.tub/i,[0,-53,0],true],
 ['frontFasteners','Front fasteners',/Face.fasteners/i,[0,68,0],true],
 ['rearFasteners','Rear fasteners',/Base.fasteners/i,[0,-67,0],true]
];
const defaults={parts:{},finish:'satin',preset:'ivory',...Object.fromEntries(Object.keys(finishes).map(k=>[k,presets.ivory[k]])),explode:0,showShell:true,spin:false,bg:'dark'};
let state={...defaults,parts:{}};
const urlState=()=>{try{return JSON.parse(new URL(location.href).searchParams.get('design')||'null')}catch{return null}};
function validate(v){const next={...defaults,parts:{}};if(!v||typeof v!=='object')return next;
 for(const k of Object.keys(finishes)){if(Object.hasOwn(finishes[k].choices,v[k]))next[k]=v[k]}
 if(Object.hasOwn(presets,v.preset)||v.preset==='custom')next.preset=v.preset;
 if(Object.keys(finishes).some(k=>presets[next.preset]?.[k]!==next[k]))next.preset='custom';
 for(const [id] of partSpecs){const a=v.parts?.[id];if(Array.isArray(a)&&a.length===3&&a.every(Number.isFinite))next.parts[id]=a.map(n=>Math.max(-5000,Math.min(5000,n)))}
 if(Number.isFinite(v.explode))next.explode=Math.max(0,Math.min(100,v.explode));
 if(['matte','satin','gloss'].includes(v.finish))next.finish=v.finish;
 if(typeof v.showShell==='boolean')next.showShell=v.showShell;
 if(typeof v.spin==='boolean')next.spin=v.spin;
 if(['dark','light'].includes(v.bg))next.bg=v.bg;return next}
try{state=validate(urlState()||JSON.parse(localStorage.getItem('kairo-studio-v1')||'null'))}catch{state=validate(urlState())}
function button(label,color,handler){const b=document.createElement('button');const dot=document.createElement('span');dot.className='swatch';dot.style.setProperty('--swatch',color);b.append(dot,document.createTextNode(label));b.onclick=handler;return b;}
for(const [id,p] of Object.entries(presets)){const b=button(p.title,p.color,()=>{for(const k of Object.keys(finishes))state[k]=p[k];state.preset=id;state.finish='satin';update()});b.dataset.preset=id;b.title=p.label;$('presets').append(b)}
for(const [key,def] of Object.entries(finishes)){const section=document.createElement('section');section.className='group';const title=document.createElement('h3');title.textContent=def.title;section.append(title);const grid=document.createElement('div');grid.className='option-grid';for(const [id,[label,color]] of Object.entries(def.choices)){const b=button(label,color,()=>{state[key]=id;state.preset='custom';update()});b.dataset.key=key;b.dataset.choice=id;grid.append(b)}section.append(grid);$('options').append(section)}
const finishSection=document.createElement('section');finishSection.className='group';finishSection.innerHTML='<h3>Surface finish</h3><div class="segmented" id="finishOptions"></div>';$('options').prepend(finishSection);for(const [id,label] of [['matte','Matte'],['satin','Satin'],['gloss','Gloss']]){const b=document.createElement('button');b.textContent=label;b.dataset.finish=id;b.onclick=()=>{state.finish=id;state.preset='custom';update()};$('finishOptions').append(b)}
const notice=msg=>{$('notice').textContent=msg};
let renderer,scene,camera,controls,model,layers=[],mats=new Set(),ready=false,lastExplode=0;
let selected=null,drag=null,highlight=null,pending=null;
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
const meshLayers=new Map();
const highlightMaterial=new THREE.MeshBasicMaterial({color:0xffc96a,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide});
const hasOffsets=()=>Object.values(state.parts).some(a=>a.some(n=>Math.abs(n)>.01));
function saveState(){try{localStorage.setItem('kairo-studio-v1',JSON.stringify(state))}catch{}}
function updatePartUI(){
 const active=state.explode>0||hasOffsets();
 $('quickExplode').setAttribute('aria-pressed',String(active));$('quickExplode').textContent=active?'Assemble':'Explode';
 $('partPicker').value=selected?.id||'';
 $('returnPart').disabled=!selected||!state.parts[selected.id]?.some(n=>Math.abs(n)>.01);
 $('returnAll').disabled=!hasOffsets();
 $('partStatus').hidden=!selected;$('partStatus').textContent=selected?selected.label+(drag?' · Release to place':' · Hold, then drag'):'';
}
function updateTargets(){
 for(const l of layers){
  l.object.visible=state.showShell||!l.shell;
  l.target.copy(l.original).addScaledVector(l.delta,state.explode/100);
  if(state.parts[l.id])l.target.add(new THREE.Vector3(...state.parts[l.id]));
 }
 if(selected&&!selected.object.visible)selectPart(null);
 for(const option of $('partPicker').options){if(option.value){const l=layers.find(l=>l.id===option.value);option.disabled=!!l&&!l.object.visible}}
 updatePartUI();
}
function selectPart(layer){
 if(highlight){highlight.removeFromParent();highlight=null}
 selected=layer&&layer.object.visible?layer:null;
 if(selected){
  const root=selected.object;root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();highlight=new THREE.Group();
  for(const [mesh,l] of meshLayers){if(l!==selected)continue;
   const overlay=new THREE.Mesh(mesh.geometry,highlightMaterial);overlay.matrixAutoUpdate=false;overlay.matrix.multiplyMatrices(inverse,mesh.matrixWorld);overlay.renderOrder=10;highlight.add(overlay);
  }
  root.add(highlight);
 }
 updatePartUI();if(controls)controls.autoRotate=state.spin&&!reduce&&!selected&&!pending&&!drag;
 if(renderer)renderer.domElement.style.cursor=selected?'grab':'';
}
function pointRay(e){const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera)}
function pick(e){
 pointRay(e);
 const hits=raycaster.intersectObjects([...meshLayers.keys()].filter(m=>meshLayers.get(m).object.visible),false);
 return hits.length?{layer:meshLayers.get(hits[0].object),point:hits[0].point}:null;
}
// Distinguish an orbit gesture from an intentional part grab. OrbitControls gets
// the original pointerdown, so ordinary drags and multi-touch remain native.
const HOLD_MS=450, TOUCH_HOLD_MS=550, MOUSE_SLOP=7, TOUCH_SLOP=11;
function cancelPending(){
 if(!pending)return;
 clearTimeout(pending.timer);pending=null;
 $('holdIndicator').hidden=true;
 controls.autoRotate=state.spin&&!reduce&&!selected&&!drag;
}
function finishDrag(e){
 if(!drag||e.pointerId!==drag.id)return;
 const canvas=renderer.domElement;drag=null;controls.enabled=true;
 canvas.style.cursor='grab';
 // OrbitControls owns pointer capture; its pointerup handler releases it.
 saveState();updatePartUI();
}
function beginGrab(){
 if(!pending)return;
 const p=pending;cancelPending();
 // Raycast at the most recent position, after any camera damping.
 const hit=pick(p);
 if(!hit)return;
 selectPart(hit.layer);
 const normal=camera.getWorldDirection(new THREE.Vector3());
 const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,hit.point);
 const parent=selected.object.parent;parent.updateWorldMatrix(true,false);
 const start=parent.worldToLocal(hit.point.clone());
 drag={id:p.id,layer:selected,plane,start,initial:selected.object.position.clone(),parent};
 controls.enabled=false;controls.autoRotate=false;renderer.domElement.style.cursor='grabbing';updatePartUI();
}
function initPartInteraction(){
 const canvas=renderer.domElement;
 canvas.addEventListener('pointerdown',e=>{
  // A second finger or other mouse button switches back to camera controls.
  if(!e.isPrimary||e.button!==0){cancelPending();if(drag)finishDrag({pointerId:drag.id});return}
  cancelPending();
  if(drag||!pick(e)){selectPart(null);return}
  const touch=e.pointerType==='touch',hold=touch?TOUCH_HOLD_MS:HOLD_MS;
  pending={id:e.pointerId,x:e.clientX,y:e.clientY,clientX:e.clientX,clientY:e.clientY,slop:touch?TOUCH_SLOP:MOUSE_SLOP,timer:setTimeout(beginGrab,hold)};
  controls.autoRotate=false;
  const r=canvas.getBoundingClientRect(),indicator=$('holdIndicator');
  indicator.style.left=(e.clientX-r.left)+'px';indicator.style.top=(e.clientY-r.top)+'px';
  indicator.style.setProperty('--hold-duration',hold+'ms');indicator.hidden=false;
  // Do not block pointerdown: OrbitControls is ready if the user moves quickly.
 },true);
 canvas.addEventListener('pointermove',e=>{
  if(pending&&e.pointerId===pending.id){
   pending.clientX=e.clientX;pending.clientY=e.clientY;
   if(Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>pending.slop){
    cancelPending();selectPart(null);return; // same event starts normal rotation
   }
   e.stopImmediatePropagation();return; // ignore tiny movement during the hold
  }
  if(!drag||e.pointerId!==drag.id)return;
  pointRay(e);const hit=raycaster.ray.intersectPlane(drag.plane,new THREE.Vector3());if(!hit)return;
  const pos=drag.initial.clone().add(drag.parent.worldToLocal(hit).sub(drag.start));
  const l=drag.layer,base=l.original.clone().addScaledVector(l.delta,state.explode/100);
  const offset=pos.clone().sub(base);if(offset.lengthSq()>1e-8)state.parts[l.id]=offset.toArray();else delete state.parts[l.id];
  l.target.copy(pos);l.object.position.copy(pos);updatePartUI();
  e.preventDefault();e.stopImmediatePropagation();
 },true);
 canvas.addEventListener('pointerup',e=>{
  if(pending&&e.pointerId===pending.id){const hit=pick(e);cancelPending();selectPart(hit?.layer||null)}
  finishDrag(e);
 },true);
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(pending?.id===e.pointerId)cancelPending();finishDrag(e)},true);
 canvas.addEventListener('wheel',()=>{cancelPending();if(drag)finishDrag({pointerId:drag.id})},{capture:true,passive:true});
 window.addEventListener('blur',()=>{cancelPending();if(drag)finishDrag({pointerId:drag.id})});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'){cancelPending();if(drag)finishDrag({pointerId:drag.id});selectPart(null)}});
 $('partPicker').onchange=()=>selectPart(layers.find(l=>l.id===$('partPicker').value)||null);
 $('returnPart').onclick=()=>{if(selected){delete state.parts[selected.id];update()}};
 $('returnAll').onclick=()=>{state.parts={};update()};
 $('partPicker').disabled=false;
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function update(){
 const p=presets[state.preset];$('edition').textContent=p?.title||'CUSTOM';$('subtitle').textContent=p?.label||'Your configuration';
 document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===state.preset)));
 document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(state[b.dataset.key]===b.dataset.choice)));
 document.querySelectorAll('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.finish===state.finish)));
 updatePartUI();
 document.querySelectorAll('[data-bg]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bg===state.bg)));
 document.querySelector('.stage').classList.toggle('light',state.bg==='light');
 $('explode').value=state.explode;$('explodeValue').textContent=state.explode+'%';$('shell').checked=state.showShell;$('spin').checked=state.spin;
 saveState();
 if(!ready)return;
 for(const m of mats){
  const n=m.name;
  if(n.includes('PC • light smoke')){
   const transparent=['smoke','clear'].includes(state.shell);m.color.set(finishes.shell.choices[state.shell][1]);m.transmission=transparent?(state.shell==='smoke'?.66:.95):0;m.roughness={matte:.65,satin:transparent?.23:.36,gloss:.12}[state.finish];m.metalness=0;m.thickness=.025;m.ior=1.48;
  }else if(n.includes('PC • optical')&&!n.includes('IR')){m.color.set('#ffffff');m.transmission=0;m.transparent=true;m.opacity=.055;m.depthWrite=false;m.roughness=.12;m.metalness=0;}
  else if(n.includes('Graphite • molded ABS')){m.color.set(finishes.controls.choices[state.controls][1]);m.roughness=.43}
  else if(/Machined fasteners|Brushed nickel|Satin titanium/.test(n)){m.color.set(finishes.metal.choices[state.metal][1]);m.metalness=.84;m.roughness=.33}
  else if(n.includes('White solder mask')){m.color.set(finishes.board.choices[state.board][1]);m.roughness=.44}
  else if(n.includes('OLED • replace screen')){m.emissive.set(finishes.screen.choices[state.screen][1]);m.emissiveIntensity=1.15;for(const t of [m.map,m.emissiveMap])if(t){t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.needsUpdate=true;}}
  else if(/RGB • amber|Light pipe/.test(n)){m.color.set(finishes.led.choices[state.led][1]);m.emissive.set(finishes.led.choices[state.led][1]);m.emissiveIntensity=n.includes('RGB')?2:.55}
  m.needsUpdate=true;
 }
 updateTargets();
 controls.autoRotate=state.spin&&!reduce&&!selected&&!pending&&!drag;if(lastExplode!==state.explode){camera.position.multiplyScalar((1+state.explode*.007)/(1+lastExplode*.007));lastExplode=state.explode;controls.update()}
}
$('explode').oninput=e=>{const was=state.explode;state.explode=Number(e.target.value);update();if(was===0&&state.explode>0)setView('hero')};
$('shell').onchange=e=>{state.showShell=e.target.checked;update()};
$('spin').onchange=e=>{state.spin=e.target.checked;update()};
document.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{state.bg=b.dataset.bg;update()});
$('reset').onclick=()=>{state={...defaults,parts:{}};selectPart(null);update();setView('hero');notice('Default design restored.')};
$('resetView').onclick=()=>setView('hero');
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('.stage').requestFullscreen()}catch{notice('Fullscreen is not supported on this device.')}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Exit expand':'Expand'});
$('quickExplode').onclick=()=>{if(state.explode>0||hasOffsets()){state.explode=0;state.parts={};selectPart(null)}else state.explode=100;update();setView('hero')};
const views={hero:new THREE.Vector3(1.25,.84,2.35),front:new THREE.Vector3(0,0,2.65),rear:new THREE.Vector3(0,0,-2.65),top:new THREE.Vector3(0,2.65,.001)};
function setView(id){if(!ready)return;camera.position.copy(id==='hero'&&state.explode?new THREE.Vector3(2.05,1.3,1.75):views[id]).multiplyScalar(1+state.explode*.007);controls.target.set(0,0,0);controls.update();document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===id)))}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
function download(blob,name){const a=document.createElement('a');const u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('import').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>32768)throw Error('Configuration too large');const v=JSON.parse(await file.text());if(v.version!==1)throw Error('Unsupported configuration');state=validate(v);selectPart(null);update();setView('hero');notice('Configuration imported.')}catch{notice('Could not import this configuration. Choose a KAIRO STUDIO JSON file.')}finally{e.target.value=''}};
$('download').onclick=()=>download(new Blob([JSON.stringify({version:1,...state},null,2)],{type:'application/json'}),'KAIRO-STUDIO.json');
$('share').onclick=async()=>{const u=new URL(location.href);u.searchParams.set('design',JSON.stringify(state));try{await navigator.clipboard.writeText(u.href);notice('Configuration link copied.')}catch{prompt('Copy this configuration link:',u.href)}};
$('snapshot').onclick=()=>{if(!ready)return;renderer.setClearColor(state.bg==='light'?0xd3cfc3:0x202221,1);renderer.render(scene,camera);renderer.domElement.toBlob(blob=>{if(blob)download(blob,'KAIRO-'+state.preset.toUpperCase()+'.png');else notice('Image export unavailable.')});renderer.setClearColor(0,0)};
// Combine repetitive meshes by shared material inside each independently movable layer.
function batch(layer){
 layer.updateWorldMatrix(true,true);const inverse=layer.matrixWorld.clone().invert();const buckets=new Map();
 layer.traverse(m=>{if(!m.isMesh||Array.isArray(m.material))return;const g=m.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,m.matrixWorld));const key=m.material.uuid+'|'+Object.keys(g.attributes).sort().join(',')+'|'+!!g.index;const bucket=buckets.get(key)||{material:m.material,items:[],geos:[]};bucket.items.push(m);bucket.geos.push(g);buckets.set(key,bucket)});
 for(const b of buckets.values()){
  if(b.items.length<2){b.geos.forEach(g=>g.dispose());continue}
  try{const merged=mergeGeometries(b.geos,false);if(merged){const mesh=new THREE.Mesh(merged,b.material);mesh.name='Batched '+b.material.name;layer.add(mesh);for(const original of b.items){original.geometry=new THREE.BufferGeometry();}}}catch(e){console.warn('Batch skipped',e)}finally{b.geos.forEach(g=>g.dispose())}
 }
}
function resize(){if(!renderer)return;const w=$('viewport').clientWidth,h=$('viewport').clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();camera.fov=Math.max(38,THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(THREE.MathUtils.degToRad(24))/camera.aspect)));camera.updateProjectionMatrix()}
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
async function loadingPhase(message,progress){
 $('loading').textContent=message;
 if(Number.isFinite(progress))$('loadProgress').value=progress;else $('loadProgress').removeAttribute('value');
 // Let the overlay paint before the next expensive startup task.
 await nextFrame();await nextFrame();
}
async function waitForGPU(){
 const gl=renderer.getContext();
 if(!gl.fenceSync)return;
 const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!sync)return;
 gl.flush();
 try{
  const until=performance.now()+2000;
  while(performance.now()<until){
   const result=gl.clientWaitSync(sync,0,0);
   if(result!==gl.TIMEOUT_EXPIRED)break;
   await nextFrame();
  }
 }finally{gl.deleteSync(sync)}
}
// Release GPU work during navigation or while the tab is hidden.
let renderReady=false,pageActive=true,loopRunning=false;
function renderFrame(){
 for(const l of layers){if(drag?.layer===l||reduce)l.object.position.copy(l.target);else l.object.position.lerp(l.target,.13)}
 if(!drag)controls.update();renderer.render(scene,camera);
}
function syncRenderLoop(){
 const shouldRender=renderReady&&pageActive&&!document.hidden;
 if(!renderer||shouldRender===loopRunning)return;
 loopRunning=shouldRender;renderer.setAnimationLoop(shouldRender?renderFrame:null);
}
function stopPage(){pageActive=false;syncRenderLoop()}
addEventListener('pageswap',stopPage);
addEventListener('pagehide',stopPage);
addEventListener('pageshow',()=>{pageActive=true;syncRenderLoop()});
document.addEventListener('visibilitychange',syncRenderLoop);
async function init(){
 try{
  await loadingPhase("Preparing the graphics engine…");
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
  $('viewport').append(renderer.domElement);scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(38,1,.05,30);camera.position.copy(views.hero);controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=!reduce;controls.enablePan=false;controls.minDistance=1.1;controls.maxDistance=7;controls.autoRotateSpeed=.9;
  await loadingPhase("Preparing studio lighting…");
  const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.05).texture;room.dispose();pmrem.dispose();
  const key=new THREE.DirectionalLight(0xfff1de,1.65);key.position.set(1,3,4);scene.add(key);const fill=new THREE.DirectionalLight(0xdce9ff,.75);fill.position.set(-3,1,1);scene.add(fill);
  new ResizeObserver(resize).observe($('viewport'));resize();
  await loadingPhase('Downloading 3D model…',0);
  const gltf=await new GLTFLoader().loadAsync('./kairo.glb',e=>{
   if(e.lengthComputable&&e.total){
    const percent=Math.round(e.loaded/e.total*100);
    $('loading').textContent='Downloading 3D model · '+percent+'%';$('loadProgress').value=percent;
   }else{$('loadProgress').removeAttribute('value');$('loading').textContent='Downloading 3D model…'}
  });
  await loadingPhase('Assembling the model…');
  const base=gltf.scene;const master=base.children.find(o=>o.name.includes('MASTER'))||base;
  // glTF maps Blender's front normal onto +Y. Rotate it to face +Z for orbit controls.
  model=new THREE.Group();model.add(base);base.rotation.x=Math.PI/2;model.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(base),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());const scale=1.65/size.x;model.scale.setScalar(scale);base.position.copy(center).multiplyScalar(-1);scene.add(model);
  for(const [id,label,regex,delta,shell] of partSpecs){
   const object=master.children.find(o=>regex.test(o.name));if(!object)continue;
   await nextFrame();batch(object);const l={id,label,object,original:object.position.clone(),target:object.position.clone(),delta:new THREE.Vector3(...delta),shell};
   layers.push(l);object.traverse(m=>{if(m.isMesh&&m.geometry.attributes.position?.count)meshLayers.set(m,l)});
   const option=document.createElement('option');option.value=id;option.textContent=label;$('partPicker').append(option);
  }
  initPartInteraction();
  base.traverse(o=>{if(o.isMesh){for(const m of [].concat(o.material))mats.add(m)}});
  ready=true;update();setView('hero');
  for(const l of layers)l.object.position.copy(l.target);
  await loadingPhase('Optimizing materials and rendering…');
  await renderer.compileAsync(scene,camera);
  renderer.render(scene,camera);
  await waitForGPU();
  await nextFrame();
  $('fallback').hidden=true;
  for(const id of ['snapshot','share','download'])$(id).disabled=false;
  $('studioMain').inert=false;$('studioMain').setAttribute('aria-busy','false');
  document.body.classList.add('studio-ready');
  document.documentElement.dataset.studioReady='true';
  $('studioLoader').setAttribute('aria-hidden','true');
  renderReady=true;syncRenderLoop();
 }catch(e){console.error(e);ready=false;renderer?.setAnimationLoop(null);renderer?.domElement.remove();$('loading').textContent='Could not load the 3D studio. Check your connection or WebGL support.';$('loadProgress').hidden=true;$('loadRetry').hidden=false;document.documentElement.dataset.studioReady='error'}
}
update();init();
