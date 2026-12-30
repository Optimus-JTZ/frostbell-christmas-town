// Bound volumes form a crooked roof; the left wall is a giant bookcase.
function library(g,a){
 const colours=[0x1d6a67,berry,0x214e84,0xd68536,plum];
 block(g,0,1.212,-.147,3.876,2.303,2.784,oak);
 sideLights(g,1.942,.646,-.08,2.188,1.313,brass);
 for(let n=0;n<4;n++){
   const q=group(g,-.986,.219+.492*n,1.43);
   block(q,0,0,0,1.791,.094,.41,gold);
   for(let j=0;j<8;j++){
    const x=(j-3.5)*.202,h=.273+.172*Math.sin(j*.97+n)**2;
    block(q,x,h/2+.056,0,.19,h,.296,colours[(j+n)%5]);
    for(let z of [.1,.162])block(q,x,z,.15,.17,.015,.018,ivory)
   }
 }
 for(let d of sides){
   const col=d===1?0x16504b:0x92253b;
   for(let k=0;k<5;k++){
    let y=2.104+k*.117;
    const p=[[0,y],[d*.526,y+.337],[d*1.227,y+.477],[d*2.16,y+.467],[d*2.183,y+.576],[d*1.36,y+.654],[d*.64,y+.544],[0,y+.147]];
    cut(g,p,0,3.588+.023*k,k===0||k===4?col:k===2?0xffd481:cream,.019)
   }
   for(let j=0;j<4;j++)beam(g,.23*d,2.304+j*.087,1.911*d,2.742+j*.095,1.872,.029,.063,j%2?brass:toffee)
 }
 const stack=group(g,-1.661,0,-.337);stack.rotation.z=.058;
 for(let j=0;j<3;j++){
  const x=j*.407,h=3.782+.522*Math.sin(j*1.7);
  block(stack,x,h/2,0,.396,h,1.741,colours[j]);
  for(let k=0;k<4;k++)block(stack,x,h-.177-.306*k,.897,.38,.052,.074,gold);
  block(stack,x,h,0,.382,.131,1.793,snow)
 }
 const pen=group(g,1.299,3.63,-.239);pen.rotation.z=-.51;
 tube(pen,0,-.311,0,.136,.103,1.667,red,14);tube(pen,0,.507,0,.155,.153,.228,gold,14);
 tube(pen,0,.875,0,.03,.171,.538,cream,14);tube(pen,0,1.128,0,.012,.078,.239,ink,12);
 entrance(g,.864,1.415,1.118,1.951,fir);
 name(g,a,-.03,2.082,1.991,2.538,fir);
 const turn=seal(g,5,-.153,3.478,1.136,.868);
 lantern(g,1.727,1.664,1.856,.976);cedar(g,-2.072,1.346,1.602);
 return turn
}
function observatory(g,a){
 const blueBlack=0x1c3657;const cx=.471;
 tube(g,cx,1.406,0,1.547,1.613,2.752,blueBlack,24);
 for(let j=0;j<4;j++)tube(g,cx,.152+j*.811,0,1.617,1.646,.082,gold,24);
 ball(g,cx,2.706,0,1.578,1.448,1.579,0x288890);
 for(let j=0;j<8;j++){
   let q=group(g,cx,0,0);q.rotation.y=j*Math.PI/4;
   curve(q,[[0,2.67,1.603],[0,3.298,1.476],[0,3.939,.881],[0,4.169,0]],.039,gold);
   hatch(q,0,1.024,1.546,.465,.947,brass);
   star(q,0,2.372,1.661,.131,glass)
 }
 tube(g,cx,2.831,0,1.677,1.689,.105,white,28);
 const scope=warp(g,cx,3.589,.998);
 scope.rotation.z=.436;tube(scope,0,0,0,.192,.311,2.761,midnight,16).rotation.z=1.571;
 for(let j=0;j<4;j++)tube(scope,.682*j-1.227,0,0,.327-j*.026,.328-j*.026,.122,gold,16).rotation.z=1.571;
 disc(scope,1.422,0,0,.293,.161,glass,18,true).rotation.y=Math.PI/2;
 const planet=group(g,-1.48,3.137,.127);
 ball(planet,0,0,0,.594,.59,.59,0xff9e37);
 band(planet,0,0,0,.891,.093,gold).rotation.set(1.08,0,-.138);
 tube(g,-1.544,1.319,0,.648,.676,2.56,berry,10);
 for(let j=0;j<3;j++)tube(g,-1.544,.159+j*1.171,0,.72,.722,.12,gold);
 const abacus=seal(g,6,-1.209,1.514,1.115,.741);
 entrance(g,.535,1.636,1.018,1.861,berry);
 name(g,a,.214,2.249,2.06,2.442,blueBlack);
 return t=>{scope.rotation.z=.52+.166*Math.sin(.973*t);abacus(t)}
}
function postOffice(g,a){
 const scarlet=0xb21c27;
 block(g,.568,1.232,-.228,2.871,2.387,2.982,fir);
 roof(g,.55,2.411,-.247,3.103,1.604,3.199,scarlet,.161);
 for(let j=0;j<5;j++)block(g,.555,.396+.337*j,1.278,2.761,.044,.091,brass);
 const tower=group(g,-1.312,0,.546);
 tube(tower,0,1.798,0,.816,.819,3.466,scarlet,24);
 for(const [y,c,r,w] of [[.219,navy,.891,.411],[.464,gold,.85,.092],[2.061,gold,.856,.058],[3.307,berry,.91,.194],[3.46,gold,.932,.114],[3.56,snow,.969,.12]])tube(tower,0,y,0,r,r,w,c,20);
 drop(tower,0,3.606,0,.902,.466,.908,snow);
 const letter=warp(tower,0,2.851,.875);
 block(letter,0,.231,0,.785,.518,.07,cream);
 for(let s of sides)beam(letter,s*.373,.483,0,.166,.056,.024,.033,red);
 disc(letter,0,.179,.064,.085,.042,berry);
 block(tower,0,2.746,.826,1.101,.363,.117,gold);block(tower,0,2.762,.9,.973,.184,.063,black);
 for(let j=0;j<3;j++){
   const y=1.711-j*.357;
   block(tower,0,y,.849,.721,.286,.079,ivory);
   block(tower,0,y+.026,.917,.521,.054,.062,wood);disc(tower,.298,y,.906,.038,.068,red)
 }
 star(tower,0,.702,.843,.186,gold);
 hatch(g,1.338,.703,1.438,.884,1.566,brass);
 entrance(g,.216,1.414,1.084,1.894,berry,false);
 const tick=seal(g,7,.706,3.296,1.624,.883);
 name(g,a,.518,2.311,1.949,2.364,pine);
 for(let i=0;i<3;i++){
  const q=group(g,1.244+i*.403,.288,1.923);q.rotation.y=.151*i;
  block(q,0,0,0,.398,.439,.458,[red,ivory,navy][i]);block(q,0,0,.244,.079,.429,.039,gold);
  block(q,0,0,.249,.421,.089,.035,gold);drop(q,0,.264,0,.146,.079,.084,red)
 }
 bunting(g,-.261,2,2.311,1.73,.19,12);
 sideLights(g,1.983,.697,-.134,2.117,1.219,oak);
 return t=>{tick(t);letter.rotation.x=.44+.342*Math.sin(1.7*t);letter.position.y=2.849+.128*Math.cos(1.7*t)}
}
const trades=[pavilion,castle,theatre,gallery,moonHouse,library,observatory,postOffice];
// From the open coach the shops are seen from the snowy lane behind them.
function backWindows(g,i,far){
 if(i===4||i===6)return;
 const wall=group(g);wall.rotation.y=Math.PI;
 const c=[fir,navy,plum,navy,red,oak,navy,fir][i];
 const frames=i===3&&!far?[[1.49,1.848,.757],[.284,1.708,1.042],[-1.124,1.443,1.176]]:
   (i===7&&!far?[[-.128,1.722,1.025],[-1.32,1.722,.846]]:
   [-1.195,0,1.195].map(x=>[x,far?1.631:[1.61,1.76,1.721,1.61,0,1.55,0,1.726][i],i===1?.623:.934]));
 for(const [x,z,w] of frames){
   const h=i===2?1.582:i===5?1.13:1.308;
   if(far){
     block(wall,x,1.169,z,w,.99,.074,c);
     block(wall,x,1.169,z+.066,w-.091,.875,.078,amber,true);
     block(wall,x,1.169,z+.116,.061,.92,.038,c);
     block(wall,x,.704,z+.146,w+.095,.089,.198,snow)
   }else{
     hatch(wall,x,.526,z,w,h,c,i===0||i===5?3:2);
     block(wall,x,.403,z+.107,w+.083,.167,.21,i%2?berry:fir);
     for(const d of sides)block(wall,x+d*(w*.46),.378,z+.217,.044,.196,.029,brass);
     block(wall,x,.52,z+.137,w+.13,.079,.249,snow)
   }
 }
 if(!far&&i!==3&&i!==7)bunting(wall,-1.681,1.681,2.253,frames[0][1]+.19,.21,12)
}
export function workshopFront(g,i,site){
 backWindows(g,i,false);
 const motion=trades[i](g,site);
 // Carved cornerstones form a plinth that also closes the underside on sloping ground.
 if([1,2,7].includes(i))cedar(g,i===1?2.083:-2.017,1.637,i===5?1.332:1.741);
 if(i!==4&&i!==6)block(g,0,.081,-.046,3.971,.191,3.237,0x423042);
 return motion
}
// Roofs retain depth in aerial view. Storefront relief and side elevations are
// baked from the complete models, so the silhouette survives on low-end tablets.
export function distanceRoof(g,i,a){
 backWindows(g,i,true);
 const c=a.trim;
 if(i===4||i===6){
  const r=i===4?1.751:1.401,x=i===4?0:.446;
  tube(g,x,1.118,0,r,r*.962,2.241,c,12);
  drop(g,x,2.29,0,r,1.526,r,i===4?red:sea);tube(g,x,i===4?3.564:2.69,0,r*.86,r*.9,.14,white,14);
  if(i===6)tube(g,-1.438,1.391,0,.64,.657,2.741,berry);
  return
 }
 block(g,0,1.164,-.03,3.669,2.314,2.812,a.wall);
 if(i===1){
   block(g,0,2.627,0,2.764,.761,2.336,ivory);
   for(let d of sides){tube(g,d*1.5,1.577,.58,.612,.667,3.235,cream,9);tube(g,d*1.5,3.445,.58,d<0?.074:.72,.756,d<0?.851:.157,white,9)}
 }else if(i===2){
   arch(g,0,0,-.311,3.777,3.917,2.462,plum)
 }else if(i===3){
   for(let d of [-1,0,1]){
    const h=d?2.27:3.43;block(g,d*1.29,h*.5,0,1.318,h,2.79,[sea,plum,gold][d+1]);tube(g,d*1.29,h+.265,0,.035,.959,.611,white,4).rotation.y=.785
   }
 }else if(i===5){
   for(let d of sides)beam(g,0,2.415,d*2.119,3.01,0,.32,3.554,cream);
   block(g,-1.222,3.162,-.294,1.211,1.526,1.68,fir)
 }else if(i===7){
   tube(g,-1.304,1.693,.48,.836,.861,3.468,red);drop(g,-1.304,3.552,.48,.918,.436,.922,snow);
   for(let d of sides)beam(g,.691,4.13,.591+1.662*d,2.438,0,.233,3.281,snow)
 }else for(let d of sides)for(let j=0;j<2;j++){
   beam(g,0,3.189+j*.914,d*(2.171-.68*j),2.41+j,0,.212,3.569-j*1.351,c);
   beam(g,0,3.349+j*.914,d*(2.171-.68*j),2.57+j,0,.143,3.593-j*1.351,snow)
 }
}

import {group,block,tube,ball,band,rod,star,tau} from './town-kit.js';
import {cut,curve,beam,board,disc,drop,warp,gold,white,red,navy,ivory,leaf,pine,sea,ink,wood,toffee,sky,pink,plum,blue} from './street-tools.js';
import {mascot,royal} from './music-boxes.js';
const fir=0x07544c,berry=0xa91c2d,cream=0xffecd1,brass=0xbd7128,midnight=0x172841,mint=0x7dcfbc,amber=0xffbf54,glass=0xffde85,snow=0xe5f4ff,oak=0x692930,black=0x1d1b32,sides=[-1,1];
function arch(g,x,y,z,w,h,d,c){
 const r=w/2;
 return cut(g,[[x-r,y],[x+r,y],...Array.from({length:17},(_,i)=>[x+r*Math.cos(i*Math.PI/16),y+h-r+r*Math.sin(i*Math.PI/16)])],z,d,c)
}
function bunting(g,x,b,y,z,h=.21,n=16){
 const p=t=>[x+(b-x)*t,y-4*h*t*(1-t),z];
 curve(g,[0,.25,.5,.75,1].map(p),.031,leaf);
 for(let i=0;i<=n;i++){let [u,v]=p(i/n);drop(g,u,v-.045,z,.046,.062,.047,i%3?glass:0xff7852,true)}
}
function roof(g,x,y,z,w,h,d,c,o=0){
 cut(g,[[x-w/2,y],[x+w/2,y],[x+o,y+h]],z,d,c);
 for(const s of sides){
   const b=x+s*(w/2+.108);
   for(let [dy,l,col]of[[0,.197,oak],[.094,.083,gold],[.215,.169,snow]])beam(g,x+o,y+h+dy,b,y+dy,z,l,d+.246,col);
   for(let j=0;j<10;j++){let u=j/10;drop(g,x+o+(b-x-o)*u,y+h*(1-u)+.162,z+d/2+.1,.125,.111+.035*Math.sin(1.84*j),.117,snow)}
 }
}
function cedar(g,x,z,h){
 const q=group(g,x,0,z);q.scale.setScalar(h/2);
 tube(q,0,.2,0,.213,.185,.311,berry);
 for(let i=0;i<5;i++){let r=.513-.066*i,y=.546+.272*i;
  tube(q,0,y,0,.023,r,.58,fir,9);tube(q,0,y+.126,0,.03,r*.817,.464,snow,9);
  for(let j=0;j<4;j++)drop(q,.699*r*Math.sin(j+i),y-.149,.707*r*Math.cos(j+i),.054,.056,.054,j%2?red:gold)
 }
 star(q,0,2,0,.147,glass)
}
function hatch(g,x,y,z,w,h,c=oak,b=3){
 arch(g,x,y,z,w,h,.095,c);arch(g,x,y+.055,z+.08,w-.107,h-.118,.053,amber);
 for(let k=1;k<b;k++)block(g,x+w*(k/b-.5),y+.466*h,z+.121,.042,.878*h,.052,c);
 block(g,x,y+.599*h,z+.132,w,.041,.047,c);block(g,x,y,z+.079,w+.162,.113,.213,gold);block(g,x,y+.074,z+.124,w+.188,.07,.173,snow)
}
function sideLights(g,x,y,z,w,h,col){
 for(let d of sides){const a=group(g,x*d,0,z);a.rotation.y=d*1.571;for(let i=-1;i<=1;i++)hatch(a,w*i/3,y,0,w*.26,h,col)}
}
function entrance(g,x,z,w,h,col,round=true){
 const q=group(g,x,.084,z);
 for(const [pad,u,c] of [[.237,0,oak],[.131,.062,gold],[0,.13,col]])
  if(round)arch(q,0,0,u,w+pad,h+pad*.622,.082,c);else block(q,0,h/2,u,w+pad,h+pad,.09,c);
 for(let k=-3;k<=3;k++)block(q,k*w*.136,h*.324,.19,.012,h*.63,.019,wood);
 const r=w*.26,v=h*.706;
 disc(q,0,v,.218,r+.062,.071,brass,24);disc(q,0,v,.274,r,.042,glass,24,true);
 for(let d of sides)beam(q,-r*.77,v+d*r*.644,r*.77,v-d*r*.644,.315,.036,.032,col);
 drop(q,w*.331,.742,.253,.071,.071,.069,gold);
 block(q,0,.017,.205,w+.222,.103,.697,oak);block(q,0,.083,.347,w+.061,.042,.485,berry);
 for(let d of sides)block(q,d*(w/2-.035),.113,.345,.024,.019,.473,gold)
}
function lantern(g,x,y,z,s=1){
 const q=group(g,x,y,z);q.scale.setScalar(s);drop(q,0,0,0,.223,.271,.213,0xf43821);
 for(let d of sides)tube(q,0,d*.226,0,.142,.138,.074,gold);
 for(let k=-2;k<=2;k++)curve(q,[[k*.056,.214,.089],[k*.089,0,.231-.037*Math.abs(k)],[k*.056,-.214,.089]],.011,glass,8,true);
 tube(q,0,-.379,0,.024,.065,.22,berry)
}
function seal(g,i,x,y,z,s){let q=group(g,x,y,z);q.scale.setScalar(s);return mascot(q,i,warp)}
function name(g,a,x,y,z,w,c){board(g,x,y,z,w,w*.218,a.zh,a.en,c)}
function spine(g,x,y,z,r,h,c){
 tube(g,x,y+h/2,z,r*.824,r,h,c,12);
 for(let dy of [0,.107,h-.194,h-.068])tube(g,x,y+dy,z,r*1.27,r*1.227,.066,gold,12)
}
// Courtyard pavilion, carved brackets, tiling and a double flying eave.
function pavilion(g,a){
 block(g,0,1.237,-.132,3.756,2.423,2.943,berry);sideLights(g,1.883,.496,-.102,2.447,1.364,fir);
 for(let d of sides){
  const q=group(g,d*1.234,0,1.419);
  block(q,0,1.319,.053,1.043,1.491,.154,glass,true);
  for(let j=-2;j<=2;j++){block(q,j*.231,1.326,.155,.047,1.532,.073,oak);block(q,0,1.368+j*.329,.168,1.073,.052,.084,fir)}
  for(let i=-1;i<=1;i++)for(let k of sides)beam(q,i*.312,.847,i*.312+.151*k,.633,.221,.054,.059,brass);
  block(q,0,.51,.178,1.128,.21,.414,wood);
  spine(g,d*1.919,.124,1.637,.143,2.278,red);spine(g,d*.682,.091,1.576,.084,2.312,oak);
  for(let i=0;i<3;i++)block(g,d*1.854,2.077+.121*i,1.68,.327+i*.137,.092,.429+.116*i,i%2?gold:fir);
  lantern(g,d*1.542,1.814,1.929,1.129);
  tube(g,d*1.307,.267,1.88,.259,.321,.379,fir);
  for(let k=0;k<3;k++)tube(g,d*1.307,.509+k*.085,1.88,.244,.245,.078,k%2?brass:cream,18)
 }
 entrance(g,0,1.374,1.111,1.983,fir);
 for(let j=0;j<2;j++){
  const r=j?1.466:2.21,h=j?3.363:2.371,depth=j?2.268:3.634;
  if(j)block(g,0,3.032,-.087,2.361,.876,2.134,fir);
  const p=[[-r-.12,h+.401],[-r+.044,h+.16],[-r+.501,h+.037],[0,h-.08],[r-.501,h+.037],[r-.044,h+.16],[r+.12,h+.401],[r-.385,h+.261],[0,h+.869],[-r+.385,h+.261]];
  for(let [dy,c] of [[0,oak],[.08,gold],[.144,fir],[.22,snow]])cut(g,p.map(([x,y])=>[x,y+dy]),-.057,depth,c,.021);
  for(let k=-8;k<=8;k++)drop(g,k*r*.121,h+.122+Math.pow(k/9,4)*.23,depth*.5-.029,.087,.072,.091,fir);
  for(let d of sides){star(g,d*(r+.089),h+.567,depth/2-.048,.114,gold);if(j)lantern(g,d*1.121,3.181,1.343,.791)}
 }
 block(g,0,.151,0,4.176,.307,3.473,0x45536a);name(g,a,0,2.281,2.044,2.376,fir);cedar(g,-2.089,1.147,1.71);cedar(g,2.017,1.149,1.388);
 return seal(g,0,0,3.633,1.972,.749)
}
function castle(g,a){
 block(g,0,1.462,-.329,3.424,2.913,2.857,0xe5bc97);sideLights(g,1.714,1.021,-.581,1.932,1.244,navy);
 for(let d of sides){
  let x=1.521*d,h=d<0?3.401:2.897,z=.672;
  tube(g,x,h/2,z,.635,.703,h,cream,12);tube(g,x,.263,z,.767,.779,.529,0x67637e);
  for(let k=0;k<=6;k++){
    const t=k*.5236,b=group(g,x+.664*Math.cos(t),0,z+.664*Math.sin(t));b.rotation.y=1.571-t;
    if(k%2===1)hatch(b,0,h-1.264,-.031,.29,.906,navy,2);
    for(let j=0;j<4;j++)block(b,0,.621+.231*j,0,.328,.211,.061,(j+k)%2?0xdeb795:cream)
  }
  for(let y of [.566,h-.21,h-.057])tube(g,x,y,z,.731,.721,.114,gold);
  if(d<0){
   tube(g,x,h+.473,z,.024,.86,.934,navy);tube(g,x,h+.656,z,.019,.547,.615,snow);
   rod(g,[x,h+.896,z],[x,h+1.412,z],.031,gold);
   cut(g,[[x,h+1.391],[x+.691,h+1.276],[x,h+1.121]],z,.042,red)
  }else for(let j=0;j<10;j++){
   const u=j*.628,q=group(g,x+.637*Math.cos(u),h+.084,z+.637*Math.sin(u));q.rotation.y=-u;
   block(q,0,0,0,.211,.287,.206,cream);block(q,0,.179,0,.251,.078,.231,snow)
  }
 }
 for(let k=-3;k<=3;k++){block(g,k*.383,2.961,-.08,.278,.437,2.282,cream);block(g,k*.383,3.207,-.08,.323,.088,2.322,snow)}
 for(let j=-2;j<=2;j++)for(let k=0;k<2;k++)block(g,.32*j,2.418+k*.32,1.148,.321,.32,.084,(j+k)%2?midnight:cream);
 arch(g,0,.048,1.233,1.826,2.257,.386,navy);entrance(g,0,1.462,1.171,1.877,berry);
 for(let d of sides){
   const q=group(g,d*.837,2.032,1.737);cut(q,[[-.169,0],[.169,0],[.169,-.712],[0,-.852],[-.169,-.712]],0,.041,navy);star(q,0,-.402,.058,.121,gold);
   royal(g,d*1.507,.113,1.737,.914,d<0?midnight:cream,1)
 }
 name(g,a,0,2.209,1.844,2.423,navy);const k=warp(g,.174,2.97,.715);royal(k,0,0,0,.962,cream);return t=>k.rotation.y=.68*Math.sin(t)
}

function theatre(g,a){
 arch(g,-.191,0,-.321,3.946,4.036,2.785,plum);sideLights(g,1.811,.76,-.453,2.36,1.121,gold);
 for(const [r,w,c] of [[1.829,.168,berry],[1.69,.048,gold],[1.523,.072,brass]])band(g,-.191,2.067,1.147,r,w,c,true);
 for(let i=0;i<14;i++)drop(g,1.511*Math.cos(i*.24166)-.191,2.067+1.511*Math.sin(i*.24166),1.352,.058,.067,.06,glass,true);
 for(let j=0;j<9;j++){
  let h=2.05+j*.281,x=.727+j*.184,z=1.226-.012*j;
  tube(g,x,h/2,z,.094,.094,h,gold);tube(g,x,h,z,.151,.064,.255,brass);tube(g,x,h+.144,z,.152,.155,.065,snow);
  block(g,x,h-.31,z+.094,.083,.155,.033,ink)
 }
 const p=group(g,-.114,2.034,1.68);block(p,0,0,0,4.376,.658,.846,black);
 block(p,0,.348,0,4.471,.078,.914,gold);
 for(let k=0;k<19;k++){let x=(k-9)*.223;block(p,x,-.023,.461,.21,.516,.114,cream);
  if(![2,6].includes(k%7))block(p,x+.109,.099,.553,.117,.297,.103,ink)}
 for(let d of sides){
  const x=1.239*d;hatch(g,x,.306,1.131,.984,1.426,brass);
  for(let j=0;j<6;j++)drop(g,x+d*(.049*j+.196),.949,1.34,.09,.719,.105,j%2?0xb71d37:0x7c1133);
  tube(g,x,.269,1.311,.461,.409,.171,midnight,14);
  spine(g,d*1.876,.054,1.681,.14,1.792,navy)
 }
 entrance(g,-.043,1.384,1.078,1.622,navy,false);name(g,a,-.132,2.685,1.74,2.371,plum);
 const q=warp(g,-.248,3.327,1.361);
 for(let [x,y] of [[-.32,-.095],[.278,.021]]){drop(q,x,y,.213,.179,.125,.128,gold).rotation.z=.34;block(q,x+.157,y+.335,.188,.077,.692,.13,gold)}
 beam(q,-.158,.567,.443,.689,.166,.147,.11,gold);
 bunting(g,-2.136,1.99,1.744,2.099,.174,22);
 return t=>{q.rotation.z=.12*Math.sin(1.44*t);q.position.y=3.29+.105*Math.sin(2*t)}
}
function gallery(g,a){
 const q=warp(g,-.699,2.803,1.508),cols=[0x197586,0x973f68,0xcf6732];
 for(let [j,x,w,h,z] of [[0,-1.479,1.155,2.312,1.138],[1,-.31,1.395,3.244,1.274],[2,1.162,1.606,2.175,1.542]]){
  block(g,x,h/2,z-1.484,w,h,2.968,cols[j]);roof(g,x,h,z-1.49,w,j===1?.962:.746,3.068,cols[j]);
  for(let k=0;k<2;k++)block(g,x,.143+k*.144,z+.043,w,.119,.154,k?ivory:navy);
  if(j<2)hatch(g,x,.483,z+.084,w-.223,1.429,navy);
  else {entrance(g,x,z+.092,1.047,1.739,sea);name(g,a,x-.253,2.13,z+.537,2.458,navy)}
 }
 sideLights(g,1.958,.566,-.074,2.135,1.148,navy);
 for(let k=0;k<12;k++){
  const t=group(q);t.rotation.z=k*tau/12;
  cut(t,[[-.046,.18],[.048,.18],[.202,.692],[0,.894],[-.202,.692]],.062,.159,[0xf8584a,0xffad3b,0xffdb62,0x15a781,0x299bdc,0x8c58aa][k%6]);
  drop(t,0,.697,.184,.055,.059,.058,cream,true)
 }
 disc(q,0,0,.226,.234,.125,gold);star(q,0,0,.33,.192,cream);band(g,-.699,2.803,1.536,.924,.067,navy,true);
 for(let k=0;k<5;k++){
  let x=-1.826+k*.411,h=.592+.551*Math.sin(k*.925);
  block(g,x,h*.5,1.808,.391,h,.381,[berry,blue,sea,plum,red][k]);
  tube(g,x,h+.107,1.812,0,.284,.24,ivory,4).rotation.y=.785; tube(g,x,h+.207,1.812,0,.103,.149,ink,4)
 }
 for(let k=0;k<6;k++)block(g,1.617,2.834+k*.093,-.72,.341,.094,.454,[red,ivory,sea][k%3]);
 bunting(g,-1.964,.287,1.887,1.811,.191,13);return t=>q.rotation.z=t*.243
}
function moonHouse(g,a){
 const p=group(g,0,1.924,0);ball(p,0,.035,0,2.077,1.816,1.759,0xe13a25);
 for(let k=0;k<20;k++){
  const q=group(p);q.rotation.y=k*tau/20;
  curve(q,[[0,-1.614,.911],[0,-1.021,1.551],[0,0,1.811],[0,1.234,1.326],[0,1.641,.761]],.032,k%2?gold:0xff9243,14);
  if(k%3===0)star(q,0,.296,1.811,.132,glass)
 }
 for(const [y,r,h,c] of [[.211,1.711,.344,oak],[.378,1.763,.114,gold],[3.663,1.164,.316,berry],[3.827,1.27,.103,gold],[3.913,1.131,.136,snow]])tube(g,0,y,0,r,r,h,c,28);
 const head=warp(g,0,3.305,.892);ball(head,0,0,0,1.161,.923,.871,cream);
 for(let d of sides){
   for(let k=0;k<2;k++)ball(head,d*.545,.831,.161+k*.191,.24-k*.125,.636-k*.129,.213-k*.128,k?pink:cream).rotation.z=-d*.594;
   drop(head,d*.423,.092,.811,.076,.112,.067,black);drop(head,d*.434,.122,.871,.022,.033,.021,white,true);
   drop(head,d*.658,-.129,.737,.128,.071,.051,pink);
   disc(g,d*1.329,1.471,1.318,.493,.131,berry);disc(g,d*1.329,1.471,1.413,.421,.074,glass,24,true);
   band(g,d*1.329,1.471,1.464,.362,.034,oak,true);star(g,d*1.329,1.471,1.488,.231,red);
   rod(g,[d*1.332,2.622,.766],[d*2.186,2.708,.899],.052,gold);
   for(let j=0;j<2;j++)lantern(g,d*2.022,2.307-.764*j,.902,.961);
   tube(g,d*2.022,.986,.9,.061,.155,.546,gold);
   drop(g,d*.895,2.713,2.166,.227,.179,.17,cream);
   curve(head,[[0,-.037,.872],[d*.073,-.116,.875],[d*.146,-.071,.852]],.017,oak,7)
 }
 for(let j=0;j<13;j++){
   const t=(j-6)*.179;drop(g,1.971*Math.sin(t),.467+.031*Math.abs(j-6),1.616*Math.cos(t),.212,.091,.189,snow)
 }
 drop(head,0,.024,.885,.09,.061,.049,berry);entrance(g,0,1.827,1.139,1.891,berry);name(g,a,0,2.387,2.215,2.791,berry);
 return t=>head.rotation.z=.063*Math.sin(t*1.471)
}
