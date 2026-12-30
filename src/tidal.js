import * as T from './three.module.min.js';
import {group,block,band,ball,rod,tube,star,tau,halo,v,rand,model,glowTexture} from './town-kit.js';
import {gold,brass,maple,wood,loft,ivory,frost,coal,berry,pine,sea,blue,hot,joint,line,placard,clamp,ease,pane} from './boutique.js';
import {water,scatter,moon,fan,canopy,stool,arches,books,frieze,shelves,banner,floorSun,storm} from './wonder.js';

const navy=0x15415e,jade=0x118d8b,coral=0xe4442c;
function pier(b,p,x,y,z,n){
  for(let j=0;j<n;j++){
    const u=x+j*2.39;
    tube(p,u,y+.623,z,.15,.18,1.38,wood);
    for(let k=0;k<4;k++)band(p,u,y+1.22-.063*k,z,.158,.033,k?ivory:gold);
    if(j+1<n)line(p,[[u,y+1,z],[u+1.196,y+.582,z],[u+2.39,y+1,z]],.046,ivory)
  }
}
function helm(b,x,z,name,en,msg,scale=1){
  const g=b.zone(x,z,-.29,1*scale),q=group(g);q.scale.setScalar(scale);
  b.part(q,'Stand',0,0,0,1);rod(q,[0,1,0],[0,2.669,0],.226,brass);
  const w=joint(q,0,2.418,.255);b.part(w,'ShipWheel',0,0,0,.872);
  const a=b.act(g,name,en,[x,3.132*scale,z],[x-.29,z+1.264*scale+.83],msg,[55,62,69,74]);
  b.time.push(t=>w.rotation.z=.059*Math.sin(t)+tau*ease(a.age(t)*.331));return a
}
export function harbour(b){
  b.shell(0x2b6d7a,coral,navy,'sea','deck','harbour');
  b.frame(b.back,0,.636,.441,14.524,5.287,'sea','wide');
  b.flags(b.back,-7.69,6.368,1.77,15.38,1.07,[coral,ivory,blue,gold]);
  const seaBox=b.zone(0,-3.674,0,14.954,4.324,false);
  water(b,seaBox,0,0,15.1,4.596,.341);pier(b,seaBox,-7.16,0,2.176,7);
  block(seaBox,0,.144,2.274,15.285,.388,.162,wood);
  const boat=joint(seaBox);b.model(boat,3,0,0,0,1.447,0,0);
  const lane=b.act(boat,'扬帆出海','Set sail',[-.327,3.928,-3.318],[-.953,-.572],'看，船头冲开了银色的浪花！',[60,67,72,76]);
  const foam=scatter(b,boat,-1,.142,0,2.19,.39,1,frost,64,1,.088);
  const wheel=helm(b,4.813,.241,'转舵迎风','Turn the wheel',a=>a.times%2?'向右转！　Starboard!':'向左转！　Port!',1.096);
  b.time.push(t=>{
    const f=lane.on(t,8);foam.value=.4+2.176*f;
    boat.position.set(-.874+3.812*Math.sin(Math.min(lane.age(t)*.785,tau))*f,.324+.078*Math.sin(t*2.09),.147*Math.sin(t));
    boat.rotation.set(.076*Math.cos(t*1.64),-.13+(wheel.times%2?.47:0)+.136*Math.sin(t),.048*Math.sin(t*2.11));
  });
  for(let i=0;i<3;i++){const q=b.zone(-6.715,-.286+i*1.598,.066,1.547,1.13);b.crate(q,0,0,0,1);if(i===1)b.crate(q,0,0,.784,.833);else b.lantern(q,0,.749,0)}
  for(const s of [-1,1]){
    const u=b.zone(s*6.613,-1.447);
    band(u,0,1.146,.23,.579,.148,ivory,true);
    for(let j=0;j<4;j++){const t=tau*j/4;ball(u,Math.sin(t)*.58,1.146+.58*Math.cos(t),.23,.164,.164,.151,coral)}
  }
  b.bench(-3.561,2.663,.49,'Plinth',[jade,navy]);floorSun(b,.681,3.103,2.166);
  b.fire([-4,2.221,1]);b.sun(0,3,-4,1.449)
}
function cloud(g,x,y,z,k){
  const p=group(g,x,y,z);p.scale.setScalar(k);for(const s of [-1,1,0])ball(p,.697*s,s?0:.248,0,s?.727:.779,s?.458:.661,.331,s?0xd3ecfa:frost);
  rod(p,[0,.312,0],[0,8,0],.009,ivory)
}
export function kites(b){
  b.shell(0x70adbc,coral,jade,'dawn','birch','patio');
  for(let i=0;i<7;i++)cloud(b.roof,i*2.18-6.71,4.596+rand(i+30),-1-4*rand(i+468),.48+.47*rand(i+503));
  for(const s of [-1,1])b.flags(b.roof,s<0?-7.992:0,6.111,1.633,8,1.258,[gold,coral,jade,ivory]);
  const post=b.zone(-4.299,-1.701,.298,1.121);
  b.part(post,'Stand');tube(post,0,2.076,0,.071,.13,1.912,brass);
  const blades=fan(post,0,2.992,.331,1.648,6,coral);
  const gust=b.act(post,'唤醒南风','Call the wind',[-4.237,3.745,-1.566],[-3.65,.332],'彩带全飞起来啦。　Whoosh!',[64,69,73,76,81]);
  let turn=0;
  const kite=b.zone(1.466,-2.787),tails=[];
  for(let i=0;i<5;i++){
    const q=joint(kite),s=i===2?1.271:.607+rand(i)*.286;
    b.model(q,15,0,-.284*s,0,s,0,i%3);tails.push(q);
    for(let j=0;j<2;j++){
      const k=joint(q,0,.317,0);
      line(k,[[0,0,0],[.236+j*.18,-.523,0],[.132+(j-.5)*.711,-.976,0],[.593*j-.19,-1.346,0]],.035,j?gold:coral);
      k.userData.rib=true
    }
  }
  const fly=b.act(kite,'放飞燕尾','Lift the kites',[1.4,3.73,-2.59],[1.283,-.756],'飞过云朵，数数有几只风筝？',[64,67,71,76]);
  b.time.push((t,c,dt)=>{const v=gust.on(t,5),h=fly.on(t,6);turn+=Math.min(dt||.018,.06)*(.864+7.18*v);blades.rotation.z=turn;
    tails.forEach((q,i)=>{const m=t*1.457+i*2;
      q.position.set((i-2)*2.316+(.273+v*.548)*Math.cos(m),1.976+.344*Math.cos(m*.6)+(i%2)*.822+h*(1.394+.329*Math.cos(m)),-.554*Math.cos(i*3));
      q.rotation.set(-.133,.166*Math.sin(m),.269*Math.sin(m)+.274*v);for(const a of q.children)if(a.userData.rib)a.rotation.z=.214*Math.sin(m*3)+.821*v
    })
  });
  for(const i of [-1,1]){const g=b.zone(i*6.435,-4.788,0,1.179);b.part(g,'Botany',0,0,0,1.769)}
  b.bench(3.64,2.312,-.616,'OakBench');b.rug(3.512,2.321,3.773,2.389,-.658);
  const box=b.zone(-5.894,2.638,.341,1.676,1.336);b.crate(box,0,0,0,1.163);for(let i=-1;i<2;i++)b.part(box,'Spool',i*.474,.473,.111,.715,0,[[blue,coral,gold][i+1]]);
  storm(b,gust,0,3,-3,5,ivory,2)
}

export function flyers(b){
  b.shell(0x215066,berry,navy,'lilac','runway','station');
  b.frame(b.back,0,.409,.537,15.125,5.67,'lilac','wide');arches(b,0,3,5.098,6.538,[navy,berry]);
  const strip=b.zone(0,-.456),rings=[],lights=[];
  for(let i=0;i<3;i++){
    const y=2.382+i*.811,z=.11-i*2.179;
    const hoop=joint(strip,0,y,z);rings.push(hoop);
    band(hoop,0,0,0,1.213,.08,brass,true);band(hoop,0,0,.039,1.208,.053,hot,true,true);
    rod(strip,[0,y+1.216,z],[0,6.975,z],.018,gold);
    for(let j=0;j<8;j++)star(hoop,Math.cos(j*.786)*1.214,Math.sin(j*.786)*1.214,.103,.095,frost)
  }
  for(const s of [-1,1])for(let j=0;j<10;j++){
    const p=joint(strip,s*1.797,.084,6.487-j*1.303);ball(p,0,0,0,.114,.076,.111,j%2?hot:0x76eaff,true);
    halo(p,0,.098,0,.89,j%2?hot:0x76eaff,.659);lights.push(p)
  }
  const craft=joint(strip);const paper=b.model(craft,20,0,0,.802,.616,0,1);paper.rotation.x=-1.571;
  const flight=new T.CatmullRomCurve3([[-1.174,1.336,3.617],[0,2.382,.11],[0,3.193,-2.069],[0,4.004,-4.248],[2.698,4.515,-4.88],[4.765,4.343,-1.511],[3.463,4.088,2.59],[-.39,4.488,3.141],[-4.806,4.271,-.32],[-3.89,2.957,-3.783],[-1.174,1.336,3.617]].map(p=>v(...p)));
  const launch=b.act(strip,'穿过三道金环','Loop the loops',[0,2.531,.098],[0,2.254],'一、二、三，穿过云海啦！',[62,69,74,78,81]);
  const trail=scatter(b,craft,0,0,1.109,.385,.281,1.002,hot,63,0,.075);
  const tower=b.zone(5.105,-2.338,-.45,1.466);b.model(tower,26,0,0,0,1.401);
  const radar=joint(tower,0,4.287,0);
  for(let j=-2;j<=2;j++)band(radar,0,0,0,.761,.025,gold,true).rotation.y=j*.34;
  rod(radar,[0,-.747,0],[0,.991,0],.047,gold);ball(radar,0,1.042,0,.129,.133,.129,coral,true);
  const call=b.act(tower,'请求夜航','Night flight',[5.1,3.374,-2.411],[4.719,-.161],a=>a.times%2?'跑道灯亮啦！　Ready for takeoff!':'天亮啦！　Good morning!',[79,72,79]);
  const path=v(),tangent=v();
  b.time.push(t=>{
    const u=clamp(launch.age(t)/8),a=call.times%2;
    radar.rotation.y=t*(1+a);b.s.uni.toneGain.value=1.087-.288*a;
    lights.forEach((p,i)=>{p.visible=!a||(i+Math.floor(t*7))%4!==0;p.scale.setScalar(a?1.43:.8)});
    rings.forEach((r,i)=>{r.rotation.z=t*.119+i*.234;r.scale.setScalar(1+.237*Math.exp(-1200*(u-.103-i*.065)**2))});
    trail.value=u<1?1.9:.16;
    flight.getPointAt(u===1?0:u,path);flight.getTangentAt(u===1?0:u,tangent);
    craft.position.copy(path);craft.position.y+=.076*Math.cos(2*t);craft.rotation.order='YXZ';craft.rotation.set(Math.asin(tangent.y),Math.atan2(-tangent.x,-tangent.z),-.411*Math.sin(8*u)*launch.on(t,8))
  });
  b.bench(-4.516,.876,.422,'Plinth');b.flags(b.roof,-7.63,6.326,-1.192,15.26,.636,[coral,ivory,blue]);
  for(let j=0;j<4;j++)cloud(b.roof,(j%2?1:-1)*(3.221+j*.926),4.762+.553*rand(j),1.148-j*1.749,.726);
  for(let j=0;j<3;j++){const g=b.zone(-6.638+j*1.557,-4.172,0,1.454,1.12);b.crate(g,0,0);if(j!==1)b.part(g,'ParcelB',0,.723,0,1.16)}
}
export function cape(b){
  b.shell(0x0c2847,berry,navy,'sea','slate','harbour');
  for(const i of [-1,0,1]){const d=i?3.12:5.458;b.frame(b.back,i*5.392,i?1.882:.56,.481,d,d,'sea','circle')}
  const pool=b.zone(-1.806,-2.502,.061,9.832,5.817,false);
  water(b,pool,0,0,10.724,6.22,.224,true);
  const g=joint(pool,-1.084,0,-.747);b.model(g,26,0,.389,0,1.879,0,0);
  for(let j=0;j<16;j++){let a=tau*j/16;ball(g,1.213*Math.cos(a),.274,1.213*Math.sin(a),.572,.261+.148*rand(j),.463,j%2?0x375763:0x457583)}
  const ray=joint(g,0,3.89,0);moon(b,0,0,0,.227,ray);const mat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 st;void main(){gl_FragColor=vec4(1.,.78,.33,.42*pow(st.y,1.56));}'});
  b.s.materials.add(mat);
  const cone=model(ray,new T.CylinderGeometry(.186,1.685,9,32,1,true),mat,4.5,0,0);cone.rotation.z=1.571;
  const sweep=b.act(g,'点亮海角','Sweep the bay',[-2.892,4.161,-3.14],[-2.133,1.128],'金光扫过小镇，海面上有船影！',[52,59,67,71,76]);
  const wheel=helm(b,4.998,-2.047,'引导船队回港','Bring them home','三艘船都靠岸啦。　Safe at last!');
  const boats=Array.from({length:3},(_,i)=>{const boat=joint(pool);b.model(boat,3,0,.213,0,.345+i*.043,0,i);return boat});
  b.time.push(t=>{
    ray.rotation.y=-1.533+1.417*Math.cos(.639*t+tau*ease(sweep.age(t)*.209));ray.scale.set(1,1+sweep.on(t)*.38,1+sweep.on(t)*.38);
    boats.forEach((p,i)=>{const a=.118*t+i*2.094,w=wheel.on(t,8);p.position.set(3.56*Math.cos(a)*(1-w)+(i-1)*2.483*w,.054+.064*Math.sin(2.122*t+i),1.976*Math.sin(a)*(1-w)+1.445*w);p.rotation.y=-a*(1-w);p.rotation.z=.091*Math.cos(t*2+i)})
  });
  b.fire([-2.891,3.892,-3.12],hot,5.12,7.826);
  b.bench(2.944,2.741,-.486,'Stand');floorSun(b,2.944,2.741,2.366);
  pier(b,b.back,-7.112,.187,1.246,7);scatter(b,b.scene,0,2.712,-2.289,7.112,3.018,3.796,frost,107,1,.087)
}
export function watermill(b){
  b.shell(0x834631,0x914025,pine,'copper','brick','house');
  b.frame(b.back,-2,.435,.496,11.276,5.327,'copper','grid');
  const trough=b.zone(-2.239,-3.881,0,10.631,3.678,false);water(b,trough,0,0,10.56,3.773,.327);
  for(const s of [-1,1]){block(trough,0,.229,s*1.842,10.677,.47,.191,wood);block(trough,0,.489,s*1.842,10.83,.068,.246,maple)}
  const wheel=joint(trough,0,2.666,.143);b.part(wheel,'SluiceWheel',0,0,0,2.136);
  for(const s of [-1,1]){rod(trough,[s*1.244,.492,1.495],[0,2.857,1.495],.171,wood);band(trough,0,2.666,1.621,.343,.052,gold,true)}
  rod(trough,[0,2.667,-1.82],[0,2.667,1.658],.221,brass);
  const sluice=joint(trough,-4.488,1.296,.493);block(sluice,0,0,0,1.482,1.711,.181,maple);for(const j of [-1,1])block(sluice,0,j*.561,.114,1.55,.151,.163,brass);
  const a=b.act(trough,'拉起水闸','Lift the gate',[-2.204,3.487,-3.516],[-2.242,-.658],'听，水轮开始磨面啦！',[55,62,67,71]);
  const grain=b.zone(4.761,-2.542,-.49,2.881,2.193);
  for(const s of [-1,1])rod(grain,[s*1.126,0,0],[s*1.126,4.3,0],.103,wood);
  tube(grain,0,3.616,0,1.293,.293,1.411,maple,24);for(const y of [3.389,4.177])band(grain,0,y,0,(y-3)*.714+.36,.064,gold);
  b.part(grain,'Plinth',0,0,0,.883);
  const flour=joint(grain,0,1.224,0);ball(flour,0,0,0,1.113,.699,.675,ivory);
  const powder=scatter(b,grain,0,2.146,0,.326,1.016,.341,ivory,96,1,.052);
  const tap=b.act(grain,'磨一捧雪花粉','Grind the wheat',[4.774,3.949,-2.581],[3.896,-.481],'装好一袋面粉，送去肉桂面包店。',[72,74,76,79]);
  const splash=scatter(b,trough,0,.624,.4,2.394,.669,1.343,frost,102,0,.075);let angle=0;
  b.time.push((t,c,dt)=>{const open=a.on(t,7),flow=tap.on(t,7);angle+=(dt||.017)*(.261+open*1.577+flow*.526);wheel.rotation.z=-angle;sluice.position.y=.872+1.599*open;splash.value=.728+open*2.698;powder.value=flow*2.514;flour.scale.y=.28+.936*ease(tap.age(t)/4)*flow});
  for(let j=0;j<4;j++){const q=b.zone(-6.316+1.121*(j%2),j<2?-.446:1.086,0,.493);b.part(q,j<2?'Sheaf':'Sack',0,0,0,j<2?1.715:.976);if(j>=2)placard(q,0,.489,.562,.58,.242,'FLOUR',pine)}
  b.bench(.977,1.784,-.192,'OakBench');b.rug(.899,1.774,3.186,2.207);
  b.lantern(b.back,3.439,3.849,.618,1.227);b.part(b.back,'Swag',-2,.016,.681,1.162)
}
