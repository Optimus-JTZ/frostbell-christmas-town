import {teddy} from './cuddle.js';
import * as T from './three.module.min.js';
import {group,block,band,ball,rod,tube,star,tau,halo,v,rand,model,glowTexture} from './town-kit.js';
import {gold,brass,maple,wood,loft,ivory,frost,coal,berry,pine,sea,blue,hot,joint,line,placard,clamp,ease,pane} from './boutique.js';
import {hearthFire,water,scatter,moon,fan,canopy,stool,arches,books,frieze,shelves,banner,floorSun,storm} from './wonder.js';

const fern=0x3d9570,navy=0x173152,plum=0x613551,salmon=0xe75850;
function pillow(b,p,x,z,col){
  const g=group(p,x,0,z);
  for(let i=0;i<2;i++){ball(g,0,1.011+i*.089,-1.13,.932,.165,.476,i?ivory:col);band(g,0,1+i*.071,-1.13,.719,.031,gold).scale.y=.66}
}
function grove(b,pts){
  for(let [x,z,h] of pts){
    const q=b.zone(x,z,0,.59*h);
    tube(q,0,.163,0,.708*h,.786*h,.356,0x403029,17);
    ball(q,0,.295,0,.756*h,.169,.751*h,ivory);b.pine(q,0,0,h,.318)
  }
}
export function inn(b){
  b.shell(0x233761,plum,navy,'dark','wood','lodge');
  b.frame(b.back,-3.868,.717,.536,5.005,5.005,'dark','circle');
  for(let j=0;j<7;j++){
    const x=-5.042+j*1.122,y=4.733+.337*Math.sin(j*2);
    rod(b.roof,[x,y,-2.422],[x,7.088,-2.422],.018,gold);star(b.roof,x,y,-2.422,j%2?.215:.142,hot)
  }
  const bed=b.zone(2.633,-2.233,-.262,3.943,5.006);
  b.part(bed,'Bed',0,0,0,[1.594,1.24,1.469]);pillow(b,bed,0,-.536,berry);
  for(const s of [-1,1]){
    for(const r of [-1,1]){
      const x=1.868*s,z=2.356*r;
      tube(bed,x,2.612,z,.088,.119,5.184,wood);
      ball(bed,x,5.196,z,.153,.206,.153,gold);
      for(let j=0;j<4;j++)band(bed,x,4.951-.124*j,z,.131,.041,gold)
    }
    b.part(bed,'Curtain',s*1.581,.312,-1.947,[.661,.868,.864],0,[plum,navy])
  }
  block(bed,0,4.859,0,4.092,.149,4.951,plum);
  frieze(b,bed,0,4.675,1.927,4.114,[plum,navy,plum,plum],.443);b.flags(bed,-1.857,4.461,2.526,3.714,.367,[hot],true);
  const cat=joint(bed,0,1.209,.413);b.part(cat,'Purr',0,0,0,1.077);
  const dream=b.act(bed,'给猫咪盖被子','Tuck in the cat',[2.541,3.226,-1.412],[1.415,1.578],'嘘，它梦到小鱼和星星了。',[76,72,69,67,64]);
  const quilt=joint(bed,0,1.174,1.899);ball(quilt,0,0,0,1.764,.414,.617,plum);
  for(let i=-2;i<=2;i++)star(quilt,.565*i,.363,.093,.144,ivory).rotation.x=-1.42;
  b.time.push(t=>{const a=dream.on(t,8);cat.position.y=1.214+.059*Math.sin(2*t);cat.rotation.z=-.289*a;cat.scale.y=1-.267*a;quilt.position.z=1.912-.897*a;quilt.scale.set(1,1+.76*a,1+.883*a)});
  const lamp=b.zone(-3.645,-3.184,.113,1.241);b.part(lamp,'Stand');b.part(lamp,'DeskLamp',0,1.271,0,2.101,0,[0xf2972a]);
  const light=b.act(lamp,'切换星夜灯','Moonlight',[-3.693,3.517,-3.114],[-3.61,-.927],a=>a.times%2?'晚安。　Sweet dreams.':'早安。　Rise and shine!',[71,67,64,60]);
  const dust=scatter(b,b.scene,0,3.852,-.35,6.821,2.618,3.431,0x9fbaff,141,0,.136);
  b.fire([-3.613,2.684,-3.218],gold,4.568,8.644);
  b.time.push(t=>{let v=(light.times%2||dream.on(t,8));b.s.uni.toneGain.value=1.119-v*.412;b.s.uni.fire.value=8.6-6.6*v;dust.value=.072+v*1.243});
  b.bench(-3.247,2.178,.473,'Stand');b.rug(.343,.624,4.878,3.189);
  b.part(b.zone(6.782,1.915,-1.353,2.317,1.196),'Chest');b.part(b.back,'Swag',3.616,.124,.673,1.104)
}
function heart(g,x,y,z,k,col){
  const u=group(g,x,y,z);u.scale.setScalar(k);block(u,0,0,0,.796,.796,.192,col).rotation.z=.785;
  for(const s of [-1,1])ball(u,s*.287,.287,0,.401,.403,.147,col);return u
}
export function hugs(b){
  b.shell(0x87b3ad,0xcb4746,0x267677,'rose','mint','pastry');
  b.frame(b.back,-2.972,1.111,.467,7.561,4.435,'rose','grid');
  for(const j of [-1,1])b.part(b.back,'Curtain',-2.941+3.24*j,.381,.914,.965,0,[fern,ivory]);
  const bed=b.zone(-3.239,-1.51,1.183,2.934,4.649);
  b.part(bed,'Bed',0,0,0,[1.277,1.148,1.362],0,[fern,ivory]);
  const bear=teddy(b.s,bed,0,1.151,-.427,-.953,1.42);
  const care=b.act([bed,bear.obj],'送小熊一个拥抱','A teddy hug',[-3.131,3.553,-1.423],[-2.631,.914],'小熊也抱住你啦！　A hug for you!',[60,64,67,71,72]);
  care.seat=bear;
  const monitor=b.zone(2.792,-4.766,-.156,3.883,1.446);
  b.part(monitor,'Plinth',0,0,0,1.124);
  block(monitor,0,3.013,0,3.736,2.891,.481,ivory);block(monitor,0,3.087,.271,3.324,2.319,.123,navy);
  const trace=joint(monitor,0,3.031,.37);
  const pts=[[-1.54,0],[-.977,0],[-.759,.282],[-.539,-.586],[-.313,.947],[.02,-.278],[.312,0],[.669,0],[.833,.326],[1.03,0],[1.53,0]];
  for(let j=0;j<pts.length-1;j++)rod(trace,[...pts[j],0],[...pts[j+1],0],.03,0x57ffc8);
  const pulse=moon(b,0,0,.086,.103,trace,0x80ffdf);
  const beat=b.act(monitor,'听一听心跳','Hear a heartbeat',[2.785,3.669,-4.227],[2.596,-2.717],'扑通，扑通，小熊的心在打鼓。',[48,55,36,48,55,36,48,55]);
  b.time.push(t=>{const q=beat.on(t,6);const u=t*.42+ease(beat.age(t)/6)*3.98;const a=(u%1)*(pts.length-1),i=Math.floor(a),f=a-i;pulse.position.set(pts[i][0]*(1-f)+pts[i+1][0]*f,pts[i][1]*(1-f)+pts[i+1][1]*f,.084);trace.scale.y=.513+q*.62});
  shelves(b,6.631,-3.164,['jar','toy','jar'],-1.156,.84,[0x439c8a,salmon]);
  const med=b.zone(-6.463,2.629,.426,1.714,1.1);block(med,0,.93,0,1.739,1.831,1.12,ivory);
  for(let j=0;j<2;j++)block(med,0,1.164,.589,.931,.311,.084,salmon).rotation.z=j*1.571;
  b.part(med,'Botany',0,1.833,0,.895);b.bench(3.324,1.426,-.516,'Plinth');
  banner(b,.133,5.216,-2.192,3.361,'BEAR  CARE','Hugs make us happy');b.rug(-3.216,-1.502,3.443,2.718)
}
export function fernhouse(b){
  b.shell(0x41765c,0xb4492d,pine,'dawn','jade','garden');
  for(let i=0;i<5;i++){
    const z=i*2.815-5.081;
    line(b.roof,Array.from({length:22},(_,k)=>[k*.779-8.18,7.27-3.974*((k-10.5)/11)**4,z]),.114,pine)
  }
  for(let j=0;j<6;j++){
    const x=-6.159+2.394*j,y=3.752+Math.sin(j*2)*.487;
    b.part(b.roof,'Botany',x,y,-4.382,.947);
    for(const d of [-1,1])rod(b.roof,[x+.377*d,y+.321,-4.382],[x,6.862,-4.382],.021,brass)
  }
  const box=b.zone(.694,-3.432,-.175,6.119,2.016);
  block(box,0,.397,0,6.234,.783,2.009,wood);block(box,0,.789,0,6.029,.09,1.918,loft);
  for(let j=0;j<6;j++)block(box,(j-2.5)*1.01,.382,1.014,.929,.593,.079,pine);
  const sprout=[];
  for(let j=0;j<4;j++){const p=joint(box,(j-1.5)*1.552,.838,0);b.pine(p,0,0,1.094);sprout.push(p)}
  const rain=b.act(box,'给树苗浇水','Water the trees',[1,3.21,-3.101],[.177,-1.502],'一棵，两棵，长出一小片森林！',[60,64,67,72,76]);
  const drops=scatter(b,box,0,2.681,0,3.127,1.842,1.184,0x94eaff,163,1,.073);
  b.time.push(t=>{drops.value=.029+2.78*rain.on(t,3);sprout.forEach((p,i)=>p.scale.setScalar(.42+.13*(i%2)+.739*ease((rain.age(t)-i*.394)*.617)*ease((10-rain.age(t))*.783)))});
  const fawn=b.zone(-4.624,-1.284,.76,1.273);const deer=joint(fawn);b.part(deer,'Fawn',0,0,0,1.45);
  b.part(fawn,'Botany',.872,0,.824,.756);
  const pet=b.act(fawn,'喂小鹿吃嫩叶','Feed the fawn',[-4.523,3.219,-1.075],[-3.141,.32],'小鹿点点头，和你做朋友。',[72,76,79,76]);
  b.time.push(t=>{deer.rotation.x=.304*pet.on(t,6)*Math.abs(Math.sin(t*2.691));deer.rotation.y=.114*Math.sin(t)});
  for(let j=0;j<4;j++){const x=(j%2?1:-1)*6.875,z=[-4.713,-3.869,3.016,1.823][j];const tub=b.zone(x,z,0,.859);b.part(tub,'Botany',0,0,0,1.6)}
  b.bench(3.414,1.937,-.526,'Stand');b.sun(-1.369,4.318,-4.777,1.078);scatter(b,b.scene,0,3,0,6.511,2.681,4.249,hot,96,0,.073)
}

export function nesting(b){
  b.shell(0x246353,0xad3030,0x184439,'aurora','birch','garden');
  const oak=b.zone(-2.364,-2.618,0,1.346);
  tube(oak,0,3.218,0,.335,.775,6.436,wood,12);tube(oak,0,.386,0,.713,1.276,.842,maple,13);
  const choir=[];
  for(let j=0;j<7;j++){
    const x=[-3.61,-2.316,-.937,.862,2.596,3.978,5.792][j],y=2.445+1.778*rand(j+704);
    const p=group(oak,x,y,-.433);
    rod(oak,[0,1.125,0],[x,y,-.433],.139,maple,9);rod(p,[0,1.138,0],[0,7.331-y,0],.025,gold);
    b.part(p,'HousePerch',0,0,0,.884,.045,[[berry,pine,blue,gold][j%4],ivory]);
    const bird=joint(p,0,.059,.884);b.part(bird,'RedBreast',0,0,0,.692,.141,[[berry,blue,gold][j%3]]);choir.push(bird)
  }
  for(let j=0;j<8;j++)ball(oak,-3.442+j*.947,5.948+.221*Math.sin(j*4),-.85,1.168,.692,.787,j%2?pine:fern);
  const sing=b.act(oak,'请小鸟轮唱','Bird choir',[-2.414,4.226,-2.019],[-2.133,-.343],'七只小鸟唱出了七个音。',[72,74,76,77,79,81,83]);
  const chime=b.zone(4.816,-1.441,-.376,3.067,1.236);
  for(const s of [-1,1]){rod(chime,[1.371*s,0,0],[1.371*s,3.706,0],.128,wood);tube(chime,s*1.371,.222,0,.181,.412,.519,brass)}
  block(chime,0,3.687,0,3.318,.183,.331,maple);
  const notes=[];
  for(let j=0;j<6;j++){const q=joint(chime,(j-2.5)*.463,3.643,0),h=1.866-.168*j;
    rod(q,[0,0,0],[0,-.426,0],.019,ivory);
    tube(q,0,-.421-h*.5,0,.139,.148,h,[berry,gold,sea,blue,pine,salmon][j],12);
    for(const y of [-.428,-h-.397])band(q,0,y,0,.147,.037,gold);notes.push(q)
  }
  const call=b.act(chime,'敲响风铃','Wind chimes',[4.833,3.644,-1.277],[4.029,.394],'飞呀飞，小鸟绕着铃铛跳圆舞曲。',[84,81,79,76,74,72]);
  b.time.push(t=>{
    const h=call.on(t,7);
    notes.forEach((n,i)=>n.rotation.x=.416*Math.sin(6.67*t+i)*h);
    choir.forEach((p,i)=>{const s=Math.max(0,sing.age(t)-i*.137),jump= Math.sin(Math.min(Math.PI*5,s*4.56))**2;
      p.position.set(h*1.624*Math.sin(t*2+i),.094+.771*jump+1.281*h*Math.cos(t*1.483+i),.788+2.593*h);
      p.rotation.y=.481*Math.cos(t*2+i);p.rotation.z=.212*jump+.219*h*Math.sin(t*8+i)})
  });
  b.bench(-3.671,2.491,.665,'Plinth');grove(b,[[-6.911,.169,1.133],[6.411,-4.316,1.446]]);b.flags(b.roof,-7.769,5.939,-.23,15.538,1.313,[hot,ivory],true)
}
function wing(g,x,y,z,k,c,moving){
  const v=group(g,x,y,z);v.scale.setScalar(k);const parts=[];
  ball(v,0,0,0,.063,.363,.084,coal);
  for(const sign of [-1,1]){
    const u=moving?joint(v):group(v);parts.push(u);
    rod(v,[0,.246,0],[.183*sign,.614,0],.014,coal);
    for(const s of [-1,1]){
      const w=group(u,(s<0?.317:.417)*sign,s*.267,0);w.rotation.z=-s*sign*.728;
      const n=s<0?.732:1;w.scale.setScalar(n);
      ball(w,0,0,0,.32,.562,.061,coal);ball(w,0,0,.027,.285,.51,.053,c);
      ball(w,.047,.157,.071,.112,.121,.023,gold);ball(w,.047,.154,.081,.073,.077,.022,navy);
      for(let j=-1;j<=1;j++)ball(w,j*.12,.32+.071*Math.cos(j*1.571),.073,.029,.046,.018,ivory)
    }
  }
  return {v,parts}
}
export function butterflies(b){
  b.shell(0x2b564f,0x8d4433,navy,'rose','ivory','house');
  const palette=[0xf7902b,0x44c4eb,0xd74f67,0x83d196,0x9068ee,0xffbf34];
  const cabinet=b.zone(-2.439,-5.425,.043,8.244,.941);
  block(cabinet,0,3.046,0,8.292,5.799,.533,loft);
  for(let j=0;j<6;j++){
    const x=(j%3-1)*2.636,y=1.781+2.637*(j>2);
    block(cabinet,x,y,.281,2.51,2.512,.144,gold);block(cabinet,x,y,.373,2.427,2.433,.063,ivory);
    wing(cabinet,x,y+.143,.489,1.142,palette[j],false);
    placard(cabinet,x,y-.911,.428,1.398,.224,['Sunrise','Bluebell','Rose','Mint','Violet','Honey'][j],navy)
  }
  const open=b.act(cabinet,'放飞彩蝶','Free the butterflies',[-2.447,3.986,-4.862],[-2.057,-3.621],'它们从画框里飞出来了！',[76,79,83,86]);
  const dome=b.zone(3.711,-1.807,-.161,1.52);b.part(dome,'Stand',0,0,0,[1.441,1,1.441]);
  b.crystal(0,2.678,0,1.658,0xadedff,.136,dome);band(dome,0,1.446,0,1.13,.09,brass);
  b.part(dome,'Botany',0,1.346,0,1.45);ball(dome,0,4.374,0,.204,.189,.191,gold);
  const hatch=b.act(dome,'呼唤一只新蝴蝶','Hatch a butterfly',[3.755,4.167,-1.842],[3.275,.445],a=>'这次是'+['橘金','湖蓝','玫红','薄荷','紫罗兰','蜂蜜'][a.times%6]+'色！',[69,73,76,81]);
  const flock=b.zone();const flying=Array.from({length:6},(_,j)=>{
    const q=joint(flock);return {q,...wing(q,0,0,0,.556,palette[j],true)}
  });
  b.time.push(t=>flying.forEach(({q,parts},i)=>{
    const h=i===hatch.times%6,u=h?hatch.on(t,5):open.on(t,8),orbit=t*1.441+i;
    q.visible=!!h||u>.001;
    const x=h?3.719:(i%3-1)*2.636-2.439,y=h?3.144:1.901+2.637*(i>2),z=h?-1.739:-4.879;
    q.position.set(x+(3.872*Math.sin(orbit)-x)*u,y+(2.773-y+1.413*Math.cos(orbit*2))*u,z+u*(3.801+1.673*Math.cos(orbit)));
    q.scale.setScalar(h?1.171+.596*u:.257+u);q.rotation.z=.243*Math.cos(orbit*3);
    parts.forEach((p,j)=>p.rotation.y=(j?1:-1)*(.578+.538*Math.cos(t*10+i)))
  }));
  for(let j=0;j<2;j++)b.frame(b.back,3.441+j*2.832,1.138,.554,2.584,4.511,'rose');
  b.bench(-2.861,1.561,.553,'OakBench');b.rug(-2.861,1.561,3.146,2.119,.51);storm(b,open,-.18,2.915,-1.987,4.658,hot,0)
}
export function foxden(b){
  b.shell(0x463138,berry,pine,'aurora','deck','lodge');
  b.frame(b.back,0,.334,.476,15.25,5.52,'aurora','wide');
  grove(b,[[-6.523,-4.661,1.671],[-4.289,-4.998,1.164],[-1.381,-4.427,1.963],[1.286,-5.028,1.118],[6.539,-4.217,1.813],[6.614,-1.408,.991],[-6.766,.113,1.394]]);
  const glen=b.zone(-3.694,-1.924,.512,1.156);
  const fox=joint(glen);b.part(fox,'Vixen',0,0,0,1.271);
  const tracks=b.act(glen,'跟随狐狸的脚印','Find the fox',[-3.646,3.25,-1.74],[-2.761,.144],'跟着那串金色脚印，看看谁在等你？',[60,63,67,70,72]);
  const trail=b.zone();
  for(let j=0;j<12;j++){
    const a=j/11,q=joint(trail,-1.46+Math.sin(a*4.72)*1.419+(j%2?.241:0),.07,4.622-6.137*a);
    ball(q,0,0,0,.128,.023,.134,hot,true);for(let s=-1;s<=1;s++)ball(q,.115*s,0,-.166+.051*Math.abs(s),.046,.023,.062,hot,true);
    b.time.push(t=>q.scale.setScalar(.317+ease((tracks.age(t)-j*.184)*5)*tracks.on(t,8)))
  }
  b.time.push(t=>{const f=tracks.on(t,8),u=tracks.age(t);fox.position.set(.564*Math.sin(u*2)*f,.483*Math.abs(Math.sin(u*4))*f,-.733*(1-ease((u-1.839)*3))*f);fox.rotation.y=-.3+tau*ease((u-2.636)*.552)});
  const fire=b.zone(2.895,-2.33,0,1.391);b.rug(2.895,-2.33,2.888,2.776);
  for(let j=0;j<13;j++){const a=tau*j/13;ball(fire,1.263*Math.cos(a),.245,1.263*Math.sin(a),.338,.268,.327,j%2?0x594544:0x765247)}
  for(let j=0;j<5;j++){
    const g=group(fire);g.rotation.y=tau*j/5;rod(g,[0,.113,.83],[.162,1.494,-.157],.165,wood,11)
  }
  const firefly=b.act(fire,'把火星变成萤火虫','Little fireflies',[2.891,2.633,-2.26],[1.842,-.084],'看，萤火虫带着火光飞向松林。',[67,71,74,79,83]);
  hearthFire(b,fire,0,.422,0,.945,1.827,firefly,true);
  const swarm=scatter(b,fire,0,3.001,0,3.991,2.897,3.112,0xffba39,154,0,.109);
  b.fire([2.892,1.537,-2.336],0xff8e28,5.107,9.57);
  b.time.push(t=>{let f=firefly.on(t,8);swarm.value=.085+f*1.138});
  b.bench(3.392,2.812,-.556,'Plinth');for(const s of [-1,1])b.flags(b.roof,s<0?-7.984:0,6.011,-1.161,7.984,1.077,[hot,ivory],true)
}
