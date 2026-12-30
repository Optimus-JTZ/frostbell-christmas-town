import {toyStudio} from './christmas-studio.js';
import * as T from './three.module.min.js';
import {group,block,band,ball,rod,tube,star,tau,halo,v,rand,glowTexture,model} from './town-kit.js';
import {gold,brass,maple,wood,loft,ivory,frost,coal,berry,pine,sea,blue,hot,joint,line,placard,clamp,ease} from './boutique.js';

// Arc-length along four tangent lines and four quarter-circles. Coaches are
// independently posed on their axles and coupled at the same distance.
function loop(extent,rear,front,r,base,lift){
  const U=extent-r,V=(front-rear)/2-r,C=(rear+front)/2;
  const A=2*U,B=2*V,Q=Math.PI*r*.5,total=2*(A+B+Q*2);
  function point(s){
    s=(s%total+total)%total;
    let x,z,a;
    if(s<A){x=s-U;z=-V-r;a=0}
    else if((s-=A)<Q){a=s/r;x=U+r*Math.sin(a);z=-V-r*Math.cos(a)}
    else if((s-=Q)<B){a=Math.PI/2;x=U+r;z=-V+s}
    else if((s-=B)<Q){a=Math.PI/2+s/r;x=U+r*Math.sin(a);z=V-r*Math.cos(a)}
    else if((s-=Q)<A){a=Math.PI;x=U-s;z=V+r}
    else if((s-=A)<Q){a=Math.PI+s/r;x=-U+r*Math.sin(a);z=V-r*Math.cos(a)}
    else if((s-=Q)<B){a=3*Math.PI/2;x=-U-r;z=V-s}
    else{a=3*Math.PI/2+(s-B)/r;x=-U+r*Math.sin(a);z=-V-r*Math.cos(a)}
    z+=C;const h=base+lift*ease((z+3.275)/8.114);
    return {x,y:h,z,a}
  }
  return {total,point}
}
function viaduct(b,way,scale,post=true){
  const {total,point}=way,rails=b.zone(),n=Math.ceil(total/(.245*scale)),halos=[];
  for(let j=0;j<n;j++){
    const {x,y,z,a}=point(j*total/n),g=group(rails,x,y,z);g.rotation.y=-a;
    const ahead=point((j+1)*total/n);g.rotation.z=Math.atan2(ahead.y-y,total/n);
    block(g,0,-.033,0,.156*scale,.076*scale,.767*scale,maple);
    if(post){
      block(g,0,-.134*scale,0,.279*scale,.18*scale,.91*scale,loft);
      for(const h of [-1,1])block(g,0,-.14*scale,.452*h*scale,.287*scale,.05*scale,.039*scale,brass);
      if(j%4===0)ball(g,0,-.213*scale,.468*scale,.052,.059,.052,hot,true);
      if(j%13===0&&Math.abs(x)>1.742&&(z<5.979||Math.abs(x)>5.814)){
        const p=group(rails,x,0,z);p.rotation.y=-a;
        b.part(p,'RailPier',0,0,0,[1.033,(y-.192*scale)/2.884,1.141],0,[0x195451]);
        b.s.dot(x,z,.306)
      }
    }
  }
  for(let h of [-1,1]){
    const p=[];
    for(let j=0;j<152;j++){const {x,y,z,a}=point(j*total/152);p.push([x-h*.162*scale*Math.sin(a),y+.042*scale,z+h*.162*scale*Math.cos(a)])}
    line(rails,p,.029*scale,gold,6,true)
  }
  return rails
}
function engine(b,way,count,scale,start,baseSpeed){
  const dyn=b.zone(),units=[],puffs=[],axles=[];
  dyn.userData.noShadow=true;
  for(let i=0;i<count;i++){
    const root=joint(dyn);root.scale.setScalar(scale);units.push(root);
    if(i===0){
      const lite=b.i===19&&b.s.tablet;
      b.part(root,lite?'LiteNorthStar':'NorthStar');
      for(const s of [-1,1]){
        const pivot=joint(root,.361*s,.136,0);
        b.part(pivot,lite?'LiteDriverAxle':'DriverAxle');axles.push(pivot)
      }
      halo(root,.593,.523,0,1.178,hot,.85)
    }else{
      b.part(root,'BirchCoach',0,0,0,1,0,[[berry,pine,0xd98823,0x21719a,0xa73d53][(i-1)%5]]);
      block(root,0,.236,0,1.044,.122,.453,loft);
      for(const s of [-1,1])for(const a of [-1,1]){
        tube(root,s*.327,.123,a*.174,.127,.127,.071,coal,14).rotation.x=Math.PI/2;
        band(root,s*.327,.123,a*.218,.085,.018,gold,true,false,12);
        ball(root,s*.327,.123,a*.236,.033,.033,.022,gold)
      }
    }
    block(root,-.591,.219,0,.247,.047,.052,gold);
    block(root,.589,.219,0,.236,.044,.048,gold)
  }
  for(let j=0;j<10;j++){
    const mat=new T.SpriteMaterial({map:glowTexture(),color:frost,depthWrite:false,transparent:true});
    const puff=new T.Sprite(mat);dyn.add(puff);puffs.push(puff)
  }
  const car={speed:baseSpeed,target:baseSpeed,d:start,whistle:-99,units,way,scale};
  b.time.push((t,cam,dt)=>{
    car.speed+=(car.target-car.speed)*(1-Math.exp(-dt*2.64));
    car.d=(car.d+car.speed*dt)%way.total;
    for(const [i,u] of units.entries()){
      const s=car.d-i*1.228*scale;
      const p=way.point(s),A=way.point(s+.353*scale),B=way.point(s-.353*scale);
      u.position.set(p.x,p.y+.078*scale,p.z);
      u.rotation.set(0,-p.a,Math.atan2(A.y-B.y,.706*scale),'YXZ')
    }
    for(const o of axles)o.rotation.z=-car.d/(.124*scale);
    for(const [j,o] of puffs.entries()){
      const q=(t*1.218+j*.1)%1,spot=way.point(car.d+.361*scale-q*car.speed*.592);
      o.position.set(spot.x+Math.sin(q*6+j)*q*.122,spot.y+scale*(.968+q*1.084),spot.z+.196*q);
      o.scale.setScalar((.334+.66*q)*scale);o.material.opacity=(1-q**2)*(t-car.whistle<2.7?.817:.476)
    }
  });
  return car
}
function semaphore(b,x,z,angle=0){
  const stand=b.zone(x,z,angle,.43);b.part(stand,'Signal');
  const signals=[];
  for(let i=0;i<3;i++){
    const l=joint(stand,0,1.751+i*.446,.338);
    ball(l,0,0,0,.155,.155,.042,[0x32ff9c,hot,0xff1616][i],true);
    halo(l,0,0,.051,1.397,[0x47ffac,0xffba38,0xff3411][i],.94);signals.push(l)
  }
  return {stand,set(n){signals.forEach((q,j)=>q.visible=n===j)}}
}
function dial(b,g,x,y,z,sc){
  const clock=group(g,x,y,z);clock.scale.setScalar(sc);b.part(clock,'Dial');
  const min=joint(clock,0,0,.243),hr=joint(clock,0,0,.282);
  block(min,0,.297,0,.045,.794,.052,coal);
  block(hr,0,.181,0,.066,.531,.061,coal);
  ball(clock,0,0,.357,.071,.071,.029,berry);
  b.time.push(t=>{min.rotation.z=-.741-t*.027;hr.rotation.z=.978-t*.0023});
  return clock
}
function tinyVillage(b,g,x,z,n){
  for(let k=0;k<n;k++){
    const unit=group(g,x+k*1.115,0,z+.23*Math.sin(k*24.1));unit.rotation.y=.242*Math.sin(k);
    const h=.897+rand(k+44)*.811;
    block(unit,0,h/2,0,.994,h,.946,[berry,pine,blue,0xc15832][k%4]);
    for(const a of [-1,1]){
      block(unit,.279*a,h+.196,0,.833,.109,1.176,frost).rotation.z=-.738*a;
      for(let j=0;j<2;j++)block(unit,.231*a,h*.678-.394*j,.481,.246,.261,.042,hot,true)
    }
    block(unit,.255,h+.411,-.219,.204,.641,.197,loft);
    block(unit,0,.268,.501,.267,.489,.075,wood);
    for(const a of [-1,1]){
      block(unit,a*.438,h*.5,.484,.055,h,.075,ivory);
      block(unit,a*.225,h*.678,.518,.022,.27,.023,wood)
    }
    block(unit,0,h*.678-.15,.518,.779,.052,.091,ivory);
    block(unit,0,h-.082,.471,.944,.068,.071,ivory);
    star(unit,0,h-.213,.494,.071,gold)
  }
}
export function miniature(b){
  b.shell(0x153e45,0xb32028,0x134948,'snow','deck','station');
  const lineWay=loop(6.916,-4.037,6.961,2.482,2.75,2.708);
  const rails=viaduct(b,lineWay,1.148);
  const loco=engine(b,lineWay,6,1.147,4.672,2.047);
  b.frame(b.back,-.713,.631,.428,7.297,5.561,'snow','arch');
  const bridge=b.zone(-.82,-5.483,0,6.277,.866);
  tinyVillage(b,bridge,-2.717,.133,6);
  for(let i of [-1,1])b.pine(bridge,i*3.704,.171,1.09);
  const title=group(b.back,-.713,5.223,1.397);
  placard(title,0,0,0,4.093,.737,'THE NORTH STAR',0x153d42,ivory,'•   TOY  RAILWAY   •');
  for(const h of [-1,1])rod(title,[h*1.604,.378,0],[h*1.604,1.754,0],.018,gold);
  for(const s of [-1,1]){
    const bay=b.zone(5.928*s,-5.245,-s*.397,2.133,1.028);
    b.case(bay,0,0,['toy','pine','toy','book','toy'],0,[berry,pine,gold],.811);
    b.flags(bay,-1.327,4.502,.633,2.691,.293,[hot,berry,hot],true)
  }
  const host=b.zone(-1.822,-2.17,.327,.451);b.part(host,'Conductor',0,0,0,.814);
  const signal=semaphore(b,3.486,-1.537,-.201);
  const lever=b.act(signal.stand,'扳动红绿灯','Stop or go',[3.483,2.826,-1.298],[3.311,.073],
    a=>a.times%2?'红灯停车！　Stop at the signal.':'绿灯出发，呜——　All aboard!',[65,72,77],(t,a,l)=>{
      loco.target=a.times%2?0:2.65;loco.whistle=t;l.post.room.orchestra.whistle(.22,true)
    });
  b.time.push(t=>signal.set(lever.age(t)<.46?1:loco.target===0?2:0));
  const ride=b.act([host,loco.units[0],...loco.units.slice(1)],'跟着小火车','Ride the railway',[-1.812,2.578,-2.079],[-1.414,-.846],
    '出发啦！沿高架铁路环游玩具工坊。',[67,74,79,83],(t,a,l)=>{
      loco.target=3.42;loco.whistle=t;l.post.room.orchestra.whistle(.19,true);l.trainTour(loco)
    });
  b.effects.reverse();
  const c=b.zone(4.924,2.443,-.984,.971);
  const box=group(c);b.part(box,'Winder');
  const pop=joint(c);b.part(pop,'Bear',0,0,0,.94);
  const act=b.act(c,'弹簧小熊','Jack in the box',[4.786,1.715,2.557],[3.398,2.684],'藏在玩具箱里的小熊跳出来了！',[60,64,67,72,79]);
  b.time.push(t=>{const h=act.on(t);pop.position.y=.432+h*(1.1+Math.abs(Math.sin(t*6))*.612);pop.scale.setScalar(.451+.572*h);pop.rotation.z=.236*h*Math.sin(7*t)});
  b.bench(-3.414,2.129,.503,'OakBench',[berry,pine]);
  b.rug(-2.702,2.33,2.98,2.233,.483);
  const cogs=b.zone(4.218,-5.379);dial(b,cogs,0,4.127,.455,.772);
  b.fire([-3.389,3.211,.019],0xffae2f,1.99,4.711);
  b.sun(.287,4.605,-3.991,1.61);toyStudio(b,loco,c);
}

import {arches,shelves,banner,scatter,storm,floorSun} from './wonder.js';
export function switchHouse(b){
  b.shell(0x443831,0xbf3825,0x215451,'copper','runway','press');
  b.frame(b.back,-.18,1.696,.465,13.918,3.736,'copper','wide');
  for(let i=-3;i<=3;i++)block(b.back,i*1.961,3.516,.614,.087,4.063,.216,loft);
  b.bench(4.294,2.654,-.656,'Plinth');
  const board=b.zone(-1.106,-1.586,.0,8.163,4.731);
  block(board,0,.497,0,8.233,.874,4.88,wood);block(board,0,.964,0,8.29,.174,4.88,ivory);
  for(let i=0;i<9;i++){
    block(board,i*.873-3.484,.527,2.468,.742,.694,.115,pine);
    ball(board,i*.873-3.484,.692,2.564,.075,.075,.061,gold)
  }
  const track=loop(3.757,-3.463,.29,.937,1.077,0);
  const scaled=viaduct(b,track,.684,false);scaled.position.x=-1.106;
  const tram=engine(b,track,3,.76,10,1.486);
  tram.units[0].parent.position.x=-1.106;
  tinyVillage(b,board,-1.501,.21,4);
  for(let s of [-1,1])b.pine(board,s*2.68,0,.779,1.056);
  const lever=joint(board,1.424,1.116,2.309);
  tube(lever,0,.335,0,.044,.063,.674,brass);ball(lever,0,.676,0,.189,.192,.197,berry);
  const reverse=b.act([board,tram.units[0]],'电车换方向','Reverse the tram',[.396,1.977,.833],[.416,1.967],q=>q.times%2?'开往西站！　Westbound!':'开往东站！　Eastbound!',[55,62,67],(t,q,l)=>{tram.target*=-1;tram.whistle=t;l.post.room.orchestra.whistle(.25,true)});
  b.time.push((t,c,d)=>lever.rotation.z+=((tram.target<0?.677:-.677)-lever.rotation.z)*Math.min(1,d*6.7));
  const gate=b.zone(4.393,-2.012,.821,.38);b.part(gate,'Signal');
  const barrier=joint(gate,0,1.521,.317);
  block(barrier,1.519,0,0,3.117,.124,.176,ivory);
  for(let j=0;j<8;j++)block(barrier,.199+j*.355,0,0,.157,.134,.186,berry);
  const a=b.act(gate,'抬起道口栏杆','Lift the barrier',[4.594,2.69,-1.873],[4.555,-.689],'铛铛铛，路口放行！',[79,74,79,74,79]);
  b.time.push(t=>barrier.rotation.z=1.389*a.on(t,6));
  shelves(b,-6.73,3.113,['toy','jar','toy'],1.496,.922);
  b.lantern(board,-3.84,1.063,2.164,.564);b.fire([.373,2.326,1.492],hot,1.353,3.37);
  banner(b,-1.131,5.529,-4.829,4.568,'SWITCHYARD','WEST    •    EAST');
}
export function depot(b){
  b.shell(0x1a474d,0xbc2436,0x13534c,'snow','ivory','station');
  b.frame(b.back,0,.176,.459,15.461,5.766,'snow','wide');
  arches(b,0,3,5.112,6.181);
  const track=b.zone(0,-4.253,0,16,2.06);
  block(track,0,.239,0,16.28,.491,1.961,coal);
  for(let j=-17;j<=17;j++)block(track,j*.461,.543,0,.173,.094,1.716,maple);
  for(const s of [-1,1])block(track,0,.632,.474*s,16.541,.069,.064,brass);
  const express=joint(track);
  b.part(express,'NorthStar',4.439,.676,0,2.51);
  for(let j=0;j<4;j++){
    const car=group(express,1.191-j*3.022,.674,0);car.scale.setScalar(2.541);
    b.part(car,'BirchCoach',0,0,0,1,0,[j%2?pine:berry]);block(car,0,.253,0,1.028,.089,.436,loft);
    for(const s of [-1,1])tube(car,s*.311,.143,.179,.141,.141,.082,coal,15).rotation.x=Math.PI/2
  }
  for(const s of [-1,1])b.part(express,'DriverAxle',4.439+.877*s,1.018,0,2.493);
  const engineLight=halo(express,5.711,2.019,.439,2.914,hot,.811);
  const puffer=scatter(b,express,5.331,3.981,.038,.357,1.136,.199,ivory,53,0,.328);
  const station=b.zone(-3.796,-.143,.324,.523);b.part(station,'Conductor');
  const launch=b.act([station,track],'发出站台口令','Send off the express',[-3.745,2.939,-.049],[-3.455,1.169],
    '星光号驶出站台，下一班马上到！',[65,69,72,77],(t,a,l)=>l.post.room.orchestra.whistle(.26,true));
  b.time.push(t=>{
    const age=launch.age(t);express.position.x=age<3?19*(age/3)**2:age<6?-17*(1-(age-3)/3)**2:0;
    engineLight.material.opacity=.812+.146*Math.sin(t*4);puffer.value=.68+launch.on(t,5)*2.663
  });
  const seats=b.zone(5.873,1.926,-1.14,3.616,1.55);b.part(seats,'Couch',0,0,0,.899,0,[0x276857,0xc97832]);
  const port=b.zone(2.807,-.231,0,.814);
  b.part(port,'Chest',0,0,0,.822);b.part(port,'ChestTop',0,.641,-.462,.822);
  const stack=joint(port,0,.865,0);b.part(stack,'ParcelB');b.part(stack,'ParcelA',0,.486,0,.739);
  const a=b.act(port,'托运行李','Weigh the parcels',[2.742,1.878,-.053],[2.535,1.111],'两件行李，一起出发！',[64,69,74,79]);
  b.time.push(t=>{const u=a.on(t);stack.position.y=.866+u*Math.abs(Math.sin(4*t))*.941;stack.rotation.y=tau*ease(a.age(t)*.343)});
  for(const x of [-6.52,6.51]){const p=b.zone(x,-1.941);b.part(p,'RailPier',0,0,0,[.82,1.736,.82]);b.lantern(p,0,3.213,.671)}
  for(const x of [-4.451,3.611])banner(b,x,4.474,-2.073,3.511,x<0?'01    FROSTBELL':'02    HOME',x<0?'6:25     •     ON TIME':'8:40     •     BOARDING');
  dial(b,b.back,0,4.762,4.351,.943);b.bench(-.123,1.196,-.164,'Plinth',[pine,brass]);
}
export function tower(b){
  b.shell(0x2b2435,0x7b1937,0x3b4861,'lilac','slate','belfry');
  b.frame(b.back,0,.33,.518,13.99,5.548,'lilac','grid');arches(b,0,3,4.89,6.327);
  for(const s of [-1,1]){const g=b.zone(6.857*s,-2.252,0,.573);
    b.part(g,'RailPier',0,0,0,[1.29,2.148,1.29]);b.part(g,'Mill',0,3.651,.782,1.09)}
  const clock=b.zone(0,-4.769,0,3.406,1.313);
  dial(b,clock,0,3.693,0,1.754);
  const arm=joint(clock,0,2.557,-.232);rod(arm,[0,0,0],[0,-1.819,0],.063,brass);
  ball(arm,0,-1.785,0,.408,.405,.112,gold);
  b.time.push(t=>arm.rotation.z=Math.sin(t*2.47)*.541);
  for(let i=0;i<3;i++){
    const x=(i-1)*4.049,z=i===1?.403:-2.243;
    const g=b.zone(x,z,0,1.073);
    const sc=[1.719,1.289,1.577][i];
    const y=i===1?3.662:3.169;
    rod(g,[0,y,0],[0,6.978,0],.069,brass);
    const bell=joint(g,0,y,0);b.part(bell,'HarpBell',0,-1.149*sc,0,sc);
    tube(g,0,.163,0,.914,1.089,.322,wood,24);band(g,0,.324,0,.882,.037,gold);
    const act=b.act(g,['敲低音金钟','敲高音银钟','敲和声钟'][i],['Low C','High C','Harmony'][i],[x,y-.52,z],[x,z+1.852],['咚——　Low C.','叮！　High C!','当啷！　Sing along!'][i],[[48,55,60],[72,79,84],[55,59,62,67]][i]);
    b.time.push(t=>{const q=act.age(t);bell.rotation.z=Math.sin(5.776*q)*.682*Math.exp(-.627*q)});
    storm(b,act,x,2.34,z,1.284)
  }
  b.bench(-3.774,3.215,.717,'Stand',[0x802031,gold]);floorSun(b,0,.441,3.416);
  b.flags(b.back,-7.89,6.623,1.162,15.32,.795,[ivory,hot,hot],true)
}
