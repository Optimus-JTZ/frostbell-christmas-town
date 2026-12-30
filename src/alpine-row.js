import {put} from './sugarloaf.js';
import * as T from './three.module.min.js';
import {group,ball,block,model,band,rod,star,tube,label,bake,rand,tau,palette,v} from './town-kit.js';

const brass=0xe6a74e,red=0xc82b39,needle=0x166552,butter=0xffebbc,coal=0x263043,cream=0xffe8bf,wood=0x7e4230,wood2=0x532a24,snow=0xe7f0ff;
const walls=[0x963d35,0x317477,0xbd6338,0x427286,0xc45447,0x296358];
const sphere=new T.SphereGeometry(1,7,5),tile=new T.BoxGeometry(1,1,1,3,3,3);
for(let j=0;j<tile.attributes.position.count;j++){
  const p=v().fromBufferAttribute(tile.attributes.position,j),q=p.clone().clampScalar(-.39,.39),n=p.sub(q).normalize();
  q.addScaledVector(n,.11);tile.attributes.position.setXYZ(j,q.x,q.y,q.z);tile.attributes.normal.setXYZ(j,n.x,n.y,n.z)
}
export function lump(g,x,y,z,a,b,d,c=snow){
  const o=model(g,sphere,c,x,y,z);o.scale.set(a,b,d);return o
}
export function soft(g,x,y,z,a,b,d,c){
  const o=model(g,tile,c,x,y,z);o.scale.set(a,b,d);return o
}
export function bow(g,x,y,z,s,tint=red){
  const q=group(g,x,y,z);q.scale.setScalar(s);
  for(const sign of [-1,1]){
    const p=group(q,sign*.48,.04,0);p.rotation.z=sign*.29;
    lump(p,0,0,0,.58,.361,.214,tint);
    lump(p,.13*sign,-.112,.138,.335,.146,.083,0x8b2025);
    soft(q,.284*sign,-.59,-.005,.313,1.073,.104,tint).rotation.z=sign*.467
  }
  ball(q,0,0,.161,.222,.239,.197,tint);return q
}
export function wreath(g,x,y,z,s,lux=true){
  const q=group(g,x,y,z);q.scale.setScalar(s);
  band(q,0,0,0,.84,.143,0x0c4a39,true,false,18);
  for(let i=0;i<(lux?23:15);i++){
    const a=i*tau/(lux?23:15),co=Math.cos(a),si=Math.sin(a);
    const leaf=lump(q,co*.857,si*.857,.074,.328,.181,.18,i%2?0x177350:0x1f8766);
    leaf.rotation.z=a+.84;
    if(i%2===0)lump(q,.867*co,.867*si,.243,.127,.129,.125,i%4?brass:red);
    if(lux&&i%3===1)lump(q,.696*co,.696*si,.261,.072,.072,.072,butter)
  }
  bow(q,0,.76,.239,.514);return q
}
const dims=[0xb33633,0x03635c,0xce762b,0x204660,0x9f363e,0x66334a];
const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv.getContext('2d')};
const maps=new Map();
function print(g,x,y,z,w,h,key,recipe,glow=true){
  if(!maps.has(key)){
    const c=canvas(384,384);recipe(c);
    const m=new T.CanvasTexture(c.canvas);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
    const mat=glow?new T.MeshBasicMaterial({map:m}):new T.MeshLambertMaterial({map:m});
    maps.set(key,mat)
  }
  return model(g,new T.PlaneGeometry(w,h),maps.get(key),x,y,z)
}
function pinePrint(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  for(let j=0;j<4;j++){
    const w=98-j*15;
    c.fillStyle=['#163e31','#2b5643','#255138','#357153'][j];c.beginPath();
    c.moveTo(-w,-j*45);c.quadraticCurveTo(0,12-j*45,w,-j*45);c.lineTo(0,-j*45-121);c.fill()
  }
  for(let j=0;j<32;j++){
    const t=rand(j+11),x=(rand(j+54)-.5)*154*(1-t*.75);
    c.fillStyle=j%2?'#ffeb86':'#ff5847';c.shadowColor='#ffbf49';c.shadowBlur=10;c.beginPath();c.arc(x,-206*t,3+3*rand(j),0,tau);c.fill()
  }
  c.restore()
}
function inside(c,a){
  const shade=c.createLinearGradient(0,0,0,384);
  for(const [f,k] of [[0,'#622329'],[.2,'#e4924f'],[.58,'#ffcd77'],[.86,'#ffb662'],[1,'#68211d']])shade.addColorStop(f,k);
  c.fillStyle=shade;c.fillRect(0,0,384,384);
  for(let i=0;i<8;i++){
    c.fillStyle=i%2?'#833a2080':'#ffdf9044';c.fillRect(10+i*56,0,5,384)
  }
  const wide=a%2===1;
  c.save();if(wide){c.translate(384,0);c.scale(-1,1)}
  for(let i=0;i<3;i++){
    c.fillStyle='#814024';c.fillRect(24,138+i*84,143,12);
    for(let k=0;k<8;k++){
      c.fillStyle=['#98573b','#744834','#b24928','#7e5832'][(k+a+i)%4];
      const h=25+rand(i*16+k)*28;c.fillRect(39+k*15,138+i*84-h,13,h)
    }
  }
  pinePrint(c,253,335,.98);
  c.fillStyle='#753e25';c.fillRect(0,334,384,50);
  for(let i=0;i<3;i++){
    const x=101+i*31,y=288+rand(i)*28;
    c.fillStyle='#ffeeba';c.fillRect(x-6,y,13,335-y);c.shadowColor='#fff1a4';c.shadowBlur=24;
    c.fillStyle='#fffcdb';c.beginPath();c.ellipse(x,y-11,7,12,0,0,tau);c.fill()
  }
  c.restore();
  for(const side of [-1,1]){
    c.save();if(side===-1){c.translate(384,0);c.scale(-1,1)}
    for(let j=0;j<6;j++){
      c.fillStyle=['#652028','#ad3c2d','#e3723d'][j%3];c.beginPath();
      c.moveTo(0,0);c.lineTo(144-17*j,0);c.quadraticCurveTo(113-17*j,180,52-7*j,225);c.lineTo(92-11*j,384);c.lineTo(0,384);c.fill()
    }
    c.fillStyle='#ffce67';c.fillRect(0,223,54,9);c.restore()
  }
  const glow=c.createRadialGradient(176,168,11,178,185,238);glow.addColorStop(0,'#fff3adbb');glow.addColorStop(.59,'#ffbb6777');glow.addColorStop(1,'#c45b2800');c.fillStyle=glow;c.fillRect(0,0,384,384);
  c.strokeStyle='#ffedb738';c.lineWidth=27;c.beginPath();c.moveTo(31,311);c.lineTo(245,16);c.stroke()
}
// Paint and silhouette are independent. Each workshop keeps its silhouette through all distances.
const paints=[
 [0x297672,0x104943,0xb42338,0xffe3a6],[0xc45c40,0x713641,0x258573,0xffdfae],
 [0x834a45,0x4f2927,0xc8393a,0xffde9d],[0x4f7d99,0x213953,0x9c2654,0xe2edf4],
 [0xab3341,0x5c2635,0xb91d37,0xffd788],[0xaa7a44,0x314d40,0x156453,0xfde0ab],
 [0x39768e,0x21374c,0x356297,0xffd690],[0x598878,0x2a5849,0xf5913a,0xffefc2]];
export const hallTypes=[2,2,0,2,2,0,1,2,2,0,1,0,2,1,2,0,0,1,0,0,2,2,0,1,2,2,0,2,2,1];
const coats=[5,3,4,6,1,6,4,7,0,2,4,6,3,1,2,0,4,1,0,0,6,5,1,2,7,3,2,1,5,4];
const roofs=['Clocktower','Marzipan','Aurora'];
function salesWindow(c,i,sign){
  inside(c,sign>0?2:1);
  // A miniature stepped display behind the glass. Each theme has its own painted toys.
  c.save();
  c.translate(195,324);c.lineWidth=3;
  if(hallTypes[i]===0){
    c.fillStyle='#792629';c.fillRect(-128,-42,247,34);
    c.fillStyle='#20634e';c.fillRect(-97,-95,84,60);
    c.fillStyle='#fff3b4';c.fillRect(-81,-83,50,38);
    c.fillStyle='#8a271f';c.fillRect(-103,-110,97,15);c.fillRect(-9,-75,97,41);
    c.fillStyle='#74402c';c.fillRect(58,-118,21,55);c.fillRect(50,-121,38,14);
    for(const x of [-70,-10,63]){c.fillStyle='#42191d';c.beginPath();c.arc(x,-6,23,0,Math.PI*2);c.fill();c.strokeStyle='#ecaa42';c.stroke()}
  }else if(hallTypes[i]===1){
    for(let j=0;j<3;j++){
      const x=79*(j-1);c.fillStyle='#7c2e26';c.fillRect(x-25,-54,52,54);
      c.fillStyle='#fff4bf';c.beginPath();c.arc(x,-58,32,0,Math.PI*2);c.fill();
      c.fillStyle='#cb2f26';c.beginPath();c.arc(x,-93,11,0,Math.PI*2);c.fill()
    }
  }
  c.restore()
}
export function closeLodge(g,i,title,lights){
  const k=hallTypes[i],colors=paints[coats[i]];
  const stackX=k===0?1.239:-1.196;
  const stackY=[4.819,5.485,5.372][k];
  g.updateWorldMatrix(true,false);
  const summit=v(stackX,stackY,-.786).applyMatrix4(g.matrixWorld);
  if(!lights.chimneys)lights.chimneys=[];
  lights.chimneys.push(...summit.toArray());
  put(g,'Promenade',colors);put(g,roofs[k],colors);
  for(const sign of [-1,1]){
    print(g,sign*1.148,1.359,1.548,1.018,1.155,'pane'+k+sign,c=>salesWindow(c,i,sign));
  }
  label(g,0,2.395,1.988,title,2.076,'#'+colors[1].toString(16).padStart(6,'0'));
  g.updateWorldMatrix(true,true);
  for(const s of [-1,1]){
    const p=v(1.163*s,1.412,1.841).applyMatrix4(g.matrixWorld);
    lights.push([...p.toArray(),2.258,0xff903c])
  }
  const peak=v(0,k===2?3.61:3.36,1.92).applyMatrix4(g.matrixWorld);
  lights.push([...peak.toArray(),1.84,0xffc46b])
}
export function distantLodge(g,i){
  put(g,'Vista'+roofs[hallTypes[i]],paints[coats[i]])
}
