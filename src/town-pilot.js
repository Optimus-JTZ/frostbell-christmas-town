import {clamp,dist} from './town-map.js';
import {v} from './town-kit.js';
const limit=(a,b,x)=>Math.min(b,Math.max(a,x));
const approach=(x,y,hz,dt)=>x+(y-x)*(1-Math.exp(-hz*dt));
const arc=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const smooth=t=>{t=limit(0,1,t);return t*t*(3-2*t)};
const $=id=>document.getElementById(id);

// Preserve slow movement near the rim of the dead zone. Magnetic cardinal directions
// fade smoothly into diagonals, with no slope discontinuity at the crossing.
export function padVector(x,y){
  const len=Math.hypot(x,y);
  if(len<.116)return [0,0];
  const r=limit(0,1,(len-.116)/.884);
  const pull=a=>a*smooth((Math.abs(a)-.071)/.214);
  x=pull(x/len);y=pull(y/len);
  const k=r*(.53+.47*r)/Math.max(.001,Math.hypot(x,y));
  return [x*k,y*k]
}
export class TownPilot{
  constructor(walk,controls=null){
    this.pad=controls?.pad||document.getElementById('townPad');
    this.w=walk;this.base=this.yaw=walk.yaw;
    this.vx=this.vz=this.block=0;this.lean=0;
    const button=controls?.center||$('townCenter');
    button.onclick=()=>this.center();
    this.reset()
  }
  reset(){
    this.vx=this.vz=0;this.side=0;this.lean=0;
    this.input=null;this.centering=false;

    this.pad.classList.remove('pushed')
  }
  snap(){
    this.input=this.look=null;this.centering=false;
    this.base=this.yaw=this.w.yaw;this.filtered=this.w.yaw;this.elevation=this.w.pitch;this.pitch=this.w.pitch;this.range=this.w.range
  }
  center(){
    const w=this.w;
    if(!w.active||w.ride||w.mode==='detail')return;
    if(w.mode==='high')w.overview();
    // Reframe only on an explicit request. Walking never turns the camera.
    this.goal=this.yaw+arc(this.yaw,w.facing+Math.PI);this.centering=true;
    if(w.set){w.zoom=1;w.pitch=w.site?.187:.112}
    else{w.range=10.35;w.pitch=.169}
    w.manualView=false;w.post.sound.cue('view')
  }
  bindMouse(view){
    this.view=view;
    view.addEventListener('contextmenu',e=>{if(this.w.active)e.preventDefault()});
    view.addEventListener('mousemove',e=>{
      if(document.pointerLockElement===view&&this.w.active)this.drag(e.movementX,e.movementY,true)
    });
    document.addEventListener('pointerlockchange',()=>{
      if(document.pointerLockElement===view)this.w.say('鼠标控制视角　·　Esc 退出',2.35)
    })
  }
  unlock(){
    if(this.view&&document.pointerLockElement===this.view)document.exitPointerLock?.()
  }
  lock(){
    if(document.pointerLockElement===this.view){this.unlock();return}
    if(!this.view?.requestPointerLock||this.w.ride||this.w.mode!=='walk')return;
    try{this.view.requestPointerLock()?.catch(()=>this.w.say('按住右键拖动，也可以环视'))}catch{}
  }
  drag(dx,dy,mouse=false){
    const scale=mouse?.00385:limit(.00155,.00304,2.56/Math.max(innerWidth,innerHeight));
    if(!mouse){
      const gain=.72+.28*smooth((Math.hypot(dx,dy)-1)/16);
      dx=limit(-66,66,dx)*gain;dy=limit(-50,50,dy)*gain*.88
    }
    this.orbit(-dx*scale,dy*scale*.716)
  }
  orbit(dx,dy){
    const w=this.w;
    this.centering=false;this.look=null;
    w.yaw+=dx;this.yaw=this.base=w.yaw;
    if(w.mode!=='walk')return;
    w.pitch=limit(w.set?-.092:-.113,w.set?.965:1.308,w.pitch+dy);
    w.manualView=true
  }
  zoomBy(k){
    const w=this.w;
    if(w.mode!=='walk'||w.ride||!Number.isFinite(k))return;
    w.manualView=true;
    if(w.set)w.zoom=limit(.49,2.24,w.zoom*limit(.794,1.26,k));
    else w.range=limit(2.68,32,w.range*limit(.794,1.26,k))
  }
  wheel(e){
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?360:1);
    this.zoomBy(Math.exp(limit(-.43,.43,pixels*(e.ctrlKey?.008:.00138))))
  }
  follow(dt){
    const w=this.w;
    if(this.centering){
      w.yaw=approach(w.yaw,this.goal,12,dt);
      if(Math.abs(this.goal-w.yaw)<.002){w.yaw=this.goal;this.centering=false}
    }
    const touch=this.padTouch??=matchMedia('(pointer:coarse)').matches;
    const blend=touch?1-Math.exp(-17*Math.min(dt,.064)):1;
    const filter=(a,b)=>Math.abs(a-b)<.0006?b:a+(b-a)*blend;
    this.filtered=filter(this.filtered??w.yaw,w.yaw);this.elevation=filter(this.elevation??w.pitch,w.pitch);
    this.yaw=this.base=this.filtered
  }
  steer(mx,mz,speed,dt){
    const w=this.w,mag=Math.hypot(mx,mz),pressed=mag>.002;
    // The control axes track the lens every frame, including when two fingers
    // are moving at the same time. Facing belongs exclusively to the character.
    const angle=this.filtered??w.yaw;
    const co=Math.cos(angle),sn=Math.sin(angle);
    const factor=speed/Math.max(1,mag),tx=(co*mx+sn*mz)*factor,tz=(co*mz-sn*mx)*factor;
    const reverse=tx*this.vx+tz*this.vz<0;
    const hz=pressed?(reverse?43:w.sled?12:25):(w.sled?18:43);
    const slices=Math.max(1,Math.ceil(dt*90));
    for(let i=0;i<slices;i++){
      const d=dt/slices;
      this.vx=approach(this.vx,tx,hz,d);this.vz=approach(this.vz,tz,hz,d);
      if(!pressed&&Math.hypot(this.vx,this.vz)<.058){this.vx=this.vz=0;this.side=0;break}
      this.slide(this.vx*d,this.vz*d)
    }
    this.lean=approach(this.lean,limit(-1,1,arc(w.facing,Math.atan2(tx,tz)))*Math.min(1,mag),11,dt);
    const pointer=this.pad;
    if(pressed)pointer.style.setProperty('--heading',Math.atan2(mx,-mz)+'rad');
    pointer.classList.toggle('pushed',pressed)
  }
  slide(dx,dz){
    const w=this.w,p=w.paths,x=w.x,z=w.z;
    const step=Math.hypot(dx,dz);if(step<.000001)return;
    if(p.walkable(x+dx,z+dz)){w.x+=dx;w.z+=dz;return}
    // Follow curved outlines tangentially, including the tree at the start.
    // A straight-on approach to a small pole goes gently around its nearer side.
    for(const [a,b,r] of p.circles){
      const rx=x-a,rz=z-b;
      if((rx+dx)**2+(rz+dz)**2>=r*r)continue;
      const dot=rz*dx-rx*dz;
      if(Math.abs(dot)>step*r*.12)this.side=Math.sign(dot);
      const turn=this.side||1;
      const travel=turn*step*Math.min(1,Math.max(r<1?.83:.57,Math.abs(dot)/(r*step)));
      const ox=rz*travel/r,oz=-rx*travel/r;
      if(p.walkable(x+ox,z+oz)){w.x+=ox;w.z+=oz;return}
      break
    }
    // Project the remaining movement along a wall instead of stopping at a rotated facade.
    let m=0,ux=0,uz=0;
    for(const [a,b,rx,rz,,yaw=0] of p.solids){
      const px=x+dx-a,pz=z+dz-b;
      if(Math.max(Math.abs(px),Math.abs(pz))>rx+rz)continue;
      const c=Math.cos(yaw),s=Math.sin(yaw);
      if(Math.abs(c*px-s*pz)>rx||Math.abs(s*px+c*pz)>rz)continue;
      for(const [sx,sz] of [[c,-s],[s,c]]){
        const dot=dx*sx+dz*sz;
        if(Math.abs(dot)>m&&p.walkable(x+dot*sx,z+dot*sz)){m=Math.abs(dot);ux=dot*sx;uz=dot*sz}
      }
      if(m){w.x+=ux;w.z+=uz}return
    }
    if(dx&&p.walkable(x+dx,z))w.x+=dx;
    if(dz&&p.walkable(w.x,z+dz))w.z+=dz
  }
  // Hold the chosen distance. The foreground shader cuts away obstructions.
  frame(dt,g){
    const w=this.w,h=w.hop;
    if(h){this.range=w.range;this.pitch=w.pitch;this.block=0;this.g=g}
    const yaw=this.yaw,s=Math.sin(yaw),c=Math.cos(yaw);
    this.range=approach(this.range??w.range,w.range,10,dt);
    this.pitch=approach(this.pitch??w.pitch,w.pitch,18,dt);
    this.g=approach(this.g??g,g,18,dt);
    const pitch=this.pitch,range=this.range*limit(1,1.34,.86/w.world.camera.aspect);
    const span=range*Math.cos(pitch),camY=range*Math.sin(pitch);
    const height=this.g+1.08+Math.min(1.22,range*.121)*Math.max(.08,1-pitch);
    this.shop=this.alley=this.block=0;
    const eyeHeight=Math.max(this.g+.9,height+camY);
    return {eye:v(w.x+s*span,eyeHeight,w.z+c*span),look:v(w.x,height,w.z)}
  }
}
