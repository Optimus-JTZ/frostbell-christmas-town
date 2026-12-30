import * as T from './three.module.min.js';
import {rand,tau} from './town-kit.js';
export const css=c=>'#'+c.toString(16).padStart(6,'0');
const sheets=new Map();
function sheet(key,w,h,fn){
  if(sheets.has(key)){const x=sheets.get(key);sheets.delete(key);sheets.set(key,x);return x}
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d');fn(c,w,h);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.userData.owned=false;sheets.set(key,tex);
  if(sheets.size>7){const k=sheets.keys().next().value;sheets.get(k).dispose();sheets.delete(k)}
  return tex
}
function path(c,points,col,w=0){
  c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  else{c.closePath();c.fillStyle=col;c.fill()}
}
function circle(c,x,y,r,color,w=0){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}else{c.fillStyle=color;c.fill()}
}
const gradient=(c,x,y,r,color)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  circle(c,x,y,r,g)
};
function glow(c,x,y,r,color){c.globalCompositeOperation='lighter';gradient(c,x,y,r,color);c.globalCompositeOperation='source-over'}
const skies={
 snow:['#081535','#275888','#9cc7d7'],aurora:['#0c173c','#0b657b','#a7d1ef'],lilac:['#1c123c','#574e94','#daaac7'],
 sea:['#091e47','#276b8d','#a2d9e9'],dawn:['#432358','#cb757e','#ffd49e'],copper:['#261932','#8f544e','#feb868'],
 dark:['#030920','#143267','#226884'],rose:['#371c49','#8c466f','#ffaa8a']
};
// Painting the sky on the outside of each window keeps the night horizon stable.
// Snow, mullions, pine branches and the sill are drawn separately in world space.
export function viewOutside(kind){
  return sheet('night'+kind,1024,576,(c,w,h)=>{
    const s=skies[kind]||skies.snow,sea=kind==='sea',dark=kind==='dark';
    const g=c.createLinearGradient(0,0,0,h);
    for(let i=0;i<3;i++)g.addColorStop(i*.47,s[i]);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    if(['dark','aurora','lilac'].includes(kind)){
      c.globalCompositeOperation='lighter';
      for(let i=0;i<210;i++){
        const y=110+103*Math.sin(i*.032)-i*.25;
        const tint=c.createLinearGradient(i*5,y-124,i*5,y+81);
        tint.addColorStop(0,'#414ae200');tint.addColorStop(.61,kind==='lilac'?'#db8fc747':'#46fbea4c');tint.addColorStop(1,'#8a35c900');
        c.fillStyle=tint;c.fillRect(i*5,y-124,5,205)
      }
      c.globalCompositeOperation='source-over'
    }
    for(let j=0;j<(dark?1150:395);j++){
      const x=rand(j+448)*w,y=rand(j+65)*h*.66,r=.257+rand(j+903)**6*1.964;
      circle(c,x,y,r,'#cfe9ffd1');
      if(j%21===0){glow(c,x,y,r*9,'#9fbbff91');path(c,[[x-4,y],[x+4,y]],'#f5fcffcc',1);path(c,[[x,y-6],[x,y+6]],'#f5fcffcc',1)}
    }
    const mx=kind==='aurora'?369:699;
    glow(c,mx,142,183,'#d4f2ff91');circle(c,mx,142,36,'#fff4d9');
    for(let j=0;j<4;j++){
      const t=266+j*54-(sea?51:0);
      const col=['#627ca4','#415985','#284674','#0f2847'][j];
      const p=Array.from({length:36},(_,i)=>[i*30,t+rand(714+j*117+i)*39+38*Math.sin(i*.54+j*1.61)+22*Math.cos(i*.94+j*.3)]);
      path(c,[[0,h],...p,[w,h]],col);
      for(let i=0;i<p.length-1;i++){
        const [x,y]=p[i],[u,v]=p[i+1];
        path(c,[[x,y],[u,v],[u,v+7],[x+15,(y+v)*.5+17*rand(i*56)],[x,y+7]],j<2?'#bbcae388':'#8db7df99')
      }
      if(j>=1)for(let i=0;i<80;i++){
        const x=rand(63+i+j*75)*w,[,y]=p[Math.floor(x/30)],u=5+rand(i+j*6)*22;
        path(c,[[x-u*.21,y+19],[x,y-u],[x+u*.21,y+19]],col)
      }
    }
    if(sea){
      const bg=c.createLinearGradient(0,354,0,h);bg.addColorStop(0,'#7caad2');bg.addColorStop(1,'#12375e');
      c.fillStyle=bg;c.fillRect(0,354,w,244);
      for(let j=0;j<420;j++){const x=w*rand(j+951);c.fillStyle=Math.abs(x-mx)<83?'#ffdc9580':'#b6eeff4a';c.fillRect(x,354+rand(j+32)*204,rand(j)*47,rand(j+27)*2.7)}
      return
    }
    if(dark)return;
    for(let j=0;j<27;j++){
      const x=j*42-12,y=405+44*rand(j+157),s=.43+.58*rand(j+89),r=37*s;
      c.fillStyle=j%3?'#222b4e':'#733c44';c.fillRect(x-r,y-42*s,r*2,82*s);
      path(c,[[x-r-7,y-39*s],[x,y-84*s],[x+r+7,y-39*s]],'#131f38');
      path(c,[[x-r-9,y-39*s],[x,y-84*s],[x+r+9,y-39*s]],'#c5e7fa',7*s);
      for(let i=0;i<4;i++){
        const X=x-23*s+(i%2)*29*s,Y=y-27*s+Math.floor(i/2)*23*s;
        c.fillStyle=rand(i*37+j)>.31?'#ffd790':'#415f84';c.fillRect(X,Y,12*s,14*s);glow(c,X+7*s,Y+6*s,19*s,'#fca54a99')
      }
    }
    c.fillStyle='#acd1ed';c.fillRect(0,463,w,128);
    for(let j=0;j<18;j++){
      const x=j*61+rand(j)*30,y=511+53*rand(j+51),size=47+132*rand(j+141);
      for(let i=0;i<4;i++){
        const r=(.122+i*.067)*size,u=y-size+i*.191*size;
        path(c,[[x,u],[x-r,u+size*.43],[x+r,u+size*.43]],'#122d45');
        path(c,[[x,u],[x-r*.88,u+size*.32],[x-r*.12,u+size*.281],[x+r*.95,u+size*.332]],'#d7eaff')
      }
    }
    for(let j=0;j<170;j++)circle(c,rand(j+81)*w,rand(j+91)*h,rand(j+77)*2.87,'#fff8eccc')
  })
}
export function tileFloor(type){
  return sheet('ground'+type,768,768,(c,w,h)=>{
    if(type==='runway'||type==='deck'||type==='birch'){
      const light=type==='birch';
      c.fillStyle=light?'#895e41':'#211827';c.fillRect(0,0,w,h);
      for(let i=0;i<10;i++)for(let j=-1;j<3;j++){
        const x=j*384+(i%3)*113,y=i*76.8;
        const g=c.createLinearGradient(0,y,0,y+76.8);
        g.addColorStop(0,light?'#ffe4a5':'#80665a');
        g.addColorStop(.055,light?'#d3a871':'#574434');
        g.addColorStop(.57,light?'#dab178':'#76563e');
        g.addColorStop(1,light?'#bd8754':'#493025');
        c.fillStyle=g;c.fillRect(x+2,y+1,381,74);
        for(let k=0;k<44;k++){const z=y+rand(i*58+k+114)*71;c.strokeStyle=k%2?'#49191220':'#eee0bd1b';c.beginPath();c.moveTo(x,z);c.bezierCurveTo(x+183,z-6,x+222,z+6,x+382,z);c.stroke()}
        for(const b of [12,65])circle(c,x+11,y+b,2.39,'#592912')
      }
      return
    }
    const hues={tile:['#f1ca8f','#893e34','#fce3a8'], mint:['#f1ddbf','#388477','#efb96e'],brick:['#a15034','#813324','#dfa45d'],slate:['#395161','#1b3547','#bd9554'],ice:['#9fd7ed','#649dca','#dbf9ff'],rose:['#df8b8b','#f6cdae','#ca6d50'],jade:['#1d6960','#194943','#d4bc71'],stars:['#222752','#151f44','#8daed2'],ivory:['#ede1b4','#2c3d4e','#ad8652']}[type]||['#765648','#483545','#dab478'];
    c.fillStyle='#37242c';c.fillRect(0,0,w,h);
    const b=type==='brick';
    for(let j=0;j<(b?12:6);j++)for(let i=-1;i<6;i++){
      const x=i*128+(b&&j%2?64:0),y=j*(b?64:128);
      c.fillStyle=hues[(i+j+2)%2];c.fillRect(x+1.8,y+1.8,125,b?61:125);
      c.lineWidth=2;c.strokeStyle='#fff1cf50';c.strokeRect(x+3,y+3,122,b?58:122);
      if(!b){c.fillStyle=hues[2];c.beginPath();c.moveTo(x+54,y+64);c.lineTo(x+64,y+54);c.lineTo(x+74,y+64);c.lineTo(x+64,y+74);c.fill()}
    }
    if(!b)for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){
      const x=i*128,y=j*128;path(c,[[x-15,y],[x,y-15],[x+15,y],[x,y+15]],hues[2])
    }
    const im=c.getImageData(0,0,w,h);for(let i=0;i<w*h;i++){const f=.886+.193*rand(i+801);for(let k=0;k<3;k++)im.data[i*4+k]*=f}c.putImageData(im,0,0)
  })
}
