import * as T from './three.module.min.js';
import {group,block,band,ball,rod,tube,star,tau,halo,v,rand,model,glowTexture} from './town-kit.js';
import {gold,brass,maple,wood,loft,ivory,frost,coal,berry,pine,sea,blue,hot,joint,line,placard,clamp,ease,pane} from './boutique.js';
import {water,scatter,moon,fan,canopy,stool,arches,books,frieze,shelves,banner,floorSun,storm} from './wonder.js';

const lilac=0x78537b,mint=0x23978c,peach=0xea8775,clay=0xbb5932,denim=0x234869,colors=[berry,peach,gold,mint,blue,lilac];
function bobbins(b,x,z,sc=1){
  const p=b.zone(x,z,x<0?.463:-.463,3.32*sc,1.67*sc);
  b.part(p,'Plinth',0,0,0,sc);const reels=[];
  for(let i=0;i<3;i++){
    const q=joint(p,(i-1)*1.017*sc,sc*1.379,0);q.scale.setScalar(sc);reels.push(q);
    b.part(q,'Spool',0,0,0,1.268,0,[colors[i*2],mint]);
    line(q,[[0,.168,.443],[.371,.563,.281],[0,.98,-.461],[-.384,1.014,.122]],.025,ivory)
  }
  const turn=b.act(p,'把线轴绕成彩虹','Spin the spools',[x,2.748*sc,z],[x-Math.sign(x)*.782,z+1.817],'三根彩线绕出了一道小彩虹！',[60,62,64,65,67,69,71,72]);
  const arches=joint(p,0,2.414*sc,0);
  for(let j=0;j<6;j++){
    const r=(1.699-.116*j)*sc;
    line(arches,Array.from({length:22},(_,i)=>[r*Math.cos(i*Math.PI/21),r*Math.sin(i*Math.PI/21),0]),.057*sc,colors[j])
  }
  b.time.push(t=>{const f=turn.on(t,7);arches.scale.setScalar(f);reels.forEach((o,i)=>o.rotation.y=(i%2?1:-1)*(.311*t+34*ease(turn.age(t)/6)))});return turn
}
export function clouds(b){
  b.shell(0x986680,lilac,denim,'lilac','birch','fabric');
  b.frame(b.back,0,.572,.437,14.538,5.233,'lilac','wide');
  const loom=b.zone(1.841,-2.997,-.141,5.378,1.822);
  for(let s of [-1,1]){
    block(loom,s*2.41,2.712,0,.318,5.424,.421,wood);block(loom,s*2.41,.197,0,.648,.377,1.98,maple);
    for(let y of [.886,4.823])ball(loom,s*2.683,y,.261,.276,.264,.29,brass)
  }
  for(let y of [.876,4.828])rod(loom,[-2.896,y,.141],[2.896,y,.141],.214,maple,13);
  for(let j=0;j<39;j++)rod(loom,[(j-19)*.109,.961,.212],[(j-19)*.109,4.611,.212],.024,j%2?hot:ivory);
  const cloth=joint(loom,0,1.011,.277);
  for(let j=0;j<21;j++){
    const y=.079+j*.164,c=j%4===2?ivory:colors[Math.floor(j/4)];
    block(cloth,0,y,0,4.155,.162,.085,c);
    for(let i=0;i<9;i++)block(cloth,(i-4)*.483,y,.051,.112,.112,.024,j%4===2?gold:c).rotation.z=.785
  }
  const shuttle=joint(loom,0,2.246,.449);ball(shuttle,0,0,0,.736,.152,.145,wood);b.part(shuttle,'Spool',-.21,0,.077,.508).rotation.z=-1.571;
  const weave=b.act(loom,'穿梭织彩霞','Weave a sunset',[1.764,4.581,-2.684],[1.294,-.987],'一来一回，把黄昏的颜色织进围巾。',[64,69,73,76,73,69]);
  b.time.push(t=>{const a=weave.age(t),h=.376+.607*ease(a/6)*ease((10-a)/2);cloth.scale.y=h;shuttle.position.set(Math.sin(t*.97+ease(a/6)*37.692)*1.643,1.092+h*3.399,.527)});
  for(let j=0;j<6;j++){
    const x=-6.331+2.481*j,y=5.139-.515*Math.cos(j*2.35),z=j%2?1.283:-1.883;
    rod(b.roof,[x,y,z],[x,7.181,z],.011,ivory);
    for(let k=-1;k<=1;k++)ball(b.roof,x+.579*k,y+(k?.01:.248),z,.71,k?.445:.522,.578,k?ivory:frost)
  }
  bobbins(b,-4.047,-1.67,1.225);b.bench(2.591,2.239,-.49,'OakBench');b.rug(2.302,2.217,4.511,2.71,.461);
  shelves(b,-7.151,1.134,['skein','skein','toy'],1.571,.863)
}
export function ribbons(b){
  b.shell(0x9b3545,berry,pine,'rose','rose','chalet');
  b.frame(b.back,0,1,.482,13.73,4.763,'rose','grid');
  const wrap=b.zone(2.713,-2.278,-.135,5.719,2.086);
  b.part(wrap,'Plinth',0,0,0,[1.824,.917,1.313],0,[mint,pine]);
  for(let j=0;j<18;j++)rod(wrap,[j*.31-2.649,1.353,-.851],[j*.31-2.649,1.353,.851],.148,j%2?maple:brass,10);
  for(let s of [-1,1]){rod(wrap,[0,1.25,s*.994],[0,4.661,s*.994],.126,wood);ball(wrap,0,4.661,s*.994,.197,.196,.196,gold)}
  rod(wrap,[0,4.655,-1.107],[0,4.655,1.107],.131,brass);
  const rolls=joint(wrap,0,4.252,0);b.part(rolls,'Spool',0,0,-.581,1.341).rotation.x=Math.PI*.5;
  const parcels=Array.from({length:4},(_,j)=>{
    const p=joint(wrap);b.part(p,j%2?'ParcelA':'ParcelB',0,0,0,1.101,0,[colors[j],ivory]);return p
  });
  const pack=b.act(wrap,'启动包装线','Parcel express',[2.681,3.61,-2.273],[2.153,.058],'包好啦，下一站是星光车站！',[72,74,76,79,81]);
  b.time.push(t=>{const w=ease(pack.age(t)*.133);rolls.rotation.x=t*.24+w*22;
    parcels.forEach((q,i)=>{const k=((i+.5)/4+w*2)%1;q.position.set((k-.5)*5.599,1.497,0);q.rotation.y=ease((k-.381)*4.3)*tau;q.scale.setScalar(ease(Math.min(k,1-k)*9))})});
  const box=b.zone(-3.145,-.945,.302,3.079,2.751);
  block(box,0,.887,0,3.12,1.776,2.784,pine);block(box,0,.887,0,.473,1.801,2.831,gold);block(box,0,.887,0,3.169,1.801,.447,gold);
  const lid=joint(box,0,1.791,-1.389);block(lid,0,.209,1.389,3.26,.452,2.871,berry);
  for(let s of [-1,1]){const bow=band(lid,s*.443,.724,1.389,.384,.111,gold,true);bow.rotation.z=s*.519;bow.scale.set(1.381,.681,1)}
  ball(lid,0,.589,1.389,.273,.286,.303,hot);
  const bear=joint(box);b.part(bear,'Bear',0,0,0,1.307);
  const unseal=b.act(box,'猜猜盒里是谁','Peek inside',[-3.141,3.159,-.987],[-2.497,1.562],'是会跳舞的缎带小熊！',[60,67,72,76,79,84]);
  b.time.push(t=>{const q=unseal.on(t,7),a=unseal.age(t),f=q*ease((a-.244)*2)*ease((6.6-a)*2);lid.rotation.x=-1.911*q;bear.position.y=1.767+Math.abs(Math.sin(t*4))*.51;bear.scale.setScalar(f);bear.rotation.y=t*.322*q});
  storm(b,unseal,-3.145,3.061,-1.117,1.647,gold);
  b.bench(2.816,2.738,-.503,'Plinth');b.rug(-3.139,-.94,2.537,2.421);
  shelves(b,-6.711,-4.047,['skein','toy'],.802,.911);b.flags(b.roof,-7.721,6.121,.72,15.44,1.221,[pine,ivory,berry])
}

function pot(g,x,y,z,k,col,n){
  const q=group(g,x,y,z);q.scale.setScalar(k);
  const w=[.81,.494,.614][n%3],lip=[.39,.272,.524][n%3];
  const shape=new T.CatmullRomCurve3([[.018,0],[.352,0],[.426,.121],[w,.631],[w*.915,1.019],[lip*.887,1.391],[lip,1.543],[lip*1.1,1.579],[lip*.856,1.579],[lip*.666,1.384],[.021,.441]].map(p=>v(...p,0)));
  model(q,new T.LatheGeometry(shape.getPoints(24).map(p=>new T.Vector2(p.x,p.y)),24),col);
  for(let [y,r] of [[.061,.41],[.63,w+.014],[1.01,w*.927],[1.58,lip*1.101]])band(q,0,y,0,r,.036,gold);
  for(let i=0;i<10;i++){
    const d=group(q);d.rotation.y=i*tau/10;
    block(d,0,.826,w+.012,.151,.154,.024,ivory).rotation.z=Math.PI/4
  }return q
}
export function pots(b){
  b.shell(0x924633,0x168783,0x604039,'copper','brick','loft');
  const rack=b.zone(-3.679,-5.351,.073,7.854,1.717);
  for(const x of [-3.68,0,3.68])block(rack,x,3.035,-.45,.318,6.071,.354,loft);
  for(let i=0;i<3;i++){
    const y=.437+i*1.862;
    block(rack,0,y,0,7.933,.198,1.624,wood);block(rack,0,y,.817,7.892,.076,.032,gold);
    for(let j=0;j<5;j++)pot(rack,(j-2)*1.498,y+.106,.069,.648+.312*rand(j+20*i),[clay,mint,denim,peach,ivory][(i*2+j)%5],j+i)
  }
  const wheel=b.zone(-3.061,.074,.177,1.491);
  tube(wheel,0,.511,0,1.321,1.471,1.021,wood,36);for(const y of [.153,.82])band(wheel,0,y,0,1.446-y*.113,.067,brass);
  const disk=joint(wheel,0,1.171,0);tube(disk,0,0,0,1.404,1.467,.317,maple,32);
  const forms=[];
  for(let i=0;i<3;i++){const vase=joint(disk,0,.151,0);pot(vase,0,0,0,1.593,[mint,denim,peach][i],i);forms.push(vase)}
  const throwClay=b.act(wheel,'转动拉坯轮','Shape the clay',[-3.012,3.633,.053],[-2.184,2.227],a=>['青瓷圆肚罐','藏蓝细颈瓶','珊瑚花瓶'][a.times%3]+'，出窑啦！',[55,62,67,71]);
  b.time.push(t=>{const h=throwClay.age(t);disk.rotation.y=t*.361+tau*3*ease(h/5);
    forms.forEach((p,i)=>{p.visible=throwClay.times%3===i;p.scale.y=.167+.833*ease(h*.473);p.scale.x=p.scale.z=1+.166*Math.sin(Math.min(h*2,Math.PI*2))})});
  const oven=b.zone(3.869,-3.485,-.222,2.241);
  tube(oven,0,1.133,0,2.16,2.224,2.263,clay,32);ball(oven,0,2.011,0,2.149,1.981,2.118,clay);tube(oven,0,5.111,0,.551,.847,3.13,wood,17);
  for(const y of [.25,2.145,3.843,5.136,6.373])band(oven,0,y,0,y<3?2.238:y<4?.963:.71,.081,brass);
  const glow=joint(oven,0,1.474,2.098);
  ball(glow,0,0,0,1.198,1.202,.238,0xff6d16,true);
  for(let j=0;j<24;j++){const a=tau*j/24;block(oven,1.24*Math.sin(a),1.493+1.241*Math.cos(a),2.143,.308,.367,.326,j%2?maple:wood).rotation.z=-a}
  b.part(oven,'Urn',0,.547,2.306,.971);const kiln=b.act(oven,'给陶窑添柴','Fire the kiln',[3.445,3.543,-1.741],[2.564,.363],'窑火红了，釉色也亮起来了。',[48,55,60,64,67]);
  const heat=b.fire([3.261,1.826,-.826],0xff7726,4.125,5.118);const embers=scatter(b,oven,0,2.639,2.402,1.199,1.841,.477,hot,94,0,.066);
  b.time.push(t=>{let f=kiln.on(t,6);heat.material.opacity=.168+.447*f;embers.value=.326+f*2.016;glow.scale.setScalar(.886+.121*f);b.s.uni.fire.value=4.527+f*9});
  b.bench(2.961,2.78,-.274,'OakBench');b.lantern(b.back,.617,3.922,.897,.975);b.flags(b.roof,-7.79,6.422,-1.943,15.58,1.213,[gold,ivory],true)
}
export function tailor(b){
  b.shell(0x315780,berry,denim,'snow','ice','fabric');
  b.frame(b.back,-3.275,.697,.466,5.146,5.146,'snow','circle');
  const dresser=b.zone(-2.567,-2.394,.155,2.261);
  for(let i=0;i<3;i++)tube(dresser,0,.152+.224*i,0,2.337-i*.169,2.393-i*.168,.239,[denim,gold,berry][i],48);
  const snow=joint(dresser,0,.686,0);
  for(let i=0;i<3;i++){const y=[.838,2.089,3.159][i],r=[1.023,.802,.714][i];ball(snow,0,y,0,r,r,r,frost);if(i<2)ball(snow,0,y,r,.088,.088,.076,navyInk)}
  for(let s of [-1,1]){ball(snow,s*.241,3.231,.661,.07,.093,.075,coal);ball(snow,s*.392,3.057,.596,.121,.053,.047,peach);rod(snow,[0,1.934,0],[1.46*s,2.716,.31],.067,wood);rod(snow,[1.212*s,2.576,.234],[1.242*s,2.876,.219],.052,wood)}
  tube(snow,0,3.088,.889,.015,.122,.542,0xff6e15).rotation.x=1.571;
  const looks=[];
  for(let i=0;i<3;i++){
    const q=joint(snow),c=[berry,mint,lilac][i];looks.push(q);
    band(q,0,2.627,0,.623,.167,c);
    for(let j=0;j<7;j++)block(q,.369,2.523-j*.137,.791,.311,.141,.122,j%3?c:gold);
    if(i===1){ball(q,0,3.706,0,.657,.566,.635,c);ball(q,0,4.227,0,.181,.183,.183,ivory)}
    else {tube(q,0,3.684,0,.873,.914,.129,c,24);tube(q,0,3.998,0,.535,i?.347:.594,.657,i?c:navyInk,24);band(q,0,3.853,0,.556,.078,gold)}
  }
  const dress=b.act(dresser,'给雪人换装','Dress the snowman',[-2.453,4.52,-2.419],[-1.913,.851],a=>['红围巾配小礼帽','薄荷绒球帽','紫色魔法帽'][a.times%3]+'，真合身！',[72,79,81,83]);
  b.time.push(t=>{snow.rotation.y=.076*Math.cos(t)+tau*ease(dress.age(t)*.55);looks.forEach((q,i)=>q.visible=i===dress.times%3)});
  storm(b,dress,-2.48,3.025,-2.539,2.631,ivory);
  const outfits=[];const lineUp=b.zone(3.848,-5.323,-.124,6.171,1.581);
  for(let s of [-1,1])tube(lineUp,2.97*s,2.565,0,.105,.142,5.128,brass,14);
  rod(lineUp,[-3.096,4.557,0],[3.087,4.557,0],.099,gold);
  for(let j=0;j<6;j++){
    const x=j*.909-2.263;const coat=joint(lineUp,x,4.497,0);outfits.push(coat);band(coat,0,0,0,.152,.029,gold,true);
    for(let k=0;k<11;k++)block(coat,0,-.284-.257*k,0,.623,.251,.128,k%4===2?ivory:colors[j]);
    for(let k=0;k<4;k++)rod(coat,[-.261+k*.172,-2.937,0],[-.25+k*.162,-3.154,0],.046,colors[j])
  }
  const show=b.act(lineUp,'让围巾跳支舞','Dancing scarves',[3.762,3.631,-4.923],[3.31,-3.006],'左摇右摆，最后哪一条会转身呢？',[64,67,72,76,74,71]);
  b.time.push(t=>{outfits.forEach((q,j)=>{const v=show.age(t)-j*.302;q.rotation.x=show.on(t,6)*.657*Math.sin(t*4.312-j*.937);q.rotation.y=tau*ease((v-.431)*.732)})});
  const hatbox=b.zone(6.148,-1.603,-.516,.918);b.part(hatbox,'Chest',0,0,0,.867);b.part(hatbox,'Spool',-.341,.613,0,.717);b.part(hatbox,'Spool',.355,.65,0,.834,0,[mint]);b.bench(2.493,2.875,-.468,'Stand');b.rug(-2.578,.061,2.637,5.478);b.flags(b.roof,-7.81,6.062,.672,15.62,.945,[frost,ivory],true)
}
const navyInk=0x1d2540;
