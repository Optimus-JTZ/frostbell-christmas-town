import {frameWalk,resetSight} from './quiet-lens.js';
import {picture} from './winter-options.js';
import {pocket,studio,attachStreet,borrow,giveBack,sizeFrame} from './pocket-stage.js';
import {velvetSky} from './fairy-hills.js';
import {showRoom} from './lens.js';
import {aperture,setLens,roomDolly,frameSubject} from './standard-lens.js';
import {tablet as touchDisplay} from './snow-distance.js';
import {merge as gather} from './street-tools.js';
import {put} from './sugarloaf.js';

import {bake as weld,mat as glowing} from './town-kit.js';
import {Frostbell} from './frostbell.js';
import {makeSnowfield,brookPoint,SkatingLake,plantGrove} from './winter-landscape.js';
import * as T from './three.module.min.js';
import {stops} from './winter-words.js';
import {landscapeFinish,cullOldTown} from './starlit.js';
import {cottageWindow} from './cottage-window.js';
const tau=Math.PI*2;
const v=(x,y,z)=>new T.Vector3(x,y,z);
const rng=n=>{const a=Math.sin(n*97.17+48.3)*37413.79;return a-Math.floor(a)};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const cube=new T.BoxGeometry(1,1,1),smallOrb=new T.SphereGeometry(1,7,5),orb=new T.SphereGeometry(1,14,10),up=v(0,1,0);
const cedar=0x725441,beam=0x594439,ivory=0xf2dec0,red=0x964640,green=0x3c6460,brass=0xc49658;
const snow=0xe3e9e9,slate=0x50657a,glass=0xffc878;
const colors=new Map(),shapes=new Map();
const artPaths={spruce:'./room/yard-spruce.webp',logs:'./room/yard-logs.webp',sled:'./room/yard-sled.webp',wreath:'./room/yard-wreath.webp',facade:'./room/yard-facade.webp',roof:'./room/yard-roof.webp',stone:'./room/yard-stone.webp',planks:'./room/yard-planks.webp'};
const artwork=new Map();
function surface(id){
  if(artwork.has(id))return artwork.get(id);
  const tex=new T.TextureLoader().load(artPaths[id]);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const cut=['spruce','wreath','logs','sled'].includes(id),m=new T.MeshLambertMaterial({map:tex,color:0xffffff,alphaTest:cut?.35:0,side:T.DoubleSide});
  if(id==='facade'){m.emissive.setHex(0xffffff);m.emissiveMap=tex;m.emissiveIntensity=.12}
  artwork.set(id,m);return m;
}
function artPlane(g,id,x,y,z,w,h,yaw=0){const page=mesh(g,new T.PlaneGeometry(w,h),surface(id),x,y,z);page.rotation.y=yaw;return page}
function paint(color,glow=false){
  const k=color+'/'+glow;if(!colors.has(k))colors.set(k,new T.MeshLambertMaterial({color,side:T.DoubleSide,emissive:glow?color:0,emissiveIntensity:glow?.60:0}));
  return colors.get(k);
}
function mesh(group,geometry,mat,x,y,z){const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);group.add(m);return m}
function block(g,x,y,z,w,h,d,c,glow=false){const m=mesh(g,cube,paint(c,glow),x,y,z);m.scale.set(w,h,d);return m}
function ball(g,x,y,z,a,b,c,col){const m=mesh(g,Math.max(a,b,c)<.14?smallOrb:orb,paint(col),x,y,z);m.scale.set(a,b,c);return m}
function tube(g,x,y,z,rt,rb,h,col,n=14){
  const key=[rt,rb,h,n].join('/');if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(rt,rb,h,n));
  return mesh(g,shapes.get(key),paint(col),x,y,z);
}
function stick(g,a,b,r,c){const p=v(...a),q=v(...b),mid=p.clone().lerp(q,.5),m=tube(g,mid.x,mid.y,mid.z,r,r,p.distanceTo(q),c,7);m.quaternion.setFromUnitVectors(up,q.sub(p).normalize());return m}
function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function custom(g,verts,indices,col){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));geo.setIndex(indices);
  const flat=geo.toNonIndexed();flat.computeVertexNormals();geo.dispose();return mesh(g,flat,paint(col),0,0,0);
}
function cloth(width,height,draw){
  const cv=document.createElement('canvas');cv.width=width;cv.height=height;draw(cv.getContext('2d'));
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return tex;
}
const pool=new Map();
function sign(g,word,x,y,z,w,h,bg='#304f50'){
  const key=word+bg;if(!pool.has(key)){
    const map=cloth(384,112,c=>{
      c.fillStyle=bg;c.fillRect(0,0,384,112);c.strokeStyle='#ddbb83';c.lineWidth=3;c.strokeRect(5,5,374,102);c.lineWidth=1;c.strokeRect(11,11,362,90);
      c.fillStyle='#ffebc0';c.font='bold '+Math.min(55,Math.floor(540/word.length)+5)+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(word,192,56,347);
    });pool.set(key,new T.MeshLambertMaterial({map}));
  }
  return mesh(g,new T.PlaneGeometry(w,h),pool.get(key),x,y,z);
}
// Merge rigid parts in local space. Moving wings, flags, fox, and bells keep independent pivots.
function batch(root){
  root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),parts=new Map();
  root.traverse(o=>{
    if(!o.isMesh)return;
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    let data=parts.get(o.material);if(!data){data={p:[],n:[],u:[]};parts.set(o.material,data)}
    const pos=geo.attributes.position,normals=geo.attributes.normal,uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++){data.p.push(pos.getX(i),pos.getY(i),pos.getZ(i));data.n.push(normals.getX(i),normals.getY(i),normals.getZ(i));if(uv)data.u.push(uv.getX(i),uv.getY(i))}
    geo.dispose();
  });
  root.clear();
  for(const [mat,data] of parts){
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(data.n,3));
    if(data.u.length===data.p.length*2/3)geo.setAttribute('uv',new T.Float32BufferAttribute(data.u,2));mesh(root,geo,mat,0,0,0);
  }
}
function windowBox(g,x,y,z,w=.62,h=.80){
  block(g,x,y,z,w+.13,h+.14,.11,beam);block(g,x,y,z+.065,w,h,.03,glass,true);
  block(g,x,y,z+.09,.046,h,.04,cedar);block(g,x,y,z+.091,w,.042,.04,cedar);
  block(g,x,y-h*.51,z+.12,w+.20,.10,.22,ivory);ball(g,x,y-h*.51+.06,z+.12,w*.60,.05,.12,snow);
}
function cottage(parent,x,z,s,col,turn=0,main=false){
  const g=group(parent,x,0,z);g.scale.setScalar(s);g.rotation.y=turn;
  block(g,0,.19,0,3.02,.4,2.33,0x847c77).material=surface('stone');block(g,0,1.25,0,2.90,1.91,2.19,col).material=surface('planks');
  for(const side of [-1,1]){
    const face=group(g,0,0,side*1.10);if(side<0)face.rotation.y=Math.PI;
    custom(face,[[-1.45,2.2,0],[1.45,2.2,0],[0,3.44,0]],[0,1,2],col);
    artPlane(face,'facade',0,1.26,.035,2.81,1.89);
    windowBox(face,0,2.48,.04,.45,.55);
    for(const dx of [-1.4,1.4])block(face,dx,1.24,.05,.11,1.93,.1,ivory);
    block(face,0,2.15,.06,2.98,.10,.12,ivory);block(face,0,.19,.27,1.04,.16,.42,cedar);
  }
  for(const side of [-1,1]){
    const roof=group(g,side*.83,2.77,0);roof.rotation.z=-side*.71;
    block(roof,0,0,0,2.3,.17,2.77,0x74504c);
    block(roof,0,.074,0,2.31,.095,2.79,ivory);
    const shingle=artPlane(roof,'roof',0,.126,0,2.80,2.32);shingle.rotation.set(-Math.PI/2,0,side*Math.PI/2);
    for(let j=0;j<8;j++){const zz=-1.28+j*.36;ball(roof,side*.98,.11,zz,.24,.105,.25,snow)}
    for(let i=0;i<8;i++){const xx=side*(.16+i*.185),h=3.57-Math.abs(xx)*.84;
      ball(g,xx,h-.16,1.41,.044,.061,.045,i%3===0?0xf3bc74:0xeed69e);}
    const sideWall=group(g,side*1.46,0,0);sideWall.rotation.y=side*Math.PI/2;
    windowBox(sideWall,0,1.32,0,.76,.73);
  }
  block(g,.78,3.09,-.56,.39,1.25,.40,0x966252);block(g,.78,3.72,-.56,.49,.14,.51,ivory);
  if(main){sign(g,'STARLING COTTAGE',0,2.14,1.19,1.34,.19);for(const dx of [-.32,.32])ball(g,dx,.11,1.58,.32,.105,.24,snow)}
  artPlane(g,'wreath',0,2.48,1.19,.63,.63);artPlane(g,'logs',-1.38,.39,1.29,1.04,.70,-.16);
  return g;
}
let reference;
function paintedDetail(g,x,y,z,w,h,crop,repeat=1){
  if(!reference){reference=new Image();reference.src='./room/village.webp'}
  const cv=document.createElement('canvas');cv.width=crop[2];cv.height=crop[3];
  const ink=cv.getContext('2d');ink.fillStyle='#805b4c';ink.fillRect(0,0,cv.width,cv.height);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  if(repeat>1){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeat,repeat*.39)}
  const load=()=>{ink.drawImage(reference,...crop,0,0,cv.width,cv.height);map.needsUpdate=true};
  if(reference.complete&&reference.naturalWidth)load();else reference.addEventListener('load',load,{once:true});
  const material=new T.MeshBasicMaterial({map,side:T.DoubleSide});
  return mesh(g,new T.PlaneGeometry(w,h),material,x,y,z);
}
function snowLip(roof,z,span,depth){
  const pts=[],ix=[];
  for(let i=0;i<=96;i++){
    const t=i/96,x=(t-.5)*span,cut=(.26+.13*Math.cos(t*16)+.11*Math.sin(t*36+.8)+.052*Math.cos(t*89)+.026*Math.sin(t*141))*depth;
    pts.push([x,.090,z-cut],[x,.134+.018*Math.sin(t*25),z+.013],[x,.077+.020*Math.cos(t*31),z+.033]);
    if(i){const n=i*3;ix.push(n-3,n-2,n,n,n-2,n+1,n-2,n-1,n+1,n+1,n-1,n+2)}
  }
  custom(roof,pts,ix,0xd9e2e9);
}
function starlingCottage(yard,rich){
  const g=group(yard,-5.10,0,-2.40);
  block(g,0,.18,0,6.06,.36,3.56,slate).material=surface('stone');
  block(g,0,1.21,0,5.94,1.89,3.46,cedar).material=surface('planks');
  paintedDetail(g,0,1.20,1.745,5.95,1.90,[483,426,704,216]);
  for(const side of [-1,1]){
    const end=group(g,side*2.987,0,0);end.rotation.y=side*Math.PI/2;
    custom(end,[[-1.74,2.13,0],[1.74,2.13,0],[0,3.81,0]],[0,1,2],cedar);
    windowBox(end,.02,1.21,.023,.85,.79);windowBox(end,0,2.56,.025,.44,.52);
    for(const dx of [-1.64,1.64])block(end,dx,1.19,.039,.14,1.94,.12,beam);
    const roof=group(g,0,2.95,side*.96);roof.rotation.x=side*.70;
    block(roof,0,0,0,6.39,.14,2.72,0x8e423d);
    const tiles=paintedDetail(roof,0,.077,0,6.41,2.74,[824,228,101,86],11);
    tiles.rotation.x=-Math.PI/2;
    if(rich){
      cedarTiles(roof,side);snowDrift(roof,side);
      for(const x of [-3.11,3.11])block(roof,x,-.06,0,.096,.195,2.86,beam);
    }else snowLip(roof,side*1.36,6.43,side*.61);
    for(let i=0;i<31;i++){
      const x=-3.05+i*.201,drop=.065+rng(i+320)*.16;
      if(i%3===0)tube(roof,x,-drop*.4,side*1.35,.024,.002,drop,0xc4d7e1,5);
    }
  }
  if(rich)finishCottage(g);
  const ridge=block(g,0,3.87,0,6.42,.11,.14,ivory);ridge.rotation.z=.006;
  for(const x of [-1.08,1.24]){
    const dorm=group(g,x,0,1.10);
    block(dorm,0,2.70,0,.98,.74,.82,beam);
    custom(dorm,[[-.52,3.03,.42],[0,3.61,.42],[.52,3.03,.42]],[0,1,2],cedar);
    windowBox(dorm,0,2.79,.427,.51,.45);
    paintedDetail(dorm,0,2.80,.532,.62,.55,[681,295,65,65]);
    for(const k of [-1,1]){
      const cap=group(dorm,k*.31,3.29,0);cap.rotation.z=-k*.76;
      block(cap,0,0,0,.89,.12,1.16,cedar);block(cap,0,.094,0,.93,.113,1.19,snow);
      stick(dorm,[0,3.61,.56],[k*.63,2.94,.56],.060,beam);
    }
  }
  for(let j=0;j<5;j++)for(let i=0;i<2;i++){
    const b=block(g,2.15+(i-.5)*.30+(j%2?.032:0),3.01+j*.264,-.33,.291,.245,.56,0x857875);
    b.material=surface('stone');
  }
  block(g,2.15,4.29,-.33,.76,.14,.72,ivory);block(g,2.15,4.37,-.33,.43,.036,.37,beam);
  for(let j=0;j<3;j++)block(g,-1.95,.06+j*.073,2.18-j*.15,1.14,.12,.34,0xb8a697);
  artPlane(g,'logs',2.35,.37,1.87,.92,.68,.07);
  for(const pos of [[-2.85,1.82],[2.92,1.73]]){
    for(let i=0;i<8;i++){const ax=pos[0]+.1*Math.sin(i*3),az=pos[1]+.10*Math.cos(i*4),x=ax+.22*Math.cos(i*2.4),y=.38+.34*rng(i+21);
      stick(g,[ax,.12,az],[x,y,az+.07],.014,beam);ball(g,x,y,az+.07,.038,.037,.037,0xb64c49)}
  }
}
function cookieGeometry(heart){
  const s=new T.Shape();
  if(heart){
    s.moveTo(0,-.44);s.bezierCurveTo(-.12,-.27,-.60,.01,-.49,.26);s.bezierCurveTo(-.38,.56,-.11,.45,0,.25);
    s.bezierCurveTo(.16,.50,.44,.48,.50,.23);s.bezierCurveTo(.57,0,.16,-.28,0,-.44);
  }else for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.221:.51;s[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}
  s.closePath();const geo=new T.ExtrudeGeometry(s,{depth:.075,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.018,bevelThickness:.022});return geo;
}
function villageCraft(yard,scene,rig,rich){
  if(rich)put(scene,"Mill",null,-9.26,0,-5.55);else{
  const mill=group(yard,-9.26,0,-5.55);block(mill,0,.64,-.44,2.13,1.29,1.91,cedar).material=surface('stone');
  block(mill,0,1.60,-.44,2.24,.73,1.93,beam).material=surface('planks');windowBox(mill,-.57,1.53,.55,.57,.64);
  for(const k of [-1,1]){const roof=group(mill,k*.61,2.21,-.43);roof.rotation.z=-k*.45;block(roof,0,0,0,1.44,.14,2.23,cedar);block(roof,0,.092,0,1.47,.095,2.26,snow)}
  }
  const wheel=rig.wheel=group(scene,-9.26,1.04,-4.48);
  for(const z of [-.17,.17]){
    mesh(wheel,new T.TorusGeometry(.85,.068,7,32),paint(cedar),0,0,z);
    mesh(wheel,new T.TorusGeometry(.705,.031,6,30),paint(brass),0,0,z);
  }
  for(let j=0;j<12;j++){const a=j*tau/12,x=Math.cos(a),y=Math.sin(a);
    stick(wheel,[0,0,.04],[x*.80,y*.80,.04],.039,cedar);
    const board=block(wheel,x*.83,y*.83,0,.19,.105,.49,j%2?0x8b6241:0x79553b);board.rotation.z=a;
  }
  ball(wheel,0,0,.20,.13,.13,.09,brass);
  const brook=ball(yard,-9.10,.043,-3.75,1.48,.041,.59,0x78a7b7);brook.rotation.y=-.25;
  for(let i=0;i<13;i++){const a=i*tau/13;ball(yard,-9.10+1.5*Math.cos(a),.074,-3.75+.61*Math.sin(a),.13+.11*rng(i),.087,.14,0xb4becb)}
  sign(group(yard,-9.26,0,-5.55),'SNOWBROOK',0,2.073,.978,1.20,.25);
  const shop=group(yard,9.48,0,-5.64);
  for(const k of [-1,1]){block(shop,k*.94,.86,.13,.071,1.65,.072,green);block(shop,k*.94,.35,.13,.094,.08,.093,brass)}
  for(let i=0;i<11;i++){
    const shade=block(shop,(i-5)*.193,1.81,.12,.195,.072,.94,i%2?ivory:red);shade.rotation.x=.17;
    const flap=ball(shop,(i-5)*.193,1.66,.60,.104,.10,.036,i%2?ivory:red);
  }
  block(shop,0,.58,.12,2.09,.16,.84,cedar);block(shop,0,.34,.50,1.92,.43,.073,green);sign(shop,'CINNAMON',0,.34,.55,1.31,.27);
  const oven=group(shop,-.55,.82,-.02);block(oven,0,0,0,.52,.39,.38,0xb37b60);block(oven,0,.018,.2,.37,.235,.02,0x663c32);block(oven,0,-.072,.215,.32,.045,.025,0xf9a259,true);
  rig.cookieTray=group(scene,9.74,.73,-5.31);block(rig.cookieTray,0,0,0,.81,.052,.49,brass);
  rig.cookies=[];for(let k=0;k<2;k++){const batchOfCookies=group(rig.cookieTray);rig.cookies.push(batchOfCookies);
    for(let i=0;i<3;i++){
      const pastry=group(batchOfCookies,-.23+i*.23,.053,i%2?.08:-.05),base=cookieGeometry(k===1);
      const biscuit=mesh(pastry,base,paint(0xc98242),0,0,0);biscuit.scale.setScalar(.225);biscuit.rotation.x=-1.20;
      const icing=mesh(pastry,base,paint(k?0xf6a8a1:0xffe3ae),0,.020,.012);icing.scale.set(.155,.155,.115);icing.rotation.x=-1.20;
    }
  }
  rig.cookies[1].visible=false;batch(wheel);for(const rack of rig.cookies)batch(rack);
}
function fir(parent,x,z,h,seed){
  const g=group(parent,x,0,z);g.rotation.y=rng(seed)*tau;
  tube(g,0,h*.11,0,h*.033,h*.048,h*.22,cedar,8);
  for(let i=0;i<3;i++)artPlane(g,'spruce',0,h*.50,0,h*(.70+.035*rng(seed+i)),h,i*Math.PI/3);
}
function lantern(g,x,y,z,s=.8,interactive=false){
  const p=group(g,x,y,z);p.scale.setScalar(s);tube(p,0,.05,0,.21,.24,.10,beam,6);
  const lens=block(p,0,.29,0,.27,.43,.24,glass,true);let wick;
  if(interactive){
    lens.material=new T.MeshLambertMaterial({color:0x374c50,emissive:0xffae43,emissiveIntensity:0});
    lens.material.userData.lantern=true;
    wick=block(p,0,.29,.132,.054,.24,.012,0xc48348);
    wick.material=new T.MeshBasicMaterial({color:0x645942});wick.material.userData.lantern=true;
  }
  for(const dx of [-.145,.145])for(const dz of [-.13,.13])block(p,dx,.29,dz,.035,.45,.035,brass);
  tube(p,0,.54,0,.06,.24,.18,green,4).rotation.y=Math.PI/4;ball(p,0,.65,0,.045,.075,.045,brass);
  return {glass:lens.material,wick:wick?.material};
}
const litGlass=new T.Color(0xffc66e),litWick=new T.Color(0xfff6cb);
const shadowMap=cloth(96,96,c=>{const grad=c.createRadialGradient(48,48,2,48,48,48);grad.addColorStop(0,'rgba(48,49,71,.65)');grad.addColorStop(.44,'rgba(50,57,78,.46)');grad.addColorStop(1,'rgba(74,86,105,0)');c.fillStyle=grad;c.fillRect(0,0,96,96)});
const shadowMat=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
function shade(g,x,z,w,d){const p=mesh(g,new T.PlaneGeometry(w,d),shadowMat,x,.045,z);p.rotation.x=-Math.PI/2;return p}
function groundTexture(){
  const tex=cloth(512,512,c=>{
    c.fillStyle='#dce1e5';c.fillRect(0,0,512,512);
    for(let i=0;i<38;i++){
      const x=rng(i+113)*512,y=rng(i+312)*512,rad=23+52*rng(i+19);
      for(const dx of [-512,0,512])for(const dy of [-512,0,512]){c.save();c.translate(x+dx,y+dy);c.rotate(-.27);c.scale(1.9,.37);
        const grad=c.createRadialGradient(0,0,1,0,0,rad);grad.addColorStop(0,i%3?'#afbecd70':'#fff2d8a8');grad.addColorStop(1,'#dce1e500');c.fillStyle=grad;c.fillRect(-rad,-rad,2*rad,2*rad);c.restore()}
    }
    for(let i=0;i<11500;i++){const x=rng(i*2)*512,y=rng(i*2+1)*512;c.fillStyle=i%2?'rgba(255,250,239,.5)':'rgba(111,130,157,.24)';c.fillRect(x,y,1+rng(i+88)*2,.9)}
    for(let i=0;i<104;i++){const x=rng(i+712)*512,y=rng(i+970)*512;c.strokeStyle='rgba(144,162,182,.23)';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4,y+1.8,x+8+rng(i)*9,y+.5);c.stroke()}
  });tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(9,9);return tex;
}
function pondSurface(yard){
  const ice=cloth(512,512,c=>{
    const g=c.createLinearGradient(100,0,300,512);g.addColorStop(0,'#42788a');g.addColorStop(.38,'#8cbbc7');g.addColorStop(.54,'#6399ac');g.addColorStop(.85,'#b0c9ce');g.addColorStop(1,'#789ba7');c.fillStyle=g;c.fillRect(0,0,512,512);
    for(let i=0;i<90;i++){const x=rng(51+i)*512,y=rng(79+i)*512;c.strokeStyle=i%3?'#f5f3df33':'#3c70834d';c.lineWidth=.5+rng(i)*1.65;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+10,y+2,x+22,y-3,x+32+rng(i+213)*50,y-4);c.stroke()}
    for(let i=0;i<1350;i++){c.fillStyle=i%4?'#f9f5df47':'#385e7455';c.fillRect(rng(2*i)*512,rng(2*i+1)*512,rng(i)*2+1,1)}
  });
  const p=mesh(yard,new T.CircleGeometry(1,52),new T.MeshPhongMaterial({map:ice,shininess:48,specular:0xb3d8dc}),2,.181,4.55);
  p.rotation.x=-Math.PI/2;p.scale.set(3.16,2.16,1);
}
function skatingFox(parent){
  const g=group(parent);ball(g,0,.32,0,.20,.26,.30,0xb66d40);ball(g,0,.49,.15,.21,.22,.22,0xcd8552);
  for(const k of [-1,1]){tube(g,k*.135,.70,.12,.006,.107,.23,0x975c46,3);ball(g,k*.12,.49,.32,.034,.035,.022,0x302d33);
    ball(g,k*.11,.43,.30,.115,.079,.095,ivory);block(g,k*.115,.06,.02,.045,.038,.37,slate);ball(g,k*.12,.12,0,.065,.079,.14,0x78534a)}
  ball(g,0,.47,.396,.045,.038,.038,0x2f3339);const tail=ball(g,0,.32,-.34,.115,.12,.28,0xba7446);tail.rotation.x=.30;
  ball(g,0,.38,-.55,.089,.09,.12,ivory);tube(g,0,.38,.045,.199,.19,.087,red);
  const scarf=block(g,-.14,.38,-.16,.10,.045,.38,red);scarf.rotation.x=-.27;return g;
}
function dressFootpaths(yard){
  const grit=cloth(256,64,c=>{
    for(let i=0;i<6400;i++){
      const x=rng(i+570)*256,y=rng(i+960)*64,edge=(1-Math.abs((y-32)/32))**1.3;
      c.fillStyle='rgba(119,104,102,'+(.12*edge*rng(i+26))+')';c.fillRect(x,y,1.5+rng(i+17)*3.5,1+rng(i+210)*2);
    }
  });
  const pathMat=new T.MeshBasicMaterial({map:grit,depthWrite:false,transparent:true,opacity:.84,side:T.DoubleSide});
  for(const way of [[[-7.03,1.52],[-6.8,2.55],[-4.0,3.12],[-1.42,2.32],[1.85,1.97],[4.02,.56]],
                      [[-7.03,1.52],[-8.21,1.17],[-8.78,-.61],[-9.16,-2.23],[-9.75,-3.65]],
                      [[8.31,.1],[8.78,-1.11],[9.02,-2.58],[8.39,-4.72]]]){
    const route=new T.CatmullRomCurve3(way.map(([x,z])=>v(x,0,z)));
    for(let i=0;i<23;i++){
      const f=i/23,p=route.getPoint(f),tan=route.getTangent(f),yaw=Math.atan2(tan.x,tan.z);
      const stride=i%2?.091:-.091;
      const print=ball(yard,p.x+tan.z*stride,.016,p.z-tan.x*stride,.066,.009,.122,0xb3bdc7);print.rotation.y=yaw+(i%2?.11:-.11);
      if(i%2===0){const strip=mesh(yard,new T.PlaneGeometry(.94,1.22),pathMat,p.x,.035,p.z);strip.rotation.order='YXZ';strip.rotation.x=-Math.PI/2;strip.rotation.y=yaw}
    }
  }
  for(let k=0;k<17;k++){
    const f=k/16,x=-9.22+.42*Math.sin(f*4.8),z=-4.04+f*2.94;
    const ripple=ball(yard,x,.014,z,.45+.09*Math.sin(f*6),.030,.30,0x779ea9);
    for(const side of [-1,1]){const sz=.10+.15*rng(k+60+side);
      ball(yard,x+side*(.42+.065*Math.cos(f*13)),.063,z+.09*Math.sin(k),sz,.074,sz*.91,0x9b9ca3);
      ball(yard,x+side*(.42+.065*Math.cos(f*13)),.098,z+.09*Math.sin(k),sz*.92,.055,sz*.85,snow);
    }
  }
  for(const [cx,cz] of [[-7.7,-.22],[-3.12,-.13],[-3.83,2.0],[3.43,.57],[7.74,-4.96],[-10.23,-3.31]]){
    for(let i=0;i<6;i++){const angle=i*2.399,reach=.19+.18*rng(i+48),x=cx+reach*Math.cos(angle),z=cz+reach*Math.sin(angle),y=.24+.30*rng(i+63);
      stick(yard,[cx,.06,cz],[x,y,z],.016,0x705144);
      for(let j=0;j<3;j++)ball(yard,x+.045*Math.cos(j*2.2),y+.034*Math.sin(j*1.9),z+.039*j,.035,.040,.035,0xa84643);
    }
  }
}
function makeLandmarks(village,rig){
  const yard=village.solid;
  if(village.renderer){
    const front=village.homestead=put(village.scene,'HearthHouse',null,-5.1,0,-2.4);
    // The glass sits on the exact aperture used by the opening and the paper pilot.
    const throughGlass=url=>{
      const glass=cloth(640,240,c=>{c.fillStyle='#ffd884';c.fillRect(0,0,640,240)});
      const image=new Image();image.onload=()=>{
        const c=glass.image.getContext('2d'),h=image.width*.375;
        c.drawImage(image,0,(image.height-h)*.48,image.width,h,0,0,640,240);
        c.fillStyle='#ffb54e28';c.fillRect(0,0,640,240);glass.needsUpdate=true
      };image.src=url;
      return glass
    };
    const waiting=throughGlass('./room/workshop.webp'),lit=throughGlass('./room/windowlit.webp');
    const pane=mesh(front,new T.PlaneGeometry(2.964,1.108),new T.MeshBasicMaterial({map:waiting}),.765,1.202,1.76);
    village.windowState=before=>{pane.material.map=before?waiting:lit};
  }else starlingCottage(yard,false);
  villageCraft(yard,village.scene,rig,!!village.renderer);
  if(!village.renderer){
  cottage(yard,8,-7,.90,0xb28363,-.25);cottage(yard,-8.2,-7.4,.77,green,.34);
  cottage(yard,-9.43,-12.15,.66,0x8f665f,-.18);cottage(yard,-11,-1,.64,0x777e7c,.51);
  }
  for(const a of [[-5,-2.4,7.1,5],[-7.1,3.5,2.0,1.4],[3.8,-4.5,4.7,3.5],[-1.45,-6.8,3,2],[1.9,4.3,7.5,5.1]])shade(yard,...a);
  const mail=group(yard,-7.1,0,3.5);
  if(village.renderer)robinPost(mail,village.scene,rig);else{
  tube(mail,0,.64,0,.11,.145,1.26,cedar,10);block(mail,0,1.31,0,1.02,.72,.68,red);
  const roof=tube(mail,0,1.68,0,.38,.38,.99,red,18);roof.rotation.z=Math.PI/2;roof.scale.z=.93;
  ball(mail,0,1.96,0,.55,.09,.35,snow);block(mail,0,1.56,.353,.61,.11,.02,beam);
  sign(mail,'LETTERS',0,1.31,.351,.72,.21,'#8b433c');stick(mail,[.59,1.34,0],[.59,1.94,0],.026,brass);block(mail,.72,1.9,0,.28,.16,.055,red);
  }
  rig.letter=group(village.scene,-7.1,1.65,3.84);block(rig.letter,0,0,0,.55,.33,.026,ivory);
  stick(rig.letter,[-.27,.15,.02],[0,-.01,.02],.010,brass);stick(rig.letter,[0,-.01,.02],[.27,.15,.02],.010,brass);ball(rig.letter,0,-.02,.024,.038,.039,.017,red);
  if(!village.renderer){ball(yard,2,.055,4.55,3.22,.13,2.23,0x78aab6);pondSurface(yard)}
  for(let i=0;i<63;i++){
    const a=tau*(i+.5*rng(i+30))/63;
    if(a>5.44&&a<6.08)continue;
    const x=2+(3.26+rng(i)*.21)*Math.cos(a),z=4.55+(2.25+.16*rng(88+i))*Math.sin(a);
    const size=.26+.37*rng(i+189),rock=rng(i+54)>.62;
    if(rock)ball(yard,x,.038,z,size*.78,.21,size*.76,0x7a787d);
    const mound=ball(yard,x,rock?.177:.039,z,size,.097+rng(i+419)*.081,.30+rng(i+19)*.16,snow);
    mound.rotation.y=-a-1.53;
  }
  if(!village.renderer)for(let i=0;i<13;i++){const a=i*2.37,r=.55+1.3*rng(i+16),x=2+Math.cos(a)*r,z=4.55+Math.sin(a)*r*.72;stick(yard,[x,.19,z],[x+.25+rng(i)*.45,.192,z+.10],.010,0xc1dfe1)}
  rig.fox=village.renderer?littleSkater(village.scene,rig):skatingFox(village.scene);rig.fox.scale.setScalar(village.renderer?1.16:1.33);
  const man=group(yard,-.86,0,4.83);ball(man,0,.42,0,.46,.44,.43,snow);ball(man,0,.98,0,.31,.31,.30,snow);
  for(const k of [-1,1])ball(man,k*.105,1.04,.27,.037,.039,.023,beam);const nose=tube(man,0,.95,.34,.012,.069,.21,0xcb7f47,8);nose.rotation.x=Math.PI/2;
  tube(man,0,1.26,0,.36,.36,.065,green);tube(man,0,1.41,0,.19,.235,.28,green);tube(man,0,1.32,0,.226,.23,.065,red);tube(man,0,.79,0,.29,.30,.11,red);
  const bridge=group(yard,6.1,0,.1);
  if(village.renderer){warmSnowman(man);put(village.scene,"SleighBridge",null,6.1,0,.1)}else
  for(let i=0;i<26;i++){const x=-2.24+i*.18,y=.34+.49*Math.cos(x/2.35*Math.PI/2);block(bridge,x,y,0,.178,.14,1.24,i%2?cedar:0x91664b).rotation.z=Math.atan(-.3275*Math.sin(x/2.35*Math.PI/2))}
  rig.lamps=[];
  const spill=cloth(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#ffda92');g.addColorStop(.35,'#e5a3549c');g.addColorStop(1,'#dc934000');c.fillStyle=g;c.fillRect(0,0,64,64)});
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const x=-2.23+i*.744,y=.34+.49*Math.cos(x/2.35*Math.PI/2);
    if(!village.renderer)block(bridge,x,y+.28,s*.61,.091,.68,.091,green);
    if(!village.renderer&&i<6){const ny=.34+.49*Math.cos((x+.744)/2.35*Math.PI/2);stick(bridge,[x,y+.54,s*.61],[x+.744,ny+.54,s*.61],.050,ivory)}
    if(s===1){
      const lanternHead=lantern(bridge,x,y+.57,.61,.76,true);
      const pool=new T.MeshBasicMaterial({map:spill,color:0xffdaa3,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
      const patch=mesh(bridge,new T.PlaneGeometry(.84,.98),pool,x,y+.091,.18);patch.rotation.x=-Math.PI/2;
      patch.rotation.y=.33*Math.sin(x/2.35*Math.PI/2);lanternHead.pool=pool;lanternHead.level=0;rig.lamps.push(lanternHead);
    }
  }
  const river=[],tris=[];
  for(let i=0;i<=44;i++){
    const [x,z,w]=brookPoint(i/44),k=i*2;
    if(!village.renderer){river.push([x-w,.079,z],[x+w,.079,z]);if(i)tris.push(k-2,k-1,k,k,k-1,k+1)}
    for(const side of [-1,1]){
      const bx=x+side*(w+.111+.12*rng(i+side*32));
      if(((bx-2)/3.26)**2+((z-4.55)/2.32)**2<1||Math.abs(z-.1)<.74)continue;
      const size=.20+.21*rng(840+i+side),h=.137+.11*rng(i+81*side);
      const stone=ball(yard,bx,.064,z,size,h,.35,i%3===1?0x837777:0x656572);
      stone.rotation.y=Math.atan(Math.cos(i/44*3.15)*.83);
      ball(yard,bx+side*.035,.064+h*.76,z,size*.96,h*.55,.35,snow).rotation.y=stone.rotation.y;
      if(i%5===1)for(let j=-1;j<=1;j++)stick(yard,[bx,.17,z],[bx+.08*j,.38+.24*rng(i+j),z+.065*j],.013,0xab8257);
    }
  }
  if(!village.renderer)custom(yard,river,tris,0x83afbd);
  artPlane(yard,'sled',-.18,.38,5.74,1.14,.76,.23);artPlane(yard,'logs',4.70,.38,-3.53,1.18,.76,.3);
  if(village.renderer){
    put(village.scene,'Carillon',null,3.8,0,-4.5);
    rig.bell=put(village.scene,'Chime',null,3.8,3.85,-4.5);
    const platform=put(village.scene,'Observatory',null,-1.45,0,-6.8);
    rig.scope=group(village.scene,-1.45,1.68,-6.8);
    observatory(platform,rig.scope);millWorks(rig.wheel);sugarKitchen(yard);
  }else{
  const tower=group(yard,3.8,0,-4.5);block(tower,0,.21,0,2.31,.43,2.24,0xa0a1a3).material=surface('stone');block(tower,0,1.4,0,1.53,2.08,1.54,green).material=surface('planks');
  for(let k=0;k<4;k++){const face=group(tower);face.rotation.y=k*Math.PI/2;windowBox(face,0,1.25,.78,.55,.83);sign(face,'FROSTBELL',0,2.03,.80,1.12,.23)}
  block(tower,0,2.57,0,1.92,.17,1.90,ivory);
  for(const x of [-.73,.73])for(const z of [-.73,.73]){block(tower,x,3.22,z,.14,1.30,.14,cedar);block(tower,x,3.20,z,.17,.09,.17,brass)}
  tube(tower,0,4.22,0,0,1.64,1.15,slate,4).rotation.y=Math.PI/4;
  tube(tower,0,4.42,0,0,1.53,1.03,snow,4).rotation.y=Math.PI/4;
  stick(tower,[0,4.68,0],[0,5.25,0],.037,brass);ball(tower,0,5.16,0,.118,.118,.118,brass);
  rig.bell=group(village.scene,3.8,3.85,-4.5);
  const bellGeo=new T.LatheGeometry([[.08,0],[.17,-.13],[.22,-.27],[.26,-.48],[.43,-.61],[.45,-.66]].map(([x,y])=>new T.Vector2(x,y)),28);
  mesh(rig.bell,bellGeo,paint(brass),0,0,0);ball(rig.bell,0,-.69,0,.09,.11,.09,beam);
  const platform=group(yard,-1.45,0,-6.8);tube(platform,0,.29,0,1.20,1.30,.55,cedar,12).material=surface('stone');tube(platform,0,.59,0,1.24,1.22,.085,snow,12);
  for(let i=0;i<3;i++){const a=i*tau/3;stick(platform,[0,1.72,0],[Math.cos(a)*.6,.64,Math.sin(a)*.6],.055,brass)}
  rig.scope=group(village.scene,-1.45,1.68,-6.8);
    const scope=tube(rig.scope,0,.22,0,.19,.12,1.31,green,18);scope.rotation.z=-.96;
  ball(rig.scope,.55,.56,0,.13,.16,.14,brass);sign(platform,'STAR CLUB',0,.40,1.18,.97,.25);
  }
  for(const [x,z] of [[-5.7,3.2],[-8.4,1],[4.0,2.4],[7.75,-2.4],[-3.0,-5.4],[1.0,-4.4]]){
    tube(yard,x,.79,z,.055,.09,1.50,green,9);lantern(yard,x,1.53,z,.65);shade(yard,x,z,1,.7);
  }
  const strands=[[[-9.8,2.2],[-7.9,.7],[-6.5,-1.35],[-7.1,-5.1]],[[-3.71,-7.4],[-.6,-8.5],[2,-6.89],[6,-6]]];
  for(const [x,z] of strands.flat()){tube(yard,x,1.63,z,.047,.085,3.26,cedar,8);ball(yard,x,3.30,z,.088,.068,.087,snow)}
  for(const strand of strands)for(let j=1;j<strand.length;j++){
    const [a,b]=[strand[j-1],strand[j]];let p=[a[0],3.23,a[1]];
    for(let i=1;i<=14;i++){const u=i/14,q=[a[0]+(b[0]-a[0])*u,3.23-.59*Math.sin(u*Math.PI),a[1]+(b[1]-a[1])*u];
      stick(yard,p,q,.014,beam);if(i%2){const bulb=ball(yard,q[0],q[1]-.07,q[2],.045,.079,.046,ivory);bulb.material=paint(i%4===1?0xffbd6c:0xffdd9c,true)}p=q}
  }
  for(let i=0;i<24;i++){
    const a=tau*rng(i+513),r=6.5+rng(i+815)*5,x=r*Math.cos(a),z=r*Math.sin(a)-1;
    if(z>3.4&&Math.abs(x)<6)continue;
    ball(yard,x,.012,z,.52+rng(i+9)*.62,.093+rng(i+42)*.1,.30+rng(i+58)*.40,snow);
  }
  for(const [x,z] of [[-4.1,1.7],[-1.9,1.8],[-.25,-2.5],[4.1,1.7]]){const p=group(yard,x,0,z);p.rotation.y=-.18;
    for(const dx of [-.53,0,.53]){block(p,dx,.28,0,.16,.58,.11,green);tube(p,dx,.64,0,0,.14,.18,snow,4).rotation.y=Math.PI/4}block(p,0,.38,0,1.27,.09,.078,ivory)}
  for(let i=0;i<34;i++){const a=i/34*tau,x=Math.cos(a)*(10.8+rng(i)*3),z=Math.sin(a)*(8.7+rng(i+49)*3)-2;
    if(z>3.35||Math.abs(x)>10.2||z< -9.8)continue;
    const height=2.2+rng(i+55)*2.9;
    if(Math.abs(x+9.81)<1.55&&z< -5.96||Math.abs(x+11)<1.536&&z> -4.164&&z<1.875)continue;
    if(village.renderer&&i%2===0)village.grove.push([x,z,height]);
    else fir(yard,x,z,height,i);
    shade(yard,x,z,2.7,2.2)}
  if(village.renderer)for(const tree of [[-8.62,-.56,2.84],[-8.96,-1.21,1.33],[-1.47,-1.16,2.65],[-.68,-1.24,1.26],
    [1.07,-5.66,3.20],[2.30,-6.66,1.91],[5.2,-7.04,3.17],[9.83,-5.68,2.57],[9.8,-2.68,2.11],
    [-4.111,-6.585,2.551],[-5.35,-6.16,1.69],[-9.47,3.91,2.25],[6.24,4.64,1.24],[-3.27,-7.81,3.67]]){
    village.grove.push(tree);shade(yard,tree[0],tree[1],tree[2]*.92,tree[2]*.80);
  }
  
  for(let i=0;i<29;i++){
    const x=-6.1+i*.284,z=1.6+.47*Math.sin(i*.24);
    ball(yard,x,.016,z+(i%2?.092:-.092),.062,.009,.125,0xb3bfcb).rotation.y=1.57-.37*Math.cos(i*.24)+(i%2?.13:-.13);
  }
  dressFootpaths(yard);
  if(village.renderer){
    cullOldTown(yard,weld,glowing);
    for(const k of [rig.scarf,rig.foxHead,rig.foxTail,...rig.skates,...rig.wings])k.userData.pivot=true;
    for(const g of [rig.wheel,rig.fox,rig.robin,rig.letter,rig.scope])gather(g,true);
  }else{
    for(const g of [yard,rig.fox,rig.letter,rig.scope,rig.bell])batch(g)
  }
}
const starPaths=[[[0,0],[.11,.18],[.25,.26],[.42,.20],[.52,.39],[.70,.31],[.61,.12],[.42,.20]],[[0,0],[.80,.31],[.44,-.11],[.28,.04],[0,0],[.80,.31],[.27,.10],[.28,.04]]];
const pickBoxes=[
  [[-7.83,0,2.99],[-6.42,2.28,4.11]], [[-1.16,.02,2.36],[5.24,1.42,6.84]],
  [[3.8,.08,-.62],[8.42,1.89,.92]], [[2.62,.01,-5.68],[4.99,5.21,-3.29]],
  [[-2.77,.03,-8.10],[-.19,2.54,-5.49]], [[-10.53,.02,-6.88],[-8.02,2.69,-3.95]], [[6.88,.02,-7.98],[9.18,3.4,-5.00]], [[-8.15,.02,-4.1],[-2.04,4.36,-.63]]
].map(([a,b])=>new T.Box3(v(...a),v(...b)));
export class SnowVillage{
  constructor(host){
    this.host=host;this.scene=new T.Scene();this.scene.fog=new T.FogExp2(0x627ba5,.0255);
    this.solid=group(this.scene);this.camera=new T.PerspectiveCamera(42,1,.19,680);this.eye=v(10,8.4,19);this.look=v(0,1.55,-1.1);
    this.camera.position.copy(this.eye);this.camera.lookAt(this.look);this.projected=v(0,0,0);this.time=0;
    this.mat=new Image();this.mat.src='./room/alpine-dusk.webp';host.style.setProperty('--mountains','url("'+this.mat.src+'")');
    this.sky=document.createElement('canvas');host.append(this.sky);this.skyInk=this.sky.getContext('2d');
    this.canvas=document.createElement('canvas');host.append(this.canvas);
    try{
      // Keep a stable drawing buffer on WebKit. The used sub-rectangle
      // follows device rotation without ever resizing a live canvas.
      this.fixedSurface=touchDisplay&&/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent);
      this.surface=this.canvas;
      this.renderer=pocket?attachStreet(this):new T.WebGLRenderer({canvas:this.surface,alpha:!touchDisplay,antialias:!touchDisplay,powerPreference:'low-power'});
      this.renderer.setClearColor(0,0);this.renderer.outputColorSpace=T.SRGBColorSpace;
      this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
    }catch{this.canvas.remove();this.canvas=document.createElement('canvas');host.append(this.canvas);this.fallback=this.canvas.getContext('2d')}
    this.scene.add(new T.HemisphereLight(0xb0ceff,0xcba0b1,1.27));const sun=new T.DirectionalLight(0xffd5a0,1.57);sun.position.set(-24,35,16);this.scene.add(sun);
    this.winterSun=sun;sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-35,right:35,top:36,bottom:-36,near:.2,far:88});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.setScalar(pocket?1024:2048);sun.shadow.bias=-.00022;sun.shadow.normalBias=.026;
    const blue=new T.DirectionalLight(0x92c8ff,1.48);blue.position.set(5,5,-11);this.scene.add(blue);
    const fade=cloth(256,256,c=>{const g=c.createRadialGradient(128,128,80,128,128,126);g.addColorStop(0,'white');g.addColorStop(1,'black');c.fillStyle=g;c.fillRect(0,0,256,256)});
    this.grove=[];
    if(this.renderer){
      this.floor=makeSnowfield(touchDisplay?null:groundTexture(),fade);this.scene.add(this.floor);
      for(const [x,y,z,p,d] of [[-7.38,1.45,.13,3.5,4.1],[-4.32,1.39,-.18,3.1,3.9],[8,1.34,-4.75,3.2,3.5],[6.1,1.99,.55,0,4.86]]){
        const light=new T.PointLight(0xffae53,p,d,1.72);light.position.set(x,y,z);this.scene.add(light);
        if(!p)this.bridgeLight=light;
      }
    }
    this.rig={};makeLandmarks(this,this.rig);
    if(this.renderer){this.lake=new SkatingLake(this);this.flurries=floatingSnow(this.scene)}
    this.events=new Map();this.positions=new Map();
    this.fx=document.createElement('canvas');this.fx.className='yard-weather';host.append(this.fx);this.ink=this.fx.getContext('2d');
    this.solid.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
    this.glows=[];this.addLights();this.giftRoot=group(this.scene);this.overview(true);
    if(this.renderer){this.town=new Frostbell(this);plantGrove(this.scene,[...this.grove,...this.town.grove],this.town.forest);this.polish=landscapeFinish(this)}
  }
  overview(snap=false){this.focus=null;this.eye.set(6.2,10.5,12.1);this.look.set(-.3,1.43,-1.2);if(snap){this.camera.position.copy(this.eye);this.camera.lookAt(this.look);this.target=this.look.clone()}}
  addLights(){
    const glow=cloth(96,96,c=>{const g=c.createRadialGradient(48,48,0,48,48,47);g.addColorStop(0,'rgba(255,225,168,.94)');g.addColorStop(.12,'rgba(255,208,124,.70)');g.addColorStop(.44,'rgba(255,158,65,.19)');g.addColorStop(1,'rgba(253,150,55,0)');c.fillStyle=g;c.fillRect(0,0,96,96)});
    const light=new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const poolMat=new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.49});
    for(const [x,y,z,r] of [[-7.59,1.39,-.40,.85],[-4.38,1.50,-.53,.58],[-6.18,2.82,-.73,.83],[-3.86,2.82,-.73,.83],[-5.7,1.81,3.2,.72],[-8.4,1.8,1,.75],[4,1.8,2.4,.70],[7.75,1.8,-2.4,.70],[-3,1.8,-5.4,.72],[1,1.8,-4.4,.72],[3.8,1.2,-3.64,1.02],[8,1.2,-5.85,1.2]]){
      const s=new T.Sprite(light);s.position.set(x,y,z+.08);s.scale.set(r,r,1);this.scene.add(s);this.glows.push(s);
      const p=mesh(this.scene,new T.PlaneGeometry(r*3,r*2.7),poolMat,x,.073,z+.40);p.rotation.x=-Math.PI/2;
    }
  }
  approach(u){
    const p=cottageWindow;
    if(!this.dolly){
      this.dolly=new T.CatmullRomCurve3([[8.4,8.0,17.2],[3.3,5.9,12.6],[-2.25,3.77,7.05],
        [p.x-.44,2.13,3.22],[p.x-.035,p.y+.040,.74],[p.x,p.y,p.z+.34]].map(a=>v(...a)),false,'centripetal');
      this.dollyAim=new T.CatmullRomCurve3([[-.53,1.29,-1.5],[-2.25,1.46,-1.43],[-4.0,1.34,-1.0],
        [p.x,p.y+.035,p.z],[p.x,p.y,p.z],[p.x,p.y,p.z]].map(a=>v(...a)),false,'centripetal');
    }
    const a=Math.max(0,Math.min(1,u));return {eye:this.dolly.getPoint(a),look:this.dollyAim.getPoint(a),snap:true};
  }
  frameStop(s){this.focus=s.id;this.eye.set(...s.eye);this.look.set(...s.look)}
  act(id,variant=0){
    if(id==='mill')this.millSpeed=variant?1.35:.43;
    this.events.set(id,{at:this.time,variant});if(id==='stars')this.rig.scope.rotation.y=variant?.65:-.21}
  project(x,y,z){
    const p=this.projected.set(x,y,z).project(this.camera);
    return {x:(p.x*.5+.5)*this.w,y:(.5-p.y*.5)*this.h,visible:p.z>-.99&&p.z<1&&Math.abs(p.x)<1.06&&Math.abs(p.y)<1.08};
  }
  objectAt(x,y){
    if(!this.w)return null;if(!this.picker)this.picker=new T.Raycaster();
    this.picker.setFromCamera(new T.Vector2(x/this.w*2-1,1-y/this.h*2),this.camera);
    let best=Infinity,hit=null;const where=new T.Vector3();
    pickBoxes.forEach((box,i)=>{if(!this.picker.ray.intersectBox(box,where))return;
      const distance=this.camera.position.distanceToSquared(where);if(distance<best){best=distance;hit=i}});
    return hit;
  }
  place(entries,slots,images){
    for(const g of this.giftRoot.children){g.traverse(o=>{if(o.isSprite){o.material.map?.dispose();o.material.dispose()}})}this.giftRoot.clear();
    this.placed=[];
    for(const [i,slot] of entries){
      const [x,y,z]=slots[slot].point;this.placed.push({i,x,y,z,image:images[i]});const g=group(this.giftRoot,x,y,z);
      shade(g,0,0,.9,.62);tube(g,0,.085,0,.39,.43,.14,cedar,14);tube(g,0,.165,0,.39,.39,.04,brass,14);
      const im=images[i],load=()=>{
        if(!g.parent)return;const tex=new T.Texture(im);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
        const item=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,alphaTest:.08,depthWrite:false}));const ratio=im.width/im.height;
        item.scale.set(.94*Math.min(1,ratio),.94*Math.min(1,1/ratio),1);item.center.set(.5,0);item.position.y=.18;g.add(item);
      };if(im.complete&&im.naturalWidth)load();else im.addEventListener('load',load,{once:true});
    }
  }
  render(dt,t,cameraPose){
    this.windowState?.(cameraPose?.beforeFir);
    this.time=t;const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;
    if(this.renderer&&touchDisplay&&!this.smooth&&!this.sharp&&this.explorer?.active&&dt>0&&dt<.21){
      // Resolve at native resolution after the first traversal through shader compilation.
      this.ramp=(this.ramp||0)+dt;
      const prev=this.worldScale??1;
      const avg=this.averageStep=(this.averageStep||.031)*.902+dt*.098;
      this.pressure=clamp((this.pressure||0)+(avg>(this.fixedSurface?.048:.038)?1:avg<.028?-.78:-.197),-205,72);
      if(this.ramp>5&&this.pressure>54&&prev>.779&&devicePixelRatio>1.05)this.worldScale=Math.max(.779,prev-.111);
      else if(this.pressure<-123&&prev<1)this.worldScale=Math.min(1,prev+.111);
      if((this.worldScale??1)!==prev){this.pressure=0;this.averageStep=.031;this.w=0}
    }
    const economy=!!this.smooth||(touchDisplay&&(this.worldScale??1)<.99);
    if(economy!==this.economy){
      this.economy=economy;this.host.classList.toggle('lightSnow',economy);
      }
    this.town?.fall?.setDrawRange(0,!picture.snow?0:economy?670:picture.level===3?2500:1700);
    if(this.renderer){
      const sm=this.renderer.shadowMap,shadow=this.winterSun.shadow;
      const size=Math.min(this.renderer.capabilities.maxTextureSize,touchDisplay?1024:picture.level===3?4096:picture.level===2?3072:2048);
      if(sm.enabled!==picture.shadow){sm.enabled=picture.shadow;sm.needsUpdate=true}
      if(shadow.mapSize.x!==size){
        shadow.map?.dispose();shadow.map=null;shadow.mapSize.setScalar(size);sm.needsUpdate=true
      }
    }
    if(this.w!==w||this.h!==h){
      if(this.wasFramed)this.bridge?.();this.wasFramed=true;this.w=w;this.h=h;const d=Math.min(Math.max(devicePixelRatio||1,touchDisplay?1:(this.cinema?2:this.sharp?1.79:1.35)),touchDisplay?(this.sharp?1.57:1.24):2,(touchDisplay?(this.sharp?1792:1408):(this.cinema?4096:this.sharp?3584:2740))/Math.max(w,h))*(this.worldScale||1);
      if(this.fixedSurface&&this.renderer){
        const r=this.renderer;
        if(!this.extent){
          this.extent=Math.ceil(Math.min(Math.max(w,h)*Math.min(this.sharp?1.57:1.24,devicePixelRatio||1),this.sharp?1792:1408));
          r.setDrawingBufferSize(this.extent,this.extent,1);
          Object.assign(this.canvas.style,{top:'auto',bottom:'0',left:'0',right:'auto'});
          this.host.style.overflow='hidden'
        }
        const factor=Math.min(this.extent/Math.max(w,h),d);
        const vw=Math.round(w*factor),vh=Math.round(h*factor);
        r.setViewport(0,0,vw,vh);r.setScissor(0,0,vw,vh);r.setScissorTest(true);
        this.canvas.style.width=(w*this.extent/vw)+'px';this.canvas.style.height=(h*this.extent/vh)+'px';
        this.visibleHeight=vh
      }else if(this.renderer){if(pocket)sizeFrame(this.renderer,w,h,d,this.sharp?1792:1408);else this.renderer.setDrawingBufferSize(w,h,d)}else{this.canvas.width=w;this.canvas.height=h}
      const scaleFX=touchDisplay?Math.min(.71,d):d;
      if(this.fx.width!==Math.round(w*scaleFX)||this.fx.height!==Math.round(h*scaleFX)){this.fx.width=Math.round(w*scaleFX);this.fx.height=Math.round(h*scaleFX)}this.ink.setTransform(scaleFX,0,0,scaleFX,0,0);
      if(this.sky.width!==w||this.sky.height!==h){this.sky.width=w;this.sky.height=h;this.previousSky=null}this.lastFlake=-5;
      setLens(this.camera,w/h);
    }
    const ratio=w/h,portrait=ratio<1.08,blend=1-Math.exp(-dt*3.5);
    const eye=cameraPose?.eye||this.eye;let aim=cameraPose?.look||this.look;
    this.dollyScale=.432/aperture(ratio);const desired=eye.clone().sub(aim).multiplyScalar(this.dollyScale).add(aim);if(portrait&&!cameraPose&&!this.focus){desired.sub(aim).multiplyScalar(1.20/Math.max(.42,ratio)).add(aim)}
    if(!cameraPose&&this.focus==='lamps'&&ratio<.95){
      // Keep both ends in frame even on a narrow phone. Fit the actual span to the horizontal lens.
      aim=v(6.1,1.18,.53);
      const direction=v(.39,.58,.72).normalize(),side=direction.z/Math.hypot(direction.x,direction.z);
      const tanH=Math.tan(this.camera.fov*Math.PI/360)*ratio;
      const distance=Math.max(7.0,2.54*side/(tanH*.87)+2.55*direction.x);
      desired.copy(aim).addScaledVector(direction,distance);
    }
    if(cameraPose?.snap){this.camera.position.copy(desired);this.target.copy(aim)}
    else{this.camera.position.lerp(desired,blend);this.target.lerp(aim,blend)}
    const walker=this.explorer;
    if(walker?.active&&walker.mode==='walk'&&!walker.ride&&cameraPose&&!cameraPose.festival){
      walker.paths.protect(walker,this.camera.position,this.target,Math.min(.12,dt))
    }else if(walker?.paths)walker.paths.clearance=null;
    this.camera.lookAt(this.target);this.camera.updateMatrixWorld(true);
    // Retain the village's atmospheric depth when a portrait lens pulls backwards.
    this.scene.fog.density=.0156*Math.min(1,22/Math.max(1,this.camera.position.distanceTo(this.target)));
    const yaw=Math.atan2(this.target.x-this.camera.position.x,this.camera.position.z-this.target.z);
    this.camera.userData.air=!!cameraPose?.p;this.paintSky(yaw);this.town?.animate(dt,t,this.explorer);
    const elapsed=id=>t-(this.events.get(id)?.at??-1000),r=this.rig;
    const mail=elapsed('mail'),lift=mail<4?Math.sin(Math.PI*clamp(mail/4,0,1)):0;r.letter.visible=lift>.015;
    const toSanta=this.events.get('mail')?.variant===1;
    r.letter.position.set(-7.1+lift*(toSanta?-1.07:1.24),1.65+lift*(toSanta?2.55:1.42),3.84+lift*(toSanta?.36:-.75));r.letter.rotation.set(-.1,Math.sin(mail*2)*lift*.55,(toSanta?-.25:.25)*lift);
    const pond=elapsed('pond'),f=pond<13?pond*.85:0,variant=this.events.get('pond')?.variant;
    const ax=pond<13?Math.sin(f)*1.53:0,bz=pond<13?(variant?Math.sin(2*f):Math.cos(f)-1)*.69:0;
    r.fox.position.set(2+ax,(this.renderer?.136:.19)+(pond<13?Math.sin(f*2)**2*.05:0),4.75+bz);
    r.fox.rotation.y=pond<13?Math.atan2(1.53*Math.cos(f),(variant?1.38*Math.cos(2*f):-.69*Math.sin(f))):.35;
    if(this.renderer){
      const skating=pond<13?1:0,motion=f*4.2;
      r.fox.rotation.z=.12*Math.cos(f*2)*skating;
      r.foxTail.rotation.y=.28*Math.sin(1.8*t)+.26*Math.sin(motion)*skating;
      r.scarf.rotation.y=.19*Math.sin(4.1*t)+.29*skating;
      r.foxHead.rotation.y=.13*Math.sin(t*1.37)-.18*skating;
      r.foxHead.rotation.x=.026*Math.cos(t*2.22)-.092;
      for(const [i,leg] of r.skates.entries())leg.rotation.x=skating*(.02+.44*Math.max(0,Math.sin(motion+i*Math.PI)));
      r.robin.position.y=2.11+.031*Math.max(0,Math.sin(t*3.21))+lift*.96;r.robin.position.x=-7.1-.36*lift;
      r.robin.rotation.y=.61+.18*Math.sin(t*1.73)+.83*lift;
      r.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.12+lift*(1.07+.59*Math.sin(t*21))));
    }
    const bells=elapsed('bells'),count=this.events.get('bells')?.variant?3:2;
    r.bell.rotation.z=bells<count*.54+1.6?Math.sin(bells*11)*.48*Math.exp(-Math.max(0,bells-(count-1)*.54)*2.7):0;
    const lamps=this.events.get('lamps'),lightAge=elapsed('lamps');
    r.lamps.forEach((lamp,i)=>{
      const step=lamps?.variant?6-i:i,level=lamps?clamp((lightAge-step*.36)/.20,0,1):0;
      if(lamp.level===level)return;lamp.level=level;
      lamp.glass.color.setHex(0x33494c).lerp(litGlass,level);lamp.glass.emissiveIntensity=level*.87;
      lamp.wick.color.setHex(0x665840).lerp(litWick,level);lamp.pool.opacity=level*.84;
    });
    r.wheel.rotation.z-=(this.millSpeed??.22)*Math.min(.15,Math.max(0,t-(this.motionTime??t)));
    this.motionTime=t;
    const bake=elapsed('bakery'),serve=bake<4.8?Math.sin(Math.PI*clamp(bake/4.8,0,1)):0;
    r.cookieTray.position.set(8.26,.73+serve*.20,-5.40+serve*.43);r.cookieTray.rotation.x=serve*.40;
    const heart=this.events.get('bakery')?.variant===1;r.cookies[0].visible=!heart;r.cookies[1].visible=heart;
    if(this.renderer){
      if(this.renderer.shadowMap.autoUpdate&&[...artwork.values()].every(m=>m.map.image?.complete)){
        this.renderer.shadowMap.autoUpdate=false;this.renderer.shadowMap.needsUpdate=true;
      }
      if(this.homestead){
        const a=this.explorer,f=a?.active&&a.mode==='walk'&&!a.ride&&a.z< -3.3&&a.x>-3.283&&a.x<.12&&a.z>-8.1&&Math.cos(a.pilot.yaw)>.53;
        const ux=this.camera.position.x-(a?.x||0),uz=this.camera.position.z-(a?.z||0);
        const dist=Math.max(.01,Math.hypot(ux,uz));
        const hx=-5.1-(a?.x||0),hz=-2.4-(a?.z||0),along=(hx*ux+hz*uz)/dist;
        const hides=a?.active&&a.mode==='walk'&&!a.ride&&along>.671&&along<dist+1.79&&Math.abs(hx*uz-hz*ux)<dist*(3.136+(this.homestead.visible?0:.311));
        this.homestead.visible=!f&&!hides
      }
      if(touchDisplay)this.explorer?.snowTrail(this.scene);
      this.polish?.();this.bridgeLight.intensity=r.lamps.reduce((n,l)=>n+l.level,0)*.59;
      this.flurries.position.set(this.camera.position.x*.73,0,this.camera.position.z*.73);
      this.flurries.material.uniforms.second.value=t;this.flurries.visible=false;this.lake.render(t);this.flurries.visible=picture.snow;
      this.flurries.geometry.setDrawRange(0,economy?670:picture.level===3?2360:picture.level===2?1980:1580);
      this.outside=true;this.premiere=!touchDisplay;this.tablet=touchDisplay;
      frameWalk(this,walker?.active&&walker.mode==='walk'&&!walker.ride&&!cameraPose?.festival);
      try{showRoom(this,this.renderer,this.camera,this.worldScale||1)}finally{resetSight()}
      if(this.paper){
        const layer=this.surface,cv=this.canvas;
        if(cv.width!==layer.width||cv.height!==layer.height){cv.width=layer.width;cv.height=layer.height}
        this.paper.drawImage(layer,0,0)
      }

    }else this.drawFallback();
    // Snow, chimney vapour, path chevrons and lamps already have a 3D pass.
    // Composite the transparent interaction canvas only while a cue needs it.
    const walk=this.explorer;
    const overlay=!touchDisplay||!this.renderer||!walk?.active||walk.path?.length||walk.flash?.length||
      elapsed('pond')<13||elapsed('stars')<8||elapsed('mill')<8||elapsed('bakery')<5||elapsed('bells')<2.6;
    if(!!overlay!==this.weatherOn){this.fx.style.display=overlay?'block':'none';this.weatherOn=!!overlay}
    if(overlay){this.weather(t,elapsed);walk?.weather(this.ink,t)}
  }
  paintSky(yaw){
    const w=this.w,h=this.h,c=this.skyInk,im=this.mat;if(!im.naturalWidth)return;
    const dx=this.target.x-this.camera.position.x,dz=this.target.z-this.camera.position.z;
    const focal=.5*h/Math.tan(this.camera.fov*Math.PI/360);
    const horizon=h*.5+(this.target.y-this.camera.position.y)/Math.max(.2,Math.hypot(dx,dz))*focal;
    const last=this.previousSky;
    if(last&&Math.abs(yaw-last.yaw)<.00082&&Math.abs(horizon-last.h)<.55)return;
    this.previousSky={yaw,h:horizon};
    const iw=Math.max(w*1.22,h*2),ih=iw*.67,top=horizon-ih*.48;
    this.fableSky??=velvetSky(touchDisplay?1792:2560,touchDisplay?1201:1715);
    // On a tablet, pan a single resident sky texture. Copying a canvas-sized
    // panorama into the compositor on every change of heading is expensive.
    if(touchDisplay&&this.renderer){
      if(!this.dusk){
        const surface=this.fableSky;
        const map=this.dusk=new T.CanvasTexture(surface);
        map.wrapS=T.MirroredRepeatWrapping;map.colorSpace=T.SRGBColorSpace;
        this.sky.style.display='none';
        this.scene.background=map
      }
      this.dusk.repeat.set(w/iw,h/ih);
      this.dusk.offset.set(.19+yaw/Math.PI,1+(top-h)/ih);
      return
    }
    if(horizon<-h*.36){
      const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#647899');sky.addColorStop(1,'#a1afbf');c.fillStyle=sky;c.fillRect(0,0,w,h);return
    }
    const offset=((yaw/(2*Math.PI)*iw*2.4+iw*.19)%(iw*2)+iw*2)%(iw*2);
    const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#162c4a');bg.addColorStop(.65,'#6c819e');bg.addColorStop(1,'#b1bac6');c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let k=-1;k<=3;k++){const x=k*iw-offset;if(x> w||x+iw<0)continue;c.save();c.translate(x+(k%2?iw:0),top);if(k%2)c.scale(-1,1);c.drawImage(this.fableSky,-.52,0,iw+1.04,ih);c.restore()}
    if(top>-.1*h){
      const edge=Math.max(.1,top+.17*h),a=c.createLinearGradient(0,Math.max(0,top),0,edge);
      a.addColorStop(0,'#172848');a.addColorStop(1,'#17284800');c.fillStyle=a;c.fillRect(0,0,w,edge)
    }
    if(top+ih<h){const base=top+ih,fade=c.createLinearGradient(0,base-.18*h,0,base+.15*h);fade.addColorStop(0,'#8996ab00');fade.addColorStop(.53,'#8996ab');fade.addColorStop(1,'#a0aabb');c.fillStyle=fade;c.fillRect(0,base-.18*h,w,h)}
    const tint=c.createLinearGradient(0,0,0,h);tint.addColorStop(0,'#161a5869');tint.addColorStop(.48,'#62436c29');tint.addColorStop(1,'#4f628b53');
    c.fillStyle=tint;c.fillRect(0,0,w,h);
  }
  drawFallback(){
    // Render the very same solid geometry with painter's ordering when WebGL is unavailable.
    const c=this.fallback;c.clearRect(0,0,this.w,this.h);this.scene.updateMatrixWorld(true);
    const vp=new T.Matrix4().multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse),local=new T.Matrix4(),p=v(0,0,0),faces=[];
    const h=this.h,w=this.w;const dir=this.target.clone().sub(this.camera.position);dir.y=0;dir.normalize().multiplyScalar(29).add(this.camera.position);
    const far=this.project(dir.x,0,dir.z),boundary=clamp(far.y,0,h);
    const grade=c.createLinearGradient(0,boundary,0,h+1);grade.addColorStop(0,'#b3c0ce00');grade.addColorStop(.16,'#b8c4cc');grade.addColorStop(1,'#ced8de');
    c.fillStyle=grade;c.fillRect(0,boundary,w,h);
    this.scene.traverseVisible(o=>{
      if(!o.isMesh||o.material.transparent||!o.material.color||o.geometry.type==='CircleGeometry')return;
      const geo=o.geometry,pos=geo.attributes.position,idx=geo.index,n=idx?idx.count:pos.count;
      if(!o.userData.swatch||o.material.userData.lantern){const base=o.material.color.clone().convertLinearToSRGB();o.userData.swatch=[base.r*255,base.g*255,base.b*255]}
      const color=o.userData.swatch,normal=geo.attributes.normal;
      local.multiplyMatrices(vp,o.matrixWorld);
      const pts=[],tn=new T.Matrix3().getNormalMatrix(o.matrixWorld),nn=v(0,0,0);
      for(let i=0;i<pos.count;i++){p.fromBufferAttribute(pos,i).applyMatrix4(local);pts.push([(p.x*.5+.5)*w,(.5-p.y*.5)*h,p.z])}
      for(let j=0;j<n;j+=3){const id=idx?idx.getX(j):j,a=pts[id],b=pts[idx?idx.getX(j+1):j+1],d=pts[idx?idx.getX(j+2):j+2];
        if(a[2]<0||b[2]<0||d[2]<0||a[2]>1||b[2]>1||d[2]>1)continue;
        if(Math.max(a[0],b[0],d[0])<0||Math.min(a[0],b[0],d[0])>w||Math.max(a[1],b[1],d[1])<0||Math.min(a[1],b[1],d[1])>h)continue;
        if(Math.abs((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]))<1)continue;
        nn.fromBufferAttribute(normal,id).applyNormalMatrix(tn);const shade=.78+.22*Math.max(0,-nn.x*.5+nn.y*.78+nn.z*.35);
        const uv=geo.attributes.uv,img=o.material.map?.image,bi=idx?idx.getX(j+1):j+1,di=idx?idx.getX(j+2):j+2;
        const texture=img?.width&&uv?[img,[id,bi,di].map(k=>[uv.getX(k)*img.width,(1-uv.getY(k))*img.height])]:null;
        faces.push([a,b,d,(a[2]+b[2]+d[2])/3,'rgb('+color.map(q=>Math.round(q*shade)).join(',')+')',texture]);
      }
    });
    faces.sort((a,b)=>b[3]-a[3]);for(const [a,b,d,,color,tex] of faces){
      c.fillStyle=color;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath();
      if(!tex){c.fill();continue}
      const [im,[p,q,r]]=tex,u=q[0]-p[0],vv=q[1]-p[1],s=r[0]-p[0],tt=r[1]-p[1],det=u*tt-s*vv;if(Math.abs(det)<.01){c.fill();continue}
      const ax=((b[0]-a[0])*tt-(d[0]-a[0])*vv)/det,ay=((b[1]-a[1])*tt-(d[1]-a[1])*vv)/det;
      const bx=((d[0]-a[0])*u-(b[0]-a[0])*s)/det,by=((d[1]-a[1])*u-(b[1]-a[1])*s)/det;
      c.save();c.clip();c.transform(ax,ay,bx,by,a[0]-ax*p[0]-bx*p[1],a[1]-ay*p[0]-by*p[1]);c.drawImage(im,0,0);c.restore();
    }
    if(this.focus==='lamps'){
      this.rig.lamps.forEach((l,i)=>{
        if(l.level<.005)return;
        const dx=-2.23+i*.744,x=6.1+dx,deck=.34+.49*Math.cos(dx/2.35*Math.PI/2),y=deck+.57+.29*.76;
        const paintFace=(corners,color)=>{
          const p=corners.map(a=>this.project(...a));if(!p.some(a=>a.visible))return;
          c.beginPath();p.forEach((q,n)=>c[n?'lineTo':'moveTo'](q.x,q.y));c.closePath();c.fillStyle=color;c.fill();
        };
        c.save();c.globalAlpha=l.level*.62;
        paintFace([[x-.085,y+.147,.807],[x+.085,y+.147,.807],[x+.085,y-.147,.807],[x-.085,y-.147,.807]],'#ffd185');
        c.globalAlpha=l.level*.87;
        paintFace([[x-.013,y+.086,.814],[x+.014,y+.086,.814],[x+.022,y-.095,.814],[x-.021,y-.095,.814]],'#fff6c6');
        c.restore();
      });
    }
    for(const item of this.placed||[]){const p=this.project(item.x,item.y+.18,item.z),q=this.project(item.x,item.y+1.1,item.z),s=p.y-q.y;if(p.visible&&s>0&&item.image.naturalWidth)c.drawImage(item.image,p.x-s/2,q.y,s,s)}
  }
  weather(t,elapsed){
    const c=this.ink,w=this.w,h=this.h;c.clearRect(0,0,w,h);
    for(const [cx,cy,cz] of [[-2.95,4.41,-2.73],[8.8,3.4,-7.6],[-7.77,3.0,-7.97]]){
      for(let i=0;i<9;i++){const u=(i/9+t*.105)%1,p=this.project(cx+.61*u+Math.sin(u*7+t*.3)*u*.23,cy+1.85*u,cz);if(!p.visible)continue;
        const q=this.project(cx,cy+.32,cz),base=this.project(cx,cy,cz),size=Math.min(90,Math.max(1,Math.abs(q.y-base.y)))*(.24+1.45*u);
        const halo=c.createRadialGradient(p.x,p.y,0,p.x,p.y,size);halo.addColorStop(0,'rgba(224,214,210,'+(.18*(1-u))+')');halo.addColorStop(1,'#dfd1cb00');c.fillStyle=halo;c.fillRect(p.x-size,p.y-size,size*2,size*2)}
    }
    const skating=elapsed('pond');if(skating<13){
      const variant=this.events.get('pond').variant;c.save();c.strokeStyle='#f0eedacc';c.lineWidth=1.35;c.beginPath();
      for(let i=0;i<=46;i++){const f=Math.max(0,skating-2.7+i/46*2.7)*.85,z=4.75+(variant?Math.sin(2*f):Math.cos(f)-1)*.69;
        const p=this.project(2+Math.sin(f)*1.53,this.renderer?.141:.19,z);c[i?'lineTo':'moveTo'](p.x,p.y)}c.stroke();c.restore();
    }
    for(let i=0;i<(this.renderer?22:80);i++){const z=rng(i+19),x=((rng(i+420)+.024*Math.sin(i+t*.27)+t*(.002+.003*z))%1+1)%1*w;
      const y=((rng(i+191)+t*(.019+.038*z))%1)*h;c.fillStyle='rgba(255,250,235,'+(.22+.49*z)+')';c.beginPath();c.arc(x,y,.55+1.17*z,0,tau);c.fill()}
    const points=(coords,alpha=1)=>{
      c.save();c.globalAlpha=alpha;c.strokeStyle='#ffdf99';c.lineWidth=1.4;c.shadowColor='#ffe0a0';c.shadowBlur=7;c.beginPath();
      coords.forEach(([x,y,z],i)=>{const p=this.project(x,y,z);c[i?'lineTo':'moveTo'](p.x,p.y)});c.stroke();
      for(const a of coords){const p=this.project(...a);c.fillStyle='#fff5d3';c.beginPath();c.arc(p.x,p.y,2.4,0,tau);c.fill()}c.restore();
    };
    const s=elapsed('stars');if(s>=0&&s<8){const path=starPaths[this.events.get('stars').variant?1:0],n=Math.min(path.length,1+Math.floor(s*4.3));
      points(path.slice(0,n).map(([x,y])=>[-3.1+x*4,3.5+y*3.7,-7.2]),Math.min(1,s*3,8-s))}
    if(elapsed('mill')<8){
      const fast=this.events.get('mill').variant?1.6:1;
      c.save();c.strokeStyle='#d7f2ed';c.lineWidth=1.1;
      for(let i=0;i<15;i++){const u=(t*fast*.91+i*.618)%1,near=this.project(-9.20+.14*Math.sin(i*4)+.33*u,.19+.30*Math.sin(u*Math.PI),-4.23+.42*u);
        if(!near.visible)continue;c.globalAlpha=.68*(1-u);c.beginPath();c.moveTo(near.x,near.y);c.lineTo(near.x+1.5,near.y+2.4);c.stroke()}
      c.restore();
    }
    if(elapsed('bakery')<5){
      c.save();c.lineWidth=1.35;c.strokeStyle='#fff1d6';
      for(let j=0;j<3;j++){c.beginPath();const offset=.15*j;
        for(let i=0;i<17;i++){const u=i/16,p=this.project((8.02+j*.24)+.052*Math.sin(t*2+u*7+j),.77+u*.58,-5.22+offset);
          if(!p.visible)continue;c[i?'lineTo':'moveTo'](p.x,p.y)}c.globalAlpha=.40*Math.min(1,elapsed('bakery')*2,5-elapsed('bakery'));c.stroke()}
      c.restore();
    }
    const bell=elapsed('bells');if(bell<2.6){const p=this.project(3.8,3.3,-4.5);if(p.visible)for(let i=0;i<(this.events.get('bells').variant?3:2);i++){
      const u=bell-i*.54;if(u<0||u>1.25)continue;c.strokeStyle='rgba(255,225,174,'+(.60*(1-u/1.25))+')';c.beginPath();c.ellipse(p.x,p.y,5+u*45,3+u*17,-.12,0,tau);c.stroke()}}
  }
}


// Alternating cedar scales follow the pitched roof, with a raised nose on each course.
function cedarTiles(roof,side){
  const rows=10,pitch=2.72/rows;
  for(let row=0;row<rows;row++){
    const offset=(row%2)*.5;
    for(let i=0;i<25;i++){
      const left=Math.max(-3.19,-3.19+(i-offset)*.265),right=Math.min(3.19,left+(i===0&&offset?.13:.265));
      if(left>=right-.014)continue;
      const x=.5*(left+right),w=(right-left)*.492,z=(row-5)*pitch;
      const p=[],ix=[],seed=i+row*32;
      for(let j=0;j<=2;j++)for(let k=0;k<=4;k++){
        const u=k*.5-1,f=j*.5,arch=1-u*u;
        p.push([x+u*w,.082+.010*arch+f*(.022+.006*rng(seed)),side*(z+f*(pitch+.034*arch+.007*rng(1+seed)))]);
        if(j&&k){const n=j*5+k;ix.push(n-6,n-5,n,n-6,n,n-1)}
      }
      for(let k=0;k<5;k++){const [px,py,pz]=p[10+k];p.push([px,py-.030,pz-.003*side]);if(k)ix.push(9+k,10+k,15+k,9+k,15+k,14+k)}
      custom(roof,p,ix,[0x874339,0x843a35,0x943f36,0x9f5041,0x853b3e][Math.floor(rng(seed)*5)]);
    }
  }
}
function snowDrift(roof,side){
  const p=[],ix=[],N=120;
  for(let i=0;i<=N;i++){
    const t=i/N,x=(t-.5)*6.49;
    const depth=.39+.087*Math.cos(t*13)+.103*Math.sin(t*30+.8)+.046*Math.cos(t*67)+.026*Math.sin(t*141);
    const wave=.028*Math.sin(t*26)+.012*Math.cos(t*41)+.006*rng(i);
    const path=[[1.37-depth,.097],[1.38-depth*.62,.156+wave],[1.30,.184+wave],[1.397,.159+wave],[1.434,.111+wave],[1.415,.058+wave],[1.359,.047+wave]];
    for(let j=0;j<path.length;j++){
      const [z,y]=path[j];p.push([x,y,side*z]);
      if(i&&j){const n=p.length-1;ix.push(n-8,n-1,n,n-8,n,n-7)}
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));geo.setIndex(ix);geo.computeVertexNormals();mesh(roof,geo,paint(snow),0,0,0);
  for(let k=0;k<18;k++)ball(roof,-3.08+k*.36,.083,-side*1.27,.484,.081+.042*rng(k+50),.166+.121*rng(77+k),snow);
  for(const [x,z,w] of [[-2.94,-.8,.34],[-1.93,-1.02,.37],[.08,-.44,.38],[.5,-.16,.2],[2.11,-.69,.44],[2.77,.13,.32],[-2.29,.78,.39]]){
    for(let j=0;j<15;j++)ball(roof,x+.169*Math.cos(j*2.31),.097,(z+.112*Math.sin(j*2.18))*side,w*(.31+.49*rng(j+23)),.022+.024*rng(j),.042+.076*rng(j+79),snow);
  }
}
function finishCottage(g){
  const spruce=0x284d3b;
  // Deep reveals surround the opening. Nothing crosses the lens at the entry window.
  for(const side of [-1,1]){
    const end=group(g,side*3.005,0,0);end.rotation.y=side*Math.PI/2;
    for(let j=0;j<10;j++){
      const y=2.17+.16*j,beamWidth=(3.40-.332*j);
      block(end,0,y,.017,beamWidth,.153,.079,j%2?0x845540:0x76442e);
    }
    for(const sign of [-1,1]){
      stick(end,[0,3.74,.129],[sign*1.82,2.13,.129],.083,beam);
      block(end,sign*.6,1.26,.098,.26,.76,.09,spruce);
      for(let j=0;j<6;j++)block(end,sign*.60,1+j*.098,.15,.20,.054,.038,green).rotation.x=-.25;
      block(end,sign*1.67,1.26,.084,.15,1.9,.11,beam);
    }
    block(end,0,2.10,.121,3.46,.14,.125,beam);
    windowBox(end,0,2.66,.13,.49,.55);
    for(let j=0;j<5;j++)ball(end,(j-2)*.14,.86,.29,.151,.104,.105,snow);
    const post=side*2.89;
    block(g,post,1.18,1.782,.114,1.91,.11,beam);
    stick(g,[post,1.58,1.81],[post-side*.39,2.06,1.81],.055,beam);
  }
  for(const y of [.678,1.753]){
    block(g,.77,y,1.773,3.064,.086,.084,0x73462c);
    block(g,.77,y-.006,1.824,3.012,.014,.02,brass);
  }
  for(const x of [-.731,2.268])block(g,x,1.204,1.789,.074,1.11,.115,beam);
  block(g,.77,.609,1.833,3.17,.084,.241,cedar);
  for(let i=0;i<22;i++)ball(g,-.698+i*.14,.678,1.866,.177,.031+.033*rng(i),.098,snow);
  for(const x of [-1.08,1.24]){
    const dorm=group(g,x,0,1.653);
    for(const side of [-1,1]){
      stick(dorm,[0,3.665,.063],[side*.65,2.994,.063],.031,ivory);
      block(dorm,side*.38,2.77,-.055,.098,.62,.14,cedar);
    }
    for(let j=0;j<5;j++)ball(dorm,(j-2)*.139,2.554,.019,.112,.048,.095,snow);
    const motif=mesh(dorm,new T.TorusGeometry(.105,.012,5,16),paint(brass),0,3.277,.041);
    for(let j=0;j<4;j++){
      const ray=block(dorm,0,3.277,.049,.023,.18,.019,ivory);ray.rotation.z=j*Math.PI/4;
    }
  }
  // Hanging swags of evergreen underneath the eaves.
  const ornaments=[0xa02e28,0xe4ac53,0x9a363a,0xcf8e43];
  let prev;
  for(let i=0;i<=92;i++){
    const f=i/92,x=(f-.5)*6.19,y=2.058-.16*Math.abs(Math.sin(4*Math.PI*f)),z=2.006+.041*Math.sin(12*f);
    if(i)stick(g,prev,[x,y,z],.046,spruce);
    for(let j=-1;j<=1;j+=2){
      const needle=ball(g,x,y+j*.035,z+.022*rng(i),.031,.093,.039,i%3?spruce:0x386141);
      needle.rotation.z=(j*.92+.36*Math.sin(i*4))*(i%23<12?1:-1);
    }
    if(i%3===0){
      const globe=ball(g,x,y-.062,z+.056,.029,.033,.027,ivory);
      globe.material=paint(i%2?0xffba42:0xffdd87,true);
    }
    if(i%7===2){tube(g,x,y-.073,z+.061,.019,.019,.041,brass);ball(g,x,y-.124,z+.061,.052,.061,.054,ornaments[i%4])}
    prev=[x,y,z];
  }
  for(const x of [-3.01,-1.528,0,1.528,3.01]){
    for(const sign of [-1,1]){ball(g,x+.067*sign,2.043,2.052,.084,.052,.036,red).rotation.z=.28*sign;
      block(g,x+.038*sign,1.96,2.054,.047,.163,.022,red).rotation.z=.34*sign}
    ball(g,x,2.03,2.075,.043,.041,.033,brass);
  }
  for(let j=0;j<17;j++){
    const th=tau*j/17,x=-1.88+.157*Math.cos(th),y=1.301+.169*Math.sin(th);
    ball(g,x,y,1.802,.058,.055,.047,spruce);
    if(j%3===0)ball(g,x,y,1.851,.026,.027,.021,red);
  }
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
    const x=2.109+i*.187+j*.09,y=.129+.162*j,z=2.058+.018*rng(87+i+j);
    tube(g,x,y,z-.133,.094,.098,.41,beam).rotation.x=Math.PI/2;
    tube(g,x,y,z+.08,.075,.075,.032,0xc08d59).rotation.x=Math.PI/2;
    tube(g,x,y,z+.099,.043,.041,.009,0x9c734c).rotation.x=Math.PI/2;
    if(j===2)ball(g,x,y+.09,z,.135,.054,.21,snow);
  }
  for(let i=0;i<31;i++){
    const x=-2.91+i*.198;if(x>-2.57&&x<-1.34)continue;
    ball(g,x,.051,1.858,.244+.084*rng(i),.105+.13*rng(i+471),.241+.141*rng(i+40),snow);
  }
}


function warmSnowman(man){
  for(const k of [-1,1]){
    stick(man,[.3*k,.51,0],[.68*k,.81,.07],.02,beam);
    stick(man,[.55*k,.70,.03],[.59*k,.81,.02],.016,beam);
    const mitten=group(man,k*.68,.81,.07);mitten.rotation.z=-k*.68;
    tube(mitten,0,0,0,.083,.076,.055,ivory);
    ball(mitten,0,.087,0,.081,.111,.071,red);
    ball(mitten,-k*.073,.061,.022,.038,.058,.042,red);
    ball(man,k*.163,.96,.249,.052,.031,.023,0xe99578);
  }
  for(let i=-2;i<3;i++)ball(man,.052*i,.895+.01*i*i,.292,.014,.015,.015,beam);
  for(let i=0;i<3;i++)ball(man,0,.61-.13*i,.409,.039,.041,.033,beam);
  ball(man,.144,1.345,.187,.065,.026,.052,green);ball(man,.16,1.35,.212,.031,.032,.025,red);
  for(let i=0;i<8;i++)ball(man,.187*Math.cos(i*.75),1.545,.15*Math.sin(i*.75),.109,.044,.075,snow);
  const scarf=group(man,.159,.79,.265);scarf.rotation.x=-.36;scarf.rotation.z=.19;
  block(scarf,0,-.20,0,.14,.416,.056,red);
  for(let i=0;i<2;i++)block(scarf,0,-.33+.047*i,.031,.141,.026,.016,ivory);
  for(let i=-2;i<=2;i++)stick(scarf,[i*.028,-.40,0],[i*.031,-.45,.011],.011,red);
}

function littleSkater(parent,rig){
  const fox=group(parent),body=group(fox),amber=0xda7132,copper=0xb54820,boot=0x552d22,cream=0xffe9be,eye=0x241a1a;
  ball(body,0,.405,0,.199,.259,.196,amber);
  ball(body,0,.414,.113,.163,.195,.124,cream);
  for(const k of [-1,1]){
    const arm=group(body,k*.148,.469,.051);arm.rotation.z=k*.97;arm.rotation.x=.51*k;
    ball(arm,0,-.104,0,.076,.154,.065,amber);ball(arm,0,-.215,0,.058,.071,.053,boot);
    tube(arm,0,-.152,0,.067,.071,.049,cream);
  }
  const collar=group(body,0,.561,.032);collar.rotation.x=.12;
  for(let i=0;i<4;i++){
    const ring=mesh(collar,new T.TorusGeometry(.187,.032,9,24),paint(i===1?0xf5c56f:0x9f1a20),0,-.032+i*.023,0);
    ring.rotation.x=Math.PI*.5;ring.scale.y=.93;
  }
  const head=rig.foxHead=group(fox,0,.735,.088);
  ball(head,0,0,0,.288,.242,.251,amber);
  for(const k of [-1,1]){
    const ear=group(head,.172*k,.13,-.017);ear.rotation.z=-.30*k;ear.rotation.x=.04;
    const shape=new T.Shape();shape.moveTo(-.122,0);shape.quadraticCurveTo(-.122,.17,0,.279);shape.quadraticCurveTo(.105,.177,.119,0);
    shape.lineTo(-.122,0);
    const edge=mesh(ear,new T.ExtrudeGeometry(shape,{depth:.025,bevelSegments:3,bevelSize:.015,bevelThickness:.022}),paint(boot),0,0,0);
    const lining=mesh(ear,new T.ShapeGeometry(shape),paint(0xe88b65),0,.003,.05);lining.scale.set(.71,.81,1);
    const cheek=ball(head,k*.133,-.065,.112,.167,.085,.134,cream);cheek.rotation.z=k*.32;
    for(let j=0;j<3;j++)ball(head,k*(.241+.012*j),-.11+.034*j,.103,.059,.031,.042,cream).rotation.z=.39*k;
    ball(head,k*.13,.013,.219,.041,.049,.032,eye);
    ball(head,k*.13-.011,.031,.249,.012,.012,.008,0xffffff).material=paint(0xfff6d9,true);
    ball(head,k*.166,-.051,.23,.040,.017,.012,0xf29a6a);
    const brow=ball(head,k*.143,.105,.197,.036,.009,.009,boot);brow.rotation.z=-k*.27;
    const smile=ball(head,k*.032,-.115,.317,.038,.015,.006,boot);smile.rotation.z=k*.30;
  }
  ball(head,0,-.065,.21,.128,.089,.137,cream);ball(head,0,-.034,.333,.052,.038,.032,eye);
  ball(head,-.014,-.022,.359,.014,.008,.005,0xe6c8a4);
  for(let j=0;j<3;j++)ball(head,-.06+.046*j,.19+.016*j,.012,.054,.083,.049,amber).rotation.z=.43-.17*j;
  const tail=rig.foxTail=group(fox,0,.316,-.128);tail.rotation.x=.28;
  // Turn a rounded brush with a sweeping white tip.
  const profile=[[.025,0],[.068,.05],[.118,.16],[.133,.28],[.129,.36],[.118,.41],[.10,.46],[.059,.54],[.006,.605]];
  for(let j=0;j<2;j++){
    const lathe=new T.LatheGeometry(profile.slice(j?5:0,j?9:6).map(([x,y])=>new T.Vector2(x,y)),18);
    const brush=mesh(tail,lathe,paint(j?cream:amber),0,0,0);brush.rotation.x=-Math.PI/2;
  }
  const scarf=rig.scarf=group(fox,-.121,.573,-.068);
  for(let i=0;i<18;i++){
    const t=i/17,y=.047*Math.sin(t*5.41)+t*.124,z=-t*.574;
    const strip=block(scarf,-.063*t,y,z,.095,.026,.044,[4,5,12,14].includes(i)?0xffcb65:0xb32822);
    strip.rotation.x=Math.atan(.444*Math.cos(t*5.41)+.22);
  }
  rig.skates=[];
  for(const k of [-1,1]){
    const leg=group(fox,.109*k,.269,.001);rig.skates.push(leg);
    ball(leg,0,-.068,0,.071,.112,.077,copper);
    ball(leg,0,-.142,.024,.083,.074,.128,boot);ball(leg,0,-.152,.091,.08,.052,.091,0x72432e);
    tube(leg,0,-.097,0,.083,.083,.035,ivory);
    for(let j=0;j<3;j++)block(leg,0,-.092-.011*j,.082+.022*j,.088,.010,.012,brass);
    for(const z of [-.04,.105])block(leg,0,-.223,z,.017,.04,.022,slate);
    block(leg,0,-.251,.02,.019,.031,.30,0xbecdd9);
    stick(leg,[0,-.25,.17],[0,-.208,.201],.012,0xe6dfc7);
    batch(leg);
  }
  for(const part of [body,head,tail,scarf])batch(part);
  return fox;
}

function robinPost(mail,scene,rig){
  const lacquer=0xad2828,trim=0x682329;
  tube(mail,0,.57,0,.115,.135,1.14,green);
  for(const [y,r,h] of [[.08,.21,.15],[.2,.165,.065],[.82,.147,.052],[.949,.23,.13]])tube(mail,0,y,0,r*.89,r,h,brass);
  for(const s of [-1,1])stick(mail,[0,.56,0],[s*.392,.945,0],.046,green);
  block(mail,0,1,0,1.014,.106,.885,trim);block(mail,0,1.061,0,.983,.036,.855,brass);
  block(mail,0,1.34,0,.914,.55,.81,lacquer);
  const roof=tube(mail,0,1.587,0,.458,.458,.814,lacquer,44);roof.rotation.x=Math.PI/2;
  for(const z of [-.373,.368,.419]){
    const rim=mesh(mail,new T.TorusGeometry(.451,.023,6,36,Math.PI),paint(z>.40?trim:brass),0,1.581,z);
    for(const k of [-1,1])block(mail,k*.448,1.32,z,.039,.54,.044,z>.40?trim:brass);
  }
  for(let j=0;j<11;j++){
    const x=(j-5)*.066;ball(mail,x,1.597+Math.sqrt(.458**2-x*x),-.012,.117,.072,.443+.041*rng(j),snow);
  }
  block(mail,0,1.62,.421,.684,.143,.022,brass);block(mail,0,1.613,.434,.61,.084,.021,0x25151a);
  sign(mail,'LETTERS',0,1.329,.424,.688,.204,'#79202a');
  for(const k of [-1,1])for(const y of [1.156,1.52])ball(mail,.391*k,y,.419,.024,.024,.022,brass);
  block(mail,.48,1.486,.02,.073,.121,.107,brass);stick(mail,[.527,1.41,.03],[.527,1.99,.03],.023,brass);
  block(mail,.657,1.926,.03,.257,.158,.032,red);ball(mail,.53,2.009,.026,.033,.041,.033,brass);
  const robin=rig.robin=group(scene,-7.1,2.11,3.52),body=group(robin);
  ball(body,0,.198,-.009,.153,.157,.206,0x78513c);ball(body,0,.233,.086,.147,.14,.163,0xf48136);
  ball(body,0,.142,.083,.128,.088,.127,ivory);
  ball(body,0,.344,.134,.142,.134,.13,0x7c5338);
  ball(body,0,.315,.188,.126,.11,.112,0xf4833e);
  tube(body,0,.338,.316,.001,.038,.074,beam,7).rotation.x=Math.PI/2;
  rig.wings=[];
  for(const k of [-1,1]){
    ball(body,.087*k,.371,.255,.022,.023,.019,0x261d1d);ball(body,.087*k-.005,.376,.271,.007,.007,.006,ivory);
    stick(body,[.062*k,.005,.037],[.063*k,.138,.01],.012,beam);
    const wing=group(robin,.122*k,.267,-.025);rig.wings.push(wing);
    for(let i=-1;i<2;i++)ball(wing,.018*k,-.066,-.049+i*.054,.039,.11,.066,i?beam:cedar).rotation.x=.6;
    ball(body,k*.041,.22,-.21,.044,.035,.166,beam).rotation.x=.38;
    batch(wing);
  }
  batch(body);
}
function laminatedBridge(bridge){
  const Y=x=>.34+.49*Math.cos(x/2.35*Math.PI/2);
  for(const s of [-1,1]){
    for(const [off,depth,mat,thick] of [[-.158,.49,beam,.197],[-.168,.568,brass,.031],[.528,.61,cedar,.09],[.586,.61,snow,.041]]){
      const p=[],ix=[];
      for(let i=0;i<=36;i++){
        const x=-2.325+i*4.65/36,y=Y(x)+off;
        for(const dz of [-.048,.048])for(const dy of [0,thick])p.push([x,y+dy,s*depth+dz]);
        if(i)for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]]){const n=4*i;ix.push(n-4+a,n-4+b,n+a,n+a,n-4+b,n+b)}
      }
      custom(bridge,p,ix,mat);
    }
    for(let i=0;i<7;i++){
      const x=-2.23+i*.744,y=Y(x);
      for(const h of [.098,.462])block(bridge,x,y+h,s*.61,.117,.041,.12,brass);
      ball(bridge,x,y-.027,s*.676,.029,.029,.017,brass);
      if(s<0)ball(bridge,x,y+.634,s*.61,.103,.047,.094,snow);
      if(i===6)continue;
      const end=Y(x+.744);
      for(const dir of [-1,1])stick(bridge,[x,y+(dir>0?.123:.473),s*.584],[x+.744,end+(dir>0?.473:.123),s*.584],.025,cedar);
      ball(bridge,x+.372,(y+end)*.5+.295,s*.603,.042,.042,.037,brass);
    }
    for(const x of [-1.55,1.55]){
      block(bridge,x,.254,s*.437,.184,.524,.205,beam);
      stick(bridge,[x,.177,s*.437],[x-Math.sign(x)*.72,.652,s*.437],.068,cedar);
      block(bridge,x,.186,s*.434,.21,.076,.23,brass);
    }
    for(let i=0;i<3;i++)block(bridge,s*(2.39+i*.18),.293-i*.108,0,.24,.174,1.22,cedar);
  }
}


function floatingSnow(scene){
  const pos=[];
  for(let i=0;i<2360;i++)pos.push(34*rng(i+392)-17,rng(i+4702)*10,rng(i+816)*31-16);
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{second:{value:0}},vertexShader:`
    uniform float second;
    varying float light;
    void main(){
      float p=position.x*53.+position.z*37.;
      float k=fract(p);
      vec3 m=position;
      m.y=mod(position.y-(.24+.29*k)*second,10.);
      m.x+=.51*sin(p+.72*second)+.32*sin(m.y);
      m.z+=.12*sin(.59*second+p);
      vec4 eye=modelViewMatrix*vec4(m,1.);
      float dist=-eye.z;
      gl_Position=projectionMatrix*eye;
      float size=(12.+k*23.)/max(.08,dist);
      gl_PointSize=clamp(size,.85,22.);
      light=smoothstep(.08,.43,m.y)*smoothstep(.42,1.68,dist)*(1.-smoothstep(12.,28.,dist));
      light*=.43+.34*k+.19*sin(p+second*1.36);
    }`,fragmentShader:`
    varying float light;
    void main(){
      vec2 p=gl_PointCoord-.5;
      float r=dot(p,p);
      if(r>.25)discard;
      gl_FragColor=vec4(.997,.974,.92,light*exp(-r*9.));
    }`});
  const snow=new T.Points(geometry,material);snow.renderOrder=4;scene.add(snow);return snow;
}
function millWorks(wheel){
  for(const z of [-.24,.24]){
    mesh(wheel,new T.TorusGeometry(.844,.016,7,54),paint(brass),0,0,z);
    mesh(wheel,new T.TorusGeometry(.268,.024,6,36),paint(beam),0,0,z);
    for(let k=0;k<12;k++){
      const a=k*Math.PI/6;
      ball(wheel,.846*Math.cos(a),.846*Math.sin(a),z,.032,.032,.025,brass);
      stick(wheel,[.262*Math.cos(a),.262*Math.sin(a),z],[.792*Math.cos(a),.792*Math.sin(a),z],.022,cedar);
    }
  }
  for(const [z,r,c] of [[.22,.172,beam],[.27,.133,brass],[.32,.079,green],[.361,.046,brass]]){
    tube(wheel,0,0,z,r,r,.075,c,10).rotation.x=Math.PI/2;
  }
}
function observatory(platform,telescope){
  tube(telescope,0,.057,0,.067,.135,.171,brass);
  const lens=group(telescope,0,.196,0);lens.rotation.z=-1.009;
  tube(lens,0,0,0,.168,.12,1.32,green,32);
  for(const [y,r,h,c] of [[-.913,.069,.08,beam],[-.79,.079,.20,brass],[-.681,.122,.074,brass],[-.608,.13,.038,ivory],[-.35,.143,.056,brass],
    [0,.168,.133,brass],[.269,.164,.047,brass],[.525,.193,.047,brass],[.649,.205,.201,0xc38b47],[.742,.216,.051,0xffd789],[.772,.182,.015,beam]]){
    tube(lens,0,y,0,r,r,h,c,28);
  }
  ball(lens,0,.775,0,.165,.038,.165,0x416581);
  ball(lens,-.052,.811,.042,.039,.009,.046,0xb3ecff);
  for(const s of [-1,1]){
    tube(lens,0,0,s*.16,.099,.099,.099,green).rotation.x=Math.PI/2;
    tube(lens,0,0,s*.226,.061,.061,.063,brass).rotation.x=Math.PI/2;
  }
  stick(lens,[-.143,.017,0],[-.243,.014,0],.023,brass);
  stick(lens,[-.136,-.284,0],[-.243,-.284,0],.023,brass);
  tube(lens,-.249,-.118,0,.042,.037,.541,green);
  tube(lens,-.249,.144,0,.048,.048,.083,brass);
}
function bellWorks(tower,bell){
  const map=cloth(512,512,c=>{
    c.translate(256,256);
    const g=c.createRadialGradient(0,0,40,0,0,251);g.addColorStop(0,'#ffedbd');g.addColorStop(.91,'#fed288');g.addColorStop(1,'#ad602d');
    c.fillStyle=g;c.fillRect(-256,-256,512,512);
    c.strokeStyle='#59281a';c.fillStyle='#542118';c.lineWidth=4;
    c.beginPath();c.arc(0,0,240,0,tau);c.stroke();
    c.font='bold 46px Georgia';c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<60;i++){
      c.fillRect(-3,-231,6,i%5?12:25);
      if(!(i%5))c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-170);
      c.rotate(tau/60);
    }
    for(const [a,d,r] of [[-.987,123,8],[1.048,163,6]]){
      c.save();c.rotate(a);c.beginPath();c.moveTo(-r,24);c.lineTo(-r*1.8,-d*.73);c.lineTo(0,-d);c.lineTo(r*1.8,-d*.73);c.lineTo(r,24);c.fill();c.restore();
    }
    c.beginPath();c.arc(0,0,18,0,tau);c.fill();
  });
  const dial=new T.MeshBasicMaterial({map});
  for(let i=0;i<4;i++){
    const side=group(tower);side.rotation.y=i*Math.PI/2;
    for(const s of [-1,1]){
      block(side,.7*s,1.455,.779,.109,2.044,.11,cedar);
      stick(side,[s*.725,3.293,.741],[s*.361,3.693,.741],.061,beam);
      stick(side,[s*.712,2.161,.825],[s*.712,2.46,1.018],.048,cedar);
      block(side,s*.713,3.601,.746,.197,.111,.173,brass);
    }
    block(side,0,2.391,.825,1.917,.057,.168,brass);
    block(side,0,3.693,.844,1.95,.096,.115,0x804130);
    block(side,0,3.773,.977,2.054,.041,.047,brass);
    tube(side,0,1.365,.938,.503,.503,.093,beam,36).rotation.x=Math.PI/2;
    mesh(side,new T.TorusGeometry(.452,.045,9,48),paint(brass),0,1.365,.989);
    mesh(side,new T.CircleGeometry(.432,56),dial,0,1.365,1.004);
    for(let j=-5;j<=5;j++){
      const x=j*.191;ball(side,x,3.75,1.082,.029,.042,.03,ivory).material=paint(j%2?0xffb359:0xffe4ae,true);
      if(j%3===1)tube(side,x,3.631,1.05,.024,.001,.163,0xe4eaf9,5);
    }
    for(let j=0;j<7;j++)ball(side,(j-3)*.284,2.664,.958,.214,.051+.04*rng(j),.118,snow);
  }
  for(const [y,r] of [[-.227,.201],[-.48,.277],[-.62,.441],[-.655,.455]]){
    const ring=mesh(bell,new T.TorusGeometry(r,.018,6,25),paint(0xf5cb83),0,y,0);ring.rotation.x=Math.PI/2;
  }
  stick(bell,[0,-.46,0],[0,-.799,0],.021,beam);ball(bell,0,-.787,0,.074,.078,.074,0xc3914e);
}
function sugarKitchen(yard){
  const store=group(yard,9.48,0,-5.64);
  for(const x of [-.984,.989]){
    tube(store,x,.858,.44,.041,.045,1.644,0x7f3c2d);
    for(let j=0;j<9;j++){
      const trim=tube(store,x,.14+j*.175,.443,.047,.047,.086,ivory);trim.rotation.z=.32;
    }
  }
  for(let i=0;i<10;i++)ball(store,(i-4.5)*.198,1.821,.43,.172,.054+.039*rng(i),.124,snow);
  const oven=group(store,-.55,.876,.21);
  for(let j=0;j<9;j++){
    const a=j*Math.PI/8;
    block(oven,Math.cos(a)*.238,.01+Math.sin(a)*.214,.028,.107,.095,.158,j%2?cedar:0x9a4d37).rotation.z=a;
  }
  ball(oven,0,-.025,.029,.176,.133,.026,0xffb461).material=paint(0xff9a39,true);
  for(let k=-2;k<=2;k++)tube(oven,k*.06,-.064,.067,.006,.041,.099+rng(k+3)*.09,0xffec91,9).material=paint(0xffd66e,true);
  for(let i=0;i<5;i++)ball(store,.088+i*.162,.709,-.08,.09,.079,.135,0xc9814a);
  for(let i=0;i<2;i++){
    const tin=group(store,.79,.73,.294-.217*i);
    tube(tin,0,.041,0,.087,.081,.237,i?red:green);
    tube(tin,0,.17,0,.091,.091,.031,brass);ball(tin,0,.192,0,.029,.023,.028,brass);
    for(const h of [-.041,.11])tube(tin,0,h,0,.089,.089,.021,ivory);
  }
}
