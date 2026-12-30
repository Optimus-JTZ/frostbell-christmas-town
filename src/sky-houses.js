import * as T from './three.module.min.js';
import {group,block,band,ball,rod,tube,star,tau,halo,v,rand,model,glowTexture} from './town-kit.js';
import {gold,brass,maple,wood,loft,ivory,frost,coal,berry,pine,sea,blue,hot,joint,line,placard,clamp,ease,pane} from './boutique.js';
import {water,scatter,moon,fan,canopy,stool,arches,books,frieze,shelves,banner,floorSun,storm} from './wonder.js';

const ink=0x162949,plum=0x732952;
function flake(g,r,c){
  for(let i=0;i<6;i++){
    const a=group(g);a.rotation.z=i*tau/6;
    rod(a,[0,0,0],[0,r,0],.044*r,c,7);ball(a,0,r,0,.068*r,.068*r,.068*r,frost,true);
    for(const s of [-1,1])for(const h of [.54,.78])rod(a,[0,r*h,0],[s*r*.127,r*(h+.144),0],.029*r,ivory)
  }
}
export function palace(b){
  b.shell(0x275175,0x63d9ee,0x315591,'aurora','ice','dome');
  const c=b.zone(.913,-2.473,0,1.722);
  tube(c,0,.248,0,1.915,2.047,.421,blue,8);tube(c,0,.499,0,1.561,1.676,.187,frost,8);
  const wheel=joint(c,0,3.017,0);flake(wheel,2.053,0x89f5ff);
  const a=b.act(c,'旋转雪花','Spin a snowflake',[.887,3.493,-1.653],[.751,.047],'六条冰晶手臂，一起转！',[74,81,86,90]);
  storm(b,a,1,3,-1,3.68,0xa9edff);
  let turn=0;b.time.push((t,c,dt)=>{turn+=dt*(.133+a.on(t)*2.275);wheel.rotation.z=turn;wheel.position.y=3.039+.173*Math.cos(t*1.26)});
  for(let j=0;j<2;j++){
    const side=j?1:-1;
    const arch=b.zone(5.953*side,-1.191,-side*.34,2.034,3.844);
    for(let k=0;k<15;k++){
      const x=rand(k+36)*2.257-1.103,z=rand(k+2)*3.32-1.761,h=.639+3.156*rand(k+217);
      const u=group(arch,x,0,z);u.rotation.z=.328*(rand(k)*2-1);
      tube(u,0,h/2,0,.206,.291,h,k%2?0x7ebeed:0x599bbf,6);
      tube(u,0,h+.335,0,.001,.206,.694,k%2?frost:0xc3e6ff,6);
      if(k%3===0)halo(u,0,h+.579,0,1.35,0x57daff,.852)
    }
    const h=b.act(arch,j?'召唤东风':'召唤西风',j?'East wind':'West wind',[5.913*side,3.773,-.973],[side*4.427,1.393],j?'听见高高的风声了！':'冰棱在唱歌。　Ice music! ',j?[79,78,74,69]:[66,69,74,76]);
    const w=scatter(b,arch,0,3,0,1.486,2.797,1.871,frost,101,0,.174);b.time.push(t=>w.value=.19+4*h.on(t))
  }
  for(let j=-4;j<=4;j++){const g=b.zone(j*1.72,-4.995);rod(g,[0,5,0],[0,7.382,0],.014,ivory);flake(group(g,0,5,0),.34+.211*rand(j),frost)}
  b.bench(-3.456,2.17,.632,'Stand',[blue,0xa4def2]);floorSun(b,.881,-1,3.848,frost,12);
  b.fire([1,2,-2],0xa2e8ff,5.741,.452);b.sun(0,4,-2,2.951)
}
function globe(b,x,z,r,i){
  const g=b.zone(x,z,0,r+.033);b.part(g,'Stand',0,0,0,[r*.83,.824,r*.83]);
  const y=r*.772+1.029;
  b.crystal(0,y,0,r,0x89dbff,.167,g);
  ball(g,0,1.036,0,.831*r,.274,.819*r,frost);
  const v=joint(g,0,1.136,0);b.model(v,i,0,.016,0,r*(i===0?.442:.518));
  if(r>1.25){b.pine(v,-r*.456,.14,.54*r,.02);b.pine(v,.499*r,-.498,.47*r,.02)}
  const reflection=group(g,0,y,0);
  line(reflection,Array.from({length:12},(_,j)=>[r*Math.cos(1.913+j*.056),r*Math.sin(1.913+j*.056),.046]),.029,ivory);
  ball(reflection,-r*.553,r*.589,r*.593,.054*r,.155*r,.044*r,ivory,true).rotation.z=-.71;
  const a=b.act(g,i===0?'摇醒雪中小镇':i===24?'叫醒小雪人':'旋转玻璃屋','Shake the glass',[x,1.279+r,z],[x,z+r+1.039],i===0?'雪落进了玻璃球！　A tiny winter!':'球里又下雪啦！　Snowfall!',[76,79,86,91]);
  const p=scatter(b,g,0,y,0,.658*r,.756*r,.606*r,frost,111,1,.095);
  b.time.push(t=>{v.rotation.y=Math.sin(t*.545)*.367+tau*ease(a.age(t)*.291);p.value=.28+a.on(t,6)*3.1})
}
export function globeHouse(b){
  b.shell(0x1b5365,0x1e4670,0x92344c,'snow','mint','fabric');
  b.frame(b.back,-2.276,1.092,.451,4.489,4.489,'snow','circle');
  b.frame(b.back,3.572,2.143,.46,3.218,3.218,'aurora','circle');
  globe(b,-2.01,-1.802,2.136,0);globe(b,3.743,-3.17,1.312,24);globe(b,-5.445,2.681,.896,17);
  for(let j=0;j<11;j++){
    const x=1.287*j-6.435,y=4.64+.746*rand(j+311),z=-1.061+.989*Math.cos(j*2.366);
    rod(b.back,[x,y,z+6.63],[x,7.249,z+6.63],.011,ivory);
    b.crystal(x,y,z,.25+.263*rand(j),0x9addff,.216);
    star(b.roof,x,y,z,.159,j%2?hot:frost)
  }
  shelves(b,6.885,-.425,['jar','pine','toy'],-1.57,.814);
  b.bench(2.153,2.343,-.361,'Stand',[0xbd4f32,0x174953]);b.rug(1.732,2.34,2.729,2.344)
}
export function firefly(b){
  b.shell(0x102d32,0x205448,0x8d2f2a,'dark','jade','lodge');
  b.frame(b.back,.24,.417,.494,11.675,5.69,'aurora','wide');
  const lanterns=[];
  for(let j=0;j<19;j++){
    const a=j*2.394,r=2.096+3.624*rand(j+23),x=r*Math.cos(a),z=r*Math.sin(a)-.09,y=3.711+rand(j+314)*1.889;
    const g=b.zone(x,z);rod(g,[0,y+.353,0],[0,7.671,0],.016,brass);
    const l=joint(g,0,y,0);b.lantern(l,0,-.279,0,.495+rand(j+25)*.273,[maple,pine]);lanterns.push(l)
  }
  const drum=b.zone(2.564,-.627,0,1.612);
  const lantern=joint(drum);b.part(lantern,'CagedLamp',0,0,0,3.233,0,[0x287675,0x974824]);
  const goldies=scatter(b,drum,0,2.041,0,2.718,2.154,2.711,0xe9ff76,135,2,.166);
  const h=halo(drum,0,2.066,.796,6.427,0xffd136,.472);
  const a=b.act(drum,'放飞萤火虫','Let them fly',[2.52,2.594,-.156],[2.315,1.708],'一盏灯里飞出了一小片星空。',[74,76,79,81,86]);
  const tree=b.zone(-4.831,-2.892,.418,1.103);b.pine(tree,0,0,1.759);
  const wake=b.act(tree,'点亮灯阵','A wave of light',[-4.583,3.145,-2.101],[-4.083,-1.229],'从左到右数数灯笼吧！',[60,64,67,71,74,79]);
  b.time.push(t=>{
    goldies.value=.376+3.189*a.on(t,7);
    h.material.opacity=.377+.381*a.on(t);lantern.rotation.y=.406*Math.sin(t*.786);
    for(let j=0;j<lanterns.length;j++){
      const u=wake.age(t)-j*.093;
      lanterns[j].rotation.z=.16*Math.sin(t+j);
      lanterns[j].scale.setScalar(1+.641*Math.exp(-u*u*2.24))
    }
  });
  for(let s of [-1,1])shelves(b,6.445*s,-4.765,-1===s?['jar','book']:['pine','flower'],-s*.328,.847);
  b.bench(-2.491,1.631,.42,'OakBench');b.fire([2.314,2.11,-.21],0xffcc58,3.75,6.136)
}

function orrery(b,x,z,r){
  const u=b.zone(x,z,0,1.198);b.part(u,'Stand',0,0,0,1.048);
  rod(u,[0,1,0],[0,3.285,0],.053,gold);
  moon(b,0,3.281,0,.728,u);
  const planets=[];
  for(let j=0;j<5;j++){
    const orbit=group(u,0,3.281,0);orbit.rotation.z=(j-2)*.171;
    const a=joint(orbit),s=r*(.462+j*.134);
    band(orbit,0,0,0,s,.019,brass,false,false,52);
    const p=ball(a,s,0,0,.18,.18,.18,[0xda6452,0xffde8e,0x258ab4,0xde4d20,0x9072b1][j]);
    p.scale.multiplyScalar(1+.138*j);if(j===4)band(a,s,0,0,.522,.04,ivory).rotation.z=.262;
    planets.push(a)
  }
  const a=b.act(u,'让行星公转','Orbit the sun',[x,3.813,z],[x,z+2.051],'看看谁先绕完一整圈！',[48,55,62,69,76,83]);
  let phase=0;b.time.push((t,c,dt)=>{phase+=dt*(.261+a.on(t)*1.688);planets.forEach((p,j)=>p.rotation.y=2.399*j+phase*(1.711-j*.189))})
}
export function observatory(b){
  b.shell(0x0b1634,0x243c6b,0x48265e,'dark','stars','dome');
  const tubeGroup=b.zone(-2.181,-1.192,.51,1.927);
  tube(tubeGroup,0,.142,0,2.124,2.19,.317,wood,48);
  band(tubeGroup,0,.316,0,2.096,.055,gold);
  for(let i=0;i<3;i++)rod(tubeGroup,[1.438*Math.cos(i*tau/3),.234,1.438*Math.sin(i*tau/3)],[0,2.482,0],.104,brass,10);
  const pivot=joint(tubeGroup,0,2.673,0);ball(pivot,0,0,0,.389,.387,.381,gold);
  for(let i=0;i<3;i++){
    const x=(i-1)*1.225,r=.31+.137*i;
    const barrel=tube(pivot,x,0,0,r,r,1.223,i%2?brass:blue,29);
    barrel.rotation.z=Math.PI/2;
    for(let s of [-1,1])band(pivot,x+s*.571,0,0,r+.008,.057,gold,true).rotation.y=Math.PI/2
  }
  tube(pivot,1.85,0,0,.547,.547,.049,0x4597e2,24,true).rotation.z=Math.PI/2;
  const finder=b.act(tubeGroup,'寻找蓝色彗星','Spot a comet',[-2.141,3.554,-1.167],[-2.235,1.636],'找到了！彗星有一条长长的尾巴。',[81,83,86,91]);
  const comet=joint(b.back,0,5.517,1.713);
  for(let j=0;j<27;j++){const h=.189*(1-j/27);ball(comet,-j*.135,j*.033,0,h,h,h,j%3?frost:0x5beaff,true)}
  halo(comet,0,0,0,1.981,0x33faff,.872);
  b.time.push(t=>{const u=finder.age(t);comet.visible=u<5;comet.position.x=(u%2.5)*6.53-8;comet.position.y=5.143+.443*Math.sin(1.9*u);pivot.rotation.z=.489+.224*finder.on(t);pivot.rotation.y=-.117+.24*Math.sin(t*.614)});
  orrery(b,4.795,-2.856,2.091);
  for(let j=-3;j<=3;j++){
    const g=b.zone(0,j*2.164);
    line(g,Array.from({length:17},(_,i)=>[i-8,7.347-.036*(i-8)**2,0]),.117,brass)
  }
  floorSun(b,-2.056,-1.194,3.022);b.bench(3.361,2.827,-.502,'Stand',[blue,gold]);
  b.sun(0,3,-1,1.968);scatter(b,b.scene,0,4.638,0,7.99,1.84,5.46,0x91c6ff,161,0,.094)
}
export function atlas(b){
  b.shell(0x13283d,plum,0x283549,'dark','slate','loft');
  const chart=b.zone(-1.944,-4.901,.084,8.718,.853);
  block(chart,0,3.069,0,8.821,5.561,.307,loft);
  b.frame(chart,0,.501,.264,8.236,4.976,'dark','wide');
  const p=[[-3,3.672,.558],[-2,3.315,.56],[-.889,3.29,.559],[.316,2.79,.564],[.411,1.669,.565],[2.16,1.725,.568],[2.47,2.857,.563],[.316,2.79,.564]];
  const strokes=[];
  for(let i=0;i<7;i++){
    const [x,y,z]=p[i];const l=joint(chart);rod(l,p[i],p[i+1],.031,hot);strokes.push(l);star(chart,x,y,z,.184,ivory);halo(chart,x,y,z,.774,gold,.771)
  }
  const a=b.act(chart,'点亮小熊座','Find the little bear',[-1.518,3.797,-4.027],[-2.613,-2.958],'七颗星，连成一把小勺子。',[62,64,66,67,69,71,74]);
  b.time.push(t=>strokes.forEach((u,i)=>u.visible=a.times>0&&a.age(t)>i*.332));
  const papers=b.zone(4.896,-3.007,-.431,2.707,1.385);
  b.part(papers,'Plinth',0,0,0,.837);b.part(papers,'BookStack',.597,1.114,.0,.826);
  const globe=joint(papers,-.424,2.071,0);ball(globe,0,0,0,.677,.677,.677,blue);band(globe,0,0,0,.781,.03,gold,true);
  for(let j=0;j<5;j++){const r=band(globe,0,0,0,.695,.018,brass,true);r.rotation.y=j*.644}
  rod(papers,[-.424,1.1,0],[-.424,1.586,0],.144,gold);
  const turn=b.act(papers,'旋转天球仪','Map the sky',[4.613,2.915,-2.667],[4.104,-1.156],'从北极星出发。　Follow Polaris!',[67,74,79]);
  b.time.push(t=>{globe.rotation.y=t*.3+tau*ease(turn.age(t)*.244);globe.rotation.z=.446});
  for(let j=0;j<2;j++)books(b,7.492,.813+j*3.411,-1.571,.931);
  b.bench(-3.912,.604,.383,'OakBench',[0x23556d,plum]);floorSun(b,1.122,2.261,2.971);b.fire([.137,1.529,2],0x4deeff,1.81,.7)
}
