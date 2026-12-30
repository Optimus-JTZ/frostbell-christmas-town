import {aperture,setLens,roomDolly,frameSubject} from './standard-lens.js';
import * as T from './three.module.min.js';
import {v,group,tube,ball,rod,tau,rand} from './town-kit.js';
const pi=Math.PI,up=v(0,1,0);
function soft(a){a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)}
const phase=(u,d,arrive=.72,leave=.64)=>soft(Math.min(u/arrive,(d-u)/leave));
const spin=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function teddy(s,base,x,y,z,yaw,scale){
  // Work in world space, so the bed can be cut away independently during a hug.
  let at=base.localToWorld(v(x,y,z)),angle=yaw+base.rotation.y;
  const obj=group(s.scene,at.x,at.y,at.z);
  obj.rotation.y=angle;obj.scale.setScalar(scale);
  s.part('FeltBody',0,0,0,0,1,obj);
  const head=s.part('FeltHead',0,.962,0,0,1,obj);
  const arms=[s.part('FeltPawL',-.284,.59,0,0,1,obj),s.part('FeltPawR',.284,.59,0,0,1,obj)];
  return {kind:'hug',obj,at,angle,scale,head,arms,reset(){
    obj.position.copy(at);obj.rotation.set(0,angle,0);obj.scale.setScalar(scale);
    for(const g of [head,...arms])g.rotation.set(0,0,0)
  }}
}
function restore(s){
  const p=s.pip;p.root.rotation.x=p.root.rotation.z=0;p.root.scale.setScalar(1);p.bird.rotation.y=0;
  for(let i=0;i<2;i++){
    const sign=i?1:-1,f=p.feet[i],h=p.wings[i];
    f.position.x=sign*.16;f.rotation.y=sign*.201;
    h.position.set(sign*.308,.56,0);h.rotation.y=0;h.scale.setScalar(1)
  }
}
export function endScene(w,now=false){
  const d=w.playing;if(!d)return;
  if(!now){d.duration=Math.min(d.duration,w.clock-d.start+.71);return}
  d.seat.reset?.();restore(w.set);w.playing=null;w.near=null;w.hintUntil=0;
  document.getElementById('roomAct').hidden=true
}
export function beginScene(w,a){
  const s=w.set,o=a.seat||s.seats?.[a.id];if(!o)return false;
  const {kind}=o,from=v(w.x,.018,w.z);
  const obj=o.horses?o.horses.reduce((p,r)=>p.getWorldPosition(v()).distanceToSquared(from)<r.getWorldPosition(v()).distanceToSquared(from)?p:r):o.obj;
  w.spotlight=null;w.playing={seat:o,kind,obj,start:w.clock,duration:({hug:6.86,rock:8.53,round:10.4,cup:5.786,dance:6.66})[kind]||6.4,from,prev:-1};
  return true
}
export function riding(p,k,wave=0){
  for(let i=0;i<2;i++){
    const side=i?1:-1,h=p.wings[i],f=p.feet[i];
    f.position.x=side*(.16+k*.171);f.position.z=.092+.091*k;f.position.y=.076-.144*k;
    f.rotation.x=-k*.468;f.rotation.y=side*(.201+.486*k);
    h.rotation.x=-k*(1.415-.919*wave*i);h.rotation.z=side*(-.29+wave*i*2.86)*k;
    h.position.z=.116*k;h.scale.y=1+.273*k
  }
}
function pose(w,d,f,u,focus){
  const s=w.set,p=s.pip,{seat:o,kind,obj,from}=d,root=p.root;
  const turn=(b)=>root.rotation.y+=spin(root.rotation.y,b)*f;
  if(kind==='hug'){
    const a=Math.atan2(o.at.x-from.x,o.at.z-from.z),dir=v(Math.sin(a),0,Math.cos(a));
    const press=soft((f-.625)/.375)*(.85+.15*Math.sin(4*u)),sway=.085*f*Math.cos(2.63*u);
    turn(a);root.position.addScaledVector(dir,Math.min(.295,o.at.distanceTo(from)*.232)*f);
    const dest=root.position.clone().addScaledVector(dir,.806-.172*press);
    dest.y=.109+.065*press+.033*Math.sin(2.63*u);
    obj.position.copy(o.at).lerp(dest,f);obj.position.y+=Math.sin(f*pi)*.239;
    obj.scale.setScalar(o.scale+(.79-o.scale)*f);
    obj.rotation.set(-.063*press,o.angle+spin(o.angle,a+pi+.146)*f,-sway);
    o.head.rotation.set(.09*press,-.427*press,.192*press);
    p.bird.rotation.set(-.068*press,.167*press,sway+.056*press);
    p.eyes.scale.y*=1-.924*soft((press-.667)*4);
    for(let j=0;j<2;j++){
      const side=j?1:-1,h=p.wings[j],b=o.arms[j];
      b.rotation.set(f*(-1.956+.18*press),side*.156*press,side*(.7-.62*press)*f);
      h.rotation.set(-f*1.511,-side*.216*press,side*(1.041-.904*press)*f);
      h.position.z=.169*f;h.position.y=.56-.082*press;h.scale.y=1+.533*f
    }
    const middle=root.position.clone().addScaledVector(dir,.31);middle.y=.787;
    const side=v(dir.z,0,-dir.x);
    const ang=(w.site?1:.935)*(2.962+.19*Math.cos(u*.881))*focus;
    return [middle.clone().addScaledVector(side,ang).addScaledVector(dir,.697*Math.sin(u*.69)*focus).add(v(0,.649,0)),middle]
  }
  if(kind==='cup'||kind==='dance'){
    const sip=kind==='cup',nod=soft(1.19-Math.cos(u*3.885)*.97),base=sip?.313:0;
    turn(sip?-.193:.285);p.bird.rotation.z=f*(sip?.045:.163)*Math.sin(u*5.724);
    if(sip){
      root.position.lerp(v(5.658,.018,1.014),f);
      const m=obj;
      p.bird.rotation.x=f*(.149-.13*nod);
      const pos=p.bird.localToWorld(v(0,.34+.152*nod,.712-.044*nod));
      m.visible=f>0;m.scale.setScalar(.258*f);m.position.copy(o.at).lerp(pos,f);
      m.position.y+=.56*Math.sin(f*pi);m.rotation.copy(root.rotation);m.rotateX(-.16*nod*f)
    }else{
      root.rotation.y+=tau*soft((u-2.38)/1.76);root.position.y+=.221*Math.abs(Math.sin(u*5.73))*f;
      root.position.x+=.247*f*Math.sin(2.859*u)
    }
    for(let j=0;j<2;j++){
      const h=p.wings[j];h.rotation.z=(j?1:-1)*f*(sip?-.27:1.713+Math.sin(u*5.73+j*pi)*.917);
      h.rotation.x=-f*(sip?1.136+nod*.386:.537);h.position.z=base*f;h.scale.y=1+.348*f
    }
    const center=(sip?root.position:from).clone().add(v(0,.758,0));
    return [center.clone().add(v(sip?.33:-1.36,sip?.62:.713,sip?1.924:3.04).multiplyScalar(focus)),center]
  }
  const a=obj.getWorldQuaternion(new T.Quaternion()),point=obj.localToWorld(v(...o.anchor)),carousel=kind==='round';
  const trans=soft((u-.14)/.61)*soft((d.duration-u)/.582),scale=carousel?.744:.886;
  root.position.lerp(point,trans);root.position.y+=Math.sin(trans*pi)*.852;
  root.scale.setScalar(1+(scale-1)*trans);
  root.quaternion.slerp(a.clone().multiply(new T.Quaternion().setFromAxisAngle(up,pi/2)),trans);
  p.bird.rotation.x=trans*(.114+.053*Math.sin(u*4.61));p.shadow.visible=trans<.113;
  riding(p,trans,carousel?Math.max(0,Math.sin(u*2.022)):0);
  const step=Math.floor(u*(carousel?1.68:1.505));
  if(step!==d.prev&&trans>.9){d.prev=step;w.game.motif([step%2?55:48],.088,'bell')}
  const look=point.clone().add(v(.088,.109,0)),side=v(1,0,0).applyQuaternion(a);side.y=0;side.normalize();
  const eye=look.clone().addScaledVector(v(-side.z,0,side.x),(carousel?3.83:4.55)*focus).addScaledVector(side,(carousel?1.19:1.421+.627*Math.sin(.664*u))*focus);
  eye.y=look.y+(carousel?.651:1.264);
  return [eye,look]
}
export function sceneFrame(w){
  const d=w.playing;if(!d)return;
  const s=w.set,c=w.camera,u=w.clock-d.start,f=phase(u,d.duration);
  if(w.clock>=w.hintUntil)document.getElementById("cabinHint").hidden=true;
  if(u>=d.duration){endScene(w,true);return}
  const [eye,look]=pose(w,d,f,u,Math.max(1,1.157/c.aspect));
  const k=phase(u,d.duration,.917,.686);
  const old=c.quaternion.clone();c.position.lerp(frameSubject(eye,look,c.aspect),k);c.lookAt(look);
  c.quaternion.copy(old.slerp(c.quaternion,k));c.updateMatrixWorld();
  if(k>.29){s.sight(c,look,true);if(d.seat.keep)d.seat.keep.visible=true}
}

export function parlourScenes(s,clock,hearth,gram,guard){
  const cup=s.part('KindCup',0,0,0,0,.34);cup.visible=false;
  const air=group(cup);
  for(let k=0;k<5;k++)ball(air,0,0,0,.065,.061,.068,0xffe4c9,true);
  s.seats.cocoa={kind:'cup',obj:cup,at:v(5.893,1.565,-.901),reset(){cup.visible=false}};
  s.seats.gram={kind:'dance',obj:gram};
  const chick=s.part('RedBreast',0,.33,0,0,.523,clock);
  const sticks=[-1,1].map(dir=>{
    const stick=group(guard,.254*dir,.754,.308);
    rod(stick,[0,0,0],[-dir*.22,.048,.314],.023,0xb87329);ball(stick,-dir*.22,.048,.314,.058,.056,.058,0xffcf78);return stick
  });
  const peek=s.part('Purr',0,.239,0,0,.584,s.chest);
  const sheet=group(s.scene,.212,.515,-5.11);
  const snow=new Float32Array(3*152),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(snow,3));geo.userData.sheet=true;
  const snowMat=new T.PointsMaterial({size:.049,color:0xfafaff,transparent:true,depthWrite:false});s.materials.add(snowMat);
  const flakes=new T.Points(geo,snowMat);flakes.frustumCulled=false;sheet.add(flakes);
  s.actions.push(t=>{
    const age=k=>t-(s.events[k]??-10);
    const a=age('clock'),pop=phase(a,4.946,.517,.47);
    chick.visible=pop>0;chick.position.set(0,.37+.178*Math.abs(Math.sin(4.71*a)),.188+.786*pop);
    chick.scale.setScalar(.613*pop);chick.rotation.y=.685*Math.sin(3.14*a);chick.rotation.x=.236*Math.cos(8.77*a);
    const b=age('chest'),lift=phase(b-.241,4.053,.54,.544);
    peek.visible=lift>0;peek.position.y=.12+lift*(.65+.081*Math.sin(6*b));peek.rotation.y=1.106+.491*Math.sin(3.191*b);peek.scale.setScalar(.56*lift);
    for(let k=0;k<2;k++)sticks[k].rotation.x=age('soldier')<4?-.59+.778*Math.sin(t*15+pi*k):.474;
    if(cup.visible)air.children.forEach((p,j)=>{const k=(j*.2+t*.688)%1;p.position.set(Math.cos(j*21+k)*.218,1.26+.879*k,.087);p.scale.setScalar(.085*Math.sin(pi*k))});
    const u=age('window');sheet.visible=u<7;
    if(sheet.visible){
      snowMat.opacity=phase(u,7,.433,1);
      for(let k=0;k<152;k++){
        snow[k*3]=4.63*(rand(k*53)-.5)+.193*Math.cos(k+u*1.612);
        snow[k*3+1]=4.592*(1-(rand(k*15)+u*(.19+rand(k+76)*.183))%1);
        snow[k*3+2]=rand(k+31)*.67
      }geo.attributes.position.needsUpdate=true
    }
  })
}
