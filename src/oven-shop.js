import {bakeryStudio} from './christmas-studio.js';
import {group,block,band,ball,rod,tube,star,tau,halo,v,rand} from './town-kit.js';
import {gold,brass,maple,wood,loft,ivory,frost,coal,berry,pine,sea,blue,hot,joint,line,placard,clamp,ease} from './boutique.js';
import {hearthFire} from './wonder.js';
const foods=['Baguette','Sourdough','Croissant','Roll','Sesame','Pretzel'];
export function pastries(b,parent,x,y,z,n,scale=1){
  const g=group(parent,x,y,z);g.scale.setScalar(scale);
  const row=b.i===29?['Flute','Boule','Feuillete','Cinnabun','Milkbear','PretzelGilt'][n%6]:foods[n%6];
  const count=[2,3,4,5,5,3][n%6];
  for(let j=0;j<count;j++){
    const u=(j-(count-1)*.5)*(3.228/count),s=.855+.029*Math.cos(j);
    const a=j*.07-.146;
    b.part(g,row,u,0,.155,s,a);
    if(n%6===0)b.part(g,row,u,0,-.165,s*.991,-.104);
    if(n%6===4&&j>0)b.part(g,row,u-.277,.292,0,.76)
  }
  return g
}
export function breadWall(b,x,z,yaw,mix,scale=.99){
  const g=b.zone(x,z,yaw,3.689*scale,1.187*scale);
  const rack=b.part(g,'Rack',0,0,0,scale,0,[mix%2?berry:pine]);
  for(let j=0;j<5;j++)pastries(b,rack,0,.486+j*.793,0,mix+j);
  if(b.i===29)b.part(rack,'Buttercream');
  return g
}
export function pastryShop(b){
  b.shell(0xb7693e,0x9c1423,0x135346,'dawn','tile','pastry');
  const oven=b.zone(-2.381,-4.852,.079,4.495,2.887),fire=b.part(oven,'Vienna',0,0,0,1.123);
  placard(oven,0,4.815,.984,3.764,.838,'CINNAMON',0x741a25,ivory,'•   THE WINTER BAKERY   •');
  for(const s of [-1,1])b.lantern(oven,s*2.28,2.383,.989,.628);
  const peel=joint(oven,0,.812,.882);
  block(peel,0,.094,.519,2.784,.104,1.039,loft);
  block(peel,0,.175,1.013,2.839,.089,.087,brass);
  const buns=pastries(b,peel,0,.166,.545,2,.792);
  const heat=b.fire([-2.281,1.763,-3.39],0xff610c,6.505,9.661);
  const orders=b.act(oven,'烤一炉牛角包','Bake croissants',[-2.114,2.239,-3.913],[-3.558,-1.513],
    '面团长胖了！热腾腾的牛角包出炉。',[65,69,72,74,77]);
  hearthFire(b,oven,0,1.232,1.014,1.146,1.38,orders);
  for(const side of [-1,1]){
    rod(peel,[side*1.176,.161,1.016],[side*1.176,.227,1.316],.037,brass);
    rod(peel,[side*1.176,.219,1.318],[side*.676,.219,1.319],.061,maple,10)
  }
  const steam=[];
  for(let j=0;j<7;j++)steam.push(halo(peel,(rand(23+j)-.5)*2,.561,.527,.831,ivory,.36));
  b.time.push(t=>{
    const u=orders.age(t),k=orders.on(t,6.6),pull=ease((u-1.672)/1.146)*ease((6.484-u)/.954);
    b.s.uni.fire.value=7.212+4.871*k+.524*Math.sin(t*7);
    heat.material.opacity=.504+.388*k+.061*Math.sin(t*11);
    peel.position.z=.843+pull*.942;peel.position.y=.812+.071*pull;
    buns.scale.y=.322+k*.695;
    for(let j=0;j<7;j++){
      const q=(t*.664+j*.143)%1;steam[j].position.y=.372+q*1.573;
      steam[j].material.opacity=pull*.573*(1-q);steam[j].scale.setScalar(.396+.931*q)
    }
  });
  b.frame(b.back,2.093,1.018,.496,3.576,4.553,'dawn','arch',ivory);
  b.frame(b.back,-6.259,1.426,.479,2.667,3.862,'dawn','arch',ivory);
  const right=breadWall(b,5.903,-4.627,-.487,0,1.162);
  const left=breadWall(b,-6.793,-.642,1.27,3,.974);
  const deck=b.zone(5.424,1.574,-1.207,2.722,1.527);
  b.part(deck,'Plinth',0,0,0,[.912,1,.954],0,[pine,brass]);
  const crate=joint(deck,0,1.321,0);b.part(crate,'Cocoa',0,0,0,1.072);
  const grains=['Boule','Feuillete','Cinnabun','Milkbear','PretzelGilt','Flute'].map((k,j)=>{
    const g=joint(crate,0,.755,0);b.part(g,k,0,0,0,1.29);return g
  });
  const names=['酸面包','牛角包','肉桂卷','芝麻小餐包','蝴蝶脆饼','法棍'];
  const pick=b.act([deck,left,right],'面包盲盒','Bread surprise',[5.333,2.877,1.684],[3.652,2.129],a=>'今天尝尝'+names[a.times%6]+'！　'+foods[[1,2,3,4,5,0][a.times%6]]+'!',[69,76,81]);
  b.time.push(t=>{
    for(let j=0;j<grains.length;j++){
      const g=grains[j],age=pick.age(t);
      g.visible=pick.times%6===j;
      if(g.visible){g.position.y=.797+Math.abs(Math.sin(Math.min(1,age*.623)*Math.PI))*.918;g.rotation.y=-.332+.249*Math.sin(t*1.48)+tau*ease(age*.84)}
    }
  });
  const mixer=b.zone(2.337,-3.451,-.221,2.809,1.366);
  b.part(mixer,'Plinth',0,0,0,[.871,.953,.953],0,[0x8f2321,brass]);
  b.part(mixer,'DoughMixer',-.232,1.289,0,1.352,0,[0x298989]);
  b.part(mixer,'Wheat',1.015,1.284,-.084,.433);
  const blade=joint(mixer,-.231,2.381,.275);b.part(blade,'Beater',0,0,0,1.374);
  const dough=joint(mixer,-.231,2.196,.273);
  ball(dough,0,0,0,.451,.198,.462,ivory);
  const beat=b.act(mixer,'打发奶油','Whisk the cream',[2.272,3.04,-2.995],[1.937,-1.95],
    '奶油打成了白云！　Fluffy clouds!',[55,60,64,67,72,79]);
  const peaks=[];
  for(let i=0;i<9;i++){const u=joint(dough);ball(u,0,0,0,.113,.139,.116,ivory);peaks.push(u)}
  b.time.push(t=>{
    const h=beat.on(t),a=beat.age(t)*8;
    blade.rotation.y=t*13;blade.position.y=2.372+.061*h*Math.cos(a);dough.scale.y=.631+h*1.378;
    peaks.forEach((m,i)=>{m.position.set(.399*Math.sin(i*.697+a),.196+h*.487*(.5+.5*Math.cos(a*.65+i)),.399*Math.cos(i*.697+a));m.scale.setScalar(h)})
  });
  b.bench(-.44,1.81,-.172,'Plinth',[0x13574f,0xb57438]);
  bakeryStudio(b,oven,mixer,deck,peel);
  for(let k=0;k<2;k++){
    const p=b.zone(-5.137+k*.85,3.22+.585*k,0,.506);
    b.part(p,'FlourBin',0,0,0,1.121-k*.26)
  }
  for(const s of [-1,1]){
    b.flags(b.back,s<0?-7.87:.07,5.844,.912,7.919,.521,[ivory,berry,hot],true);
    const g=b.zone(4.769*s,-.83);
    rod(g,[0,4.224,0],[0,7.238,0],.029,brass);
    for(let k=0;k<9;k++){
      const a=tau*k/9;
      b.part(g,'PretzelGilt',Math.sin(a)*.923,4.353,.932*Math.cos(a),.612,a).rotation.x=1.36
    }
    band(g,0,4.714,0,.952,.047,brass);
    b.lantern(g,0,3.754,0,.719)
  }
  b.sun(2.244,3.41,-4.436,.758)
}

import {frieze,stool,canopy,scatter,shelves,banner,storm,moon,floorSun} from './wonder.js';
const mint=0x55c0ad,cocoa=0x713623,rose=0xd55877;
function sweet(b,g,x,y,z,r,colors){
  const l=joint(g,x,y,z);
  tube(l,0,0,0,r,r,.171,ivory,32).rotation.x=1.571;
  for(let j=0;j<6;j++){
    const pts=[];
    for(let k=0;k<=6;k++){
      const a=j*tau/6+.118*k,d=.139+r*.123*k;pts.push([Math.sin(a)*d,Math.cos(a)*d,.108])
    }
    line(l,pts,r*.124,colors[j%colors.length],7)
  }
  band(l,0,0,.01,r,.051,berry,true);ball(l,0,0,.146,.16,.16,.064,hot);return l
}
export function candy(b){
  b.shell(0x9c2836,berry,mint,'rose','mint','creamery');
  b.frame(b.back,1.827,.347,.375,10.536,5.742,'rose','wide');
  for(let i of [-1,1])for(let j of [-1,1])b.candy(b.back,4.094*i+j*.561,.0,.896,6.6,.27,j===1?mint:berry);
  const machine=b.zone(2.892,-1.427,-.197,2.88,2.62);
  b.part(machine,'Stand',0,0,0,1.36,0,[berry,mint]);
  b.crystal(0,3.03,0,1.633,0xa8deff,.16,machine);
  const candies=joint(machine,0,2.669,0);
  const cols=[0xec294e,hot,0xf88ecd,mint,0x98cb35,ivory];
  for(let i=0;i<68;i++){
    const angle=i*2.4,h=rand(i+875)*1.674-.83,r=Math.sqrt(rand(i*203+311))*(1.388-.585*h*h);
    ball(candies,r*Math.cos(angle),h,r*Math.sin(angle),.187,.187,.187,cols[i%6])
  }
  tube(machine,0,4.619,0,.699,1.056,.261,berry,28);ball(machine,0,4.872,0,.246,.239,.246,gold);
  const lolli=sweet(b,machine,0,1.161,1.439,.539,[berry,mint]);
  const a=b.act(machine,'摇一颗糖','Spin for sweets',[2.86,3.464,-.294],[2.517,.861],q=>['薄荷糖！　Mint!','草莓糖！　Strawberry!','柠檬糖！　Lemon!'][q.times%3],[69,72,76,81]);
  let turn=0;b.time.push((t,c,dt)=>{turn+=dt*(.232+4.69*a.on(t));candies.rotation.y=turn;lolli.rotation.z=-turn;candies.position.y=2.641+.338*a.on(t)*Math.abs(Math.sin(t*7))});
  storm(b,a,2.9,2.611,-1.401,1.839,0xffb1bd);
  const gate=b.zone(-3.993,-3.647,.273,2.43,.641);
  const sweets=[];
  for(let j=0;j<3;j++){
    const h=2.172+1.378*(j%2);
    b.candy(gate,(j-1)*1.097,0,0,h,.066);sweets.push(sweet(b,gate,(j-1)*1.097,h,0,.861,[berry,j%2?mint:rose]))
  }
  const tune=b.act(gate,'旋转薄荷风车','Peppermint wheels',[-3.931,3.987,-3.397],[-3.527,-2.159],'三支风车，三种糖果。',[67,72,76,79,76,72]);
  b.time.push(t=>sweets.forEach((g,i)=>g.rotation.z=(i%2?-1:1)*(t*.214+ease(tune.age(t)/4)*12.566)));
  shelves(b,7.16,1.513,['jar','cake','jar'],-1.48);
  b.bench(-3.631,1.151,.522,'Plinth',[mint,berry]);
  canopy(b,b.roof,5.87,2.582,[mint,ivory,berry,ivory]);
  banner(b,-.169,5.328,-5.128,3.658,'SUGAR SPINS','HAND PULLED  •  NO. 6',berry)
}
export function icecream(b){
  b.shell(0xe28f90,rose,0x167668,'dawn','rose','creamery');
  b.frame(b.back,-2.63,1.75,.362,8.185,3.471,'dawn','wide');frieze(b,b.back,-2.55,5.353,1.142,8.84,[ivory,rose]);
  const counter=b.zone(-2.158,-2.028,.103,7.88,1.83);
  const scoops=[],colors=[0xe17e86,0xe8b77e,0x85659c,0x6cb899,ivory,cocoa];
  for(let j=-1;j<=1;j++)b.part(counter,'Plinth',j*2.529,0,0,[.793,1,1.106],0,[mint,ivory]);
  for(let j=0;j<6;j++){
    const x=j*1.18-2.95;
    tube(counter,x,1.476,0,.579,.508,.189,ivory,20);
    const g=joint(counter,x,1.544,0);
    for(let k=0;k<3;k++)ball(g,.183*Math.cos(k*2.09),.098,.183*Math.sin(k*2.09),.323,.267,.316,colors[j]);scoops.push(g)
  }
  const action=b.act(counter,'挑选冰淇淋','Taste a flavour',[-1.829,2.125,-1.218],[-1.292,-.231],a=>['草莓','太妃糖','蓝莓','薄荷','香草','巧克力'][a.times%6]+'冰淇淋！　Yummy!',[76,79,81,84]);
  b.time.push(t=>scoops.forEach((g,j)=>{const hot=action.times%6===j;g.position.y=1.517+(hot?.332*Math.abs(Math.cos(t*2)):0);g.scale.y=hot?1.843:1}));
  const cone=b.zone(4.617,-3.166,-.211,1.34);b.part(cone,'Stand',0,0,0,.711,0,[rose,ivory]);
  tube(cone,0,1.602,0,.93,.18,1.828,0xdc9346,22);
  for(let j=0;j<8;j++)band(cone,0,.863+j*.219,0,.249+.091*j,.039,ivory);
  const tower=[];
  for(let i=0;i<4;i++){const g=joint(cone,0,2.629+i*.666,0);ball(g,0,0,0,1.038-i*.09,.828,.971-i*.073,colors[[1,3,0,2][i]]);tower.push(g)}
  const tall=b.act(cone,'叠高冰淇淋','Stack the scoops',[4.391,3.901,-2.775],[4.364,-1.163],a=>'第 '+(a.times%4+1)+' 层，别倒啦！',[72,76,79,84]);
  b.time.push(t=>tower.forEach((p,j)=>{p.visible=j<=tall.times%4;p.position.x=.089*Math.sin(t*2.94+j)*j;p.position.y=2.739+.707*j+.163*Math.exp(-tall.age(t)*2)*j}));
  for(let j=-1;j<=1;j++)stool(b,-3.675+j*1.466,.413-j*.094,j?rose:mint,.77);
  b.bench(3.361,2.547,-.582,'Stand',[mint,ivory]);b.sun(-3,4.3,-2,1.02);
  banner(b,-1.677,4.18,-4.467,3.631,'ICE CREAM','SIX LITTLE FLAVOURS',0x9f3052)
}
export function biscuit(b){
  b.shell(0x8a4937,0xba2531,pine,'snow','brick','chalet');
  const home=b.zone(-1.926,-3.676,.108,6.447,3.092);
  block(home,0,1.756,0,5.621,3.47,2.841,0xb25c26);
  for(let s of [-1,1]){
    block(home,s*1.576,4.097,0,3.981,.219,3.619,ivory).rotation.z=-.539*s;
    for(let j=0;j<6;j++){
      const x=s*(j*.497+.171),y=4.766-j*.292;
      block(home,x*.88,y-.758,0,.639,1.59,2.829,0xb85a24);
      ball(home,x,y+.247,1.722,.236,.148,.201,[berry,mint,hot][j%3]);
      ball(home,x,y,1.697,.393,.225,.221,ivory)
    }
    b.candy(home,2.769*s,0,1.451,3.53,.161);
  }
  {block(home,0,1.161,1.531,1.428,2.281,.219,0x87412a);ball(home,.491,1.136,1.687,.093,.091,.092,gold)}
  const windows=[];
  for(const x of [-1.741,1.741]){
    block(home,x,1.857,1.462,1.282,1.487,.136,ivory);
    const g=joint(home,x,1.866,1.542);
    block(g,0,0,0,1.027,1.199,.099,hot,true);halo(g,0,0,.214,2.732,hot,.748);windows.push(g);
    block(home,x,1.866,1.687,.061,1.142,.043,cocoa);block(home,x,1.866,1.68,1.082,.068,.041,cocoa)
  }
  const lamp=b.act(home,'敲姜饼屋的门','Knock knock',[-1.761,2.286,-1.761],[-1.723,-.905],q=>q.times%2?'第一扇窗亮了，谁在里面？':'两扇窗都亮了！　Welcome in!',[64,64,67,72]);
  b.time.push(t=>windows.forEach((g,i)=>g.visible=i===0||lamp.times%2===0));
  const trio=b.zone(4.397,-1.311,-.381,3.618,1.69);
  b.part(trio,'Plinth',0,0,0,1.156,0,[berry,pine]);
  const dancers=[];
  for(let j=-1;j<=1;j++){const c=joint(trio,j*1.165,1.571,0);b.model(c,29,0,0,0,.542);dancers.push(c)}
  const dance=b.act(trio,'姜饼人跳舞','Cookie chorus',[4.115,3.251,-.79],[3.659,.562],'一、二、三，跟着节拍跳！',[72,72,76,79,76,79,84]);
  b.time.push(t=>dancers.forEach((c,i)=>{c.position.y=1.58+dance.on(t)*.625*Math.abs(Math.sin(t*5.2+i));c.rotation.z=.32*dance.on(t)*Math.sin(t*6+i)}));
  b.bench(-3.917,2.811,.586,'OakBench');b.rug(-1.65,2,3.611,2.156);b.frame(b.back,4.821,1.12,.471,4.634,4.631)
}

export function cocoaCafe(b){
  b.shell(0x67352c,0x88352b,0x243d36,'lilac','wood','chalet');
  b.frame(b.back,2.848,1.253,.481,7.187,4.46,'lilac','grid');
  const bar=b.zone(-4.941,-1.103,.814,5.347,1.441);
  for(let j=-1;j<=1;j+=2)b.part(bar,'Plinth',j*1.321,0,0,[.841,1,1],0,[0x126556,0xad6938]);
  b.part(bar,'Steamer',-1.6,1.373,0,1.056,0,[pine]);
  b.part(bar,'DoughMixer',1.776,1.373,0,.936);
  const cup=joint(bar,0,1.366,0);b.part(cup,'Cup',0,0,0,1.488,0,[berry]);
  const sweets=[];
  for(let j=0;j<7;j++){const p=joint(cup);block(p,0,0,0,.284,.265,.285,ivory);sweets.push(p)}
  const m=b.act(bar,'加棉花糖','More marshmallows',[-4.734,2.938,-.881],[-3.52,.276],'接住！棉花糖跳进热可可里了。',[64,67,72,76]);
  b.time.push(t=>sweets.forEach((p,i)=>{
    const u=m.age(t)-i*.23;p.visible=u>0&&u<1.717;p.position.set(.352*Math.sin(i*2.41),1.141+2.08*(1-clamp(u*.731)**2),.34*Math.cos(i*2.41));p.rotation.z=u*4
  }));
  const heat=scatter(b,cup,0,1.844,0,.331,.771,.316,ivory,29,0,.284);heat.value=.33;
  const hearth=b.zone(-3.871,-5.023,0,3.87,1.353);b.part(hearth,'Hearth',0,0,0,.748);b.part(hearth,'Holly',0,0,0,.748);
  b.part(hearth,'Flames',0,0,0,.748);
  b.fire([-3.979,1.006,-3.628],0xff7713,4.06,6.721);
  const tea=b.zone(4.327,-2.916,-.383,1.548);
  b.part(tea,'Stand',0,0,0,1.252,0,[wood,brass]);
  const spin=joint(tea,0,1.61,0);
  b.part(spin,'TierCake',0,0,0,1.23,0,[cocoa]);
  for(let i=0;i<4;i++)b.part(spin,'Cup',.94*Math.cos(i*1.57),0,.94*Math.sin(i*1.57),.639,i,[i%2?pine:berry]);
  const party=b.act(tea,'开茶话会','Tea party',[4.317,2.982,-2.976],[3.192,-1.122],'哪一杯会转到你面前？',[72,76,79,84,79,76]);
  b.time.push(t=>spin.rotation.y=tau*1.75*ease(party.age(t)*.213)+party.times*1.57);
  for(let i=0;i<3;i++)stool(b,4.367+2.096*Math.cos(i+1),-2.961+2.135*Math.sin(i+1),i===1?berry:pine);
  b.bench(.857,2.397,-.282,'Stand',[berry,pine]);b.rug(.69,2.631,3.118,2.438);
  banner(b,.731,4.825,-4.712,3.312,'HOT COCOA','A LITTLE EXTRA LOVE',cocoa)
}
