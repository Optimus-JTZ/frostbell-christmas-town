import {landmarksInSnow} from './belfries.js';
import {landmarksAfterDark} from './festival-lane.js';
import * as T from './three.module.min.js';
import {group,model,block,tube,ball,band,rod,star,tau,rand,v,halo} from './town-kit.js';
import {put} from './sugarloaf.js';
import {tablet} from './snow-distance.js';
import {drop,curve,cut,disc,beam,warp,merge,part,board,gold,white,sugar,red,wine,navy,ivory,leaf,pine,sea,ink,wood,toffee,sky,light,pink,plum,blue} from './street-tools.js';

const pi=Math.PI,duo=[-1,1];
function cookie(p){
  const c=0xc67329;
  disc(p,0,.377,0,.49,.22,c);
  for(const s of duo){
    for(const [a,b,h,k] of [[.12,.045,.73,-.11],[.1,-.24,.385,-.71]]){
      beam(p,a*s,b,h*s,k,0,.346,.213,c);disc(p,h*s,k,0,.171,.214,c);
      const t=.8;disc(p,(h*t+a*.2)*s,k*t+b*.2,.119,.055,.032,white)
    }
    disc(p,s*.166,.46,.125,.052,.057,ink);
    disc(p,s*.303,.324,.121,.064,.025,pink)
  }
  disc(p,0,-.233,0,.342,.22,c);curve(p,[[-.13,.317,.126],[0,.234,.126],[.13,.317,.126]],.026,ivory,7);
  for(const [i,col] of [red,pine,red].entries())disc(p,0,.02-i*.163,.149,.065,.05,col)
}
function snow(p){
  for(const [y,r] of [[-.258,.471],[.329,.372]])drop(p,0,y,0,r,r,r,white);
  tube(p,0,.676,0,.42,.42,.082,navy);tube(p,0,.874,0,.304,.278,.404,navy);tube(p,0,.778,0,.307,.302,.11,red);
  for(let s of duo){disc(p,.145*s,.375,.341,.04,.04,ink);rod(p,[.29*s,-.18,0],[.71*s,.243,0],.033,wood)}
  tube(p,0,.279,.46,.008,.074,.284,0xff690b).rotation.x=1.575;
  tube(p,0,.06,0,.373,.435,.175,red);
  curve(p,[[.118,.043,.361],[.285,-.204,.434],[.313,-.418,.323],[.474,-.561,.286]],.092,red,10)
}
function crystal(p,r,c=0xb8ecff){
  for(let i=0;i<6;i++){const b=group(p);b.rotation.z=i*pi/3;
    beam(b,0,0,0,r,0,.122*r,.086,c);
    for(let s of duo)beam(b,0,.53*r,s*.248*r,.815*r,0,.096*r,.098,c);
    disc(b,0,r,0,r*.083,.11,white,6,true)
  }disc(p,0,0,.054,r*.215,.148,white,6)
}
function planet(p,r,col){
  drop(p,0,0,0,r,r,r,col);
  band(p,0,0,0,r*1.49,.049*r,gold,false,true,32).rotation.set(1.161,.06,.376,'ZXY');
  if(r>.5){
    const line=[[-.674,-.16],[-.336,.261],[-.064,.117],[.267,.498],[.518,.286],[.536,-.156],[.196,-.306]];
    const loc=(x,y)=>[r*x,r*y,r*(Math.sqrt(1-x*x-y*y)+.044)];
    for(let j=0;j<line.length;j++){
      const a=loc(...line[j]);star(p,...a,r*(j%3?.066:.114),ivory);
      if(j){const b=loc(...line[j-1]);rod(p,a,b,r*.019,gold,4)}
    }
    star(p,r*1.12,r*.282,r*.671,r*.184,light);
    drop(p,-.772*r,.629*r,.51*r,.134*r,.134*r,.133*r,red)
  }
}
function lolli(p,x,y,z,r,c){
  rod(p,[x,y-r*2.24,z],[x,y,z],.053,ivory);disc(p,x,y,z,r,.156,ivory);
  const a=group(p,x,y,z+.093);
  for(let j=0;j<8;j++){const q=group(a);q.rotation.z=j*pi/4;
    cut(q,[[0,0],[.17*r,.48*r],[.038*r,.97*r],[-.33*r,.91*r],[-.067*r,.45*r]],0,.032,c,0)
  }disc(p,x,y,z+.141,r*.111,.041,c)
}
function butterfly(g,move){
  drop(g,0,0,0,.12,.56,.13,wood);drop(g,0,.407,0,.164,.157,.147,ink);
  const wings=duo.map(s=>{
    rod(g,[0,.43,0],[s*.26,.88,0],.026,gold);drop(g,s*.26,.88,0,.071,.071,.071,gold);
    const w=move(g,s*.067,.09,0);
    for(const [x,y,a,b,r,c,d] of [[.56,.27,.673,.36,.632,sea,sky],[.44,-.396,.489,.368,-.51,plum,pink]]){
      for(const [k,col] of [[1,navy],[.901,c],[.69,d]]){
        drop(w,s*x,y,0,k*a,b*k,.106/k,col).rotation.z=s*r
      }disc(w,s*x*1.287,y*1.27,.159,.143,.067,navy);disc(w,s*x*1.32,y*1.32,.20,.083,.045,light)
    }return w
  });return t=>wings.forEach((w,i)=>w.rotation.y=duo[i]*(.136+.412*Math.cos(t*2.85)))
}
function engine(g,near){
  if(!near){block(g,-.657,.49,0,.675,1.09,.542,red);block(g,.33,.298,0,1.32,.665,.49,pine);tube(g,.65,.81,0,.19,.1,.46,ink)}
  else part(g,'ExpressBadge');
  const wheels=[-.696,-.119,.499].map(x=>{
    if(!near){disc(g,x,-.065,.34,.235,.114,gold,10);return}
    const w=warp(g,x,-.065,.34);part(w,'BrassWheel');return w
  });
  block(g,0,-.368,0,3.387,.142,.75,wood);block(g,0,-.298,.37,3.461,.053,.134,gold);
  if(!near)return;
  const bar=warp(g,0,0,.461);block(bar,-.094,0,0,1.267,.064,.039,ivory);
  for(const x of [-.696,-.119,.499])disc(bar,x,0,.026,.059,.04,red,8);
  const cloud=warp(g,.641,1.304,0);
  for(const [x,y,r] of [[.04,0,.123],[-.18,.141,.169],[-.31,.236,.143]])drop(cloud,x,y,0,r*1.21,r,r,ivory);
  return t=>{const a=-t*2.11;for(let w of wheels)w.rotation.z=a;bar.position.set(.119*Math.cos(a),-.065+.119*Math.sin(a),.461);cloud.position.y=1.341+.101*Math.cos(t*2);cloud.scale.setScalar(.91+.199*Math.sin(t*2))}
}
function sail(q){
  cut(q,[[-1.34,.018],[1.32,.018],[.88,-.415],[-.978,-.415]],0,.68,red,.029);
  block(q,0,.056,0,2.71,.094,.79,gold);block(q,-.149,.893,0,.064,1.84,.089,wood);
  cut(q,[[-.084,.195],[-.084,1.552],[1.04,.238]],.0,.153,ivory);
  cut(q,[[-.309,.236],[-.309,1.332],[-1.15,.236]],.0,.152,sky);
  cut(q,[[-.106,1.493],[-.11,1.81],[.518,1.664]],0,.065,red);
  for(let x of [-.74,-.254,.233,.71]){disc(q,x,-.19,.345,.105,.059,ivory);disc(q,x,-.19,.392,.077,.042,navy)}
}
function paper(q){
  for(let s of duo){
    const p=group(q);p.rotation.x=.785*s;
    cut(p,[[1.222,0],[-.73,0],[-1.049,s*.788]],0,.048,s>0?white:sky,.009)
  }cut(q,[[1.222,0],[-.812,.01],[-.662,-.589]],0,.085,0x88bae1)
}
function ribbon(g){
  for(const s of duo){
    curve(g,[[0,0,0],[s*.79,.584,0],[s*1.128,.372,0],[s*.932,-.112,.092],[s*.141,0,0]],.157,red,18);
    const a=group(g);a.scale.x=s;cut(a,[[.115,.03],[.394,.035],[1.25,-.67],[.825,-.64],[.819,-.932]],0,.165,wine)
  }drop(g,0,0,.134,.312,.31,.275,red);
}
function lantern(q){
  tube(q,0,0,0,.465,.346,1.035,light,6,true);
  for(const h of [-.606,.584])tube(q,0,h,0,h>0?.17:.47,h>0?.594:.212,.331,navy,6);
  for(let j=0;j<6;j++){let a=j*pi/3;rod(q,[Math.cos(a)*.359,-.515,Math.sin(a)*.359],[Math.cos(a)*.452,.522,Math.sin(a)*.452],.048,gold)}
  band(q,0,.889,0,.226,.047,gold,true)
}
export function signet(g,i,frame,accent,near,house){
  const move=near?warp:group,q=move(g),rock=(k=.126,h=1.42)=>t=>{q.rotation.z=k*Math.sin(t*h+i)};
  function stand(x,y,z,r,c){tube(g,x,y,z,r,r*.867,.175,c,16);tube(g,x,y+.084,z,r*1.012,r,.057,gold,16)}
  function trinket(p,name,x,y,z,s,col=gold){
    if(near)part(p,name,x,y,z,s);
    else drop(p,x,y+.65*s,z,.54*s,.77*s,.446*s,col)
  }
  switch(i){
    case 0:
      disc(q,0,0,0,.807,.201,sky);disc(q,0,0,.105,.676,.059,navy);
      for(let j=0;j<15;j++){let a=j*tau/15;block(q,.79*Math.sin(a),.79*Math.cos(a),0,.222,.213,.194,white).rotation.z=-a+.5}
      for(let s of duo){beam(g,-.79*s,-.67,.734*s,.724,.243,.136,.135,toffee);beam(g,.405*s,.999,1.104*s,.393,.247,.34,.27,s>0?red:gold)}
      disc(g,0,0,.344,.133,.12,gold);return t=>q.rotation.z=t*.45;
    case 1:
      for(let s of duo){beam(g,s*.814,1.057,-s*.411,-.621,0,.058,.084,gold);drop(g,s*.834,1.09,0,.121,.126,.11,ivory)}
      drop(q,0,0,.119,.702,.697,.637,red);
      for(let j=-3;j<4;j++)band(q,0,j*.143,.114,Math.sqrt(.702**2-(j*.143)**2),.049,pink,false,false,24).rotation.z=.494;
      curve(g,[[.42,-.236,.56],[.65,-.684,.52],[1.235,-.444,.349],[1.71,-.713,.335]],.064,pink);
      return rock();
    case 2:
      curve(g,[[-.661,.931,0],[-.875,.172,0],[-.688,-.45,0],[0,-.717,0],[.655,-.498,0],[1.071,.057,0]],.186,gold);
      trinket(q,'Purr',0,-.694,.164,.724,toffee);star(g,.616,.617,0,.233,light);star(g,.986,.368,.023,.132,white);return t=>q.position.y=.026*Math.sin(t*2.1);
    case 3:
      sail(q);for(let n=-4;n<=4;n++)drop(g,.364*n,-.348,.279,.294,.113,.29,sky);return rock(.081);
    case 4:
      trinket(q,'FeltHead',0,-.081,.217,1.445,toffee);block(q,0,.556,.526,.876,.417,.153,white);
      for(let j of [0,1])block(q,0,.559,.613,j?.302:.097,j?.097:.301,.054,red);
      for(let s of duo)drop(q,.52*s,-.466,.473,.202,.217,.132,toffee);return rock(.095,1.133);
    case 5:crystal(q,1.027);return t=>q.rotation.z=t*.193;
    case 6:
      for(let s of duo){const a=group(g,.795*s,0,0);a.rotation.z=-.322*s;lolli(a,0,.202,0,.442,s>0?sea:red)}
      for(let j=0;j<18;j++){
        let a=(j-8)*.385,x=j<8?-.237:.158-.395*Math.cos(a),y=j<8?-.636+.144*j:.516+.395*Math.sin(a);
        drop(q,x,y,.345,.151,.15,.15,j%2?white:red)
      }return rock();
    case 7:
      for(const s of duo)for(let j=0;j<4;j++)drop(g,s*(.57+j*.197),-.333,0,.148,.623-j*.063,.1,j%2?pine:leaf).rotation.z=-s*(j*.283+.28);
      trinket(q,'Fawn',0,-.736,.154,.967,toffee);return rock(.059,1.091);
    case 8:
      trinket(g,'HousePerch',-.353,-.76,0,1.05,wood);trinket(q,'RedBreast',.528,-.476,.099,.853,red);
      return t=>{q.position.y=Math.pow(Math.max(0,Math.sin(t*2.62)),6)*.32};
    case 9:
      lantern(g);for(let j=0;j<10;j++){let a=j*tau/10;drop(q,Math.cos(a)*1.104,Math.sin(a)*.869,.56,.077,.075,.075,light,true)}
      return t=>q.rotation.z=t*.39;
    case 10:
      disc(g,0,.133,-.106,1.053,.154,plum);
      tube(g,0,-.284,0,.501,.057,1.036,toffee);for(let i=1;i<=4;i++)band(g,0,-.803+i*.215,0,.058+.093*i,.032,gold);
      for(let [x,y,c] of [[.294,.28,sea],[-.289,.28,ivory],[0,.821,pink]])drop(q,x,y,0,.443,.411,.462,c);
      for(let j=0;j<9;j++)block(q,Math.cos(j*2.36)*.463,.294+Math.sin(j*2.36)*.284,.417,.125,.054,.064,[red,gold,pink][j%3]).rotation.z=j*.651;
      drop(q,.063,1.239,0,.126,.123,.121,red);return rock(.055);
    case 11:
      planet(q,.759,0x497cbe);for(let s of duo)star(g,.99*s,.642*s,.13,.247,light);return rock(.241,.686);
    case 12:
      stand(0,-.704,0,.892,red);band(g,0,.143,0,1.017,.087,sky,true);disc(g,0,.143,-.329,.979,.091,blue,28);
      const b=group(g,0,.019,.016);b.scale.setScalar(.807);snow(b);
      for(let n=0;n<21;n++){let a=n*2.399,r=.903*Math.sqrt((n+1)/21);drop(q,r*Math.cos(a),r*Math.sin(a),.479,.041,.041,.041,white,true)}
      return t=>{q.position.y=.152;q.rotation.z=t*.22};
    case 13:
      block(g,0,0,0,2.092,1.325,.607,leaf);block(g,0,0,.327,2.13,.227,.093,gold);block(g,0,0,.334,.249,1.371,.095,gold);
      q.position.set(0,.698,.364);ribbon(q);return rock(.099,.932);

    case 14:
      trinket(q,'Pony',0,-.665,.223,.742,toffee);stand(0,-.765,0,1.037,sea);
      for(let s of duo)rod(g,[.939*s,-.788,0],[.939*s,.791,0],.042,gold);
      for(let j=0;j<12;j++){let a=j*pi/6,h=(j+1)*pi/6;
        const x=Math.cos(a),z=Math.sin(a);rod(g,[0,1.288,0],[1.213*x,.771,1.212*z],.115,gold);
        drop(g,1.02*x,.763,1.02*z,.314,.146,.316,j%2?red:ivory)
      }tube(g,0,1.07,0,.071,1.117,.562,red);return t=>q.position.y=.054+.098*Math.cos(t*2.6);
    case 15:
      for(let s of duo){cut(q,[[0,1.04],[.769*s,.329],[0,.176]],0,.13,s>0?gold:red);cut(q,[[0,.176],[.769*s,.329],[0,-.77]],0,.13,s<0?sea:ivory)}
      curve(q,[[0,-.697,0],[.679,-.776,0],[.938,-.402,0],[1.468,-.526,0]],.036,gold);
      for(let [x,y] of [[.618,-.782],[1.126,-.429]]){let a=group(q,x,y,.064);a.scale.setScalar(.126);ribbon(a)}
      return rock(.39,1.19);
    case 16:
      for(let n=-5;n<=5;n++){
        let x=n*.211,h=.516+Math.abs(n)*.214;
        tube(g,x,h/2-.527,0,.095,.095,h,gold);tube(g,x,h-.502,0,.107,.105,.061,ivory);
        block(g,x,-.375,.326,.202,.56,.114,white);if(n%3!==1&&n<5)block(g,x+.108,-.263,.41,.11,.301,.093,ink)
      }
      for(let s of duo){beam(q,s*.424,.05+s*.126,s*.424,.88+s*.126,.42,.114,.087,red);drop(q,s*.424-.142,.05+s*.126,.429,.227,.148,.067,red)}
      beam(q,-.424,.749,.424,1.001,.42,.218,.094,red);return rock(.16,2.43);
    case 17:disc(g,0,0,-.17,1.036,.136,wine);band(g,0,0,-.069,1.013,.051,ivory,true);cookie(q);return rock(.177,2);
    case 18:
      for(let s of duo){beam(g,s*1.003,.92,-s*1.003,-.622,0,.263,.129,white);for(let x of [-.85,.85])block(g,x,x*s*.769+.149,.01,.227,.271,.142,red).rotation.z=s*.658}
      for(let s of duo){disc(g,.473*s,.179,.17,.413,.191,ink);disc(g,.473*s,.179,.293,.284,.098,s===1?red:gold,16,true)}
      block(q,0,0,0,2.301,.147,.137,white);for(let j=-3;j<=3;j++)block(q,j*.328,0,.034,.153,.154,.145,red);
      q.position.set(0,-.398,.341);return t=>q.rotation.z=.16*Math.sin(t*1.706);
    case 19:return engine(g,near);
    case 20:
      paper(q);for(let j=0;j<12;j++){let a=j*.398;drop(g,-.806+.543*Math.cos(a),-.03+.518*Math.sin(a),-.193,.073,.067,.062,gold)}
      return t=>{q.rotation.z=.28+.186*Math.sin(t);q.position.y=.138*Math.cos(t)};
    case 21:
      for(let j=-1;j<=1;j++){let k=j?.663:1.118;
        if(near)part(j?g:q,'Urn',j*.861,-.721,.03,k,0,[j?sky:sea,gold,red]);
        else tube(g,j*.86,-.75+k*.65,0,.213*k,.374*k,1.3*k,sea)
      }stand(0,-.731,0,1.197,toffee);return t=>q.rotation.y=t*.683;
    case 22:
      for(let j=-4;j<=4;j++){let h=1.203+rand(j+78)*.628;block(g,j*.253,.5*h-.578,-.136,.249,h,.457,[leaf,red,gold,navy][(j+4)%4]);block(g,j*.253,h-.698,.117,.242,.053,.061,gold)}
      if(near)part(q,'StoryBook',0,-.086,.61,1.039).rotation.x=1.31;else block(q,0,0,.26,2.314,1.176,.228,ivory);
      return rock(.059,1.14);
    case 23:
      if(near)part(g,'KindCup',0,-.532,.096,1.167);else tube(g,0,.13,0,.804,.573,1.119,red);
      for(let j=-1;j<=1;j++)curve(q,[[j*.372,.904,.123],[j*.372+.114,1.191,.168],[j*.372,1.407,.123],[j*.372+.076,1.59,.127]],.048,ivory,10);
      return t=>q.position.x=.057*Math.sin(t*2.175);
    case 24:
      snow(q);for(let s of duo)trinket(g,'Spool',.863*s,-.68,0,.767,red);return rock();
    case 25:return butterfly(g,move);
    case 26:
      g.position.y+=.329;g.scale.setScalar(.92);
      for(let i=0;i<5;i++)tube(g,0,-.937+.391*i,0,.672-i*.063,.735-i*.063,.399,i%2?white:red);
      tube(g,0,.842,0,.679,.544,.185,navy);tube(g,0,1.265,0,.392,.392,.696,light,10,true);
      for(let s of duo)rod(g,[s*.409,.864,.2],[s*.409,1.599,.2],.048,navy);
      tube(g,0,1.837,0,.036,.639,.501,red);star(g,0,2.154,0,.178,gold);
      drop(q,0,1.272,.408,.218,.219,.118,white,true);return t=>q.rotation.y=t*1.8;
    case 27:
      for(let s of duo)for(let j=0;j<3;j++)drop(g,s*(1.275-.112*j),.449-.239*j,0,.52,.114,.125,ivory).rotation.z=.398*s;
      block(q,0,0,0,1.886,1.228,.352,ivory);for(let s of duo)beam(q,0,-.079,.912*s,.576,.198,.048,.053,toffee);disc(q,0,-.113,.23,.217,.125,red);
      star(q,0,-.107,.323,.127,gold);return rock();
    case 28:
      trinket(q,'Vixen',0,-.749,0,1.076,toffee);for(let s of duo)trinket(g,'Firling',.939*s,-.726,-.041,.677,pine);
      return rock(.088,1.33);
    case 29:
      disc(g,0,.095,-.238,.868,.141,wine);band(g,0,.095,-.13,.845,.061,ivory,true);
      for(let j=-1;j<=1;j++){
        const x=j*.246;
        curve(g,[[x,-.689,.223],[x+.06,-.549,.232],[x,-.389,.225]],.019,light,7,true)
      }
      for(let s of duo){let j=group(g,1.19*s,-.613,0);j.rotation.z=-.513*s;trinket(j,'Sheaf',0,0,0,.867,gold)}
      if(near)part(q,'SugarMoon',0,.077,.264,[1.059,1.051,1.105]);else drop(q,0,0,.1,1.293,.633,.527,gold);
      if(near)part(house,'Wheat',1.932,0,1.926,.722);return rock(.058,.891);
  }
}
const wares=['LiteSteed BookStack','LiteSpool Spool','Purr CagedLamp','ShipWheel HarpBell','LiteBear LiteBear',null,null,'Botany Firling','RedBreast HousePerch','CagedLamp CagedLamp','TierCake Cup',null,'Firling Firling','ParcelA ParcelB','LiteSteed LiteSteed',null,'HarpBell RedBreast',null,'BrassGear Dial','LiteBear LiteSteed',null,'Urn Urn','BookStack BookStack','Cup Roll','LiteSpool Spool',null,'ShipWheel CagedLamp','BookStack ParcelA','Firling Vixen','Wheat Sourdough'];
export function merchandise(g,i,side){
  const val=wares[i]?.split(' ')[+(side>0)],anchor=group(g,0,.001,.091);
  if(val){
    const k={LiteSteed:.416,BookStack:.543,Purr:.433,ShipWheel:.267,HarpBell:.553,Vixen:.364,Firling:.36,Cup:.85,LiteBear:.653,HousePerch:.454,Wheat:.459,BrassGear:.695,Dial:.372};
    const y=['ShipWheel','BrassGear','Dial'].includes(val)?.406:0;
    part(anchor,val,0,y,0,k[val]||.521,-side*.197);
    if([1,7,13,21,24,29,23].includes(i))part(anchor,i===29?'Pretzel':val,.368,.019,0,i===29?.544:.351);
  }else{
    anchor.position.y=.439;anchor.scale.setScalar(.397);
    if(i===5)crystal(anchor,.964);if(i===6)lolli(anchor,0,.366,0,.671,side>0?red:sea);
    if(i===11)planet(anchor,.647,side>0?blue:red);if(i===17)cookie(anchor);
    if(i===20)paper(anchor);if(i===25)butterfly(anchor,group);
    if(i===15){cut(anchor,[[0,1.04],[.769,.329],[0,-.77]],0,.13,red);cut(anchor,[[0,1.04],[-.769,.329],[0,-.77]],0,.13,sea)}
  }
}
export function landmarks(root,lights){
  const home=root.parent?.children.find(c=>c.name==='HearthHouse'),dormer=group(home||root);
  if(!home)dormer.position.set(-5.1,0,-2.4);
  const pip=warp(dormer,.062,2.719,1.867);
  // A tiny wooden likeness on the eaves, above the arch to the family room.
  drop(pip,0,.124,0,.34,.329,.272,navy);drop(pip,0,.058,.178,.253,.216,.149,ivory);
  for(let s of duo){
    drop(pip,.108*s,.112,.321,.027,.039,.032,ink);
    drop(pip,.35*s,.04,.061,.085,.214,.127,navy).rotation.z=s*1.132
  }
  drop(pip,0,.049,.347,.08,.041,.076,gold);
  tube(pip,0,.477,0,.097,.297,.34,red);tube(pip,0,.32,0,.312,.326,.085,ivory);
  drop(pip,0,.679,0,.103,.097,.107,white);
  board(dormer,.086,2.337,2.332,2.051,.424,'星星的家','Home',pine);

  const mill=group(root,-9.26,0,-5.55);
  for(let s of duo){drop(mill,s*1.07,.332,.9,.216,.313,.236,toffee);tube(mill,s*1.07,.638,.9,.122,.081,.114,gold);part(mill,'LiteSheaf',s*.668,2.091,.883,.517).rotation.z=-s*.313}
  board(mill,0,2.296,1.221,1.764,.47,'溪畔水磨坊','Snowbrook Mill',pine);
  const bell=group(root,3.8,0,-4.5),toll=warp(bell,0,3.471,1.077);
  part(toll,'HarpBell',0,-.861,0,.681);
  board(bell,0,2.375,1.365,1.977,.486,'霜铃钟楼','Frostbell Tower',wine);
  const station=group(root,-16.12,0,28.15);station.rotation.y=Math.PI;
  for(let side of duo){
    const h=group(station,1.423*side,1.386,1.334);
    block(h,0,0,0,1.439,1.415,.14,leaf);block(h,0,0,.085,1.242,1.224,.088,light,true);
    block(h,0,0,.155,.066,1.255,.066,wood);block(h,0,0,.157,1.25,.064,.064,wood);
    block(h,0,-.68,.12,1.592,.148,.317,red);drop(h,0,-.585,.219,.709,.091,.11,white);
    block(station,.423*side,1.181,1.263,.803,2.243,.165,pine);
    block(station,.408*side,1.624,1.369,.53,.824,.06,0xffdb93,true);
    disc(station,.136*side,.976,1.394,.065,.102,gold)
  }
  const time=group(station,0,3.199,2.216);
  disc(time,0,0,0,.436,.113,wood);disc(time,0,0,.071,.397,.067,ivory);band(time,0,0,.127,.409,.04,gold,true);
  for(let j=0;j<12;j++)disc(time,Math.sin(j*tau/12)*.31,Math.cos(j*tau/12)*.31,.153,.027,.032,navy,8);
  beam(time,0,0,-.17,.088,.169,.036,.035,navy);
  const minute=warp(time,0,0,.188);
  beam(minute,0,-.05,0,.279,0,.029,.041,red);disc(minute,0,0,.051,.044,.04,gold);
  const crest=group(station,0,4.041,.724);crest.scale.setScalar(.91);const run=engine(crest,true);
  board(station,0,2.443,2.495,3.451,.579,'星光车站','Star Station',pine);
  for(let s of duo){part(station,'ParcelB',s*1.872,.1,1.579,.841);part(station,'ParcelA',s*2.044,.48,1.59,.636,.37*s)}
  const scope=group(root,-1.45,0,-6.8),orbit=warp(scope,0,3.362,.618);planet(orbit,.517,0x769cd8);
  for(let j=0;j<5;j++){
    const a=tau*j/5;
    star(orbit,Math.cos(a)*1.011,Math.sin(a)*.925,0,.127,j%2?ivory:gold)
  }
  const tubeScope=group(scope,-.152,2.559,1.013);tubeScope.rotation.z=-1.093;
  for(const [y,h,k,col] of [[0,.885,.127,navy],[.695,.681,.184,wood],[1.147,.367,.238,blue],[1.351,.165,.267,gold],[1.453,.05,.227,sky],[-.49,.112,.177,gold]])tube(tubeScope,0,y,0,k,k*.949,h,col);
  for(let s of duo)beam(scope,-.067,2.53,s*.482,2.106,1.088,.059,.09,gold);
  disc(scope,-.062,2.521,1.192,.155,.193,gold);
  board(scope,0,1.873,1.226,1.916,.521,'松梢观星台','Observatory',navy);
  landmarksAfterDark(dormer,mill,bell,station,scope);
  landmarksInSnow(dormer,mill,bell,station,scope);
  for(const p of [dormer,mill,station,bell,scope])merge(p,true);
  return t=>{minute.rotation.z=-t*.085;pip.rotation.z=.142*Math.sin(t*1.3);toll.rotation.z=Math.sin(t*2.509)*.273;run(t);orbit.rotation.z=.401*Math.sin(t*.778)}
}
