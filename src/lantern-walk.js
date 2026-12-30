import {pass} from './north-pass.js';
import {figurine} from './post-toys.js';
import {makeSanta} from './santa-ride.js';
import {gate} from './festival-arches.js';
import * as T from './three.module.min.js';
import {group,model,block,tube,ball,band,rod,star,tau,rand,v,halo} from './town-kit.js';
import {put} from './sugarloaf.js';
import {tablet} from './snow-distance.js';
import {drop,curve,cut,disc,beam,warp,merge,part,board,gold,white,sugar,red,wine,navy,ivory,leaf,pine,sea,ink,wood,toffee,sky,light,pink,plum,blue} from './street-tools.js';

import {garland} from './town-kit.js';
const pi=Math.PI,sides=[-1,1];
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
function windowed(x,end,inTime=.7,outTime=.8){return ease(Math.min(x/inTime,(end-x)/outTime))}
const birds=[0xfdc74b,0xe99042,0xffdb66];
function duck(g,id){
  const q=warp(g);q.scale.setScalar(id===0?1.09:.674);
  const c=id===0?white:birds[id-1],head=id===0?0x197164:c;
  drop(q,0,.245,0,.254,.204,.363,c);drop(q,0,.497,.206,.209,.19,.202,head);
  drop(q,0,.466,.416,.115,.054,.145,0xef7214);
  drop(q,0,.372,-.278,.104,.114,.172,c);
  tube(q,0,.367,.196,.205,.181,.062,red);
  for(let sign of sides){
    drop(q,.118*sign,.533,.359,.036,.041,.038,ink);drop(q,.128*sign,.544,.389,.012,.012,.01,white);
    drop(q,.193*sign,.264,-.024,.088,.106,.208,id?gold:0xb69064).rotation.x=.273;
    rod(q,[.137*sign,.059,-.187],[.137*sign,.059,.219],.021,sky);
    drop(q,.133*sign,.133,.026,.073,.059,.174,toffee)
  }
  return q
}
function pond(root){
  const g=group(root),family=Array.from({length:4},(_,i)=>duck(g,i));
  const grain=Array.from({length:10},(_,i)=>{
    const b=warp(g);drop(b,0,0,0,.055,.043,.058,i%2?gold:ivory);return b
  });
  merge(g);
  return (t,d,hero)=>{
    const feed=windowed(d-1.096,7.715,1.448,2.475);
    for(let j=0;j<4;j++){
      const q=family[j],a=t*.616-j*.487,k=windowed(d-1.095-j*.22,7.572,1.591,2.391);
      const bx=2+Math.sin(a)*2.29,bz=4.55+Math.cos(a)*1.529,angle=.5+j*.524;
      const x=3.26-Math.cos(angle)*.756,z=5.457-Math.sin(angle)*.772;
      const bite=Math.max(0,Math.sin(t*6.+j))**2*feed;
      q.position.set(bx+k*(x-bx),.161+.027*Math.sin(t*6+j)-.048*bite,bz+k*(z-bz));
      const yaw=Math.atan2(2.29*Math.cos(a),-1.529*Math.sin(a));
      q.rotation.set(.555*bite,yaw+k*Math.atan2(Math.sin(pi/2-angle-yaw),Math.cos(pi/2-angle-yaw)),.07*Math.sin(5*t+j),'YXZ')
    }
    grain.forEach((b,i)=>{
      const f=(d-1.145-i*.112)/.812;
      b.visible=f>0&&f<4.297+i*.214;if(!b.visible)return;
      const m=Math.min(1,f),a=i*2.346;
      b.position.copy(hero).add(v(-.266,.783,.115)).lerp(v(3.26+.23*Math.sin(a),.199,5.457+.19*Math.cos(a)),m);
      b.position.y+=Math.sin(m*pi)*.671
    })
  }
}
function express(root,lights){
  const g=group(root,8.538,0,-12.96),runner=warp(g,.513,.084,0);
  part(runner,'SugarSled',-.931,0,0,.926);
  for(let side of sides){
    rod(runner,[-.567,.426,side*.308],[1.057,.586,side*.261],.024,gold,7);
    for(let k=0;k<4;k++)drop(runner,.155+k*.199,.481+k*.026,side*.311,.055,.039,.047,ivory,true)
  }
  const deer=warp(runner,1,0,0);
  part(deer,'Fawn',0,0,0,.887,1.159);
  const driver=warp(runner,-1.391,.42,0);
  driver.rotation.y=.067;driver.scale.setScalar(.834);makeSanta(driver);
  const box=warp(runner,-.552,.44,0);
  for(let sign of sides){
    block(box,0,.339,sign*.304,.731,.667,.061,red);block(box,sign*.34,.339,0,.053,.67,.589,red);
    block(box,0,.351,sign*.338,.134,.678,.046,gold);block(box,sign*.371,.351,0,.042,.667,.138,gold)
  }
  const lid=warp(box,0,.681,-.282);block(lid,0,0,.272,.829,.167,.743,leaf);block(lid,0,0,.272,.139,.198,.754,gold);
  for(let side of sides)band(lid,side*.117,.195,.253,.104,.041,gold,true,false,12);
  const toy=warp(box);let current=-1;
  const post=group(g,-2.204,.039,-.49);
  part(post,'Waypost',0,0,0,.979);
  board(post,0,1.803,.262,1.62,.407,'驯鹿快递','Reindeer Post',pine);
  block(post,0,1.377,.186,1.297,.344,.103,red);board(post,0,1.377,.268,1.422,.332,'北极特快','North Pole',wine);
  for(let j=0;j<3;j++)part(post,j?'ParcelB':'ParcelA',j*.451-.295,0,.14+j*.205,.625,-.49+j*.372);
  merge(g);
  return (t,d)=>{
    // A shallow takeoff, a loop over the northern roofs and a landing on the post road.
    if(current!==pass.state.sleighToy&&pass.state.sleighToy!=null&&d<9){
      current=pass.state.sleighToy;toy.clear();toy.add(figurine(current))
    }
    const cycle=(t+14)%29,flight=windowed(cycle,15,2.93,2.83)*(1-ease(d/.963)*ease((12-d)/2.93)),u=(cycle-1.44)*tau/12.08;
    const greet=windowed(d,9,.85,1.1);
    runner.position.set(.513+12.86*flight*Math.sin(u),.076+flight*(6.934+.97*Math.sin(u*3))+.053*Math.sin(t*2.634),flight*(3.38-3.38*Math.cos(u)));
    runner.rotation.set(0,-Math.atan2(3.38*Math.sin(u),12.86*Math.cos(u))*flight,.136*flight*Math.sin(u*3));
    deer.position.y=Math.abs(Math.sin(t*4.3))*(.021+.24*flight);deer.rotation.y=.041*Math.sin(t*2)-.841*greet;
    deer.rotation.z=-greet*.164*Math.sin(t*4);driver.rotation.z=.111*Math.sin(2.773*t);
    const delivery=windowed(d-1.108,7.097,.529,.69);
    box.position.y=.441+.09*delivery;lid.rotation.x=-1.992*delivery;
    const pounce=windowed(d-1.534,6.582,.682,.749);
    toy.visible=pounce>0;toy.scale.setScalar(pounce*.816);toy.position.y=.51+pounce*(.167+.28*Math.abs(Math.sin(d*2.861)));
    toy.rotation.y=.647*Math.cos(3*d);
  }
}
function snowConcert(root){
  const stage=group(root,-21.684,.058,2.136);
  stage.rotation.y=.739;
  tube(stage,0,.131,0,1.788,1.879,.257,pine,20);tube(stage,0,.282,0,1.841,1.812,.073,white,20);
  for(let j=0;j<22;j++){
    const a=j*tau/22;drop(stage,Math.cos(a)*1.812,.162,Math.sin(a)*1.812,.051,.053,.062,j%2?light:red,true)
  }
  const bandmates=[];
  for(const i of [-1,0,1]){
    const q=warp(stage,i*1.018,.324,i?0:.381),hat=[leaf,red,blue][i+1];q.rotation.y=-i*.477;
    drop(q,0,.396,0,.446,.478,.428,white);drop(q,0,.994,0,.376,.362,.363,white);
    for(let s of sides)drop(q,s*.139,1.017,.331,.041,.051,.039,ink);
    tube(q,0,.931,.416,.012,.079,.314,0xff7621).rotation.x=1.653;
    for(let j=0;j<5;j++){const a=(j-2)*.4;drop(q,.176*Math.sin(a),.828-.043*Math.cos(a),.307,.017,.017,.017,ink)}
    tube(q,0,.723,0,.33,.42,.165,hat);tube(q,0,1.258,0,.442,.452,.075,hat);tube(q,0,1.427,0,.247,.302,.346,hat);
    tube(q,0,1.339,0,.303,.314,.087,gold);
    drop(q,0,1.61,0,.246,.042,.251,white);
    if(i===0){
      tube(q,0,.488,.571,.294,.283,.361,wine);
      for(let y of [.312,.653])tube(q,0,y,.571,.301,.303,.059,gold);
      tube(q,0,.692,.571,.286,.281,.036,ivory)
    }
    const sticks=sides.map(s=>{
      const hand=warp(q,s*.314,.668,.125);
      rod(hand,[0,0,0],[s*.124,-.051,.302],.034,wood);
      drop(hand,s*.123,-.054,.303,.087,.081,.1,red);
      if(!i){rod(hand,[s*.124,-.052,.302],[-s*.214,.012,.471],.025,wood);
        drop(hand,-s*.214,.012,.47,.061,.06,.061,ivory)}
      else if(i===1)part(hand,'HarpBell',s*.126,-.326,.316,.289);
      else disc(hand,s*.091,-.049,.41,.188,.053,gold,14).rotation.y=pi/2;
      return hand
    });bandmates.push({q,sticks})
  }
  merge(stage);stage.userData.verge=16.93;
  return (t,d)=>{
    const go=windowed(d,7.513,.369,.876);
    for(let [j,{q,sticks}] of bandmates.entries()){
      const beat=d*pi/.242+j*2;
      q.position.y=.324+go*Math.abs(Math.sin(beat/2))*.203;
      q.rotation.z=.049*Math.sin(t*1.991+j)+go*.116*Math.sin(beat*.5);
      for(let k=0;k<2;k++){
        const hand=sticks[k];hand.rotation.x=-.257-go*(.323+.64*Math.cos(beat+k*pi));
        if(!j)hand.rotation.y=(k?1:-1)*go*(.374+.561*Math.sin(beat/2))
      }
    }
  }
}
function redbreast(root){
  const tree=group(root,-3.987,0,18.425);
  tube(tree,0,.793,0,.111,.136,1.593,wood);part(tree,'HousePerch',0,1.503,0,.869,1.149);
  for(let s of sides){drop(tree,s*.337,.13,0,.611,.189,.452,white);part(tree,'Firling',s*.728,0,.297,.551)}
  const perch=v(-3.281,1.508,18.46);
  const friend=warp(root);part(friend,'RedBreast',0,0,0,.426);
  for(let s of sides)drop(friend,s*.157,.268,0,.117,.159,.095,wood);
  merge(tree);merge(friend);tree.userData.verge=17.77;friend.userData.verge=14.9;
  return (t,d,hero,w)=>{
    const q=windowed(d-.178,7.276,1.73,1.613);
    const dir=w?.land?.pip.root.rotation.y||0;
    const x=hero.x-.694*Math.cos(dir)+.061*Math.sin(dir),z=hero.z+.694*Math.sin(dir)+.061*Math.cos(dir);
    friend.position.copy(perch).lerp(v(x,hero.y+.575,z),q);
    const hop=.067*Math.max(0,Math.sin(t*3.713))**3;
    friend.position.y+=hop+1.321*Math.sin(q*pi);
    friend.rotation.set(.103+.164*Math.sin(t*3.63),1.994+q*(dir+1.11-1.994)+.18*Math.cos(t*2),Math.sin(pi*q)*.166*Math.sin(t*18.6));
  }
}

function furnishings(root,lights){
  // These four way signs sit in the verges. Separate batches preserve frustum culling.
  for(const [x,z,yaw,left,right] of [[-4.49,14.701,-.71,'玩具工坊','星光广场'],[9.916,2.326,-.817,'面包店','木马之家'],[-19.806,-3.404,1.78,'松针旅店','帆船船坞'],[16.676,-11.78,.023,'萤火灯铺','小雪人']]){
    const g=group(root,x,.023,z);g.rotation.y=yaw;
    part(g,'Waypost');board(g,.144,1.848,.281,1.474,.321,right,'',wine);board(g,-.164,1.423,.273,1.49,.327,left,'',pine);
    for(let s of sides){drop(g,s*.243,.106,.06,.492,.166,.416,white);drop(g,s*.182,2.136,.086,.45,.071,.143,white)}
    merge(g,true);g.userData.verge=18
  }
  for(const [x,z,angle,len] of [[-8.09,18.12,0,4],[5.558,18.329,0,5],[18.873,2.937,1.605,5],[-19.689,6.688,1.285,3],[-1.727,-11.279,-.104,4],[13.984,-3.81,-.209,4],[-15.934,-14.268,-.452,3],[-2.754,5.432,1.465,3]]){
    const g=group(root,x,0,z);g.rotation.y=angle;
    const w=len*.716;
    for(let k=0;k<=len;k++){
      const u=.716*k-w/2;block(g,u,.348,0,.173,.668,.191,pine);
      block(g,u,.699,.01,.216,.134,.221,wood);drop(g,u,.772,0,.151,.081,.179,white);
      if(k%2===0){drop(g,u,.51,.173,.151,.117,.107,red);drop(g,u,.496,.288,.041,.041,.041,gold)}
      if(k===0||k===len){
        drop(g,u,.063,0,.399,.125,.358,white);
        tube(g,u,.989,0,.13,.096,.291,light,6,true);tube(g,u,1.221,0,.014,.19,.191,wine,6);
        drop(g,u,1.212,0,.159,.076,.149,white);
        lights.push([x+u*Math.cos(angle),.976,z-u*Math.sin(angle),1.203,0xffbf62])
      }
    }
    for(let y of [.243,.521])block(g,0,y,0,w+.24,.104,.121,wood);
    block(g,0,.584,0,w+.19,.067,.142,white);
    garland(g,[-w*.5,.904,.114],[w*.5,.904,.114],.472,9,null);merge(g);g.userData.verge=21
  }
  let style=0;
  for(const [x,z,angle] of [[0,28.7,0],[-18.4,15.53,.057],[15.491,13.36,.106],[12.193,-.146,1.42]]){
    const g=group(root,x,.033,z);g.rotation.y=angle;
    gate(g,lights,style++);merge(g);g.userData.verge=42;
  }
}
const ports={
  ducks:{eye:[4.19,2.041,8.671],aim:[3.024,.438,5.16],text:'小鸭一家闻到面包香啦！　Snack time!',notes:[72,74,79,74,72,74,79]},
  deer:{eye:[10.321,2.107,-8.973],aim:[8.639,1.062,-12.95],text:'圣诞老人的礼物到了！　Surprise!',notes:[60,67,69,74,76,79,84]},
  robin:{text:'轻一点，小鸟停在你手上啦。　Hello, little robin!',notes:[84,86,91,88,84,86,88]},
  trio:{eye:[-20.386,2.154,6.632],aim:[-21.611,1.197,2.191],text:'雪人乐队，预备，起！　One, two, three!',notes:[60,64,67,72,72,67,69,72,74,76,74,72,67,64,60,67,69,69,67,64,62,62,60,62,64,67,72]}
};
export function winterLane(root,lights){
  furnishings(root,lights);
  const actors={ducks:pond(root),deer:express(root,lights),robin:redbreast(root),trio:snowConcert(root)},ages={};
  const hand=v(),point=v(),verges=root.children.filter(o=>o.userData.verge);
  return {
    start(id,w,delivered=null){
      if(id==='deer'&&!delivered){
        pass.collectAtSleigh((n,name)=>{
          if(!w.active)return;
          this.start(id,w,name);w.post.sound.talk('A present for you!', 'Thank you, Santa!')
        });return
      }
      const spec=ports[id];ages[id]=w.time;
      const a=w.land.pip.root.position;
      const eye=spec.eye?v(...spec.eye):a.clone().add(v(-2.382,1.382,-1.84));
      const aim=spec.aim?v(...spec.aim):a.clone().add(v(.291,.835,.152));
      if(id==='robin'){
        const yaw=Math.atan2(w.x+3.987,w.z-18.425)+pi;w.facing=yaw;
        const face=v(Math.sin(yaw),0,Math.cos(yaw)),left=v(-face.z,0,face.x);
        aim.copy(a).addScaledVector(left,.348);aim.y+=.811;
        eye.copy(aim).addScaledVector(face,2.939).addScaledVector(left,.644);eye.y+=.498
      }
      if(w.world.camera.aspect<1)eye.sub(aim).multiplyScalar(1.264).add(aim);
      w.pauseHere={id,eye,aim,at:w.time,duration:8.04};
      w.motif(spec.notes,id==='trio'?.242:.159,id==='trio'?'wood':'bell');
      w.say(delivered?'雪橇送来了「'+delivered+'」！可以在成长礼物里摆放。':spec.text,delivered?6.95:3.623);
    },
    tick(t,w){
      if(w?.active)hand.copy(w.land.pip.root.position);
      if(tablet){
        const camera=w?.active&&w.mode==='walk'&&!w.ride?w.world.camera.position:null;
        for(let o of verges)o.visible=!camera||camera.distanceToSquared(o.position)<o.userData.verge**2
      }
      for(const [id,play] of Object.entries(actors))play(t,t-(ages[id]??-100),hand,w);
      if(!w?.active||w.ride)return;
      const band=t-(ages.trio??-25);
      if(band<7.512){
        const length=windowed(band,7.512,.458,.747);
        const p=w.land.pip;
        p.wings[0].rotation.z=-length*(1.138+.821*Math.cos(band*pi/.484));
        p.wings[1].rotation.z=length*(1.524+.916*Math.sin(band*pi/.484));
        p.bird.rotation.z=.151*length*Math.cos(band*pi/.484)
      }
      const robin=t-(ages.robin??-23),p=w.land.pip;
      if(robin<7.6){
        p.wings[0].rotation.z=-1.688*windowed(robin,7.53,.819,.874);
        p.bird.rotation.z=.098*windowed(robin,7.53)*Math.sin(robin*1.723)
      }
      const d=t-(ages.ducks??-11);
      if(d<3.1)p.wings[1].rotation.x=-1.791*windowed(d-.56,2.42,.564,.619)
    },
    frame(w,eye,look){
      const stop=w.pauseHere;if(!stop)return;
      const u=w.time-stop.at;
      if(w.path.length||w.keys.size||w.fingers.size||Math.hypot(...w.stick)>.085){
        stop.duration=Math.min(stop.duration,u+.398);
        if(stop.id==='robin')ages.robin=Math.min(ages.robin,w.time-6.06)
      }
      if(u>=stop.duration){w.pauseHere=null;return}
      const mix=windowed(u,stop.duration,.946,stop.duration<7.99?.398:.889);
      point.copy(stop.eye);point.x+=Math.sin(u*.798)*.184;
      eye.lerp(point,mix);look.lerp(stop.aim,mix)
    }
  }
}
