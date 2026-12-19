// Universal action input. Pointer capture keeps each simultaneous finger independent.
// The virtual steer/throttle/brake concept follows MIT-licensed Turbo Kart Rally:
// github.com/Salman4256/kart-rally-race, src/touch.js (attribution in THIRD_PARTY.md).
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function deadzone(x,y,zone=.15){const r=Math.hypot(x,y);if(r<=zone)return {x:0,y:0};const n=clamp((r-zone)/(1-zone),0,1);return {x:x/r*n,y:y/r*n}}
export class UniversalInput {
  constructor({controls,move,look,settings,onAction}) {
    this.settings=settings;this.onAction=onAction;this.keys=new Set();this.held=new Map();this.axes={move:{x:0,y:0},look:{x:0,y:0}};this.enabled=true;this.padPrev={};this.controls=controls;this.drag={x:0,y:0};this.cleanup=[];
    this.bindStick(move,'move');this.bindStick(look,'look');this.bindButtons();
    this.listen(window,'keydown',e=>{if(!this.enabled||e.target.closest?.('dialog,input,select'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();this.keys.add(e.code);if(!e.repeat){if(e.code==='KeyC')this.fire('camera');if(e.code==='KeyR')this.fire('reset');if(e.code==='Escape')this.fire('pause')}});
    this.listen(window,'keyup',e=>this.keys.delete(e.code));this.listen(window,'blur',()=>this.reset());this.listen(document,'visibilitychange',()=>{if(document.hidden)this.reset()});
    this.listen(window,'gamepaddisconnected',()=>{this.padPrev={}});this.refresh();
  }
  listen(el,type,fn,opts){el.addEventListener(type,fn,opts);this.cleanup.push(()=>el.removeEventListener(type,fn,opts))}
  fire(action){if(this.enabled)this.onAction?.(action)}
  bindStick(el,name){let id=null;const knob=el.querySelector('.stick-knob');const update=e=>{const r=el.getBoundingClientRect();if(r.width===0)return;const max=r.width*.32;let x=(e.clientX-r.left-r.width/2)/max,y=(e.clientY-r.top-r.height/2)/max;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}this.axes[name]=deadzone(x,-y,this.settings.deadzone);knob.style.transform=`translate(${x*max}px,${y*max}px)`};const clear=()=>{id=null;this.axes[name]={x:0,y:0};knob.style.transform='translate(0,0)'};this.listen(el,'pointerdown',e=>{if(!this.enabled||id!==null)return;e.preventDefault();e.stopPropagation();id=e.pointerId;el.setPointerCapture(e.pointerId);update(e)});this.listen(el,'pointermove',e=>{if(e.pointerId!==id)return;e.preventDefault();update(e)});for(const type of ['pointerup','pointercancel','lostpointercapture'])this.listen(el,type,e=>{if(e.pointerId===id)clear()});this.cleanup.push(clear);this['clear_'+name]=clear}
  bindButtons(){for(const el of this.controls.querySelectorAll('[data-action]')){const a=el.dataset.action;const clear=e=>{if(this.held.get(a)===e.pointerId){this.held.delete(a);el.classList.remove('pressed')}};this.listen(el,'pointerdown',e=>{if(!this.enabled)return;e.preventDefault();e.stopPropagation();el.setPointerCapture(e.pointerId);this.held.set(a,e.pointerId);el.classList.add('pressed');if(['camera','reset'].includes(a))this.fire(a)});for(const type of ['pointerup','pointercancel','lostpointercapture'])this.listen(el,type,clear)}}
  bindLookCanvas(canvas){let id=null,lx=0,ly=0;this.listen(canvas,'pointerdown',e=>{if(!this.enabled||id!==null)return;id=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(id)});this.listen(canvas,'pointermove',e=>{if(e.pointerId!==id)return;this.drag.x+=e.clientX-lx;this.drag.y+=e.clientY-ly;lx=e.clientX;ly=e.clientY});for(const t of ['pointerup','pointercancel','lostpointercapture'])this.listen(canvas,t,e=>{if(e.pointerId===id)id=null})}
  setEnabled(v){this.enabled=v;if(!v)this.reset()}
  refresh(){const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;this.controls.classList.toggle('visible',this.enabled&&(this.settings.touch==='always'||(this.settings.touch==='auto'&&touch)));document.documentElement.style.setProperty('--stick',this.settings.size+'px');document.documentElement.style.setProperty('--control-opacity',this.settings.opacity)}
  reset(){this.keys.clear();this.held.clear();this.clear_move?.();this.clear_look?.();this.drag={x:0,y:0};this.controls.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))}
  sample(){if(!this.enabled)return {steer:0,throttle:0,lookX:0,lookY:0,brake:false,boost:false};const K=this.keys;const xm=(K.has('KeyD')||K.has('ArrowRight')?1:0)-(K.has('KeyA')||K.has('ArrowLeft')?1:0);const ym=(K.has('KeyW')||K.has('ArrowUp')?1:0)-(K.has('KeyS')||K.has('ArrowDown')?1:0);
    let pad=null;try{pad=[...(navigator.getGamepads?.()??[])].find(Boolean)}catch{}let pm={x:0,y:0},pl={x:0,y:0};let brake=K.has('Space')||this.held.has('brake'),boost=K.has('ShiftLeft')||K.has('ShiftRight')||this.held.has('boost');
    if(pad){pm=deadzone(pad.axes[0]||0,-(pad.axes[1]||0),this.settings.deadzone);pl=deadzone(pad.axes[2]||0,-(pad.axes[3]||0),this.settings.deadzone);brake ||= !!pad.buttons[1]?.pressed||!!pad.buttons[6]?.pressed;boost ||=!!pad.buttons[0]?.pressed||!!pad.buttons[7]?.pressed;for(const [index,a] of [[3,'camera'],[9,'pause'],[8,'reset']]){const p=!!pad.buttons[index]?.pressed;if(p&&!this.padPrev[index])this.fire(a);this.padPrev[index]=p}}
    const select=(...v)=>v.reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a,0);const out={steer:select(xm,this.axes.move.x,pm.x),throttle:select(ym,this.axes.move.y,pm.y),lookX:select(this.axes.look.x,pl.x),lookY:select(this.axes.look.y,pl.y),dragX:this.drag.x,dragY:this.drag.y,brake,boost};this.drag={x:0,y:0};return out
  }
  dispose(){this.reset();for(const f of this.cleanup)f();this.cleanup=[]}
}
