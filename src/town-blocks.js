import {avenues,university,outward,spread} from './school-names.js';
import {newQuarter} from './new-quarter.js';
import {plaza,edge,frostChain} from './festival-arches.js';
import {streetLamp} from './festival-lane.js';
import {theatre,tablet} from './snow-distance.js';
import {put} from './sugarloaf.js';
import {closeLodge,distantLodge,wreath,soft,lump,bow} from './alpine-row.js';
import {makeShop} from './snowfront.js';
export const little=[[5.12,-12.49,.738,-.593,[3.8,-10.3]],[-15.72,-14.28,.65,-.18,[-16,-12.1]],[-14.2,-2.8,.792,.464,[-12.9,-.48]],[8,-7,.703,-.103,[8.15,-4.13]]];
import * as T from './three.module.min.js';
import {tau,v,rand,group,ball,block,tube,rod,band,star,bake,model,label,garland,palette} from './town-kit.js';
const {leaf,wood,snow,red,dark,gold,cream,slate}=palette;
const centreRoad=([x,z])=>[Math.abs(x)>19.4?x*spread:x,z>17||z<-16.9?z*spread:z];
export const roads=[
 ...avenues.map(line=>line.map(outward)),
  [[-23,16],[-15,15],[-7,15],[-4,16],[3,16],[12,15],[19,15],[24,13]],
  [[-23,0],[-15,1],[-9,2],[-6,1.3],[-3,1.1],[0,.15],[4,.1],[8,.1],[13,-1],[17,1],[23,2]],
  [[-19,-14],[-12,-13],[-6,-14],[2,-14.5],[8,-13.8],[16,-13.3],[22,-14]],
  [[-14,21],[-10,17],[-10.3,10],[-10.6,2],[-12,-6],[-12.5,-13],[-15,-18]],
  [[-6,15],[-6,10],[-5,6],[-5.1,.5]],
  [[0,23],[0,16],[4.3,13],[3,10],[.2,8],[-2,6],[-2,2],[.2,-1],[.2,-6],[-3,-10],[-2,-14],[0,-18]],
  [[-3,-10],[-8,-10.4],[-12,-9],[-17,-7],[-21,-8]],
  [[-19,-10],[-17.5,-4],[-17.9,3],[-18,8],[-17.8,13],[-19,16]],
  [[17,15],[13,10],[11,6],[12,0],[12,-6],[14,-10],[14,-15]],
  [[5,11],[9,9],[13,10],[18,13],[16,8],[13,2],[16,-3],[19,-5],[12,-6],[8,-4]],
  [[-19,9],[-14,9],[-7,10],[-2,9],[6,10]],[[2,-20],[2,-15],[6,-12],[8,-9]],
 [[-16.12,25.7],[-15,17],[-14,14]],[[0,16.3],[0,20],[0,27]],
 [[-9,15],[-10,19],[-14,21]],[[-22,6],[-21,13],[-24,16]],[[-6,-14],[-3,-18],[0,-25],[0,-31]],
 [[-19,12],[-25,15.9],[-34,19.8]],[[17,13],[22,12.5],[26,17.9],[34,19.8]]
].map((line,i)=>i>=avenues.length&&i<avenues.length+12?line.map(centreRoad):line);
export const railway=[[-14,23],[-2,23],[12,23],[26,22.8],[36,19],[39,10],[39,-10],[37.65,-23],[28,-33.6],[15,-36],[0,-36.36],[-15,-36],[-28,-33.6],[-37.65,-23],[-39,-10],[-39,10],[-36,19],[-26,22.8]].map(outward);
export const houses=[
  [-24.92,11.93,.95,.963],[-24.71,4.33,.90,1.47],[-24.48,-3.867,1.02,1.72],[-24.7,-11.26,.89,1.02],
  [-20.172,-18.71,1,.38],[-12,-19.25,1.02,-.08],[-6.92,-19.13,.86,.11],[-6,-10.8,.72,.14],
  [7.9,-19.41,.84,-.31],[12.78,-18.9,1.08,.26],[19.48,-19.37,.9,-.27],[24.81,-12.78,.83,-.72],
  [24.94,-5.71,.82,-1.34],[24.975,5.789,.91,-1.77],[25.188,12.447,.91,-1.38],[20,17.7,.91,-2.96],
  [14,18.6,.97,3.04],[8.2,19.3,.86,2.87],[-20,18.3,.83,2.58],
  [-9.7,11.7,.76,.35],[-10.3,6.2,.88,.16],[-21.62,-4.72,.91,1.014],
  [24.57,-.021,.86,-1.36],[8,12.45,.86,-.38],[16.35,4.68,.82,-.27],[12.2,-10,.74,-.39]
].map((h,i)=>i<19||i===22?outward(h):i===19?[-13.65,12.34,.89,-2.88]:i===20?[-14.27,5.9,.93,.21]:i===23?[10.61,12.86,.91,-.38]:i===25?[17.21,-12.3,.89,-.39]:h);
export const lampSites=[[-20,14],[-18.9,16.48],[-6.33,15.79],[-5,13],[-5.1,17.8],[4,17.7],[5.5,12],[10.778,15.842],
[7.72,12.37],[14,8],[24.1,12.92],[20.96,2.239],[18,2],[15,-2],[13.5,-7],[19.42,-13.4],[9.407,-14.629],[4.6,-14.9],[-4,-13],[-10.402,-14.216],[-14,-8],[-19.3,-.83],[-16.364,2.346],[-10.87,10.82],[-5.6,8.4],[6.65,8.15],[-11.7,-7.5],[-3.011,-10.683],...[-1,1].flatMap(d=>[[d*31,14],[d*31,1],[d*31,-7],[d*31,-18],[d*24.9,-26.4],[d*13.3,-27.66],[d*3.8,-28.12],[d*8.65,-22.5],[d*18.65,-21.4]])].map(a=>Math.abs(a[0])>20||a[1]<-18?outward(a):a);
function lamp(g,x,z,lights){
  theatre(put(g,'Lantern',null,x,0,z),tablet?10.1:15.2,far=>{
    tube(far,0,1.17,0,.062,.098,2.34,dark,8);
    tube(far,0,2.563,0,.241,.156,.466,0xffd587,6,true);
    tube(far,0,2.899,0,.072,.347,.242,leaf,6);tube(far,0,3.024,0,.082,.329,.211,snow,6)
  });
  lights.push([x,2.618,z,3.72,0xffb457])
}
export function neighbourhoods(root,lights,webgl){
  const blocks=new Map();
  function local(x,z){const k=Math.floor(x/13)+':'+Math.floor(z/12);if(!blocks.has(k))blocks.set(k,group(root));return blocks.get(k)}
  for(const [i,[x,z,size,yaw]] of (webgl?[...houses,...little]:houses).entries()){
    const g=group(root,x,0,z);g.rotation.y=yaw;g.scale.setScalar(size);
    if(webgl){
      makeShop(g,i,lights)

    }
    else {block(g,0,1.2,0,3.6,2.4,3,[0x317666,0x93341f][i%2]);tube(g,0,3,0,0,3.1,1.8,snow,4).rotation.y=.785}
  }
  if(webgl)newQuarter(root,lights);
  const firs=[[-7.1,12.4,3.45],[-6.7,13.2,2.2],[5.76,13.32,3.07],[-8.51,18.84,2.89],[11.7,18.2,2.6],[-16.81,16.26,2.327],
    [-22.8,7,2.91],[15,17,1.84],[14.696,-17.121,2.855],[-9.61,-16.7,2.33],[-4.4,-17.4,4.31],[18.4,-1,2.62],[15,-3,3.72],[21.93,7.1,3.3],[-23.8,-6,3.8],
    [10.2,10.7,2.89],[-11.8,4.1,2.8],[-18.4,-16,3.8],[-11.1,14,2.76],[5.83,20.75,3.59],[-6,19.7,2.65],[-23.1,14.7,3.2]];
  if(webgl)for(const d of [-1,1])firs.push(
    [d*34.7,12.32,4.54],[d*35,10.5,2.84],[d*34.6,-.462,4.11],[d*35,-4.38,3.046],
    [d*33.11,-19.5,4.58],[d*31.719,-20.96,2.86],[d*26.7,-28.257,3.637],
    [d*13.119,-31.855,4.463],[d*14.512,-32,2.61],[d*1.531,-32.719,4.426],
    [d*10.421,-20.354,2.86],[d*22.913,-21.52,3.911]);
  for(let j=0;j<firs.length;j++)if(Math.abs(firs[j][0])>=20||firs[j][1]<=-17.1||firs[j][1]>=17.9)firs[j]=outward(firs[j]);
  const foreground=firs.length;
  if(webgl)for(let i=0;i<46;i++){
    const theta=tau*i/46,noise=rand(i*3),rho=1+noise*.22;
    const edge=(a,m)=>Math.sign(a)*Math.pow(Math.abs(a),.66)*m*rho;
    const tx=edge(Math.cos(theta),56.5),tz=edge(Math.sin(theta),47.4);
    const radius=Math.max(1,1/Math.max(Math.abs(tx)/56.6,Math.abs(tz)/45.2));
    firs.push([tx*radius,tz*radius-8,3.9+3.14*rand(i+166)])
  }
  for(const [i,[x,z,h]] of firs.slice(0,foreground).entries()){
    const count=i<22?23:tablet?7:14;
    for(let j=0;j<count;j++){
      const u=(j+.55)/count,y=h*(.19+.74*u),a=u*tau*2.25+i,r=h*(.305-.239*u);
      const px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r,col=j%3?0xffce73:0xfff3c2;
      if(i<22||!tablet)ball(local(x,z),px,y,pz,.032,.034,.032,col,true);lights.push([px,y,pz,.48,col])
    }
  }
  if(webgl){
    for(const [id,[x,z]] of lampSites.entries()){lamp(local(x,z),x,z,lights);streetLamp(local(x,z),x,z,id)}
    for(const [i,j] of [[0,1],[3,4],[5,6],[6,7],[7,8],[8,9],[11,12],[13,14],[15,16],[16,17],[18,19],[20,21],[21,22],[22,23],[23,24],[25,26],[29,30],[38,39]]){
      const [ax,az]=lampSites[i],[bx,bz]=lampSites[j];
      if(Math.hypot(ax-bx,az-bz)<10)frostChain(local(ax,az),ax,az,bx,bz,i,lights);
      if(Math.hypot(ax-bx,az-bz)<10)garland(local(ax,az),[ax,3.12,az],[bx,3.12,bz],.59,Math.ceil(Math.hypot(ax-bx,az-bz)*1.82),lights);
    }
  }
  for(const g of blocks.values()){
    bake(g,true);
    if(tablet){
      const trim=p=>{for(const c of [...p.children]){
        if(c.isGroup&&!c.isLOD){trim(c);if(!c.children.length)c.removeFromParent()}
      }};
      trim(g)
    }
  }
  firs.nearCount=foreground;return firs;
}

// Streets, packed sleigh tracks and warm pools of lantern light share one ground atlas.
export function winterStreets(village){
  if(!village.floor)return;
  const baked=globalThis.frostDepot?.paving;
  if(baked?.complete&&baked.naturalWidth===1920){streetSurface(village,baked);return}
  const cv=document.createElement('canvas'),res=tablet?1920:4096;cv.width=cv.height=res;
  const c=cv.getContext('2d');c.translate(res/2,res/2);c.scale(res/122,res/122);c.translate(0,1);
  c.fillStyle='#d9e1ef';c.fillRect(-63,-64,126,128);c.lineCap=c.lineJoin='round';
  for(let i=0;i<700;i++){
    const x=rand(i*71)*80-40,z=rand(i+911)*80-40;c.fillStyle=i%2?'#fbfdff34':'#7887ad10';
    c.beginPath();c.ellipse(x,z,rand(i)*1.38+.20,rand(i+318)*.62+.09,.15*rand(i),0,tau);c.fill();
  }
  function path(arr){c.beginPath();c.moveTo(...arr[0]);for(let i=1;i<arr.length-1;i++){const [x,z]=arr[i];c.quadraticCurveTo(x,z,(x+arr[i+1][0])*.5,(z+arr[i+1][1])*.5)}c.lineTo(...arr.at(-1))}
  for(const [w,col] of [[2.83,'#e3ebf3'],[2.61,'#adb9d0'],[2.34,'#c0cada'],[1.33,'#e3e6e9'],[1.17,'#ccd5df']]){
    c.strokeStyle=col;c.lineWidth=w*1.21;for(const line of roads){path(line);c.stroke()}
    c.beginPath();c.arc(0,12.5,3.82,0,tau);c.stroke()
  }
  // Staggered blue granite setts, with ruts in the snow and a raised bevel on each stone.
  const stone=(a,b,w,h,n)=>{
    c.beginPath();c.roundRect(a-w*.5,b-h*.5,w,h,.067);
    c.fillStyle=['#8792b1fa','#647c99fa','#b1b9cfff','#817898fc','#8f9ebdff'][n%5];c.fill();
    c.lineWidth=.033;c.strokeStyle='#404468cd';c.stroke();
    c.beginPath();c.moveTo(a-w*.41,b-h*.36);c.lineTo(a+w*.37,b-h*.36);
    c.strokeStyle='#ebf2f9c5';c.lineWidth=.036;c.stroke()
  };
  for(const [ix,line] of roads.entries()){
    const guide=new T.CatmullRomCurve3(line.map(([x,z])=>v(x,0,z)));
    const boulevard=ix<avenues.length;edge(c,guide,ix,boulevard?1.52:1.09);
    const count=Math.ceil(guide.getLength()/.434),size=guide.getLength()/count;
    for(let j=0;j<count;j++){
      const p=guide.getPointAt((j+.5)/count),q=guide.getTangentAt((j+.5)/count);
      c.save();c.translate(p.x,p.z);c.rotate(Math.atan2(q.z,q.x));
      for(let k=boulevard?-3:-2;k<=(boulevard?3:2);k++){
        if(!boulevard&&Math.abs(k)===2&&j%2===0&&rand(j+ix)>.6)continue;
        const n=Math.abs(17*ix+13*j+k);
        stone(k%2?.099:-.073,k*(boulevard?.526:.508)+rand(n)*.018,size-.014,boulevard?.517:.495,n)
      }c.restore()
    }
    c.save();c.lineWidth=.055;c.strokeStyle=ix%2?'#fee5aa96':'#d3e8f9b1';
    for(let s of [-1,1]){
      c.beginPath();
      for(let j=0;j<count;j++){
        const f=(j+.5)/count,p=guide.getPointAt(f),q=guide.getTangentAt(f);
        c.lineTo(p.x-.616*q.z*s,p.z+.616*q.x*s)
      }c.stroke()
    }c.restore()
  }
  // A cobbled fan and a brass snowflake at the eight entrances on Games Lane.
  for(const [i,[x,z,s,a]] of university.entries()){
    c.save();c.translate(x,z);c.rotate(-a);c.scale(s,s);
    for(let j=0;j<9;j++)for(let col=-2;col<=2;col++)stone(.429*col,2.33+j*.43,.407,.416,i*73+j*5+col+6);
    c.translate(0,3.533);c.fillStyle=['#884e43','#557691','#694665','#933d40','#865349','#436f69','#365789','#823e45'][i];
    c.beginPath();c.arc(0,0,1.16,0,tau);c.fill();
    c.lineWidth=.045;c.strokeStyle='#ecbb6b';c.stroke();
    c.lineWidth=.046;c.strokeStyle='#fff2cb';c.beginPath();c.arc(0,0,.964,0,tau);c.stroke();
    for(let k=0;k<6;k++){
      c.rotate(tau/6);c.strokeStyle='#ffedba';c.lineWidth=.052;c.beginPath();c.moveTo(0,0);c.lineTo(0,.765);
      c.moveTo(.236,.64);c.lineTo(0,.434);c.lineTo(-.236,.64);c.stroke()
    }
    c.restore()
  }
  // Frosted stoops and tiny three-toed tracks leaving each doorstep.
  for(const [index,[x,z,sc,a]] of [...houses,...little,...university].entries()){
    c.save();c.translate(x,z);c.rotate(-a);c.scale(sc,sc);c.translate([0,8,21,27].includes(index)?(index===0?-.85:index===27?-.829:.851):0,1.865);
    for(let j=0;j<5;j++){
      for(let h of [-1,0,1])stone(h*.455,j*.333,.45,.329,index*4+j+Math.abs(h));
    }
    for(let j=0;j<9;j++){
      c.save();c.translate((j%2?1:-1)*.126+Math.sin(j*.37)*.209,.428+j*.267);c.rotate(j%2?-.803:.555);
      c.fillStyle='#64789788';c.beginPath();c.ellipse(0,0,.084,.125,0,0,tau);c.fill();
      for(let i=-1;i<=1;i++){c.beginPath();c.arc(i*.076,.117-.023*i*i,.033,0,tau);c.fill()}c.restore()
    }c.restore()
  }
  function spot(x,z,sx,sz,color){
    c.save();c.translate(x,z);c.scale(sx,sz);
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  // Impressed cobbles follow the circular promenade. Fine horizontal strips of light
  // spill out onto the snow in the local orientation of each bow window.
  c.save();c.translate(0,12.5);
  for(let row=0;row<4;row++){
    const r=3.06+row*.412,n=Math.round(tau*r/.58);
    for(let k=0;k<n;k++){
      const a=(k+row*.5)*tau/n;c.save();c.rotate(a);c.translate(0,r);
      c.beginPath();c.roundRect(-.272,-.182,.547,.372,.081);
      c.fillStyle=k%3?'#8295b7e1':'#7f77a6ed';c.fill();
      c.lineWidth=.028;c.strokeStyle='#ffffff96';c.stroke();
      c.restore()
    }
  }
  c.restore();
  plaza(c);
  c.save();c.translate(0,-21.48);
  for(let row=0;row<4;row++){
    const rr=2.143+row*.448,n=Math.round(tau*rr/.54);
    for(let j=0;j<n;j++){
      c.save();c.rotate((j+.5*(row%2))*tau/n);
      stone(0,rr,.525,.43,j+row);c.restore()
    }
  }
  for(let m=0;m<12;m++){
    c.save();c.rotate(m*tau/12);
    c.fillStyle='#f4d08f';c.beginPath();c.moveTo(0,2.06);c.lineTo(.117,2.29);c.lineTo(0,m%3?2.861:3.616);c.lineTo(-.117,2.29);c.fill();c.restore()
  }
  c.restore();spot(0,-21.48,3.14,3.14,'#ffb355af');
  for(const [x,z,s,a] of [...houses,...little,...university]){spot(x+.42,z+.35,3.82*s,2.8*s,'#374566c8');spot(x+Math.sin(a)*2*s,z+Math.cos(a)*2*s,2.32,1.61,'#ffc681d6')}
  for(const [x,z,r] of [[0,12.5,4],[-22.6,9,4.34],[-16.12,28.13,4],[22.6,10,3],[-22,-13.2,4],[23,-8.1,3],[2,-17.6,3]]){
    spot(x+.55,z+.22,r*1.35,r,'#1725489c');spot(x,z,r*.86,r*.86,'#e8ae6ac4')
  }
  for(const [x,z] of lampSites){spot(x,z,2.81,2.81,'#ffbf64f9');spot(x,z,.52,.56,'#432e3fcf')}
  for(const [x,z,h] of [...houses,...little,...university]){spot(x,z,2.62*h,2.32*h,'#2a345bad')}
  for(const [x,z,s,a] of [...houses,...university]){
    c.save();c.translate(x,z);c.rotate(-a);c.scale(s,s);
    for(const k of [-1,1]){
      spot(k*1.12,2.126,.93,1.34,'#ffc878d4');
      for(const j of [-1,0,1])spot(k*1.12+j*.328,2.413,.191,.75,'#ffdf957f')
    }
    spot(0,1.971,1.285,.362,'#522d39ae');c.restore()
  }
  for(const [x,z,h] of village.townTrees)spot(x,z,h*.51,h*.42,'#26335dab');
  for(const [x,z] of [[-.42,14.66],[1.84,13.4],[-1.84,13.4],[22.6,10.7],[-22.6,11.52],[-16.12,26.29]])spot(x,z,2.22,1.9,'#ffb557ef')
  const track=new T.CatmullRomCurve3(railway.map(([x,z])=>v(x,0,z)),true,'centripetal');
  const n=Math.round(track.getLength()/1.22);
  for(let i=0;i<n;i++){
    const a=track.getPointAt(i/n),t=track.getTangentAt(i/n);
    const x=a.x-t.z*1.62,z=a.z+t.x*1.62;
    spot(x,z,.961,.861,'#24315499');
    if(i%4===1)spot(x,z,2.231,2.193,'#ffbe7af2')
  }
  for(let i=0;i<(tablet?22800:65000);i++){const x=rand(i+9)*106-53,z=rand(71*i+19)*106-53;c.fillStyle=i%2?'#ffffff66':'#5b779522';c.fillRect(x,z,.11*rand(i)+.05,.066)}
  streetSurface(village,cv)
}
function streetSurface(village,cv){
  const map=cv.getContext?new T.CanvasTexture(cv):new T.Texture(cv);map.needsUpdate=true;map.repeat.setScalar(132/122);map.offset.setScalar((1-132/122)*.5);map.anisotropy=tablet?4:8;map.colorSpace=T.SRGBColorSpace;
  village.floor.material.map=map;village.floor.material.bumpMap=map;village.floor.material.needsUpdate=true;
}
