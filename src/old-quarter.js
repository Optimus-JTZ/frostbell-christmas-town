import * as T from './three.module.min.js';
import {group,block,band,ball,rod,tube,star,tau,halo,v,rand,model,glowTexture} from './town-kit.js';
import {gold,brass,maple,wood,loft,ivory,frost,coal,berry,pine,sea,blue,hot,joint,line,placard,clamp,ease,pane} from './boutique.js';
import {water,scatter,moon,fan,canopy,stool,arches,books,frieze,shelves,banner,floorSun,storm} from './wonder.js';

const wine=0x821829,indigo=0x173651,rose=0xd65254;
function gears(b,g,x,y,z,a){
  for(let j=0;j<3;j++){
    const q=joint(g,x+(j-1)*1.561,y+(j===1?0:.48),z);
    b.part(q,'BrassGear',0,0,0,j===1?2.09:1.64);
    b.time.push(t=>q.rotation.z=(j===1?1:-1.275)*(.08*t+tau*ease(a.age(t)*.209)))
  }
}
export function nutwood(b){
  b.shell(0x96512b,0xa01426,pine,'copper','deck','loft');
  b.frame(b.back,3.498,1.425,.49,6.528,4.388,'copper','grid');
  const crane=b.zone(-2.583,-2.566,.083,5.633,2.928);
  for(const i of [-1,1]){
    const x=2.697*i;
    block(crane,x,3.047,0,.338,6.094,.377,wood);block(crane,x,.457,0,.572,.91,.672,loft);
    rod(crane,[x,4.715,0],[x*.51,6.033,0],.169,maple,8);
    for(let j=0;j<4;j++)band(crane,x,1.621+1.014*j,0,.248,.047,gold)
  }
  block(crane,0,6.023,0,6.188,.318,.445,maple);
  block(crane,0,.648,0,5.702,.283,3.112,maple);block(crane,0,.305,0,5.541,.59,2.936,wood);
  for(let i=0;i<7;i++)block(crane,(i-3)*.755,.325,1.486,.689,.441,.091,i%2?pine:maple);
  const cottage=joint(crane,0,.802,0);b.model(cottage,0,0,0,0,1.098);
  const hook=joint(crane,0,4,0);
  for(const i of [-1,1]){rod(hook,[i*.133,0,0],[i*.133,3.661,0],.023,loft);rod(hook,[0,0,0],[i*1.318,-1.441,0],.026,gold)}
  band(hook,0,0,0,.218,.056,gold,true);b.part(crane,'BrassGear',0,5.94,.279,1.017);
  const pull=b.act(crane,'吊起迷你小屋','Hoist the house',[-2.5,3.754,-2.49],[-2.102,.403],'咔嗒，上楼啦！　Going up!',[55,60,64,67,72]);
  b.time.push(t=>{const y=1.624*pull.on(t,5);hook.position.y=3.634+y;cottage.position.y=.805+y;cottage.rotation.y=.433*y*Math.sin(1.657*t)});
  const arbor=b.zone(4.278,-2.683,-.483,2.644,1.678);b.part(arbor,'Plinth',0,0,0,.881);
  for(const s of [-1,1])block(arbor,s*1.192,1.602,0,.214,1.071,.698,pine);
  const barrel=joint(arbor,0,1.794,0);
  for(let i=-7;i<=7;i++){const r=.166+.214*Math.cos(.552*i)**2;tube(barrel,i*.151,0,0,r,r,.156,i%2?maple:ivory,24).rotation.z=1.571}
  const lathe=b.act(arbor,'车出木陀螺','Turn the lathe',[4.398,2.511,-2.239],[3.207,-.764],'木屑像小雪花一样！',[65,67,72,74,77]);
  const motes=scatter(b,arbor,0,1.968,.148,1.273,.892,.729,hot,92,1,.052);
  b.time.push(t=>{barrel.rotation.x=t*.532+tau*10*ease(lathe.age(t)/5);motes.value=2.893*lathe.on(t,5)});
  gears(b,b.back,-3.09,4.106,.733,pull);
  const logs=b.zone(-6.472,1.806,0,1.683,4.13);
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
    const x=(i-1+j*.487)*.561,y=.294+j*.492;
    rod(logs,[x,y,-1.924],[x,y,1.861],.278,wood,14);rod(logs,[x,y,1.861],[x,y,1.889],.233,maple,14);
    band(logs,x,y,1.898,.143,.012,wood,true)
  }
  b.bench(2.074,2.27,-.317,'OakBench');shelves(b,7.133,1.097,['toy','pine','book'],-1.571,.877);
  b.lantern(b.back,-6.839,3.13,.811,.949);b.fire([3.034,2.625,-1.184]);b.flags(b.back,-6.75,6.28,1.21,13.5,.672,[gold,ivory],true)
}
export function ponies(b){
  b.shell(0x7c2534,wine,0x244958,'lilac','wood','stage');
  for(let i=-2;i<=2;i++){b.frame(b.back,i*3.08,.723,.481,2.604,4.984,i%2?'rose':'lilac');b.lantern(b.back,i*3.082,4.865,1.14,.478)}
  const round=b.zone(-1.954,-1.633,0,3.034);
  for(let j=0;j<4;j++){
    const r=[3.032,2.99,2.966,3.029][j];tube(round,0,.112+j*.169,0,r,r+.018,.176,[wood,berry,indigo,maple][j],56);band(round,0,.198+j*.168,0,r,.038,gold,false,false,64)
  }
  b.candy(round,0,.511,0,4.646,.279,wine);canopy(b,round,4.287,3.029,[ivory,berry,ivory,0x148273]);
  const platform=joint(round),horses=[];
  for(let i=0;i<4;i++){
    const q=group(platform);q.rotation.y=i*Math.PI/2;
    rod(q,[.524,.656,2.05],[.524,4.485,2.05],.067,gold,12);
    const horse=joint(q,0,.886,2.05);b.part(horse,'Steed',0,0,0,.793,0,[[berry,pine,blue,maple][i],ivory]);horses.push(horse);
  }
  const ride=b.act(round,'骑旋转木马','Ride the carousel',[-1.821,3.436,-.593],[-1.548,2.517],'抓紧啦，小木马要出发了！',[69,72,76,72,74,71,69,64]);
  ride.seat={kind:'round',horses,keep:round,anchor:[-.077,.894,0]};
  let angle=0;
  b.time.push((t,c,dt)=>{angle+=(dt||.016)*(.153+.85*ride.on(t,9));platform.rotation.y=angle;horses.forEach((h,i)=>h.position.y=1.106+.381*Math.sin(i*3.14159+angle*3.962))});
  const pony=b.zone(4.433,-2.314,-.683,3.264,1.643),horse=joint(pony);
  b.part(horse,'Steed',0,0,0,1.274,0,[pine,berry]);b.rug(4.433,-2.314,2.499,1.851,.621);
  const play=b.act(pony,'骑摇摇小马','Giddy up!',[4.361,2.483,-2.257],[3.591,-.242],'抓紧马鬃，跟我摇！　Giddy up!',[60,67,67,69,67,72]);
  b.time.push(t=>{let f=play.on(t,8.22),u=play.age(t)*4.61;horse.rotation.z=Math.sin(u)*.283*f;horse.position.x=-Math.sin(u)*.38*f;horse.position.y=.031+f*.369*Math.max(0,-Math.cos(u))});
  play.seat={kind:'rock',obj:horse,keep:pony,anchor:[-.122,1.435,0]};b.bench(3.782,2.473,-.612,'Stand',[berry,indigo]);
  for(const s of [-1,1])b.flags(b.roof,s===1?-7.889:0,6.272,2.174,7.889,.761,[ivory,hot],true);
  floorSun(b,-1.954,-1.633,3.643);b.fire([-1.954,3,-1.633],hot)
}
export function waltz(b){
  b.shell(0x58213f,0x932342,indigo,'dark','slate','stage');
  b.frame(b.back,1.641,1.151,.534,7.121,4.744,'dark','wide');
  for(const s of [-1,1])b.part(b.back,'Curtain',1.41+3.465*s,.125,1.06,1.087);
  const chest=b.zone(1.533,-2.571,-.092,5.934,3.247);
  block(chest,0,.684,0,5.9,1.352,3.287,wine);
  for(const y of [.132,1.242,1.417])block(chest,0,y,0,6.041,.085,3.426,gold);
  for(let j=-3;j<=3;j++){star(chest,j*.776,.688,1.676,.193,hot);if(j%2)ball(chest,j*.776,.319,1.66,.059,.059,.066,ivory)}
  const lid=joint(chest,0,1.406,-1.659);
  block(lid,0,0,1.666,5.969,.314,3.333,wood);block(lid,0,-.169,1.669,5.656,.042,3.014,indigo);
  for(let j=0;j<48;j++)star(lid,rand(j+33)*5.498-2.749,-.221,rand(j+802)*2.829+.276,.036+.084*rand(j),ivory).rotation.x=1.57;
  const dancer=joint(chest,0,1.464,0);b.model(dancer,16,0,0,0,.993);
  const wind=b.act(chest,'给舞者上发条','Wind the music box',[1.539,4.031,-2.178],[1.692,.406],'听，小企鹅在跳圆舞曲！',[72,76,79,84,83,79,77,74,71,72]);
  b.time.push(t=>{let q=wind.on(t,8);lid.rotation.x=-1.66-.311*q;dancer.rotation.y=.084*t+tau*4*ease(wind.age(t)/8);dancer.position.y=1.466+q*(.459+.193*Math.sin(3.77*t))});
  storm(b,wind,1.59,3.08,-2.411,2.072,hot,2);
  const piano=b.zone(-4.272,-.901,.789,4.209,2.087),keys=[];
  block(piano,0,1.241,-.527,4.177,2.454,.769,loft);block(piano,0,2.463,-.529,4.272,.13,.925,wood);
  for(const x of [-1.816,1.816])rod(piano,[x,0,.752],[x,1.237,.752],.157,brass,12);
  for(let j=0;j<8;j++){
    const x=(j-3.5)*.502,q=joint(piano,x,1.185,-.173);keys.push(q);
    block(q,0,0,.668,.479,.166,1.314,ivory);
    if([0,1,3,4,5].includes(j))block(piano,x+.244,1.391,.188,.243,.157,.726,coal);
    star(piano,x,1.847,-.073,.108,hot)
  }
  b.part(piano,'HarpBell',0,2.518,-.47,.981);
  const melody=b.act(piano,'让琴键自己演奏','Magic piano',[-4.17,2.721,-.888],[-2.607,.943],'叮叮当，叮叮当，铃儿响叮当。',[76,76,76,76,76,76,76,79,72,74,76]);
  b.time.push(t=>{const i=Math.floor(melody.age(t)/.233);keys.forEach((q,j)=>q.rotation.x=j===[2,2,2,2,2,2,2,4,0,1,2][i]?.196:0)});
  b.bench(-1.971,2.826,.569,'Stand');b.rug(.703,.482,5.175,3.681);
  b.part(b.zone(6.192,1.108,-.45,.975),'Gram',0,0,0,1.224);gears(b,b.back,-4.311,3.869,.71,wind)
}

export function pinebooks(b){
  b.shell(0x315347,0x186256,0x842638,'dark','wood','loft');
  b.frame(b.back,0,1.082,.561,4.665,4.665,'dark','circle');
  for(const s of [-1,1]){
    books(b,4.997*s,-5.425,0,1.169);books(b,7.143*s,-2.726,-s*1.571,1.026);
    const balcony=b.zone(s*6.926,0);
    block(balcony,0,5.722,-.51,2.745,.282,10.945,wood);block(balcony,-s*1.364,5.702,-.51,.111,.111,11,gold);
    for(let j=0;j<21;j++)rod(balcony,[-s*1.354,5.751,j*.508-5.562],[-s*1.354,6.862,j*.508-5.562],.047,brass);
    block(balcony,-s*1.352,6.865,-.512,.167,.137,10.929,maple)
  }
  const ladder=b.zone(5.299,-3.815,.047,1.367,1.935);
  for(let s of [-1,1])rod(ladder,[s*.579,.03,.959],[s*.579,5.888,-1.012],.087,maple);
  for(let j=0;j<12;j++)rod(ladder,[-.589,.443+j*.449,.82-j*.151],[.589,.443+j*.449,.82-j*.151],.061,gold);
  const table=b.zone(.564,-2.946,-.051,5.322,2.822);
  b.part(table,'Plinth',0,0,0,[1.624,.862,1.873]);
  const pop=joint(table,0,1.171,0);b.model(pop,22,0,0,0,.958);
  const story=b.act(table,'翻开立体故事','Open the story',[.562,3.517,-2.92],[.55,-.439],'小企鹅走过松林，身边的星星从书里飞出来了。',[64,67,71,74,76,79]);
  const pages=[];
  for(let j=0;j<9;j++){
    const p=joint(table);pages.push(p);block(p,0,0,0,.768,.916,.031,ivory);
    for(let i=0;i<5;i++)block(p,0,.251-i*.132,.02,.491-i%2*.221,.031,.011,maple);star(p,.185,-.204,.029,.081,gold)
  }
  b.time.push(t=>{const f=story.on(t,8);pop.position.y=1.191+f*(.623+.166*Math.cos(t*2));pop.rotation.y=.144*f*Math.sin(t);
    pages.forEach((p,j)=>{const a=j*tau/9+t*1.312;p.visible=f>.01;p.position.set(2.362*Math.sin(a)*f,1.241+(2.857+.641*Math.sin(2*a))*f,1.436*Math.cos(a)*f);p.rotation.set(.443,a,.418*Math.sin(4*t+j))})});
  const reading=b.zone(4.634,1.944,-.932,3.907,1.732);b.part(reading,'Couch');const cat=joint(reading,0,.841,.165);
  b.part(cat,'Purr',0,0,0,.769);b.part(reading,'BookStack',1.216,0,1.309,1.117);b.part(reading,'DeskLamp',1.216,1.158,1.309,.869);
  const hush=b.act(reading,'听猫咪读书','A kitten story',[4.427,2.486,1.859],[2.363,2.936],'喵，喵喵。猫咪读到小鱼那一页了！',[76,74,69,76,74,72]);
  const fish=joint(reading);ball(fish,0,0,0,.57,.337,.188,gold);tube(fish,-.581,0,0,.366,.046,.476,coralFish,3).rotation.z=1.571;ball(fish,.256,.057,.183,.062,.062,.038,coal);
  b.time.push(t=>{const q=hush.on(t,6);fish.scale.setScalar(q);fish.position.set(.735*Math.cos(t*2),3.071+.23*Math.sin(4*t),.109);cat.rotation.y=.686*Math.cos(t*2)*q;cat.position.y=.842+.231*q*Math.abs(Math.sin(t*4))});
  b.bench(-3.724,1.367,.541,'OakBench');b.rug(0,1.096,4.514,3.015);
  b.fire([4.338,1.952,3.962],hot,3.984);scatter(b,b.scene,0,3.194,-1.848,5.817,2.318,2.452,hot,87)
}
const coralFish=0xf68428;
export function press(b){
  b.shell(0x45505a,berry,0x164b48,'dawn','ivory','press');
  for(const s of [-1,1])b.frame(b.back,4.143*s,1.493,.468,6.168,4.301,'dawn','grid');
  const press=b.zone(-2.093,-2.377,.219,4.172,2.246);
  b.part(press,'Plinth',0,0,0,[1.31,.944,1.388]);
  for(const s of [-1,1]){const x=s*1.721;
    tube(press,x,3,0,.178,.226,3.666,pine,12);
    for(let j=0;j<4;j++)band(press,x,1.563+j*.934,0,.207,.073,gold)
  }
  block(press,0,4.712,0,4.309,.614,1.687,pine);placard(press,0,4.714,.869,3.168,.513,'THE  BERRY  PRESS',wine);
  const plate=joint(press,0,2.991,0);
  tube(plate,0,1.685,0,.268,.268,3.287,brass,18);
  for(let j=0;j<13;j++)band(plate,0,.395+j*.206,0,.28,.046,gold);
  block(plate,0,0,0,3.076,.425,1.821,berry);block(plate,0,-.248,0,2.886,.132,1.746,wood);
  const card=joint(press,0,1.339,0);block(card,0,0,0,2.588,.072,1.492,ivory);
  const print=joint(card);star(print,0,.044,0,.547,berry).rotation.x=-1.571;
  for(let s of [-1,1])for(let j=0;j<4;j++)block(print,s*.873,.041,j*.231-.384,.407,.026,.041,pine);
  const stamp=b.act(press,'压一枚星星邮戳','Press a star',[-2.025,3.351,-2.162],[-1.669,.072],'咔哒！圣诞限定明信片印好啦。',[48,60,67,72]);
  b.time.push(t=>{const u=stamp.age(t),down=ease(u*1.661)*ease((1.439-u)*2.142);plate.position.y=2.991-1.291*down;const h=ease((u-1.379)*2)*ease((5.171-u)*1.719);card.position.set(0,1.341+.832*h,1.496*h);card.rotation.x=1.273*h;print.visible=u>.57});
  const post=b.zone(4.142,-1.19,-.299,1.216);
  tube(post,0,1.568,0,.961,1.057,3.15,berry,32);ball(post,0,3.171,0,1.128,.544,1.129,berry);
  for(const y of [.176,.397,2.914,3.118])band(post,0,y,0,1.057,.073,gold);
  block(post,0,2.386,.925,1.226,.394,.317,gold);block(post,0,2.386,1.096,1.113,.268,.042,coal);
  placard(post,0,1.269,1.076,1.331,.728,'POST',wine,ivory,'Frostbell • 26');
  const send=b.act(post,'让信变成飞鸟','Flying mail',[4.008,3.641,-1.003],[3.401,1.079],'七封信，飞去七个不同的窗台。',[74,76,79,81,86]);
  for(let j=0;j<7;j++){
    const u=joint(post);block(u,0,0,0,.876,.592,.064,ivory);for(let s of [-1,1])rod(u,[s*.421,.259,.042],[0,-.055,.042],.013,brass);
    ball(u,0,-.047,.054,.101,.098,.021,berry);
    b.time.push(t=>{const k=clamp((send.age(t)-j*.263)/3.676);u.visible=k>0&&k<1;u.position.set(-9*k,2.386+k*2.415+.814*Math.sin(k*5),1.081+3.412*Math.sin(k*3.515));u.rotation.set(k*4.71,k*2.727,Math.cos(k*7)*.528);u.scale.setScalar(ease(k*9)*ease((1-k)*6))})
  }
  const pigeon=b.zone(-7.436,-.106,1.57,5.336,.897);
  block(pigeon,0,2.49,0,5.396,4.974,.83,loft);
  for(let j=0;j<7;j++)for(let k=0;k<6;k++){
    const x=j*.75-2.25,y=.448+k*.801;block(pigeon,x,y,.421,.693,.732,.094,k%2?wood:pine);block(pigeon,x,y,.501,.326,.11,.103,gold)
  }
  b.bench(.546,2.644,-.126,'Plinth');b.flags(b.back,-7.712,6.413,1.378,15.424,.593,[berry,ivory,pine]);
  shelves(b,6.932,-4.47,['book','jar'],-.834,.796)
}
