import {pocket,studio,attachStreet,borrow,giveBack,sizeFrame} from './pocket-stage.js';
import * as T from './three.module.min.js';

const TAU=Math.PI*2, RX=5.02,RZ=2.96,GAUGE=.30,RAIL_TOP=.085;
const ELEVATION=.298, SIN=Math.sin(ELEVATION),COS=Math.cos(ELEVATION);
const WIDTH=1672,HEIGHT=941,ORIGIN_X=806,ORIGIN_Y=788,PPU=100;
const CARS=[
  {id:'engine',length:1.17,base:.75,r:.135},
  {id:'coach',length:1.10,base:.73,r:.107},
  {id:'post',length:.87,base:.56,r:.102},
  {id:'lanternCar',length:.90,base:.58,r:.104}
];
const stations=[0];
function pointAt(a){
  const cx=Math.cos(a),sz=Math.sin(a),v=Math.hypot(RX*sz,RZ*cx);
  return {x:RX*cx,z:RZ*sz,tx:-RX*sz/v,tz:RZ*cx/v,nx:RZ*cx/v,nz:RX*sz/v};
}
let prev=pointAt(0);
for(let i=1;i<=720;i++){
  const p=pointAt(i*TAU/720);
  stations.push(stations[i-1]+Math.hypot(p.x-prev.x,p.z-prev.z));prev=p;
}
const circuit=stations[720],platform=stations[309];
export function followRail(distance){
  const s=(distance%circuit+circuit)%circuit;
  let a=0,b=720;
  while(b-a>1){const m=(a+b)>>1;if(stations[m]<=s)a=m;else b=m}
  const u=(s-stations[a])/(stations[b]-stations[a]);
  return pointAt((a+u)*TAU/720);
}
function project(x,y,z){return [ORIGIN_X+x*PPU,ORIGIN_Y+(z*SIN-y*COS)*PPU]}
export {project as projectRail};
const carOffsets=[0];
for(let i=1;i<CARS.length;i++)carOffsets.push(carOffsets[i-1]+(CARS[i-1].length+CARS[i].length)/2+.105);
function paint(color,metal=0){
  return new T.MeshStandardMaterial({color,metalness:metal,roughness:metal>.35?.38:.70});
}
const materials={
  pine:paint(0x294c42),red:paint(0x863e3b),cream:paint(0xdfcca3),wood:paint(0x775038),
  bright:paint(0xdbad71,.40),brass:paint(0xb4874a,.50),iron:paint(0x383c40,.42),slate:paint(0x314653),
  coal:paint(0x302d2d),bear:paint(0xc58b63),ivory:paint(0xe5d7b6),ink:paint(0x25252b),
  gold:paint(0xf0ce85,.32),plum:paint(0x5b414f),glass:new T.MeshStandardMaterial({color:0xffcc70,emissive:0xffb643,emissiveIntensity:.72,roughness:.48}),
  ruby:new T.MeshStandardMaterial({color:0xcd4232,emissive:0xb92c12,emissiveIntensity:.52})
};
function paintedWood(){
  const paper=document.createElement('canvas');paper.width=256;paper.height=96;
  const c=paper.getContext('2d'),data=c.createImageData(256,96);let seed=2671;
  for(let y=0;y<96;y++)for(let x=0;x<256;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const grain=Math.sin(y*1.7+Math.sin(x*.048+y*.071)*.88)+.56*Math.sin(y*.33+Math.cos(x*.034)*1.5);
    const shade=Math.min(255,Math.round(239+5.8*grain+7*(seed/4294967296-.5)));
    const k=(y*256+x)*4;data.data.set([shade,shade-2,shade-6,255],k);
  }
  c.putImageData(data,0,0);const tex=new T.CanvasTexture(paper);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex;
}
// A soft key above the brass and a warmer strip from the fireplace.
function enamelRoom(){
  const sheet=document.createElement('canvas');sheet.width=256;sheet.height=128;
  const c=sheet.getContext('2d'),g=c.createLinearGradient(0,0,0,128);
  for(const [t,hex] of [[0,'#776455'],[.48,'#302319'],[.56,'#9f6543'],[.64,'#ffdc8d'],[.77,'#362a24'],[1,'#83745e']])g.addColorStop(t,hex);
  c.fillStyle=g;c.fillRect(0,0,256,128);
  for(const [x,y,w,h,tint] of [[68,25,22,32,'#afdeff'],[96,25,24,32,'#e4f8ff'],[148,45,38,31,'#ffcc81'],[190,31,22,33,'#ffedbc']]){
    c.fillStyle=tint;c.fillRect(x,y,w,h);
  }
  const view=new T.CanvasTexture(sheet);view.mapping=T.EquirectangularReflectionMapping;view.colorSpace=T.SRGBColorSpace;return view;
}
const grain=paintedWood();for(const k of ['pine','red','cream','wood','slate','plum'])materials[k].map=grain;
function paintedSign(group,x,y,z,w,h,word,ground,ink){
  const sheet=document.createElement('canvas');sheet.width=256;sheet.height=96;
  const c=sheet.getContext('2d');c.fillStyle=ground;c.beginPath();c.roundRect(3,5,250,86,21);c.fill();
  c.strokeStyle=ink;c.lineWidth=3;c.stroke();c.beginPath();c.roundRect(11,13,234,70,15);c.lineWidth=1;c.stroke();
  c.fillStyle=ink;c.font='bold 52px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(word,128,48);
  const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshStandardMaterial({map:tex,transparent:true,roughness:.69,depthWrite:false});
  for(const s of [-1,1]){
    const plate=mesh(group,new T.PlaneGeometry(w,h),mat,x,y,s*z);
    plate.rotation.y=s<0?Math.PI:0;plate.castShadow=false;
  }
}
const unitBox=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,13,9),geoCache=new Map();
function mesh(parent,geo,mat,x,y,z){
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
}
function box(p,m,x,y,z,l,h,d){const o=mesh(p,unitBox,m,x,y,z);o.scale.set(l,h,d);return o}
function ball(p,m,x,y,z,rx,ry=rx,rz=rx){const o=mesh(p,sphere,m,x,y,z);o.scale.set(rx,ry,rz);return o}
function cylinder(p,m,x,y,z,r1,r2,len,axis='y',segments=20){
  const key=[r1,r2,len,segments].join(',');
  if(!geoCache.has(key))geoCache.set(key,new T.CylinderGeometry(r1,r2,len,segments));
  const o=mesh(p,geoCache.get(key),m,x,y,z);
  if(axis==='x')o.rotation.z=-Math.PI/2;
  if(axis==='z')o.rotation.x=Math.PI/2;
  return o;
}
function bar(p,m,a,b,r){
  const start=new T.Vector3(...a),stop=new T.Vector3(...b),mid=start.clone().lerp(stop,.5);
  const rod=cylinder(p,m,mid.x,mid.y,mid.z,r,r,start.distanceTo(stop),'y',9);
  rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),stop.sub(start).normalize());return rod;
}
// The bodies are rigid. Batch their fittings by material once so each rivet costs no extra draw call.
function batch(group){
  const sets=new Map(),temp=new T.Matrix4();
  group.updateMatrixWorld(true);const inv=group.matrixWorld.clone().invert();
  group.traverse(node=>{
    if(!node.isMesh)return;
    const g=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();
    temp.multiplyMatrices(inv,node.matrixWorld);g.applyMatrix4(temp);
    const values=sets.get(node.material)||{pos:[],nor:[],uv:[]};
    values.pos.push(...g.getAttribute('position').array);values.nor.push(...g.getAttribute('normal').array);
    if(g.getAttribute('uv'))values.uv.push(...g.getAttribute('uv').array);
    sets.set(node.material,values);g.dispose();
  });
  group.clear();
  for(const [mat,{pos,nor,uv}] of sets){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    if(uv.length===pos.length/3*2)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));mesh(group,g,mat,0,0,0);
  }
}
function railBand(offset,width,low,high,material){
  const pos=[],idx=[];
  for(let j=0;j<=256;j++){
    const p=pointAt(j*TAU/256);
    for(const [side,y] of [[-1,low],[-1,high],[1,high],[1,low]]){
      const n=offset+side*width/2;pos.push(p.x+n*p.nx,y,p.z+n*p.nz);
    }
    if(j)for(let k=0;k<4;k++){
      const a=(j-1)*4+k,b=(j-1)*4+(k+1)%4;idx.push(a,b+4,b,a,a+4,b+4);
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  const result=new T.Mesh(geo,material);result.castShadow=result.receiveShadow=true;return result;
}
function sleepers(scene){
  const transform=new T.Object3D(),n=113;
  const ties=new T.InstancedMesh(new T.BoxGeometry(.115,.045,.51),materials.wood,n);ties.receiveShadow=ties.castShadow=true;
  const pegs=new T.InstancedMesh(new T.CylinderGeometry(.014,.017,.012,8),materials.iron,n*2);
  for(let i=0;i<n;i++){const p=followRail(i*circuit/n);transform.position.set(p.x,.026,p.z);transform.rotation.y=Math.atan2(-p.tz,p.tx);transform.updateMatrix();ties.setMatrixAt(i,transform.matrix)}
  for(let i=0;i<n;i++){const p=followRail(i*circuit/n);
    for(const [j,s] of [-1,1].entries()){transform.position.set(p.x+s*.202*p.nx,.054,p.z+s*.202*p.nz);transform.updateMatrix();pegs.setMatrixAt(i*2+j,transform.matrix)}}
  scene.add(ties,pegs);
  for(const side of [-1,1]){
    scene.add(railBand(side*GAUGE/2,.053,.047,.071,materials.iron));
    scene.add(railBand(side*GAUGE/2,.045,.071,RAIL_TOP,materials.bright));
  }
}
function wheels(parent,r){
  const m=materials;
  cylinder(parent,m.iron,0,0,0,.025,.025,.39,'z');
  for(const sign of [-1,1]){
    const z=sign*GAUGE/2;
    cylinder(parent,m.iron,0,0,z,r,r,.046,'z',28);
    cylinder(parent,m.red,0,0,z+sign*.024,r*.82,r*.82,.012,'z',24);
    for(let j=0;j<5;j++){const spoke=box(parent,m.brass,0,0,z+sign*.033,r*1.55,.012,.012);spoke.rotation.z=j*Math.PI/5}
    cylinder(parent,m.gold,0,0,z+sign*.045,.032,.032,.023,'z',16);
  }
  batch(parent);
}
function roof(parent,x,y,length,mat){
  const curve=new T.Shape();
  curve.moveTo(-.257,0);curve.bezierCurveTo(-.20,.082,.20,.082,.257,0);
  curve.lineTo(.257,-.026);curve.lineTo(-.257,-.026);curve.closePath();
  const shell=new T.ExtrudeGeometry(curve,{depth:length,bevelEnabled:true,bevelThickness:.008,bevelSize:.007,bevelSegments:3});
  mesh(parent,shell,mat,x-length/2,y,0).rotation.y=Math.PI/2;
  for(const s of [-1,1])bar(parent,materials.bright,[x-length/2,y-.018,s*.252],[x+length/2,y-.018,s*.252],.008);
  for(let i=-2;i<=2;i++){
    const z=.089*i,yy=y+.059-z*z*.88;
    bar(parent,mat,[x-length/2,yy,z],[x+length/2,yy,z],.009);
  }
}
function loadGift(p,x,y,z,sz,coat,tie){
  const m=materials;box(p,coat,x,y+sz*.50,z,sz,sz,sz*.81);
  box(p,tie,x,y+sz*.50,z,sz*.16,sz*1.025,sz*.833);
  box(p,tie,x,y+sz*1.018,z,sz*.98,sz*.030,sz*.13);
  for(const s of [-1,1]){const bow=ball(p,tie,x+s*sz*.12,y+sz*1.095,z,sz*.11,sz*.070,sz*.058);bow.rotation.z=s*.3}
}
function animal(p,x,y,z,color,ears){
  const m=materials;ball(p,color,x,y,z,.077,.082,.065);
  for(const s of [-1,1]){ball(p,color,x+s*.054,y+(ears?.103:.056),z,.028,ears?.059:.027,.025);
    ball(p,m.ink,x+s*.030,y+.008,z+.058,.010)}
  ball(p,m.cream,x,y-.021,z+.058,.035,.029,.021);ball(p,m.ink,x,y-.010,z+.078,.011);
}
function carriageBody(kind){
  const body=new T.Group(),m=materials,spec=CARS[kind],L=spec.length;
  box(body,m.iron,0,.237,0,L,.09,.32);
  box(body,m.wood,0,.291,0,L*.99,.065,.422);
  for(const side of [-1,1])box(body,m.bright,0,.294,side*.216,L*.98,.017,.014);
  if(kind===0){
    cylinder(body,m.pine,.066,.464,0,.167,.167,.66,'x',32);
    for(const x of [-.18,.04,.27,.38])cylinder(body,m.brass,x,.464,0,.176,.176,.021,'x',32);
    cylinder(body,m.iron,.413,.464,0,.169,.169,.061,'x',32);
    cylinder(body,m.brass,.453,.464,0,.137,.137,.021,'x',28);
    cylinder(body,m.iron,.468,.464,0,.106,.106,.018,'x',24);
    cylinder(body,m.brass,.258,.699,0,.064,.047,.21);
    cylinder(body,m.iron,.258,.799,0,.096,.059,.078);
    cylinder(body,m.brass,.258,.841,0,.097,.097,.023);
    cylinder(body,m.brass,.009,.66,0,.052,.068,.10);ball(body,m.bright,.009,.713,0,.050,.033,.050);
    box(body,m.red,-.38,.391,0,.34,.17,.40);
    for(const side of [-1,1]){
      box(body,m.brass,-.38,.456,side*.21,.315,.020,.014);
      for(const x of [-.527,-.24])box(body,m.red,x,.611,side*.187,.036,.36,.033);
      box(body,m.cream,-.384,.704,side*.186,.283,.045,.031);
    }
    roof(body,-.381,.776,.44,m.slate);animal(body,-.406,.561,0,m.bear,false);
    box(body,m.wood,.525,.256,0,.13,.055,.414);
    for(let k=-2;k<=2;k++)bar(body,m.brass,[.459,.306,k*.064],[.587,.217,k*.082],.009);
    cylinder(body,m.brass,.452,.669,0,.064,.064,.078,'x');
    cylinder(body,m.glass,.497,.669,0,.048,.048,.012,'x');
    for(const side of [-1,1])bar(body,m.brass,[-.20,.503,side*.187],[.36,.503,side*.187],.011);
  }else if(kind===1){
    box(body,m.red,0,.421,0,L*.93,.235,.387);
    for(const side of [-1,1]){
      box(body,m.cream,0,.51,side*.204,L*.93,.043,.025);
      box(body,m.gold,0,.337,side*.208,L*.91,.012,.018);
      for(let j=0;j<5;j++)box(body,m.wood,(j-2)*.239,.629,side*.190,.028,.24,.035);
      box(body,m.brass,0,.745,side*.195,L*.95,.034,.032);
    }
    for(const x of [-.485,.485])box(body,m.pine,x,.587,0,.045,.242,.355);
    for(const [j,x] of [-.35,-.11,.13,.36].entries())animal(body,x,.596,.015,j%2?m.ivory:m.bear,j%2===1);
    roof(body,0,.789,L,m.pine);
    for(const x of [-.37,.37])ball(body,m.brass,x,.835,0,.032,.017,.032);
  }else if(kind===2){
    for(const z of [-.191,.191]){box(body,m.pine,0,.383,z,L*.96,.131,.042);box(body,m.gold,0,.454,z,L*.99,.014,.046)}
    for(const x of [-L*.46,L*.46])box(body,m.pine,x,.380,0,.04,.13,.37);
    loadGift(body,-.22,.328,.022,.185,m.red,m.gold);loadGift(body,-.033,.328,-.06,.218,m.cream,m.red);
    loadGift(body,.211,.328,.006,.197,m.slate,m.gold);loadGift(body,.059,.542,-.02,.151,m.red,m.ivory);
  }else{
    box(body,m.slate,-.062,.433,0,.64,.27,.379);
    for(const s of [-1,1]){box(body,m.glass,-.062,.596,s*.16,.53,.171,.022);
      for(const x of [-.34,-.164,.017,.210])box(body,m.wood,x,.61,s*.19,.028,.194,.027);
      box(body,m.bright,-.062,.497,s*.196,.63,.026,.027);}
    roof(body,-.062,.736,.71,m.red);
    for(const side of [-1,1])bar(body,m.brass,[.405,.321,side*.167],[.405,.52,side*.167],.014);
    bar(body,m.brass,[.405,.516,-.172],[.405,.516,.172],.012);
    for(const z of [-.14,.14])ball(body,m.ruby,-.406,.44,z,.038,.045,.033);
    ball(body,m.glass,-.062,.813,0,.041,.055,.041);
  }
  // Rivets, sprung bearings and brass handrails ride on the rigid chassis.
  for(const side of [-1,1]){
    for(const x of [-spec.base*.5,spec.base*.5]){
      box(body,m.iron,x,.271,.181*side,.153,.057,.048);
      for(let j=0;j<3;j++)box(body,j===1?m.bright:m.iron,x,.261+j*.013,.211*side,.17-.035*j,.009,.011);
    }
    for(let j=0;j<9;j++)cylinder(body,m.bright,(j-4)*L*.107,.298,side*.229,.008,.008,.011,'z',8);
    for(const x of [-L*.425,L*.425])bar(body,m.brass,[x,.319,side*.215],[x,.46,side*.215],.009);
    if(kind===0){
      cylinder(body,m.red,.423,.35,side*.167,.056,.056,.202,'x');
      for(const x of [.323,.443,.525])cylinder(body,m.bright,x,.35,side*.167,.058,.058,.018,'x');
      for(const x of [-.172,.066,.309])bar(body,m.bright,[x,.502,side*.148],[x,.502,side*.193],.011);
      bar(body,m.brass,[-.18,.385,side*.169],[.31,.385,side*.169],.009);
      box(body,m.wood,-.374,.342,side*.247,.259,.023,.069);
      for(const x of [-.522,-.247])bar(body,m.gold,[x,.478,side*.208],[x,.707,side*.208],.009);
      cylinder(body,m.red,.561,.321,.157*side,.046,.046,.056,'x');
      cylinder(body,m.iron,.596,.321,.157*side,.055,.055,.026,'x');
    }
    if(kind===1){
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.238;
        box(body,m.bright,x,.548,side*.192,.21,.009,.034);
        box(body,m.glass,x,.717,side*.196,.186,.026,.016);
        for(const b of [-1,1])ball(body,m.gold,x+b*.085,.688,side*.20,.014,.016,.014);
      }
    }
  }
  if(kind===0){
    for(let j=0;j<12;j++){
      const a=j*TAU/12;cylinder(body,m.bright,.473,.464+.12*Math.cos(a),.12*Math.sin(a),.009,.009,.014,'x',8);
    }
    const bell=new T.LatheGeometry([[.009,.01],[.026,.003],[.031,-.012],[.035,-.053],[.052,-.065],[.055,-.079],[.01,-.069]].map(([x,y])=>new T.Vector2(x,y)),20);
    mesh(body,bell,m.bright,.123,.773,0);
    for(const s of [-1,1])bar(body,m.brass,[.123,.624,s*.061],[.123,.78,s*.058],.008);
    bar(body,m.bright,[.123,.78,-.058],[.123,.78,.058],.007);
    cylinder(body,m.coal,.258,.855,0,.078,.076,.006);cylinder(body,m.brass,.258,.768,0,.085,.080,.018);
    cylinder(body,m.glass,.502,.669,0,.042,.040,.013,'x');
    for(const x of [-.17,-.089]){cylinder(body,m.bright,x,.688,0,.014,.014,.146);cylinder(body,m.gold,x,.763,0,.021,.021,.027)}
  }
  batch(body);
  if(kind===0)paintedSign(body,-.38,.400,.210,.202,.092,'26','#882e28','#f4d49a');
  if(kind===1)paintedSign(body,.004,.416,.201,.38,.095,'Nº 26','#672c29','#e7c892');
  if(kind===2)paintedSign(body,0,.386,.217,.29,.068,'POST','#1f443d','#efd7a4');
  if(kind===3)paintedSign(body,-.06,.413,.199,.28,.074,'NOËL','#314651','#f0d39a');
  return body;
}
function lampTexture(){
  const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),im=g.createImageData(256,128);
  for(let y=0;y<128;y++)for(let x=0;x<256;x++){const u=x/255,v=(y-63.5)/64;
    const a=Math.exp(-v*v/(.006+u*u*.58))*(1-u)**2*Math.min(1,u*13)*.52;
    const k=(y*256+x)*4;im.data.set([255,211,122,Math.floor(a*255)],k)}
  g.putImageData(im,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
function platformFurniture(world){
  const p=followRail(platform+1.15),base=new T.Group(),m=materials;
  base.position.set(p.x+p.nx*.50,0,p.z+p.nz*.50);base.rotation.y=Math.atan2(-p.tz,p.tx);
  const side=p.nx*(-p.tz)+p.nz*p.tx>0?1:-1;
  const fixed=new T.Group();base.add(fixed);
  for(let j=0;j<8;j++)box(fixed,j%3===0?m.brass:m.wood,(j-3.5)*.112,.048,0,.108,.083,.36);
  const x=.31,z=side*.14;
  box(fixed,m.pine,x,.17,z,.067,.26,.067);
  cylinder(fixed,m.brass,x,.402,z,.022,.030,.4);
  ball(fixed,m.glass,x,.659,z,.047,.081,.047);
  for(const a of [-1,1])for(const b of [-1,1])bar(fixed,m.iron,[x+a*.04,.59,z+b*.04],[x+a*.047,.72,z+b*.047],.006);
  cylinder(fixed,m.iron,x,.746,z,.010,.084,.08,'y',4);
  box(fixed,m.red,-.20,.15,side*.025,.173,.117,.109);
  for(const s of [-1,1])box(fixed,m.bright,-.20+s*.054,.15,side*.025,.011,.12,.112);
  const handle=bar(fixed,m.brass,[-.24,.222,side*.02],[-.16,.222,side*.02],.009);
  handle.castShadow=false;batch(fixed);
  const arm=new T.Group();arm.position.set(x,.49,z);box(arm,m.red,-.116,0,side*.029,.239,.055,.021);
  box(arm,m.ivory,-.172,0,side*.032,.039,.058,.025);ball(arm,m.brass,0,0,side*.04,.032);base.add(arm);
  world.add(base);return arm;
}
export class PineRailway{
  constructor(host,onPosition){
    this.host=host;this.onPosition=onPosition;this.distance=platform;this.speed=0;this.running=false;this.fast=false;this.stopAt=null;this.last=0;this.dirty=true;this.carCue={};
    if(!pocket)this.initRail()
  }
  initRail(){
    try{this.build()}catch(error){
      console.warn('Canvas railway:',String(error));this.gl?.dispose();host.replaceChildren();this.canvas=document.createElement('canvas');host.append(this.canvas);this.fallback=this.canvas.getContext('2d');
    }
  }
  build(){
    const gl=new T.WebGLRenderer({alpha:true,antialias:!pocket,powerPreference:'high-performance'});this.gl=gl;this.host.append(gl.domElement);
    gl.setClearColor(0x000000,0);gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.18;
    gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
    this.world=new T.Scene();this.world.environment=enamelRoom();this.world.environmentIntensity=.39;
    this.camera=new T.OrthographicCamera(-ORIGIN_X/PPU,(WIDTH-ORIGIN_X)/PPU,ORIGIN_Y/PPU,-(HEIGHT-ORIGIN_Y)/PPU,.01,85);
    this.camera.position.set(0,22*SIN,22*COS);this.camera.lookAt(0,0,0);this.camera.updateMatrixWorld();
    this.world.add(new T.HemisphereLight(0xffedcd,0x715346,1.24));
    const key=new T.DirectionalLight(0xffda9b,3.1);key.position.set(-5.8,7.5,4.2);key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-7.4,right:7.4,top:6,bottom:-6,near:.2,far:29});key.shadow.bias=-.00055;key.shadow.normalBias=.012;
    this.world.add(key);const rim=new T.DirectionalLight(0xb5d3ff,1.7);rim.position.set(4.5,5,-4.5);this.world.add(rim);
    const ground=new T.Mesh(new T.PlaneGeometry(14,9),new T.ShadowMaterial({opacity:.32}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;this.world.add(ground);
    sleepers(this.world);this.semaphore=platformFurniture(this.world);
    const mask=new T.MeshBasicMaterial({colorWrite:false,depthWrite:true});
    this.firMask=new T.Group();this.world.add(this.firMask);
    for(const [radius,height,y] of [[2.4,6.04,3.55],[.14,.70,.35]]){
      const block=new T.Mesh(radius>1?new T.ConeGeometry(radius,height,26):new T.CylinderGeometry(radius,radius,height,16),mask);
      block.position.set(0,y,-.16);block.renderOrder=-6;this.firMask.add(block);
    }
    this.bodies=[];this.axles=[];this.links=[];
    CARS.forEach((car,i)=>{
      const body=carriageBody(i);this.world.add(body);this.bodies.push(body);
      const axles=Array.from({length:2},()=>{const pivot=new T.Group(),wheel=new T.Group();wheels(wheel,car.r);pivot.add(wheel);this.world.add(pivot);return {pivot,wheel}});this.axles.push(axles);
      if(i){const link=cylinder(this.world,materials.brass,0,0,0,.027,.027,1,'y',12);this.links.push(link)}
    });
    // Each crank follows its own wheel centre and tangent on the curved track.
    this.cranks=[-1,1].map(side=>{
      const rod=cylinder(this.world,materials.bright,0,0,0,.017,.017,1,'y',12);
      const ends=this.axles[0].map(({wheel})=>{
        const pin=new T.Group();wheel.add(pin);
        pin.position.set(0,side*.068,side*.238);
        cylinder(pin,materials.red,0,0,-side*.018,.033,.033,.068,'z',18);
        cylinder(pin,materials.bright,0,0,.017*side,.025,.025,.026,'z',18);
        cylinder(pin,materials.iron,0,0,.033*side,.012,.012,.014,'z',8);
        return pin;
      });
      return {rod,ends,start:new T.Vector3(),end:new T.Vector3()};
    });
    const halo=document.createElement('canvas');halo.width=halo.height=96;
    const g=halo.getContext('2d'),fade=g.createRadialGradient(48,48,2,48,48,47);
    for(const [a,c] of [[0,'#fffce9'],[.13,'#ffe6a5f2'],[.3,'#ffab407c'],[.65,'#ed7a261c'],[1,'#ed7a2600']])fade.addColorStop(a,c);
    g.fillStyle=fade;g.fillRect(0,0,96,96);
    const tex=new T.CanvasTexture(halo);tex.colorSpace=T.SRGBColorSpace;
    const glow=new T.SpriteMaterial({map:tex,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
    for(const [i,x,y,z,r] of [[0,.527,.669,0,.39],[3,-.058,.821,0,.28],[3,-.422,.447,.142,.133],[3,-.422,.447,-.142,.133]]){
      const spot=new T.Sprite(glow);spot.position.set(x,y,z);spot.scale.set(r,r,1);this.bodies[i].add(spot);
    }
    this.beam=new T.Mesh(new T.PlaneGeometry(1.13,.51),new T.MeshBasicMaterial({map:lampTexture(),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    this.beam.rotation.x=-Math.PI/2;this.beam.position.set(1.06,.093,0);this.bodies[0].add(this.beam);
    // A child's silhouette waves through the lit passenger coach.
    this.arm=new T.Group();this.arm.position.set(-.30,.577,.084);ball(this.arm,materials.bear,0,.038,0,.025,.048,.025);this.bodies[1].add(this.arm);
    this.letter=new T.Group();box(this.letter,materials.ivory,0,0,0,.162,.097,.009);
    for(const s of [-1,1])bar(this.letter,materials.brass,[s*.08,.047,.007],[0,-.012,.007],.004);
    ball(this.letter,materials.red,0,-.014,.010,.015,.014,.005);
    this.bodies[2].add(this.letter);
  }
  grow(value){
    if(value===this.plant)return;this.plant=value;this.dirty=true;
    if(this.firMask){const spread=value**.82;this.firMask.visible=value>.02;this.firMask.scale.set(spread,.86*value**.73+.14*value,spread)}
  }
  start(){this.running=true;this.stopAt=null;this.dirty=true}
  park(){if(this.running)this.stopAt=platform+Math.ceil((this.distance-platform+.60)/circuit)*circuit}
  reset(){this.running=false;this.fast=false;this.stopAt=null;this.distance=platform;this.speed=0;this.dirty=true;this.carCue={};this.beat=null}
  cue(kind,t){this.carCue[kind]=t;this.dirty=true}
  positions(){
    return CARS.map((car,i)=>{
      const s=this.distance-carOffsets[i],front=followRail(s+car.base/2),back=followRail(s-car.base/2);
      const dx=front.x-back.x,dz=front.z-back.z,n=Math.hypot(dx,dz);
      return {x:(front.x+back.x)/2,z:(front.z+back.z)/2,tx:dx/n,tz:dz/n,front,back};
    });
  }
  tick(now){
    if(!this.gl&&!this.fallback)this.initRail();
    const dt=this.last?Math.min(.12,Math.max(0,now-this.last)):0;this.last=now;
    const target=this.running?(this.fast?2.55:1.68):0;
    const ceiling=this.stopAt===null?target:Math.min(target,Math.sqrt(2*.92*Math.max(0,this.stopAt-this.distance)));
    this.speed+=Math.max(-1.25*dt,Math.min(.81*dt,ceiling-this.speed));this.distance+=this.speed*dt;
    const beat=Math.floor(this.distance/.43);
    if(this.running&&this.beat!==null&&this.beat!==undefined&&beat!==this.beat)this.onChuff?.(this.speed,followRail(this.distance).x/RX);
    this.beat=beat;
    if(this.stopAt!==null&&this.distance>=this.stopAt-.002){this.distance=this.stopAt;this.running=false;this.speed=0;this.stopAt=null;this.onPark?.()}
    const sx=Math.min(pocket?.85:1.65,(this.host.clientWidth/WIDTH)*(devicePixelRatio||1));
    const w=Math.round(WIDTH*Math.max(.35,sx)),h=Math.round(HEIGHT*Math.max(.35,sx));
    if(!this.width||Math.abs(w-this.width)>Math.max(10,this.width*.07)){this.width=w;this.dirty=true;if(this.fallback){this.canvas.width=w;this.canvas.height=h}else this.gl.setSize(w,h,false)}
    const cueActive=Object.values(this.carCue).some(t=>now-t<6);
    if(!this.dirty&&!this.running&&!cueActive)return;
    this.dirty=false;const poses=this.positions();this.poses=poses;
    if(this.cookieRider){
      this.cookieRider.rotation.set(-.16,Math.atan2(poses[1].tz,poses[1].tx)+.21*Math.sin(now*2.13),Math.sin(now*3.87)*.13);
      this.cookieRider.position.y=.851+Math.abs(Math.sin(now*3.87))*.056
    }
    poses.forEach((p,i)=>{
      const car=CARS[i],mid=project(p.x,.38,p.z),apparent=PPU*(Math.abs(p.tx)*car.length+.42*Math.abs(p.tz));
      this.onPosition(i,mid[0],mid[1],Math.max(43,apparent),i===0?87:66);
      if(this.fallback)return;
      const b=this.bodies[i];b.position.set(p.x,0,p.z);b.rotation.y=Math.atan2(-p.tz,p.tx);
      [p.front,p.back].forEach((s,j)=>{
        const {pivot,wheel}=this.axles[i][j];pivot.position.set(s.x,RAIL_TOP+car.r,s.z);
        pivot.rotation.y=Math.atan2(-s.tz,s.tx);wheel.rotation.z=-this.distance/car.r;
      });
      if(i){const last=poses[i-1],q=CARS[i-1].length/2,r=car.length/2;
        const a=new T.Vector3(last.x-last.tx*q,.247,last.z-last.tz*q);
        const z=new T.Vector3(p.x+p.tx*r,.247,p.z+p.tz*r),rod=this.links[i-1];
        rod.position.copy(a).lerp(z,.5);rod.scale.y=a.distanceTo(z);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),z.sub(a).normalize());
      }
    });
    if(this.fallback){this.drawFallback(poses);return}
    for(const {rod,ends,start,end} of this.cranks){
      ends[0].getWorldPosition(start);ends[1].getWorldPosition(end);
      rod.scale.y=start.distanceTo(end);rod.position.copy(start).lerp(end,.5);
      rod.quaternion.setFromUnitVectors(rod.up,end.sub(start).normalize());
    }
    this.arm.rotation.z=.34+(now-(this.carCue.coach??-25)<5?1.1:.17)*Math.sin(now*8);
    this.semaphore.rotation.z=this.running&&this.stopAt===null?-.84:-.04;
    const postal=Math.max(0,Math.min(1,(now-(this.carCue.post??-25))/3.9));
    this.letter.visible=postal>0&&postal<1;
    this.letter.position.set(.09+.14*postal,.53+Math.sin(postal*Math.PI)*.33,.14);
    this.letter.rotation.z=.13+.24*Math.sin(postal*6.28);
    materials.ruby.emissiveIntensity=now-(this.carCue.lanternCar??-25)<5?.5+2*Math.sin(now*4)**2:.52;
    this.gl.render(this.world,this.camera);
  }
  drawFallback(poses){
    const c=this.fallback;c.setTransform(this.canvas.width/WIDTH,0,0,this.canvas.height/HEIGHT,0,0);c.clearRect(0,0,WIDTH,HEIGHT);
    const poly=(points,fill)=>{
      c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();
    };
    const rod=(a,b,col,w)=>{
      c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke();
    };
    for(let i=0;i<113;i++){const p=followRail(i*circuit/113);
      const at=(v,d)=>project(p.x+v*p.tx+d*p.nx,.045,p.z+v*p.tz+d*p.nz);
      poly([at(-.052,-.26),at(.052,-.26),at(.052,.26),at(-.052,.26)],'#715139');
    }
    for(const side of [-1,1]){
      c.beginPath();for(let i=0;i<=300;i++){
        const p=pointAt(TAU*i/300),q=project(p.x+side*GAUGE*.5*p.nx,RAIL_TOP,p.z+side*GAUGE*.5*p.nz);
        if(i)c.lineTo(...q);else c.moveTo(...q);
      }c.lineWidth=4;c.strokeStyle='#584637';c.stroke();c.lineWidth=1.6;c.strokeStyle='#d1af7f';c.stroke();
    }
    for(let i=1;i<poses.length;i++){const a=poses[i-1],b=poses[i],d=CARS[i-1].length/2,e=CARS[i].length/2;
      rod(project(a.x-a.tx*d,.247,a.z-a.tz*d),project(b.x+b.tx*e,.247,b.z+b.tz*e),'#9d764a',4);
    }
    poses.map((p,i)=>({p,i})).sort((a,b)=>a.p.z-b.p.z).forEach(({p,i})=>{
      const car=CARS[i],L=car.length,near=p.tx>0?1:-1;
      c.save();if(p.z<0&&this.plant>.02){const span=221*Math.min(1,this.plant*1.5);c.beginPath();c.rect(0,0,WIDTH,HEIGHT);c.moveTo(806,723-583*this.plant);c.lineTo(806-span,723);c.lineTo(806+span,723);c.closePath();c.clip('evenodd')}
      const point=(l,y,d)=>project(p.x+l*p.tx-d*p.tz,y,p.z+l*p.tz+d*p.tx);
      const box=(x,y,z,l,h,w,front,top,side)=>{
        const a=x-l/2,b=x+l/2,lo=z-w/2,hi=z+w/2,f=near>0?hi:lo,end=p.tz>0?b:a;
        poly([point(a,y,f),point(b,y,f),point(b,y+h,f),point(a,y+h,f)],front);
        poly([point(end,y,lo),point(end,y,hi),point(end,y+h,hi),point(end,y+h,lo)],side);
        poly([point(a,y+h,lo),point(b,y+h,lo),point(b,y+h,hi),point(a,y+h,hi)],top);
      };
      const wheel=(s,side)=>{
        const at=(a,r)=>project(s.x+Math.cos(a)*r*s.tx+side*.17*s.nx,RAIL_TOP+car.r+Math.sin(a)*r,s.z+Math.cos(a)*r*s.tz+side*.17*s.nz);
        const pts=[];for(let j=0;j<25;j++)pts.push(at(j*TAU/24,car.r));poly(pts,'#453933');
        const rim=[];for(let j=0;j<25;j++)rim.push(at(j*TAU/24,car.r*.77));poly(rim,'#994b38');
        for(let j=0;j<5;j++){const a=j*Math.PI/5-this.distance/car.r;rod(at(a,car.r*.68),at(a+Math.PI,car.r*.68),'#ca9b61',1.3)}
      };
      const outside=p.front.nz>0?1:-1;
      for(const a of [p.front,p.back])wheel(a,-outside);
      box(0,.235,0,L,.09,.43,'#91623f','#bc9863','#553e30');
      if(i===0){
        box(.064,.32,0,.70,.26,.32,'#305747','#50755d','#334b42');
        for(const x of [-.20,.06,.33])box(x,.322,0,.019,.269,.33,'#b38c53','#d4b680','#8b6945');
        box(-.37,.32,0,.36,.15,.4,'#8e3a38','#b86a50','#682e30');
        for(const x of [-.52,-.22])box(x,.47,0,.035,.28,.38,'#985348','#c28f5a','#613e35');
        box(-.37,.75,0,.45,.051,.47,'#324348','#627173','#293537');
        box(.258,.59,0,.093,.21,.10,'#957046','#b59a60','#635940');box(.258,.80,0,.17,.035,.16,'#4b453b','#9a825d','#343737');
      }else if(i===2){
        box(0,.32,0,L,.14,.40,'#365649','#a98952','#36483d');
        for(const [j,x] of [-.22,.01,.24].entries()){
          const color=['#a94b3d','#b69763','#50606b'][j];box(x,.46,0,.175,.125+.034*j,.16,color,'#cfad7a','#725946');
          box(x,.46,0,.024,.13+.034*j,.167,'#d6b979','#e2cfa3','#b79463');
        }
      }else {
        const color=i===1?'#964b40':'#455764';
        box(0,.32,0,L*.94,.18,.38,color,'#bca780','#443f3b');
        box(0,.51,0,L*.89,.168,.31,'#eac68b','#e9d09b','#bd9d78');
        for(let j=0;j<5;j++)box((j-2)*L*.207,.49,0,.022,.215,.39,'#694532','#ae8663','#583e33');
        box(0,.70,0,L,.061,.46,i===1?'#3c594a':'#904940',i===1?'#51725c':'#ac6151','#514239');
      }
      for(const a of [p.front,p.back])wheel(a,outside);
      c.restore();
    });
  }
}

export {carriageBody,wheels,enamelRoom};
