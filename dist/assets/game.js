import * as THREE from '../vendor/three.module.min.js';
import {BLOCKS,MODES,newSession,tick,clamp} from './sim.js';
const COLORS=['#92b0bd','#456b79','#b8b6a4','#576d8b','#688b88','#c0a78b'];
function material(color,other={}){return new THREE.MeshStandardMaterial({color,roughness:.82,...other})}
const BOX=new THREE.BoxGeometry(1,1,1);
function box(parent,w,h,d,x,y,z,mat){const m=new THREE.Mesh(BOX,mat);m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m}
function plane(parent,w,h,x,y,z,mat){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);parent.add(m);return m}
export class CityGame{
 constructor(container,mode,input,settings,callbacks){this.container=container;this.mode=mode;this.input=input;this.settings=settings;this.callbacks=callbacks;this.state=newSession(mode);this.alive=true;this.paused=false;this.cameraMode=0;this.orbitYaw=0;this.orbitPitch=.09;this.last=0;this.lastHud=0;this.scene=new THREE.Scene();this.scene.background=new THREE.Color('#8aa9b7');this.scene.fog=new THREE.Fog('#8aa9b7',95,195);
 this.camera=new THREE.PerspectiveCamera(58,1,.1,300);this.renderer=new THREE.WebGLRenderer({antialias:settings.quality!=='low',powerPreference:'high-performance'});this.renderer.setClearColor('#8aa9b7');this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.setPixelRatio(this.ratio());container.appendChild(this.renderer.domElement);this.input.bindLookCanvas(this.renderer.domElement);
 this.resize=()=>{if(!this.alive)return;const w=container.clientWidth||innerWidth,h=container.clientHeight||innerHeight;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix()};window.addEventListener('resize',this.resize);this.renderer.domElement.addEventListener('webglcontextlost',this.contextLost=e=>{e.preventDefault();this.pause(true);callbacks.error?.('O motor gráfico perdeu o contexto. Volte ao menu e reinicie.')});
 this.light();this.world();this.makeCar();this.makeTarget();this.resize();this.updateCamera(1,true);this.callbacks.hud(this.state);this.raf=requestAnimationFrame(t=>this.loop(t));
 }
 ratio(){return Math.min(window.devicePixelRatio||1,this.settings.quality==='high'?1.8:this.settings.quality==='low'?1:1.35)}
 light(){this.scene.add(new THREE.HemisphereLight('#d3f1ff','#607566',2.25));const sun=new THREE.DirectionalLight('#fff4d8',2.1);sun.position.set(-60,110,40);this.scene.add(sun)}
 world(){const group=new THREE.Group();this.scene.add(group);const ground=material('#526c5b'),road=material('#38424d'),walk=material('#a1aaa8'),stripe=material('#e5d7a0'),green=material('#366e56'),asphalt=material('#3e4c56');
 plane(group,180,180,0,-.07,0,ground);
 for(let i=-2;i<=2;i++){let p=i*36;plane(group,9.5,160,p,.013,0,road);plane(group,160,9.5,0,.015,p,road);
  for(let n=-76;n<=76;n+=5.5){if(Math.abs(n-Math.round(n/36)*36)<5)continue;plane(group,.14,2.8,p,.03,n,stripe);plane(group,2.8,.14,n,.032,p,stripe)}
 }
 const buildings=COLORS.map(c=>material(c));const windows=material('#263f55',{emissive:'#0b1a21',emissiveIntensity:.3});const roof=material('#b4c4c0');
 const cube=new THREE.BoxGeometry(1,1,1);const dummy=new THREE.Object3D();const windowData=[];const buildingData=[];
 for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){const x=i*36+18,z=j*36+18;box(group,26,.16,26,x,.08,z,walk);plane(group,22,22,x,.18,z,asphalt)}
 for(let i=0;i<BLOCKS.length;i++){const b=BLOCKS[i],height=b.height;buildingData.push({x:b.x,y:height/2+.18,z:b.z,w:b.hx*2,h:height,d:b.hz*2,mat:i%buildings.length});if(i%4===0)box(group,b.hx*1.2,.35,b.hz*1.2,b.x,height+.35,b.z,roof);
  for(let floor=2;floor<height-.8;floor+=3)for(let p=-3;p<=3;p+=3){windowData.push({x:b.x+p,y:floor,z:b.z+b.hz+.015,w:.85,h:1.25,d:.045});windowData.push({x:b.x+b.hx+.015,y:floor,z:b.z+p,w:.045,h:1.25,d:.85})}
 }
 for(let k=0;k<buildings.length;k++){const arr=buildingData.filter(b=>b.mat===k),inst=new THREE.InstancedMesh(cube,buildings[k],arr.length);arr.forEach((b,i)=>{dummy.position.set(b.x,b.y,b.z);dummy.scale.set(b.w,b.h,b.d);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});group.add(inst)}
 const panes=new THREE.InstancedMesh(cube,windows,windowData.length);windowData.forEach((b,i)=>{dummy.position.set(b.x,b.y,b.z);dummy.scale.set(b.w,b.h,b.d);dummy.updateMatrix();panes.setMatrixAt(i,dummy.matrix)});group.add(panes);
 const trunk=material('#7a5340');const leaves=material('#397d5d');const geo=new THREE.IcosahedronGeometry(1,0);for(let k=-2;k<=2;k++)for(let j=-2;j<=2;j++){for(const [ox,oz] of [[-6,-6],[6,6]]){const x=k*36+ox,z=j*36+oz;if(Math.abs(x)>79||Math.abs(z)>79)continue;box(group,.35,2,.35,x,1,z,trunk);const m=new THREE.Mesh(geo,leaves);m.scale.set(1.35,1.65,1.35);m.position.set(x,2.6,z);group.add(m)}}
 // Four recognizable, original city landmarks without third-party artwork.
 const beaconMat=material('#1cbca0',{emissive:'#117f6b',emissiveIntensity:.5});for(const [x,z] of [[-65,-65],[65,-65],[-65,65],[65,65]]){box(group,.6,6,.6,x,3,z,beaconMat);box(group,2.6,.5,2.6,x,6.2,z,beaconMat)}
 }
 makeCar(){this.car=new THREE.Group();this.scene.add(this.car);const paint=material('#0f968c',{metalness:.2,roughness:.44});const glass=material('#233c56',{metalness:.4,roughness:.25});const dark=material('#1b2228');const white=material('#e5fff5',{emissive:'#abffdf',emissiveIntensity:.5});const red=material('#f05c65',{emissive:'#ba283e',emissiveIntensity:.4});
 box(this.car,1.9,.62,3.2,0,.63,0,paint);box(this.car,1.48,.72,1.56,0,1.15,.18,glass);box(this.car,1.53,.16,1.62,0,1.56,.18,paint);box(this.car,1.98,.23,.33,0,.44,-1.6,dark);box(this.car,1.98,.23,.33,0,.44,1.6,dark);
 for(const x of [-.62,.62]){box(this.car,.37,.19,.06,x,.72,-1.62,white);box(this.car,.37,.17,.06,x,.72,1.62,red)}
 this.wheels=[];const wheelGeo=new THREE.CylinderGeometry(.4,.4,.28,12);for(const x of [-.97,.97])for(const z of [-1.0,1.0]){const wheel=new THREE.Mesh(wheelGeo,dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.4,z);this.car.add(wheel);this.wheels.push(wheel)}
 this.shadow=new THREE.Mesh(new THREE.CircleGeometry(1.8,20),new THREE.MeshBasicMaterial({color:'#101820',transparent:true,opacity:.22,depthWrite:false}));this.shadow.rotation.x=-Math.PI/2;this.shadow.position.y=.035;this.scene.add(this.shadow)}
 makeTarget(){this.target=new THREE.Group();this.scene.add(this.target);const mat=new THREE.MeshBasicMaterial({color:'#5efad2',transparent:true,opacity:.85});const ring=new THREE.Mesh(new THREE.TorusGeometry(4,.12,8,48),mat);ring.rotation.x=Math.PI/2;ring.position.y=.095;this.target.add(ring);const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,6,12),new THREE.MeshBasicMaterial({color:'#5efad2',transparent:true,opacity:.32}));shaft.position.y=3;this.target.add(shaft);const gem=new THREE.Mesh(new THREE.OctahedronGeometry(1.2),mat);gem.position.y=6.6;this.target.add(gem);this.gem=gem;this.syncTarget()}
 syncTarget(){const t=MODES[this.mode].targets[this.state.index];this.target.visible=!!t;if(t)this.target.position.set(t[0],0,t[1])}
 reset(){this.state=newSession(this.mode);this.orbitYaw=0;this.orbitPitch=.09;this.syncTarget();this.callbacks.hud(this.state);this.callbacks.toast('Sessão reiniciada');this.updateCamera(1,true)}
 flipCamera(){this.cameraMode=(this.cameraMode+1)%3;this.orbitYaw=0;this.callbacks.toast(['Câmera de perseguição','Câmera próxima','Vista aérea'][this.cameraMode])}
 pause(v){this.paused=v;this.input.setEnabled(!v);this.input.refresh();this.last=0}
 applySettings(){this.renderer.setPixelRatio(this.ratio());this.resize()}
 updateCamera(dt,snap=false){const s=this.state;this.car.position.set(s.x,0,s.z);this.car.rotation.y=-s.heading;this.shadow.position.set(s.x,.04,s.z);this.gem.rotation.y+=dt;
 const a=s.heading+this.orbitYaw;const dist=[13.5,7.2,22][this.cameraMode];const height=[7,3.4,18][this.cameraMode]+this.orbitPitch*6;const target=new THREE.Vector3(s.x-Math.sin(a)*dist,height,s.z+Math.cos(a)*dist);
 this.camera.position.lerp(target,snap?1:1-Math.exp(-7*dt));const focus=new THREE.Vector3(s.x+Math.sin(s.heading)*1.7,1.6,s.z-Math.cos(s.heading)*1.7);this.camera.lookAt(focus)
 }
 loop(now){if(!this.alive)return;this.raf=requestAnimationFrame(t=>this.loop(t));const dt=this.last?Math.min((now-this.last)/1000,.05):.016;this.last=now;
 if(!this.paused){const input=this.input.sample();if(this.paused)return;this.orbitYaw+=(-input.lookX*1.9*dt-(input.dragX||0)*.007)*this.settings.sensitivity;this.orbitPitch=clamp(this.orbitPitch+(input.lookY*dt*.8+(input.dragY||0)*.003)*this.settings.sensitivity,-.35,.7);const oldIndex=this.state.index;tick(this.state,input,dt);if(this.state.index!==oldIndex)this.syncTarget();if(this.state.feedback)this.callbacks.toast(this.state.feedback);this.updateCamera(dt);if(now-this.lastHud>120){this.callbacks.hud(this.state);this.lastHud=now}if(this.state.complete&&!this.finished){this.finished=true;this.callbacks.finish(this.state)}}this.renderer.render(this.scene,this.camera)
 }
 dispose(){this.alive=false;cancelAnimationFrame(this.raf);window.removeEventListener('resize',this.resize);this.renderer.domElement.removeEventListener('webglcontextlost',this.contextLost);this.scene.traverse(o=>{if(o.isMesh){if(o.geometry!==BOX)o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose()}});this.renderer.dispose();this.renderer.domElement.remove()}
}
