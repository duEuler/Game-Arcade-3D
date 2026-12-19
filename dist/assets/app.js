import {UniversalInput} from './input.js';
import {MODES} from './sim.js';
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
function hud(s){const m=MODES[s.mode];$('mode-label').textContent=m.title;const target=m.targets[s.index];$('objective').textContent=target?'Destino '+(s.index+1)+' de '+m.targets.length+' · '+Math.round(Math.hypot(s.x-target[0],s.z-target[1]))+' m':s.complete?'Missão completa':'Explore a cidade';$('stats').textContent=Math.round(Math.abs(s.speed)*4)+' km/h · '+Math.floor(s.time)+' s · '+s.score+' pts'}
function pauseGame(value,openDialog=true){if(!game)return;pauseState=value;game.pause(value);if(value&&openDialog&&!pauseDlg.open){$('pause-text').textContent='Sua sessão está preservada.';pauseDlg.showModal()}if(!value&&pauseDlg.open)pauseDlg.close()}
function finish(s){const key='ga3d-best-'+s.mode;const prior=safeGet(key,null);if(prior===null||s.time<prior)safeSet(key,s.time);pauseGame(true);$('pause-text').textContent=`Missão concluída em ${s.time.toFixed(1)} s · ${s.score} pontos. ${prior===null||s.time<prior?'Novo recorde!':''}`;showToast('Missão concluída');}
function quit(){launch++;if(pauseDlg.open)pauseDlg.close();if(dlg.open)dlg.close();game?.dispose();input?.dispose();game=null;input=null;pauseState=false;$('play').hidden=true;$('lobby').hidden=false;$('loading').hidden=true;document.body.style.overflow='';}
async function start(mode){quit();const token=++launch;activeMode=mode;$('lobby').hidden=true;$('play').hidden=false;document.body.style.overflow='hidden';$('loading').hidden=false;$('mode-label').textContent=MODES[mode].title;$('objective').textContent='Carregando…';$('stats').textContent='';try{gameModule??=await import('./game.js');if(token!==launch)return;
 input=new UniversalInput({controls:$('controls'),move:$('move-stick'),look:$('look-stick'),settings,onAction:a=>{if(a==='camera')game?.flipCamera();else if(a==='reset'){game?.reset();if(game)game.finished=false}else if(a==='pause')pauseGame(!pauseState)}});
 const callbacks={hud,toast:showToast,finish,error:t=>{showToast(t);pauseGame(true)}};
 try{game=new gameModule.CityGame($('stage'),mode,input,settings,callbacks)}catch(webglError){console.warn('WebGL indisponível; usando renderização por software.',webglError.message);const {SoftwareGame}=await import('./software.js');if(token!==launch)return;game=new SoftwareGame($('stage'),mode,input,settings,callbacks)}
 $('loading').hidden=true;showToast(game.constructor.name==='SoftwareGame'?'Modo 3D por software ativo':'Siga o marcador luminoso · boa viagem!');window.__arcadeDebug={getState:()=>game?.state?{...game.state}:null,getInput:()=>input?.sample(),mode:()=>activeMode};
 }catch(err){console.error(err);if(token===launch){quit();alert('Não foi possível inicializar WebGL. Verifique a aceleração gráfica do navegador.')}}}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>start(b.dataset.mode));
$('back').onclick=quit;$('pause').onclick=()=>pauseGame(true);$('resume').onclick=()=>pauseGame(false);$('restart').onclick=()=>{if(game){game.reset();game.finished=false;pauseGame(false)}};$('exit-game').onclick=quit;
pauseDlg.addEventListener('cancel',e=>{e.preventDefault();pauseGame(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game&&!pauseState)pauseGame(true)});
