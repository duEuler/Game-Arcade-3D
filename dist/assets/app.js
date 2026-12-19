import {UniversalInput} from './input.js?v=21';
import {MODES,targetFor,nearbyCar,CITY_MISSIONS} from './sim.js?v=21';
const $=id=>document.getElementById(id);
const defaults={touch:'auto',size:110,opacity:.8,sensitivity:1,deadzone:.15,quality:'balanced'};
const safeGet=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}};
const safeSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const settings={...defaults,...safeGet('ga3d-settings',{})};const elMap={'touch-setting':'touch','size-setting':'size','opacity-setting':'opacity','sensitivity-setting':'sensitivity','deadzone-setting':'deadzone','quality-setting':'quality'};
const dlg=$('settings'),pauseDlg=$('pause-menu');let game=null,input=null,activeMode=null,pauseState=false,launch=0,toastTimer;
let gameModule;
function showToast(t){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('on'),1600)}
function setControlsConfig(){for(const [id,k] of Object.entries(elMap))$(id).value=settings[k];$('size-value').value=settings.size+' px'}
setControlsConfig();
for(const [id,k] of Object.entries(elMap))$(id).addEventListener('input',()=>{settings[k]=$(id).type==='range'?Number($(id).value):$(id).value;safeSet('ga3d-settings',settings);$('size-value').value=settings.size+' px';input?.refresh();game?.applySettings()});
function openSettings(){if(dlg.open)return;if(game&&!pauseState)pauseGame(true,false);dlg.showModal()}
dlg.addEventListener('close',()=>{if(game&&pauseState&&!pauseDlg.open)pauseGame(false)});
$('open-settings').onclick=openSettings;$('settings2').onclick=openSettings;$('pause-settings').onclick=()=>{pauseDlg.close();openSettings()};
$('show-lab').onclick=()=>$('lab').showModal();$('lab-close').onclick=()=>$('lab').close();
function hud(s){const m=MODES[s.mode],t=targetFor(s),city=s.mode==='city';$('mode-label').textContent=m.title+(city?(s.vehicle?' · VEÍCULO':' · A PÉ'):'');$('objective').textContent=t?t.label+' · '+Math.round(Math.hypot(s.x-t.x,s.z-t.z,s.y-t.y))+' m':s.complete?'Missão completa':city?'Missões completas · exploração livre':'Explore a cidade';$('stats').textContent=(s.vehicle?Math.round(Math.abs(s.speed)*3.6)+' km/h':Math.round(s.y)+' m alt.')+' · '+s.score+' pts';
 const controls=$('controls');controls.classList.toggle('walking',!s.vehicle);controls.classList.toggle('city-mode',city);controls.querySelector('[data-action="boost"]').textContent=s.vehicle?'TURBO':'CORRER';controls.querySelector('[data-action="interact"]').textContent=s.vehicle?'SAIR':nearbyCar(s)?'ENTRAR':'INTERAGIR';
 controls.querySelector('#move-stick span').textContent=s.vehicle?'DIREÇÃO':'MOVER';const hint=$('mission-hint');hint.hidden=!city;hint.textContent=city?'Missão '+Math.min(s.index+1,CITY_MISSIONS.length)+'/'+CITY_MISSIONS.length+(s.grapple?' · Gancho conectado':'')+(nearbyCar(s)?' · Veículo próximo':''):'';$('guide').textContent=s.vehicle?'WASD / setas · Shift: turbo · Espaço: freio · E: sair · C: câmera':'WASD / setas · Espaço: pular · G: gancho · E: interagir · Shift: correr';}
function pauseGame(value,openDialog=true){if(!game)return;pauseState=value;game.pause(value);if(value&&openDialog&&!pauseDlg.open){$('pause-text').textContent='Sua sessão está preservada.';pauseDlg.showModal()}if(!value&&pauseDlg.open)pauseDlg.close()}
function finish(s){const key='ga3d-best-'+s.mode;const prior=safeGet(key,null);if(prior===null||s.time<prior)safeSet(key,s.time);pauseGame(true);$('pause-text').textContent=`Missão concluída em ${s.time.toFixed(1)} s · ${s.score} pontos. ${prior===null||s.time<prior?'Novo recorde!':''}`;showToast('Missão concluída');}
function quit(){launch++;if(pauseDlg.open)pauseDlg.close();if(dlg.open)dlg.close();game?.dispose();input?.dispose();game=null;input=null;pauseState=false;$('play').hidden=true;$('lobby').hidden=false;$('loading').hidden=true;document.body.style.overflow='';}
async function start(mode){quit();const token=++launch;activeMode=mode;$('lobby').hidden=true;$('play').hidden=false;document.body.style.overflow='hidden';$('loading').hidden=false;$('mode-label').textContent=MODES[mode].title;$('objective').textContent='Carregando…';$('stats').textContent='';try{gameModule??=await import('./game.js?v=21');if(token!==launch)return;
 input=new UniversalInput({controls:$('controls'),move:$('move-stick'),look:$('look-stick'),settings,onAction:a=>{if(a==='camera')game?.flipCamera();else if(a==='reset'){game?.reset();if(game)game.finished=false}else if(a==='pause')pauseGame(!pauseState)}});
 const callbacks={hud,toast:showToast,finish,error:t=>{showToast(t);pauseGame(true)}};
 try{game=new gameModule.CityGame($('stage'),mode,input,settings,callbacks)}catch(webglError){console.warn('WebGL indisponível; usando renderização por software.',webglError.message);const {SoftwareGame}=await import('./software.js?v=21');if(token!==launch)return;game=new SoftwareGame($('stage'),mode,input,settings,callbacks)}
 $('loading').hidden=true;showToast(game.constructor.name==='SoftwareGame'?'Modo 3D por software ativo':'Siga o marcador luminoso · boa missão!');window.__arcadeDebug={getState:()=>game?.state?{...game.state}:null,getInput:()=>input?.sample(),mode:()=>activeMode};
 }catch(err){console.error(err);if(token===launch){quit();alert('Não foi possível inicializar WebGL. Verifique a aceleração gráfica do navegador.')}}}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>start(b.dataset.mode));
$('back').onclick=quit;$('pause').onclick=()=>pauseGame(true);$('resume').onclick=()=>pauseGame(false);$('restart').onclick=()=>{if(game){game.reset();game.finished=false;pauseGame(false)}};$('exit-game').onclick=quit;
pauseDlg.addEventListener('cancel',e=>{e.preventDefault();pauseGame(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game&&!pauseState)pauseGame(true)});
