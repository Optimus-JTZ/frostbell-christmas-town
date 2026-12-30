import * as T from './three.module.min.js';
import {group,bake,ball,tube,block,rod,star,band} from './town-kit.js';
import {cast} from './tiny-faces.js';
const cream=0xffeac6,eye=0x271826,gold=0xffbb45,red=0xac2b33;
const shadow=new T.MeshBasicMaterial({color:0x34204e,transparent:true,opacity:.28,depthWrite:false});
export function resident(world,i){
 const [,,k,body,scarf]=cast[i],rabbit=i===4,panda=i===3,deer=i===0,beak=i===1||i===6;
 const root=group(world),bob=group(root),figure=group(bob),arms=[],feet=[];
 const fur=parseInt(body.slice(1),16),color=parseInt(scarf.slice(1),16);
 const shade=ball(root,0,.029,0,.451,.023,.342,shadow);
 ball(figure,0,.52,0,.348,.412,.296,color);
 ball(figure,0,1.08,0,.481,.416,.423,fur);
 const cap=i===5||i===6||i===7;
 for(let s of [-1,1]){
  if(rabbit){
    const a=group(figure,s*.203,1.343,0);a.rotation.z=-s*.233;
    ball(a,0,.211,0,.126,.344,.099,cream);ball(a,0,.232,.05,.075,.261,.061,0xe99291)
  }else if(i===5||i===2||i===1){
    const a=group(figure,s*.293,1.411,0);a.rotation.z=-s*.343;tube(a,0,0,0,.029,.185,.363,fur,7);tube(a,0,-.022,.082,.018,.095,.245,0xdf8892,7)
  }else if(i!==6){
    const a=group(figure,s*.351,1.34,0);a.rotation.z=-s*.89;ball(a,0,.055,0,.13,.19,.083,panda?eye:fur);ball(a,0,.079,.033,.089,.117,.066,panda?0x543739:0xe58a73);
    if(deer){
     rod(figure,[s*.193,1.367,0],[s*.246,1.695,0],.047,0x7c4724,9);
     for(const [x,y] of [[.38,1.65],[.23,1.767]]){rod(figure,[s*.22,1.57,0],[s*x,y,0],.039,0x7c4724);ball(figure,s*x,y,0,.04,.04,.04,0x7c4724)}
    }
  }
  if(beak||i===5)ball(figure,s*.155,1.064,.292,.223,.248,.132,cream);
  if(panda)ball(figure,s*.184,1.089,.353,.129,.159,.075,eye).rotation.z=s*.36;
  ball(figure,s*.179,1.105,panda?.414:.399,.061,.079,.041,panda?0x08050d:eye);
  ball(figure,s*.193,1.137,panda?.45:.432,.019,.019,.015,0xfff9df,true);
  ball(figure,s*.262,1.002,.359,.071,.038,.029,0xe98777);
  if(i===2)for(let j of [-1,1])rod(figure,[.274*s,.984,.335],[.493*s,.981+j*.045,.345],.008,eye);
  const a=group(bob,s*.269,.689,0);a.rotation.z=.5*s;arms.push(a);
  ball(a,0,-.137,0,.116,.209,.141,color);tube(a,0,-.255,0,.126,.123,.063,cream);
  ball(a,0,-.325,0,.128,.127,.125,panda?eye:fur);bake(a,false);
  const leg=group(bob,s*.159,.267,0);feet.push(leg);
  ball(leg,0,-.123,.053,.143,.121,.203,beak?gold:0x582e2b);tube(leg,0,-.048,0,.104,.117,.151,0x3d2932);bake(leg,false);
 }
 if(cap){
   ball(figure,0,1.4,-.018,.369,.236,.348,color);
   tube(figure,0,1.379,0,.369,.392,.095,cream,18);ball(figure,0,1.651,0,.121,.111,.113,cream)
 }
 if(!beak){
   ball(figure,0,.982,.389,.174,.118,.096,cream);ball(figure,0,1.015,.478,deer?.083:.047,deer?.066:.034,.047,deer?0xb81328:eye);
   for(let s of [-1,1])rod(figure,[0,.961,.484],[s*.043,.946,.477],.009,eye)
 }else tube(figure,0,1.016,.461,.008,.102,.184,0xf09125,9).rotation.x=Math.PI/2;
 tube(figure,0,.783,0,.374,.329,.109,cream,20);
 tube(figure,0,.763,0,.374,.338,.103,i===4?0x237567:red,20);
 block(figure,.139,.622,.27,.13,.226,.085,i===4?0x237567:red).rotation.z=.33;
 ball(figure,0,.721,.342,.057,.06,.044,gold);
 for(const y of [.397,.514])ball(figure,0,y,.287,.029,.03,.026,gold);
 if(i===7){block(figure,-.187,.449,.27,.295,.197,.108,0x8a4428);block(figure,-.187,.477,.344,.197,.108,.017,cream);ball(figure,-.187,.477,.367,.024,.024,.016,red)}
 if(i===6||i===1)star(figure,0,1.402,.39,.076,gold);
 if(i===5||i===2){ball(figure,0,.392,-.375,.138,.151,.337,fur);ball(figure,0,.413,-.639,.099,.117,.159,cream)}
 bake(figure,false);
 return {root,shade,bob,feet,arms,i,top:rabbit?2.03:1.87}
}

import {pocket} from './pocket-stage.js';
import {makePip} from './woolly.js';
export function sitFriend(f,t,smile=0){
 f.shade.visible=false;f.bob.position.y=.026*Math.sin(t*3.8);
 f.bob.rotation.x=.046*Math.sin(t*2.1)+smile*.21;
 for(let j=0;j<2;j++){
   f.feet[j].rotation.x=-1.09;f.feet[j].position.y=.18;
   f.arms[j].rotation.x=-.71-.09*Math.sin(t*3+j)-smile*.94;
   f.arms[j].rotation.z=(j?1:-1)*(.39+smile*.41)
 }
}
export function seatedPip(p,t,tap=0){
 p.shadow.visible=p.sled.visible=false;p.bird.rotation.z=.022*Math.sin(t*4);p.bird.rotation.x=.072+tap*.12;
 p.eyes.scale.y=Math.min(1,.21+Math.abs(t%3.8-1.3)*17);
 for(let j=0;j<2;j++){
  p.feet[j].position.z=.245;p.feet[j].rotation.x=-.34;
  p.wings[j].rotation.z=(j?1:-1)*(.51+tap*.41);p.wings[j].rotation.x=-.51-.08*Math.cos(4*t)-tap*.62
 }
}
// This open coach shares the actual carriage's pivot, axles and coupling.
export function rideSeats(friends,on,t){
 const w=friends.w,r=w.land.train,body=r.cars[1].body;
 if(!on){
   if(!friends.coach)return;
   for(const [o,v] of friends.original)o.visible=v;
   friends.coach.visible=false;
   if(friends.rider){friends.rider.root.removeFromParent();friends.root.add(friends.rider.root);friends.rider.root.scale.setScalar(1);friends.rider.root.rotation.set(0,0,0);
     friends.rider.shade.visible=true;friends.rider.bob.rotation.x=0;
     friends.rider.feet.forEach(leg=>leg.position.y=.267);friends.rider.nav=0;friends.rider.path=[];
     [friends.rider.x,friends.rider.z]=w.paths.nearest(w.x+1.34,w.z);friends.rider=null}
   return
 }
 if(!friends.coach){
   friends.original=body.children.map(o=>[o,o.visible]);
   const cab=friends.coach=group(body),wood=group(cab);cab.visible=false;
   block(wood,0,.23,0,1.107,.123,.522,0x512e2b);
   block(wood,0,.348,0,1.069,.183,.548,0xb32632);
   for(const d of [-1,1]){
    block(wood,0,.436,d*.268,1.098,.042,.036,gold);
    block(wood,0,.278,d*.278,1.078,.031,.026,gold);
    block(wood,d*.506,.508,0,.063,.43,.548,0x13514d);block(wood,d*.508,.71,0,.076,.043,.601,gold);
    for(const side of [-1,1]){
     tube(wood,d*.512,.774,side*.243,.036,.036,.546,gold,9);
     ball(wood,d*.512,1.043,side*.243,.061,.075,.061,0xffe9a0,true);
     block(wood,d*.251,.456,0,.403,.108,.45,0x1e644e)
    }
    for(let j=-2;j<=2;j++)star(wood,j*.203,.357,d*.288,.05,gold)
   }
   bake(wood,false);friends.traveller=makePip(cab,pocket);
   const p=friends.traveller.root;p.scale.setScalar(.371);p.position.set(.239,.493,0);p.rotation.y=-.525;
 }
 if(!friends.coach.visible||!friends.rider&&friends.follower){
   for(const [o] of friends.original)o.visible=false;
   friends.coach.visible=true;
   if(friends.follower){
    const f=friends.rider=friends.follower;friends.coach.add(f.root);
    f.root.visible=true;f.root.position.set(-.219,.481,0);f.root.scale.setScalar(.335);f.root.rotation.set(0,.49,0)
   }
 }
 if(friends.rider)sitFriend(friends.rider,t,Math.max(0,Math.sin(t*3.17)));
 seatedPip(friends.traveller,t,.55+.41*Math.sin(t*3.17))
}
export const playthings=['雪球','金铃铛','毛线球','竹叶球','小月亮','纸飞机','小行星','小包裹'];
function plaything(g,i){
 const p=group(g),leaf=0x328864;
 if(i===7){
   block(p,0,0,0,.31,.27,.28,red);
   block(p,0,0,0,.055,.28,.291,cream);block(p,0,0,0,.32,.279,.053,cream);
   for(const d of [-1,1])band(p,.058*d,.182,0,.054,.016,gold,true,true,12).rotation.z=d*.55
 }else if(i===5){
   for(const d of [-1,1]){
     const tri=new T.BufferGeometry();
     tri.setAttribute('position',new T.Float32BufferAttribute([.346,.02,0,-.241,.043,0,-.219,.19,.27*d,-.22,-.066,0],3));
     tri.setIndex([0,1,2,0,3,1]);tri.computeVertexNormals();
     const m=new T.Mesh(tri,new T.MeshBasicMaterial({color:d<0?0xfff7dc:0xa6e1f6,side:T.DoubleSide}));
     p.add(m)
   }
   block(p,-.21,.013,0,.036,.093,.037,red);
 }else if(i===1){
   tube(p,0,.025,0,.091,.162,.236,gold,14);
   band(p,0,-.079,0,.157,.024,cream);band(p,0,.155,0,.053,.014,red,true);
   ball(p,0,-.111,0,.06,.067,.06,red)
 }else{
   const tint=[0xf5fbff,gold,0xef5482,0xf6f4d9,0xffb524,cream,0x66cadd][i];
   ball(p,0,0,0,.195,.195,.195,tint,i===4||!i);
   if(i===6){
    band(p,0,0,0,.288,.021,gold).rotation.z=.452;
    ball(p,.257,.136,0,.072,.072,.072,red)
   }else if(i===2||i===3){
    for(let j=0;j<4;j++){
     const ring=band(p,0,0,0,.192,.013,i===2?0xffafa3:leaf,true);
     ring.rotation.x=Math.PI*j/4;ring.rotation.y=.5
    }
    if(i===3)for(let s of [-1,1])ball(p,.074*s,.221,0,.063,.13,.037,leaf).rotation.z=-s*.86
   }else if(i===4){
    for(let s of [-1,1])ball(p,.07*s,.021,.173,.024,.033,.018,eye);
    star(p,.142,.142,.047,.098,cream)
   }else{
    for(let j=0;j<3;j++)band(p,0,0,0,.192,.011,0x7acffb,true,true,12).rotation.y=j*Math.PI/3;
    star(p,0,.021,.196,.098,0x428cbb)
   }
 }
 bake(p,false);
 return p
}
export function toss(g,i,t,host,done){
 const p=plaything(g,i),button=document.createElement('button');
 button.type='button';button.className='returnToy';button.hidden=true;
 host.append(button);
 const toy={p,i,at:t,beat:0,button,done,send:false,waiting:false};
 button.onclick=()=>{if(toy.waiting){toy.send=true;button.hidden=true}};
 return toy
}
export function stopToss(toy){
 if(!toy)return;
 toy.button.remove();toy.p.removeFromParent();
 toy.p.traverse(m=>{if(m.isMesh&&!m.geometry.userData.shared)m.geometry.dispose()})
}
export function catchBall(toy,f,player,t,sound){
 const a=f.root.position,b=player.root.position;
 if(f.i!==toy.i||a.distanceToSquared(b)>30||t-toy.at>12){stopToss(toy);return false}
 const dir=toy.beat%2,phase=(t-toy.at)/(.98-.038*toy.beat),k=Math.min(1,phase),u=dir?1-k:k;
 const reach=Math.min(.28,.42/Math.max(.2,a.distanceTo(b)));
 toy.p.position.lerpVectors(a,b,reach+u*(1-2*reach));
 toy.p.position.y+=.92+1.09*4*k*(1-k);
 toy.p.position.x+=Math.sin(4*t)*.035;
 toy.p.position.z+=.301;
 toy.p.rotation.z=toy.i===5?(dir?Math.PI:0)+.47*(1-2*k):.26*Math.sin(t*4)+k*Math.PI*2;
 const wave=Math.cos(k*Math.PI)**6;
 for(const [j,sign] of [[0,-1],[1,1]]){
   f.arms[j].rotation.x=-1.23*wave;f.arms[j].rotation.z=sign*.54;
   player.wings[j].rotation.z=sign*(.45+.99*wave)
 }
 if(!dir&&k>.54&&!toy.waiting){
   toy.waiting=true;toy.button.hidden=false;
   toy.button.textContent='抛回'+playthings[toy.i]+'  ·  '+(toy.beat/2+1)+' / 3';
   sound(67)
 }
 if(k===1&&(dir?phase>1.29:toy.send)){
   toy.send=toy.waiting=false;toy.beat++;toy.at=t;
   sound(dir?74:79);
   if(toy.beat===6){stopToss(toy);toy.done();return false}
 }
 return true
}
