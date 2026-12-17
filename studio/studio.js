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
const defaults={finish:'satin',preset:'ivory',...Object.fromEntries(Object.keys(finishes).map(k=>[k,presets.ivory[k]])),explode:0,showShell:true,spin:false,bg:'dark'};
let state={...defaults};
const urlState=()=>{try{return JSON.parse(new URL(location.href).searchParams.get('design')||'null')}catch{return null}};
function validate(v){const next={...defaults};if(!v||typeof v!=='object')return next;
 for(const k of Object.keys(finishes)){if(Object.hasOwn(finishes[k].choices,v[k]))next[k]=v[k]}
 if(Object.hasOwn(presets,v.preset)||v.preset==='custom')next.preset=v.preset;
 if(Object.keys(finishes).some(k=>presets[next.preset]?.[k]!==next[k]))next.preset='custom';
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
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function update(){
 const p=presets[state.preset];$('edition').textContent=p?.title||'CUSTOM';$('subtitle').textContent=p?.label||'Your configuration';
 document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===state.preset)));
 document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(state[b.dataset.key]===b.dataset.choice)));
 document.querySelectorAll('[data-finish]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.finish===state.finish)));
 $('quickExplode').setAttribute('aria-pressed',String(state.explode>0));$('quickExplode').textContent=state.explode>0?'Assemble':'Explode';
 document.querySelectorAll('[data-bg]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bg===state.bg)));
 document.querySelector('.stage').classList.toggle('light',state.bg==='light');
 $('explode').value=state.explode;$('explodeValue').textContent=state.explode+'%';$('shell').checked=state.showShell;$('spin').checked=state.spin;
 try{localStorage.setItem('kairo-studio-v1',JSON.stringify(state))}catch{}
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
 for(const l of layers){l.object.visible=state.showShell||!l.shell; l.target.copy(l.original).addScaledVector(l.delta,state.explode/100)}
 controls.autoRotate=state.spin&&!reduce;if(lastExplode!==state.explode){camera.position.multiplyScalar((1+state.explode*.007)/(1+lastExplode*.007));lastExplode=state.explode;controls.update()}
}
$('explode').oninput=e=>{const was=state.explode;state.explode=Number(e.target.value);update();if(was===0&&state.explode>0)setView('hero')};
$('shell').onchange=e=>{state.showShell=e.target.checked;update()};
$('spin').onchange=e=>{state.spin=e.target.checked;update()};
document.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{state.bg=b.dataset.bg;update()});
$('reset').onclick=()=>{state={...defaults};update();setView('hero');notice('Default design restored.')};
$('resetView').onclick=()=>setView('hero');
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('.stage').requestFullscreen()}catch{notice('Fullscreen is not supported on this device.')}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Exit expand':'Expand'});
$('quickExplode').onclick=()=>{state.explode=state.explode>0?0:100;update();setView('hero')};
const views={hero:new THREE.Vector3(1.25,.84,2.35),front:new THREE.Vector3(0,0,2.65),rear:new THREE.Vector3(0,0,-2.65),top:new THREE.Vector3(0,2.65,.001)};
function setView(id){if(!ready)return;camera.position.copy(id==='hero'&&state.explode?new THREE.Vector3(2.05,1.3,1.75):views[id]).multiplyScalar(1+state.explode*.007);controls.target.set(0,0,0);controls.update();document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===id)))}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
function download(blob,name){const a=document.createElement('a');const u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('import').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>32768)throw Error('Configuration too large');const v=JSON.parse(await file.text());if(v.version!==1)throw Error('Unsupported configuration');state=validate(v);update();setView('hero');notice('Configuration imported.')}catch{notice('Could not import this configuration. Choose a KAIRO STUDIO JSON file.')}finally{e.target.value=''}};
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
async function init(){
 try{
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
  $('viewport').append(renderer.domElement);scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(38,1,.05,30);camera.position.copy(views.hero);controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=!reduce;controls.enablePan=false;controls.minDistance=1.1;controls.maxDistance=7;controls.autoRotateSpeed=.9;
  const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.05).texture;room.dispose();pmrem.dispose();
  const key=new THREE.DirectionalLight(0xfff1de,1.65);key.position.set(1,3,4);scene.add(key);const fill=new THREE.DirectionalLight(0xdce9ff,.75);fill.position.set(-3,1,1);scene.add(fill);
  new ResizeObserver(resize).observe($('viewport'));resize();
  const gltf=await new GLTFLoader().loadAsync('./kairo.glb',e=>{if(e.total)$('loading').textContent='Loading model · '+Math.round(e.loaded/e.total*100)+'%'});
  const base=gltf.scene;const master=base.children.find(o=>o.name.includes('MASTER'))||base;
  // glTF maps Blender's front normal onto +Y. Rotate it to face +Z for orbit controls.
  model=new THREE.Group();model.add(base);base.rotation.x=Math.PI/2;model.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(base),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());const scale=1.65/size.x;model.scale.setScalar(scale);base.position.copy(center).multiplyScalar(-1);scene.add(model);
  const specs=[[/Face.molding/i,[-9,40,0],true],[/Recessed.lens/i,[-5,62,0],true],[/Keycaps/i,[25,52,-3],false],[/Display.carrier/i,[-11,25,0],false],[/Switch.deck/i,[15,12,0],false],[/Logic.board/i,[0,-5,0],false],[/Cell.and.harness/i,[0,-29,0],false],[/Lower.tub/i,[0,-53,0],true],[/Face.fasteners/i,[0,68,0],true],[/Base.fasteners/i,[0,-67,0],true]];
  for(const [regex,delta,shell] of specs){const object=master.children.find(o=>regex.test(o.name));if(object){batch(object);layers.push({object,original:object.position.clone(),target:object.position.clone(),delta:new THREE.Vector3(...delta),shell})}}
  base.traverse(o=>{if(o.isMesh){for(const m of [].concat(o.material))mats.add(m)}});
  ready=true;$('fallback').hidden=true;$('loading').hidden=true;for(const id of ['snapshot','share','download'])$(id).disabled=false;
  update();setView('hero');document.documentElement.dataset.studioReady='true';
  renderer.setAnimationLoop(()=>{for(const l of layers){if(reduce)l.object.position.copy(l.target);else l.object.position.lerp(l.target,.13)}controls.update();renderer.render(scene,camera)});
 }catch(e){console.error(e);$('loading').textContent='3D preview unavailable. Original concept shown.';renderer?.domElement.remove();notice('The 3D model requires a WebGL-capable browser.');document.documentElement.dataset.studioReady='error'}
}
update();init();
