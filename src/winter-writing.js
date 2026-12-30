import * as T from './three.module.min.js';
import {pocket} from './pocket-stage.js';
import {ink} from './carved-letters.js';
// Outlines keep the brush terminals and counters consistent in Safari and local HTML.
// Draw a separate little painted tablet for each shop at build time of the street.
const cache=new Map(),twopi=2*Math.PI;
const pairs=[
 ['#166057','#032532','#51bf93'],['#a42c39','#4c1423','#ff9666'],
 ['#223f75','#141e46','#66b5ec'],['#774062','#32182f','#ffbea4'],
 ['#8b4521','#321c24','#ee994e']];
export function ovalName(zh,en,bg){
 const k=zh+'|'+en;
 if(cache.has(k))return cache.get(k);
 const id=[...zh].reduce((s,c)=>s+c.charCodeAt(0),0);
 const i=/雪花|星|帆船|灯塔|玻璃|飞机/.test(zh)?2:/糖|木马|车站|印刷|玩具|面包/.test(zh)?1:/鹿|小鸟|家|林|小馆|钟楼/.test(zh)?0:/丝带|云朵|蝴蝶|雪人|织/.test(zh)?3:id%5;
 const [hi,lo,petal]=pairs[i],cv=document.createElement('canvas');
 // Preserve the vector lettering. Distant LODs reuse the same painted sign.
 cv.width=pocket?608:1152;cv.height=pocket?166:315;
 const c=cv.getContext('2d');c.scale(cv.width/768,cv.height/210);
 function grad(...a){const g=c.createLinearGradient(0,0,0,210);a.forEach((s,j)=>g.addColorStop(j/(a.length-1),s));return g}
 const gold=grad('#fff1ad','#bf702d','#ffdf99','#b46a30','#ffc46f');
 const plaque=new Path2D('M384 5 Q470 5 537 16 L687 17 Q710 21 710 46 C716 68 750 74 757 105 C750 136 716 142 710 164 Q710 191 687 193 L542 194 Q462 204 384 204 Q306 204 226 194 L81 193 Q58 191 58 164 C52 142 18 136 11 105 C18 74 52 68 58 46 Q58 21 81 17 L231 16 Q298 5 384 5Z');
 c.fillStyle=grad(hi,lo,lo,hi);c.fill(plaque);
 c.lineJoin=c.lineCap='round';for(let [w,col] of [[10,'#482022'],[7,gold],[2,'#ffde83']]){c.strokeStyle=col;c.lineWidth=w;c.stroke(plaque)}
 c.save();c.translate(384,105);c.scale(.957,.877);c.translate(-384,-105);c.strokeStyle='#ffe89a';c.lineWidth=1.65;c.stroke(plaque);c.restore();
 const dot=(x,y,r,t)=>{c.beginPath();c.arc(x,y,r,0,twopi);c.fillStyle=t;c.fill()};
 const line=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d))};
 for(let s of [-1,1]){
   c.save();if(s<0){c.translate(768,0);c.scale(-1,1)}
   line('M60 107 C140 118 84 30 140 63 C172 82 122 95 136 74 M81 131 C144 145 74 183 172 144 Q204 131 218 153',gold,3.5);
   line('M174 70 Q190 55 217 56 M188 160 Q208 151 249 156',gold,2);
   for(let j=0;j<3;j++){
     c.save();c.translate(128+j*19,102+(j%2?8:-3));c.rotate(.49+j*.86);
     c.fillStyle=j%2?'#eeb250':petal;c.beginPath();c.ellipse(0,0,6,14,0,0,twopi);c.fill();c.restore()
   }
   c.fillStyle='#ffd377';c.fill(new Path2D('M71 76 Q75 99 91 104 Q75 109 71 134 Q67 109 51 104 Q67 99 71 76'));
   dot(70,104,4,'#fffad7');dot(158,58,3.2,'#ffe0a1');dot(189,91,4,petal);dot(113,121,5,'#ffb65c');c.restore()
 }
 const chars=Array.from(zh),width=Math.min(473,chars.length*103),spacing=width/chars.length;
 const gild=grad('#fffce1','#fffde5','#ffeabd','#ffe0a6','#ffb75f');
 const each=Math.min(104,spacing*1.04);
 for(let j=0;j<chars.length;j++){
   const letter=chars[j],p=ink[letter],dy=(j-(chars.length-1)/2);
   let x=384+spacing*dy,y=(en?82:103)+dy*dy*1.58;
   c.save();c.translate(x,y);c.rotate(dy*.027);
   if(p){
     const [x0,y0,x1,y1,outline]=p,r=each/Math.max(x1-x0,y1-y0);
     c.scale(r,-r);c.translate(-(x0+x1)/2,-(y0+y1)/2);
     let path=new Path2D(outline);
     c.shadowOffsetY=4;c.shadowBlur=5;c.shadowColor='#130915';c.lineWidth=3.1/r;c.strokeStyle='#eba65d';c.stroke(path);
     c.shadowBlur=0;c.shadowOffsetY=0;c.lineWidth=1.28/r;c.strokeStyle='#fff2bd';c.stroke(path);c.fillStyle=gild;c.fill(path)
   }else{c.font='90px WinterBrush,KaiTi,serif';c.fillStyle='#fff1be';c.textAlign='center';c.textBaseline='middle';c.fillText(letter,0,0)}
   c.restore()
 }
 if(en){
   c.font='italic bold 34px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#ffe6af';c.fillText(en,384,159,335);
   for(let s of [-1,1])dot(384+s*Math.min(181,c.measureText(en).width*.5+22),160,3.45,'#ffdc72')
 }
 const map=new T.CanvasTexture(cv);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map,alphaTest:.34});
 cache.set(k,material);return material
}
