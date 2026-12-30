import {pass} from './north-pass.js';
import {put} from './sugarloaf.js';
import * as T from './three.module.min.js';
import {group,band,rod,model,tube,bake,glowTexture,mat} from './town-kit.js';
import {soft,lump} from './alpine-row.js';
const wine=0xa21431,gold=0xffbd58;
export function makePip(parent,travel=false){
  const piece=(base,k,...args)=>put(base,travel?'Lite'+k:k,...args);
  const root=group(parent),bird=group(root),body=piece(bird,'PipCoat'),sled=group(root);
  const eyes=piece(bird,'PipEyes',null,0,.889,0),hat=piece(bird,'PipCap',null,0,1.065,0);
  const pack=piece(bird,'PipPost',null,0,.524,-.358);
  const scarf=piece(bird,'PipScarf',null,-.275,.657,-.326);
  const wings=[],feet=[];
  for(const s of [-1,1]){
    const wing=group(bird,s*.308,.56,0);
    piece(wing,s<0?'PipFinA':'PipFinB');
    wings.push(wing);
    const foot=group(bird,s*.16,.074,.086);
    piece(foot,s<0?'PipBootA':'PipBootB');foot.rotation.y=.201*s;feet.push(foot);
    const runner=group(sled,s*.345,0,0);
    soft(runner,0,.082,0,.092,.117,1.39,wine);
    soft(runner,0,.033,0,.095,.028,1.404,gold);
    rod(runner,[0,.08,.663],[0,.29,.932],.058,gold,12);
    band(runner,0,.316,.844,.092,.027,gold,true,false,23).rotation.y=1.571;
    for(const z of [-.449,.401]){
      soft(runner,0,.176,z,.08,.243,.094,0x88352c);
      lump(runner,s*.048,.168,z,.023,.031,.031,gold)
    }
  }
  for(let j=-2;j<=2;j++)soft(sled,j*.166,.29,0,.146,.102,1.248,j%2?0x98461d:0xd1843e);
  for(const p of [body,scarf,sled,eyes])bake(p,false);
  const shadow=model(root,new T.PlaneGeometry(2.482,1.91),new T.MeshBasicMaterial({color:0x160b2b,map:glowTexture(),transparent:true,opacity:.97,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),0,.035,0);
  shadow.rotation.x=-Math.PI/2;shadow.renderOrder=1;
  const knit=group(bird),tail=group(scarf);
  const wear=colors=>{
    knit.visible=tail.visible=!!colors;
    if(!colors)return;
    if(!knit.children.length){
      for(let i=0;i<6;i++){
        soft(tail,-.15*Math.sin(i*.4),-.029-i*.08,.006,.185,.089,.17,colors[i]);
        tube(knit,0,.555+i*.023,0,.417,.418,.026,colors[i],36)
      }
    }else for(let i=0;i<6;i++){
      tail.children[i].material=mat(colors[i]);knit.children[i].material=mat(colors[i])
    }
  };
  return {root,bird,sled,wings,feet,scarf,body,shadow,wear,eyes,pack,hat}
}

export function animatePip(p,x,z,y,a,beat,walk,sled,visible,t,speed=walk*3.4){
    pass.style(p);p.root.visible=visible;p.root.position.set(x,y,z);p.root.rotation.y=a;
    p.sled.visible=sled;p.bird.position.y=(sled?.328:0)+Math.sin(t*2.3)*.011+(!sled?.062*walk*Math.abs(Math.sin(beat)):0);
    p.bird.rotation.z=sled?0:.094*walk*Math.sin(beat);
    p.bird.rotation.x=walk*(sled?.14:.107);
    p.pack.rotation.z=-.107*walk*Math.sin(beat-.74);
    p.pack.position.y=.524+.022*walk*Math.cos(2*beat-.6);
    p.pack.rotation.x=.041+.14*walk*(1+Math.cos(beat*2-.37));
    p.hat.rotation.z=-.77*p.bird.rotation.z;
    p.hat.rotation.x=.012*walk*Math.cos(2*beat-.44);
    const blink=(t+Math.sin(t*.357)*.591)%3.84;
    p.eyes.scale.y=.073+.927*Math.min(1,Math.abs(blink-.58)*13);
    p.scarf.rotation.z=.084*Math.sin(5.1*t+beat*.17)*(.16+walk);
    p.shadow.scale.x=1+walk*.091;
    p.scarf.rotation.x=.54+Math.min(1,speed*.21)+.15*Math.sin(6.27*t);
    for(let i=0;i<2;i++){
      const step=beat+i*Math.PI;
      p.feet[i].position.z=.09+(sled?.19:Math.sin(step)*.147*walk);
      p.feet[i].position.y=.076+(sled?0:.074*Math.max(0,Math.cos(step))*walk);
      p.feet[i].rotation.x=sled?-.19:-Math.cos(step)*.25*walk;
      p.wings[i].rotation.z=(i?1:-1)*(.116+walk*.63+Math.sin(t*3.6)*.108);
      p.wings[i].rotation.x=.51*walk*Math.sin(beat+Math.PI*i);
    }
}
