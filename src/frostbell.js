import {raisedStones} from './frost-detail.js';
import {squareClock} from './new-quarter.js';
import {airLantern} from './belfries.js';
import {valley,verge} from './fairy-hills.js';
import {merge} from './street-tools.js';
import {winterLane} from './lantern-walk.js';
import {facadeTick,landmarks} from './snowfront.js';
import {theatre,station,chimneyRoof,pipesAtNight,tablet} from './snow-distance.js';
import {put} from './sugarloaf.js';
import {stationDetails,carTrimmings} from './platform.js';
import {makePip,animatePip} from './woolly.js';
import {squareFir} from './frost-fir.js';
import * as T from './three.module.min.js';
import {carriageBody,wheels} from './railway.js';
import {roads,railway,neighbourhoods,winterStreets} from './town-blocks.js';
import {tau,v,rand,group,ball,block,mat,tube,rod,band,star,bake,model,label,garland,palette,shimmers,halo,glowTexture} from './town-kit.js';

const {red,green,leaf,wood,snow,slate,cream,dark,gold}=palette;
const up=v(0,1,0),cool=0x26405b,sugar=0xfff1e0;
const ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
const wrap=(x,n)=>((x%n)+n)%n;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);


const ornamentColors=[0xffaf47,0xf8d17a,0xce283b,0xf4e2ab,0xcd3551,0x78b4be];
function nightTrain(parent,full,lights){
  const path=new T.CatmullRomCurve3(railway.map(([x,z])=>v(x,.115,z)),true,'centripetal');
  path.arcLengthDivisions=1900;path.updateArcLengths();
  const length=path.getLength(),scale=1.97;
  const at=d=>path.getPointAt(wrap(d,length)/length);
  const forward=d=>path.getTangentAt(wrap(d,length)/length);
  const side=d=>forward(d).cross(up).normalize();
  const rail=group(parent);
  for(const s of [-1,1]){
    const samples=Array.from({length:460},(_,i)=>at(length*i/460).addScaledVector(side(length*i/460),s*scale*.153));
    const curve=new T.CatmullRomCurve3(samples,true);
    model(rail,new T.TubeGeometry(curve,tablet?248:512,.05,tablet?5:6,true),0x715546)
  }
  for(let i=0;i<length/.48;i++){
    const p=at(i*.48),f=forward(i*.48);
    block(rail,p.x,.038,p.z,.19,.075,1.04,i%3?wood:0x65433b).rotation.y=Math.atan2(-f.z,f.x);
  }
  bake(rail,false);if(full)verge(parent,lights,path);
  const depot=group(parent,-16.12,0,28.15);
  block(depot,0,.18,1.62,8,.36,2.81,0x806359);
  block(depot,0,.375,1.62,8.11,.08,2.85,cream);
  for(let i=-13;i<=13;i++)block(depot,i*.286,.43,1.62,.274,.05,2.81,0x9d6646);
  block(depot,0,1.52,0,5,2.86,2.16,red);
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      const face=group(depot,s*1.47,1.5,j*1.13);
      block(face,0,0,0,1.35,1.23,.11,cream);block(face,0,0,j*.07,1.15,1.08,.06,0xffbc5b,true);
      block(face,0,0,j*.12,1.18,.045,.058,dark);block(face,0,0,j*.13,.052,1.06,.07,dark);
      block(depot,s*2.48,1.45,j*1.08,.14,2.92,.14,dark)
    }
    const roof=group(depot,0,3.55,0);roof.rotation.x=s*.41;
    block(roof,0,0,s*1,6,.23,2.11,leaf);block(roof,0,.17,s*1,6.02,.15,2.16,snow);
    block(depot,s*2.74,1.83,2.36,.155,2.75,.15,leaf);
    block(depot,0,1.27,1.09*s,.93,2.43,.12,leaf);
    if(s<0&&full)continue;
    const clock=tube(depot,0,3.15,2.023*s,.38,.38,.13,0xffd494,24,true);clock.rotation.x=Math.PI*.5;
    band(depot,0,3.15,2.11*s,.397,.043,gold,true);
    rod(depot,[0,3.15,2.14*s],[.17,3.3,2.14*s],.024,dark);rod(depot,[0,3.15,2.14*s],[0,2.92,2.14*s],.022,dark);
    const sign=group(depot,0,2.49,2.40*s);if(s<0)sign.rotation.y=Math.PI;label(sign,0,0,0,'FROSTBELL  ·  26',3.22);
  }
  garland(depot,[-2.8,2.81,2.35],[2.8,2.81,2.35],.29,15,null);
  for(const x of [-17.57,-14.67])lights.push([x,1.5,29.48,2.6,0xffa044]);
  if(full)for(const s of [-1,1]){
    put(depot,'DepotGable',null,s*2.507,0,0).rotation.y=s*Math.PI*.5;
    lights.push([-16.12+s*2.899,1.53,28.15,2.9,0xffb466])
  }
  stationDetails(depot,lights);bake(depot,true);theatre(depot,tablet?16.3:21,station);
  const train=group(parent),cars=[];
  for(const [kind,base,r,d] of [[0,.75,.135,0],[1,.73,.107,1.29],[2,.56,.102,2.38],[3,.58,.104,3.42]]){
    const body=full?(kind?carriageBody(kind):put(train,'NorthStar')):group(train);
    if(!body.parent)train.add(body);body.scale.setScalar(scale);
    if(full&&kind)carTrimmings(body,kind);
    if(full){
      if(kind)body.traverse(o=>{
        if(o.material?.map?.wrapS===T.RepeatWrapping)o.material=mat(o.material.color.getHex())
      });
      merge(body)
    }
    if(!full){block(body,0,.39,0,.98,.47,.425,kind?green:red);block(body,0,.68,0,1.08,.11,.55,gold)}
    const axles=[0,1].map(()=>{const pivot=group(train),spin=group(pivot);pivot.scale.setScalar(scale);if(full){if(kind)wheels(spin,r);else put(spin,'DriverAxle');merge(spin)}return {pivot,spin}});
    const link=kind?tube(train,0,0,0,.048,.048,1,0xc67a34,8):null;
    cars.push({kind,base,r,offset:d*scale,axles,body,link});
  }
  const pins=[-1,1].map(side=>{
    const pivots=cars[0].axles.map(({spin})=>ball(spin,0,side*.065,side*.238,.033,.033,.042,red));
    return {pivots,bar:tube(train,0,0,0,.034,.034,1,gold,8)};
  });
  const shaft=(m,a,b)=>{m.position.copy(a).lerp(b,.5);m.scale.y=a.distanceTo(b);m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())};
  halo(cars[0].body,.564,.716,0,.99,0xffc06c,.94);
  for(const x of [-.37,-.12,.12,.37])for(const side of [-1,1])halo(cars[1].body,x,.652,side*.19,.26);
  const puffs=Array.from({length:13},()=>halo(train,0,0,0,1,0xffefdc));
  return {at,side,forward,length,scale,cars,d:-5.7,fast:false,paused:false,
    tick(dt,t,camera){
      if(!this.paused)this.d=wrap(this.d+dt*(this.fast?6.05:3.52),length);
      const detailed=!tablet||camera.position.distanceToSquared(at(this.d-3))<314;
      let prev;
      for(const car of cars){
        const d=this.d-car.offset,h=car.base*scale*.5,l=at(d-h),r=at(d+h),f=r.clone().sub(l).normalize(),b=car.body;
        b.position.copy(l).lerp(r,.5);b.rotation.y=Math.atan2(-f.z,f.x);
        for(const [j,{pivot,spin}] of car.axles.entries()){
          pivot.visible=detailed;pivot.position.copy(j?r:l);pivot.position.y+=scale*(car.r+.021);
          pivot.quaternion.copy(b.quaternion);spin.rotation.z=-d/(scale*car.r);
        }
        if(prev)shaft(car.link,prev,r.addScaledVector(up,.435));
        prev=l.addScaledVector(up,.435);
      }
      for(const {bar,pivots} of pins){bar.visible=detailed;if(detailed)shaft(bar,pivots[0].getWorldPosition(v()),pivots[1].getWorldPosition(v()))}
      puffs.forEach((q,i)=>{
        q.visible=detailed||i%3===0;if(!q.visible)return;
        const u=(t*.56+i/puffs.length)%1;
        q.position.copy(at(this.d+.59-(this.paused?0:u*2.7)));q.position.y+=scale*.87+u*2.46;q.position.x+=u*(.47+.34*Math.sin(i*3+t));
        q.material.opacity=.264*(1-u);q.scale.setScalar(.55+u*2.05);
      })
    }};
}
function merryGoRound(parent,lights){
  const base=group(parent,-22.6,0,9),deck=group(parent,-22.6,0,9);
  tube(base,0,.14,0,3.04,3.22,.28,leaf,40);
  tube(base,0,.328,0,3.06,3.09,.13,red,40);
  tube(base,0,.411,0,2.97,3.09,.06,0xeac684,40);
  theatre(put(base,'Canopy'),16.7,chimneyRoof);
  theatre(put(base,'Organ'),15,g=>tube(g,0,1.882,0,.792,.876,3.21,leaf,12));
  const riders=[];
  const mid=group(deck);
  tube(mid,0,.47,0,2.96,2.96,.096,0xaf6a43,40);
  for(let i=0;i<8;i++){
    const a=tau*i/8,p=group(mid);p.rotation.y=a;
    tube(p,.475,2.117,2.11,.052,.052,3.53,gold,8);
    const animal=group(deck,Math.sin(a)*2.11,1.55,Math.cos(a)*2.11);animal.rotation.y=a;
    // The hanging ponies have their own free legs, and can move up and down
    // the brass pole. Switch to a small silhouette at the far end of the square.
    const fur=[0xe6b575,cream,0x9c5635,sugar][i%4],saddle=i%2?leaf:red;
    const lod=new T.LOD(),near=put(animal,'Pony',[fur,saddle,i%2?red:leaf,0x622f23],0,-.557,0);
    const far=group(animal);
    near.scale.setScalar(.706);near.traverse(o=>{if(o.isMesh)o.castShadow=false});
    ball(far,0,0,0,.542,.21,.205,fur);
    ball(far,.398,.197,0,.168,.33,.175,fur).rotation.z=-.39;
    ball(far,.568,.41,0,.256,.166,.139,fur);
    for(const s of [-1,1])rod(far,[s*.23,-.08,0],[s*.49,-.448,0],.087,fur);
    block(far,0,.13,0,.398,.248,.427,saddle);
    bake(far,false);animal.add(lod);lod.addLevel(near,0);lod.addLevel(far,17.5,.07);
    riders.push(animal);
  }
  for(let i=0;i<24;i++){
    const a=tau*i/24;
    lights.push([-22.6+3.48*Math.sin(a),3.51,9+3.48*Math.cos(a),.78,0xffbf6c])
  }
  bake(base,true);bake(mid,false);
  return {riders,deck}
}
function balloonPort(parent){
  const pad=group(parent,-22,0,-13.2),envelope=group(parent,-22,0,-13.2),silk=group(envelope);
  tube(pad,0,.18,0,2.12,2.24,.36,wood,32);
  tube(pad,0,.37,0,2.16,2.16,.06,cream,32);
  for(let j=0;j<4;j++){
    const g=group(pad);g.rotation.y=.7854+tau*j/4;
    tube(g,0,.78,2.1,.112,.112,1.43,leaf);ball(g,0,1.54,2.1,.127,.19,.127,0xffd46e,true)
  }
  theatre(put(silk,'Gondola'),17,g=>{
    tube(g,0,1,0,.901,.769,.958,wood,12);
    for(let j=0;j<4;j++){const a=tau*j/4;rod(g,[.81*Math.sin(a),1.39,.81*Math.cos(a)],[1.419*Math.sin(a),4.38,1.419*Math.cos(a)],.041,wood)}
  });
  airLantern(silk);
  const flame=ball(envelope,0,2.54,0,.167,.551,.16,0xffd376,true);
  halo(envelope,0,2.68,0,2.32,0xff9d4c,.9);bake(pad,false);bake(silk,false);
  return {envelope,flame};
}
function cocoaLane(parent,lights){
  const market=group(parent,22.6,0,10);
  for(const [k,[x,z,a]] of [[0,[0,-1,0]],[1,[1.65,-3.16,-.602]],[2,[-3.09,.43,.894]]]){
    const g=group(market,x,0,z);g.rotation.y=a;
    const shade=[red,leaf,0x8c3e52][k];
    block(g,0,.49,0,2.61,.968,1.5,wood);block(g,0,1,0,2.8,.186,1.62,cream);
    for(let i=-4;i<=4;i++){
      block(g,i*.284,.48,.77,.26,.85,.082,i%2?shade:0x965a38);
      const roof=group(g,i*.32,2.82,0);
      for(const side of [-1,1]){const strip=group(roof);strip.rotation.x=.46*side;block(strip,0,0,.568*side,.33,.144,1.209,i%2?shade:sugar)}
      ball(roof,0,-.58,1.012,.178,.19,.105,i%2?shade:sugar);
      ball(roof,0,-.59,1.107,.059,.06,.066,0xffce7c,true);
      if(k!==0){
        const col=ornamentColors[(i+8)%6];
        ball(g,i*.27,1.237,.429,.12,.122,.127,col);
        if(k===1)tube(g,i*.27,1.434,.429,.024,.024,.18,gold)
      }
    }
    for(const s of [-1,1]){block(g,1.212*s,1.73,.64,.106,1.741,.1,dark);block(g,1.212*s,1.73,-.64,.106,1.741,.1,dark)}
    block(g,0,1.63,-.67,2.41,1.26,.132,shade);
    label(g,0,2.48,1.12,['HOT COCOA','TOYS','CANDY'][k],2.07);
    garland(g,[-1.19,2.2,.721],[1.19,2.2,.721],.295,9,null);
    lights.push([22.6+x,1.92,10.68+z,2.59,0xffaf59]);
  }
  bake(market,true);
  const cup=put(parent,'CocoaCup',null,22.6,1.01,9.52);
  const glow=halo(cup,0,.63,0,1.12,0xffaf5b,.48);
  const rim=halo(cup,0,.21,.39,.72,0xffcb8b,.38);
  return cup;
}
function snowPark(parent){
  return ['SnowFoot','SnowCoat','SnowHat'].map(name=>put(parent,name,null,23,0,-8.1))
}
function musicPavilion(parent,lights){
  const frame=group(parent,2,0,-17.72),pipes=[];
  block(frame,0,.29,0,6.42,.56,2.81,leaf);block(frame,0,.604,0,6.5,.117,2.88,cream);
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.719,h=3.36-.24*i;
    const key=group(parent,2+x,.661,-16.88);block(key,0,.1,0,.648,.2,1,cream);block(key,0,.099,.52,.6,.182,.064,i%2?red:leaf);
    if(![2,6,7].includes(i))block(key,.347,.252,-.184,.217,.139,.611,dark);
    pipes.push(halo(parent,2+x,1.18+h,-18.12,1.71,0xffdd94,.12));pipes.at(-1).userData.key=key;
  }
  theatre(put(frame,'PipeOrgan'),19,pipesAtNight);
  garland(frame,[-3.26,4.81,.52],[3.26,4.81,.52],.46,18,null);
  for(const s of [-1,1]){
    star(frame,s*3.24,5,.5,.36);lights.push([2+s*3.24,5,-17.22,1.68,0xffcc6c]);
  }
  label(frame,0,1,-16.2+17.72,'CAROL  HALL',2.24);bake(frame,true);return pipes
}

export class Frostbell{
  constructor(village){
    this.village=village;
    const root=this.root=group(village.scene),full=!!village.renderer,lights=[];
    this.full=full;const trees=neighbourhoods(root,lights,full);this.grove=trees.slice(0,trees.nearCount);this.forest=trees.slice(trees.nearCount);village.townTrees=trees;
    winterStreets(village);if(full)this.kerbs=raisedStones(root,roads);
    this.train=nightTrain(root,full,lights);
    this.fir=squareFir(root,lights);this.carousel=merryGoRound(root,lights);this.balloon=balloonPort(root);
    this.cocoa=cocoaLane(root,lights);this.man=snowPark(root);this.pipes=musicPavilion(root,lights);
    this.clock=0;this.manCount=0;this.builtAt=-10;this.poured=-10;this.chimed=-30;
    if(full){valley(root,lights);this.flourishes=landmarks(root,lights)}this.lane=winterLane(root,lights);this.light=shimmers(root,lights);if(full&&lights.chimneys)this.hearth=flues(root,lights.chimneys,this.light);this.pip=makePip(root,tablet);this.pip.root.visible=false;
    this.seeds=[];this.marks=group(root);
    this.steps=Array.from({length:32},()=>{const footprint=ball(this.marks,0,0,0,.078,.009,.146,0x8599b8);footprint.visible=false;return footprint});
    this.count=0;this.travelled=0;
    this.target=band(root,0,.12,0,.42,.029,0xffe09e,false,true,24);this.target.visible=false;
    this.orbs=group(root);
    this.snowball=ball(root,0,0,0,.255,.255,.255,snow);this.snowball.visible=false;
    this.flashAt=-30;this.wonder=-100;
    if(full){
      // A handful of lights travel in a single point pass as snow blows through the streets.
      const geo=new T.BufferGeometry(),coords=[],attrs=[];
      for(let i=0;i<1700;i++){
        coords.push(rand(i+71)*74-37,rand(i+2879)*12,rand(i+9491)*64-32);attrs.push(rand(i+148))
      }
      geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('seed',new T.Float32BufferAttribute(attrs,1));
      const snowing=new T.ShaderMaterial({uniforms:{sec:{value:0}},transparent:true,depthWrite:false,
        vertexShader:`uniform float sec;attribute float seed;varying float k;
        void main(){vec3 p=position;p.y=mod(p.y-sec*(.44+.38*seed),12.);p.x+=sin(.61*sec+seed*30.)*.54;
        vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(29./max(.9,-q.z),1.,5.);
        k=(.39+.28*seed)*(1.-smoothstep(18.,38.,-q.z))*smoothstep(0.,.34,p.y);}`,
        fragmentShader:`varying float k;void main(){gl_FragColor=vec4(.92,.95,1.,k*(1.-smoothstep(.14,.5,length(gl_PointCoord-.5))));}`});
      this.fall=geo;this.snow=snowing.uniforms.sec;root.add(new T.Points(geo,snowing))
    }
  }
  makeTokens(info){
    for(const item of info){
      const [x,z]=item.stop,rig=group(this.orbs,x,1,z);
      const coin=star(rig,0,0,0,.32);const a=halo(rig,0,0,.051,1.7,0xffb33c,.88);
      const ring=band(rig,0,0,0,.41,.019,0xffe5a0,true,true,22);
      this.seeds.push({rig,coin,a,ring,id:item.id,x,z})
    }
  }
  step(x,z,y,a,dt,speed,sled,visible,t){
    const p=this.pip;
    this.travelled+=speed*dt;
    const beat=this.travelled*4.19,walk=Math.min(1,speed/.97);
    animatePip(p,x,z,y,a,beat,walk,sled,visible,t,speed);
    if(visible&&this.travelled-(this.stepAt||0)>(sled?.205:.36)){
      this.stepAt=this.travelled;
      for(let j=0;j<(sled?2:1);j++){
        const m=this.steps[this.count++%this.steps.length],off=sled?(j?-.34:.34):(this.count%2?.137:-.137);
        m.position.set(x+off*Math.cos(a),y+.014,z-off*Math.sin(a));m.rotation.y=a;
        m.scale.set(sled?.034:.081,.016,sled?.22:.14);m.visible=true;m.userData.at=t;
      }
    }
    for(const m of this.steps)if(m.visible&&t-m.userData.at>7.1)m.visible=false
  }
  animate(dt,t,game){
    this.kerbs?.(game);squareClock(t);facadeTick(t,game,this.village.camera);this.flourishes?.(t);this.lane.tick(t,game);
    const elapsed=Math.max(0,Math.min(.1,t-this.clock));this.clock=t;
    const ride=game?.active?game.ride:null;
    if(this.snow)this.snow.value=t;
    this.light.time.value=t;this.light.px.value=(this.village.visibleHeight||this.village.canvas.height)*1.14;
    this.train.tick(elapsed,t,this.village.camera);
    this.carousel.deck.rotation.y+=elapsed*(ride==='carol'?.82:.256);
    this.carousel.riders.forEach((obj,i)=>{obj.position.y=1.5+Math.sin(this.carousel.deck.rotation.y*4+i*1.61)*.304});
    const h=this.balloon.envelope;
    const ret=this.balloon.returnTrip;
    if(ride==='balloon')this.balloon.returnTrip=null;
    else if(ret){
      const u=Math.min(1,(t-ret.at)/4.12);
      h.position.lerpVectors(ret.p,v(-22,.08,-13.2),ease((u-.17)/.66));
      h.position.y+=13*Math.min(ease(u/.28),ease((1-u)/.28));
      if(u>=1)this.balloon.returnTrip=null;
    }else h.position.lerp(v(-22,.08+.068*Math.sin(t*2),-13.2),1-Math.exp(-2.5*elapsed));
    this.balloon.flame.scale.y=.547+.117*Math.sin(t*15);
    this.fir.tip.quaternion.copy(this.village.camera.quaternion);this.fir.tip.rotateY(Math.sin(t*.74)*.44);this.fir.light.material.opacity=.85+.136*Math.sin(t*2.69);this.fir.tip.scale.setScalar(.519+.049*Math.sin(t*2.69));
    const pour=t-this.poured;
    const serving=Math.sin(Math.min(1,pour/4.05)*Math.PI);
    this.cocoa.position.set(22.6,1.087+.64*serving,9.52+1.49*serving);
    this.cocoa.rotation.z=.085*Math.sin(pour*4.2)*serving;
    this.cocoa.rotation.y=pour<4.05?.55*Math.sin(pour*2.24)*serving:0;
    const age=t-this.builtAt;
    this.man.forEach((obj,i)=>{
      obj.visible=i<this.manCount||i===0;
      const scale=i<this.manCount?1:i===0?.49:.01;
      obj.scale.setScalar(scale);
      obj.position.y=i===this.manCount-1&&age<.8?Math.sin(age*6)*.68*(1-age/.8):0;
      obj.rotation.y=i===2?Math.sin(t*.97)*.35:0;
    });
    if(this.snowball.visible){
      const u=Math.min(1,(t-this.tossAt)/.54);
      this.snowball.position.lerpVectors(this.throwFrom,v(23,.91+1.08*this.manCount,-8.1),u);this.snowball.position.y+=Math.sin(u*Math.PI)*1.91;
      if(u>=1){this.snowball.visible=false;this.manCount++;if(this.manCount===3)game?.routebook?.mark('snow');this.builtAt=t}
    }
    this.pipes.forEach((obj,i)=>{const u=t-(obj.userData.at??-4),a=Math.exp(-6*u);obj.material.opacity=a;obj.userData.key.position.y=.66-.145*a});
    this.seeds.forEach(({rig,id,ring,coin,a},i)=>{
      rig.visible=!!game?.active&&!game.stamps.includes(id)&&!ride;
      if(!rig.visible)return;
      rig.position.y=.93+.13*Math.sin(2.8*t+2*i);rig.quaternion.copy(this.village.camera.quaternion);
      coin.rotation.y=.62*Math.sin(t*3+i*2);ring.rotation.y=t*1.87+i;a.material.opacity=.82+.143*Math.sin(4*t+i);
    })
  }
}

// All the rising wisps are drawn together, with independent phase for each chimney.
function flues(root,anchors,uniforms){
  const geo=new T.BufferGeometry(),pt=[],u=[];
  for(let i=0;i<anchors.length;i+=3){
    for(let j=0;j<10;j++){
      pt.push(anchors[i],anchors[i+1],anchors[i+2]);
      u.push(j*.1+rand(i+217),rand(i+31),rand(i*12+j))
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pt,3));
  geo.setAttribute('parcel',new T.Float32BufferAttribute(u,3));
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
    vertexShader:`attribute vec3 parcel;uniform float px,time;varying vec2 veil;
    void main(){
      float t=fract(parcel.x+time*(.179+parcel.y*.049));
      vec3 p=position;
      p.y+=t*(2.26+parcel.y*.58);
      p.x+=t*(.16+.23*sin(time*.81+parcel.y*24.+6.*t))+1.01*t*t;
      p.z+=t*(.121*sin(time+t*8.+parcel.y*14.)+.29*(parcel.z-.5));
      vec4 q=modelViewMatrix*vec4(p,1.);
      float d=max(.1,-q.z);
      gl_Position=projectionMatrix*q;
      gl_PointSize=clamp(px*(.47+1.52*t)/d,1.,146.);
      veil=vec2((1.-t)*(1.-t)*.23*smoothstep(.0,.15,t)*smoothstep(2.,4.5,d)*(1.-smoothstep(15.,32.,d)),t);
    }`,
    fragmentShader:`varying vec2 veil;
    void main(){
      vec2 point=gl_PointCoord-.5;
      float a=1.-smoothstep(.0,.238,dot(point,point));
      gl_FragColor=vec4(mix(vec3(1.,.842,.72),vec3(.728,.814,1.),veil.y*1.22),a*veil.x);
    }`});
  const batch=new T.Points(geo,material);root.add(batch);return batch
}
