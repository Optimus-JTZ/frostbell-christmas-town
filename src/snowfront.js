import {windowToy,runToy} from './frost-detail.js';
import {picture} from './winter-options.js';
import {joinery,crownShop} from './belfries.js';
import {storefront} from './festival-lane.js';
import * as T from './three.module.min.js';
import {group,model,block,tube,ball,band,rod,star,tau,rand,v,halo} from './town-kit.js';

import {tablet} from './snow-distance.js';
import {drop,curve,cut,disc,beam,warp,merge,part,board,gold,white,sugar,red,wine,navy,ivory,leaf,pine,sea,ink,wood,toffee,sky,light,pink,plum,blue} from './street-tools.js';
import {signet,merchandise,landmarks} from './signets.js';
import {list} from './maker-names.js';
import {lights as trims} from './sill.js';
// Paint, structure, silhouette, glass, marquee, window spacing, feature height.
const schemes=[
 [0xb16b37,wood,pine,'saw',0,1.215,3.365], [0xb17088,plum,sea,'pillow',2,1.192,3.496],
 [0x3a586e,navy,wine,'loft',3,1.168,3.644], [0x31819e,navy,red,'waves',1,1.19,3.367],
 [0x74b7a5,pine,red,'dutch',4,1.197,3.621], [0x598cb9,navy,blue,'ice',5,1.167,3.721],
 [0xd04e53,wine,red,'curls',2,1.199,3.577],[0x5c9c73,pine,0x9c3725,'glass',0,1.182,3.57],
 [0x95512b,pine,red,'birds',3,1.189,3.556],[0x1c5c5d,0x173942,0xe89431,'spire',1,1.132,3.745],
 [0xea8c92,plum,0x309f95,'icing',4,1.172,3.636],[0x374370,0x29204a,blue,'vault',1,1.145,3.568],
 [0x4e829a,navy,red,'terrace',0,1.213,3.613],[0xbd3947,wine,pine,'gift',4,1.194,3.536],
 [0xa54f51,wine,sea,'tent',2,1.205,3.568],[0x287789,navy,toffee,'wind',1,1.187,3.615],
 [0x824260,plum,wine,'organ',3,1.157,3.684],[0xbe622b,wood,red,'cottage',2,1.167,3.735],
 [0x3e686e,navy,red,'control',0,1.163,3.406],[0x266764,pine,red,'engine',5,1.181,3.313],
 [0x4b80b3,navy,blue,'hangar',1,1.176,3.546],[0xbb6236,0x6c3022,sea,'kiln',2,1.166,3.913],
 [0x74513c,0x44302f,pine,'books',3,1.215,3.464],[0x913834,wood,pine,'chocolate',4,1.198,3.274],
 [0x619398,navy,red,'tailor',2,1.181,3.646],[0x99708e,plum,pine,'petals',5,1.197,3.666],
 [0x48768c,navy,red,'cape',0,1.171,3.721],[0x9e3342,wine,leaf,'mail',1,1.182,3.61],
 [0x9a512d,wood,pine,'fox',3,1.196,3.63],[0xc47542,0x62202a,red,'oven',4,1.197,3.588]
];

function summit(f){
  const arc=(h,r,a=0)=>Array.from({length:13},(_,j)=>[-2.195*Math.cos(Math.PI*j/12),h+r*Math.sin(Math.PI*j/12)+a*Math.sin(j*1.57)**2]);
  switch(f){
    case 'saw':return [[-2.18,2.62],[-.77,4.07],[-.68,3.215],[.797,4.248],[.854,3.244],[2.17,4.004]];
    case 'pillow':return arc(2.592,1.769,.321);
    case 'loft':return [[-2.168,2.47],[-1.529,3.883],[0,4.961],[1.529,3.883],[2.168,2.47]];
    case 'waves':return [[-2.172,2.746],[-1.691,2.636],[-.934,2.709],[0,2.946],[.874,2.71],[1.653,2.664],[2.173,2.783]];
    case 'dutch':return [[-2.131,2.883],[-1.733,2.885],[-1.733,3.474],[-1.346,3.474],[-1.346,4.059],[-.834,4.059],[-.834,4.643],[.834,4.643],[.834,4.059],[1.346,4.059],[1.346,3.474],[1.733,3.474],[1.733,2.885],[2.131,2.883]];
    case 'ice':return [[-2.156,2.579],[-1.571,4.327],[-1.02,3.537],[0,5.127],[1.02,3.537],[1.571,4.327],[2.156,2.579]];
    case 'curls':return arc(2.713,1.682,.086);
    case 'glass':return [[-2.18,2.592],[-1.539,3.618],[0,4.71],[1.539,3.618],[2.18,2.592]];
    case 'birds':return [[-2.193,2.669],[-1.501,3.699],[-1.023,3.022],[0,4.962],[1.023,3.022],[1.501,3.699],[2.193,2.669]];
    case 'spire':case 'tailor':return [[-2.21,2.559],[-1.577,2.786],[-1.036,3.306],[-.153,4.981],[.18,4.981],[1.022,3.302],[1.568,2.782],[2.21,2.553]];
    case 'icing':case 'petals':return arc(2.632,1.835,.241);
    case 'vault':return arc(2.612,2.08);
    case 'terrace':case 'chocolate':return [[-2.2,2.673],[-1.873,3.049],[1.873,3.049],[2.2,2.673]];
    case 'gift':return [[-2.149,3.32],[2.149,3.32]];
    case 'tent':return [[-2.209,2.683],[-.175,4.612],[.175,4.612],[2.209,2.683]];
    case 'wind':return [[-2.217,2.819],[-1.384,3.128],[.644,4.672],[1.265,4.29],[2.206,2.621]];
    case 'organ':return [[-2.204,2.739],[-1.741,3.72],[-1.025,4.201],[0,4.532],[1.025,4.201],[1.741,3.72],[2.204,2.739]];
    case 'control':return [[-2.217,2.566],[-1.802,3.289],[-1.227,3.289],[-1.227,3.98],[1.227,3.98],[1.227,3.289],[1.802,3.289],[2.217,2.566]];
    case 'engine':return [[-2.209,2.667],[-1.661,3.214],[-1.278,3.214],[-.884,4.038],[.918,4.038],[1.288,3.224],[1.761,3.224],[2.209,2.669]];
    case 'hangar':return arc(2.785,1.243);
    case 'kiln':return arc(2.552,1.811);
    case 'books':return [[-2.211,2.583],[-.191,4.32],[.21,4.32],[2.211,2.583]];
    case 'cape':return [[-2.21,2.626],[-1.466,3.27],[1.466,3.27],[2.21,2.626]];
    case 'mail':return [[-2.147,3.044],[-1.713,3.014],[-1.164,4.121],[1.184,4.121],[1.671,3.025],[2.147,3.025]];
    case 'fox':return [[-2.162,2.62],[-1.544,4.444],[-.692,3.993],[0,4.399],[.692,3.993],[1.544,4.444],[2.162,2.62]];
    case 'oven':return arc(2.65,1.911);
    default:return [[-2.162,2.526],[0,5.035],[2.162,2.526]]
  }
}
function ridge(g,i,scheme,close){
  const [wall,frame,accent,f]=scheme,pts=summit(f),high=Math.max(...pts.map(p=>p[1]));
  const pastel=[1,5,6,7,10,15,17,24,25,29].includes(i),timber=pastel?ivory:frame;
  cut(g,[[-1.897,2.19],[1.897,2.19],...pts.slice().reverse()],0,3.079,[7,11,25].includes(i)?0x287785:wall,close?.021:0);
  const line=[];
  for(let j=0;j<pts.length-1;j++){
    const [x,y]=pts[j],[u,h]=pts[j+1];
    beam(g,x,y,u,h,0,.216,3.637,frame);
    beam(g,x,y+.136,u,h+.136,0,.157,3.722,white);
    if(close){
      beam(g,x,y-.027,u,h-.027,1.851,.109,.112,accent);
      beam(g,x,y-.106,u,h-.106,1.83,.032,.092,gold);
      const n=Math.max(1,Math.round(Math.hypot(x-u,y-h)/.303));
      for(let k=0;k<n;k++){
        const t=k/n,p=x+(u-x)*t,a=y+(h-y)*t;
        drop(g,p,a+.11,1.834,.211,.092+.055*rand(k+i),.093,white);
        drop(g,p,a-.138,1.916,.039,.056,.042,k%3?light:0xfffcdc,true);
        if(i===5||i===17||i===24)drop(g,p,a+.044,1.91,.047,.072+.22*rand(j+i+k),.049,white);
        if(i===7||i===25)block(g,p,a+.203,-.21,.048,.051,3.237,frame)
      }
    }
  }
  if(close){
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const x=s*(1.831-j*.13);
        beam(g,x,2.367,x-s*.458,2.761,1.59,.048,.091,frame)
      }
      block(g,s*1.88,1.216,0,.046,1.968,2.94,wall);
      for(const z of [-1.461,0,1.465])block(g,s*1.909,1.286,z,.087,2.518,.083,frame);
      for(let k=-1;k<=1;k++)block(g,s*1.911,.21+.093*(k+1),0,.111,.054,3.023,frame)
    }
  }
  if(['engine','oven','cottage','saw','chocolate','loft','birds','kiln','control','books','saw','dutch','fox','organ','pillow','hangar','mail'].includes(f)){
    const x=i%2?1.235:-1.262,y=i===29?5.141:high-.026;
    if([19,29,21,23].includes(i)){
      tube(g,x,y-.766,-.832,.292,.379,1.653,i===19?navy:wood,12);
      tube(g,x,y+.088,-.832,.424,.311,.241,accent,12);
      tube(g,x,y+.221,-.832,.431,.446,.097,gold,12);
      if(close)band(g,x,y+.291,-.832,.352,.081,white,false,false,16)
    }else{
      block(g,x,y-.881,-.731,.46,1.828,.48,wood);block(g,x,y-.027,-.731,.583,.14,.571,accent);
      block(g,x,y+.063,-.731,.621,.104,.613,white)
    }
    return [x,y+.291,-.787]
  }
}

function front(parent,i,scheme,close,baking=false){
  const [wall,frame,accent,f,k,w,y]=scheme;
  const stack=ridge(parent,i,scheme,close);
  trims(parent,i,scheme,close,merchandise);
  const mark=group(parent,0,y,1.896);
  const motion=signet(mark,i,frame,accent,close,parent);
  if(close){
    board(parent,0,2.391,2.069,2.573,.592,list[i].zh,list[i].en,frame);
    for(let j of [-1,1]){
      const bracket=group(parent,1.944*j,1.272,.02);bracket.rotation.y=j*Math.PI*.5;
      block(bracket,0,.591,.104,1.409,1.242,.14,frame);
      const roof=block(bracket,0,1.248,.229,1.606,.13,.455,frame);roof.rotation.x=.203;
      block(bracket,0,1.342,.229,1.64,.099,.444,white).rotation.x=.203;
      for(const side of [-1,1]){
        block(bracket,side*.539,.541,.182,.059,1.143,.036,gold);
        block(bracket,side*.541,1.123,.247,.036,.323,.033,gold)
      }
      board(bracket,0,.846,.26,1.494,.367,list[i].zh,list[i].en,frame);
      block(bracket,0,.244,.239,1.222,.432,.049,accent);
      for(let q=-2;q<=2;q++)drop(bracket,q*.223,.234,.291,.047,q?.057:.106,.047,ivory,true);
      const x=j*1.573;
      rod(parent,[x,2.233,1.56],[x,2.294,1.956],.037,gold);
      const s=group(parent,x,2.296,1.926);
      tube(s,0,.059,0,.152,.155,.263,sugar,8,true);
      tube(s,0,.265,0,.036,.203,.156,frame,8);tube(s,0,-.112,0,.169,.108,.091,frame,8);
      drop(s,0,.341,0,.167,.061,.169,white);
      for(let m of [-1,1])rod(s,[m*.101,-.103,.095],[m*.101,.207,.116],.013,wood);
    }
  }else block(parent,0,2.388,1.803,2.371,.395,.261,frame);
  storefront(parent,i,scheme,close);
  if(close)joinery(parent,i,scheme,summit(scheme[3]));
  if(!baking)crownShop(parent,i,scheme,summit(scheme[3]),!close);
  merge(parent,close);return {stack,motion}
}
// The four orthographic projections share one atlas. Project onto stepped
// walls so bays, eaves, doors and rear windows retain their own parallax.
const reliefMaterials=[];
export function relief(g,i,school=false){
 let icing=reliefMaterials[+school];
 if(!icing){
   const map=new T.TextureLoader().load(school?'./room/school-glass.webp':'./room/ginger-front.webp');
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   icing=reliefMaterials[+school]=new T.MeshBasicMaterial({map,alphaTest:.39});
 }
 const p=[],uv=[],index=[],norm=[];
 for(let d=0;d<4;d++){
   const w=school?(d?192:384):(d?144:304),h=school?(d?228:456):(d?171:361),
         ox=school?i%4*w+(d===3?768:0):i%6*w+(d===3?864:0),
         oy=school?Math.floor(i/4)*h+(d?912+(d===2?456:0):0):Math.floor(i/6)*h+(d?1805+(d===2?855:0):0);
   const a=d*Math.PI/2,si=Math.sin(a),co=Math.cos(a),side=d%2;
   const ys=school?(side?[[0,1.97],[.47,1.97],[2.72,1.97],[2.91,2.083],[3.319,1.948]]:d===0?
     [[0,2.031],[.367,1.921],[.92,1.85],[1.92,1.857],[2.223,2.163],[2.734,2.224],[3.01,2.161],[5.34,2.161]]:
     [[0,1.601],[2.814,1.601],[3.072,1.73]]):side?[[0,1.961],[.41,1.976],[.67,1.956],[1.59,1.956],[1.91,2.144],[2.56,2.149],[2.632,2.042]]:d===0?
     [[0,1.991],[.34,1.914],[.707,1.889],[1.899,1.89],[2.072,2.067],[2.638,2.079],[2.784,1.897],[5.97,1.897]]:
     [[0,1.824],[2.03,1.837],[2.27,1.959],[2.53,1.899],[5.928,1.899]];
   const xs=side?[[-1.81,0],[-1.34,0],[-.734,.011],[-.652,.122],[.652,.122],[.734,.011],[1.41,0],[1.911,0]]:
     [[-2.48,0],[-1.868,0],[-1.655,.132],[-.764,.132],[-.635,0],[.635,0],[.764,.132],[1.655,.132],[1.868,0],[2.48,0]];
   for(let m=0;m<ys.length;m++){
     const [y,b]=ys[m];
     for(let n=0;n<xs.length;n++){
       const [x,dz]=xs[n],z=b+(y<2.64&&d!==2?dz:0),k=p.length/3;
       p.push(x*co+z*si,y,z*co-x*si);norm.push(si,0,co);
       uv.push((ox+w*(x/5.2+.5))/(school?1536:1824),1-(oy+h*(1-Math.max(.029,y)/6.175))/(school?1832:3516));
       if(n&&m)index.push(k-xs.length-1,k-xs.length,k,k-xs.length-1,k,k-1)
     }
   }
 }
 const f=new T.BufferGeometry();
 for(const [k,v,n] of [['position',p,3],['uv',uv,2],['normal',norm,3]])f.setAttribute(k,new T.Float32BufferAttribute(v,n));
 f.setIndex(index);const shell=new T.Mesh(f,icing);g.add(shell)
}
// At tablet distances the cornices cover a few pixels. Integrate the
// directional and ambient terms at build time, keeping highlights on the
// snowy side of the roof. This also folds lamp glass into the roof draw.
const bakedShell=new T.MeshBasicMaterial({vertexColors:true});
export function frostLight(g){
 const v=v3Scratch,normal=new T.Matrix3().getNormalMatrix(g.matrixWorld);
 const pos=[],color=[],idx=[];
 for(const o of [...g.children]){
   const geo=o.geometry;if(!geo?.index||!geo.attributes.color)continue;
   const {position:p,normal:n,color:c}=geo.attributes,k0=pos.length/3;
   for(let j=0;j<p.count;j++){
     pos.push(p.getX(j),p.getY(j),p.getZ(j));
     v.fromBufferAttribute(n,j).applyMatrix3(normal).normalize();
     const sun=Math.max(0,-.535*v.x+.779*v.y+.357*v.z),rim=Math.max(0,.387*v.x+.379*v.y-.839*v.z);
     const r=c.getX(j),b=c.getZ(j),m=c.getY(j),lit=o.material.isMeshBasicMaterial;
     if(lit)color.push(r,m,b);
     else color.push(r*(.25+.462*sun+.257*rim)+.013,m*(.27+.419*sun+.37*rim)+.013,b*(.413+.282*sun+.599*rim)+.023)
   }
   for(const i of geo.index.array)idx.push(k0+i);
   o.removeFromParent();geo.dispose()
 }
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 q.setAttribute('color',new T.Uint8BufferAttribute(color.map(v=>Math.min(255,v*255)),3,true));q.setIndex(idx);
 g.add(new T.Mesh(q,bakedShell))
}
const v3Scratch=new T.Vector3();
function skyline(g,i,scheme){
 const [wall,frame,accent,f]=scheme,pts=summit(f);
 block(g,0,1.227,0,3.76,2.45,3.409,frame);
 cut(g,[[-1.881,2.393],[1.881,2.393],...pts.slice().reverse()],0,3.544,wall,0);
 for(let j=1;j<pts.length;j++){
   const [x,y]=pts[j-1],[u,h]=pts[j];
   beam(g,x,y,u,h,0,.2,3.69,frame);
   beam(g,x,y+.136,u,h+.136,0,.165,3.732,white)
 }
 crownShop(g,i,scheme,pts,true);
 merge(g);if(tablet)frostLight(g);relief(g,i)
}
// Offline orthographic pass for the four shop elevations. Live roof geometry
// has its own silhouette at every distance and is left out of these materials.
export function elevation(i){
  const shop=new T.Group();front(shop,i,schemes[i],true,true);return shop
}
export function makeShop(parent,i,lights){
  const lod=new T.LOD(),near=new T.Group(),far=new T.Group();
  parent.add(lod);lod.addLevel(near,0);lod.addLevel(far,tablet?12.25:20.8,.077);

  const {stack,motion}=front(near,i,schemes[i],true);skyline(far,i,schemes[i]);
  shops.push({near,motion,lod,parent,toy:windowToy(i,lod,near)});
  parent.updateWorldMatrix(true,true);
  const place=(x,y,z)=>v(x,y,z).applyMatrix4(parent.matrixWorld).toArray();
  if(stack){lights.chimneys??=[];lights.chimneys.push(...place(...stack))}
  for(let s of [-1,1]){
    lights.push([...place(1.19*s,1.369,1.96),1.786,0xff9638]);
    lights.push([...place(s*1.581,2.322,2.132),1.076,0xffd47a])
  }
}
const shops=[];
export function registerFacade(parent,lod,near,motion,i){shops.push({parent,lod,near,motion,toy:windowToy(i+30,lod,near)})}
export function facadeTick(t,game,cam){
  // A child at the door must always see the sign, even when a normal lens
  // has to back away. Use horizontal range from the player for this decision.
  const onFoot=game?.active&&game.mode==='walk'&&!game.ride;
  const dx=cam.position.x-(game?.x||0),dz=cam.position.z-(game?.z||0),D=Math.max(.01,Math.hypot(dx,dz));
  for(const p of shops){
    const {parent,lod,near}=p;
    const x=game?.x-parent.position.x,z=game?.z-parent.position.z;
    const along=-(x*dx+z*dz)/D,cross=Math.abs(x*dz-z*dx)/D;
    // Keep the whole building out of the foreground when the camera backs
    // through the opposite side of an alley. Hysteresis prevents flicker.
    const margin=parent.scale.x*2.27+(p.hidden?.52:.06)+(game?.pilot?.shop||0)*.71;
    p.hidden=onFoot&&along>.79&&along<D+1.98&&cross<margin+Math.min(.88,along*.161);
    parent.visible=!p.hidden;
    const reach=tablet?(picture.distance?7.4:p.pin?6.42:5.65):picture.distance?13:(p.pin?10.1:9);
    if(tablet){
      const far=lod.levels[1], lateral=Math.abs(game?.pilot?.vx||0)+Math.abs(game?.pilot?.vz||0);
      if(lateral>.41||game?.ride||game?.path?.length)p.lastMoving=t;
      const fast=game?.smooth||(!game?.sharp&&(t-(p.lastMoving??-4)<.8||game?.world?.worldScale<.99));
      far.distance=picture.distance?(picture.level===3?16.85:14.55):fast?8.75:10.62
    }else lod.levels[1].distance=picture.distance?(picture.level===3?39:29):picture.level===0?11.5:20.8
    // Keep just the featured shop in full detail during the paper tour.
    const pilot=cam.userData.air&&cam.position.distanceToSquared(parent.position)<(tablet?685:1060);
    let featured=false;
    if(pilot){
      const pos=parent.position.clone();pos.y+=2.18;pos.project(cam);
      featured=pos.z<1&&Math.abs(pos.x)<(p.pin?.76:.62)&&Math.abs(pos.y)<.84
    }
    const pin=onFoot&&x*x+z*z<reach*reach||featured;
    if(pin){
      if(!p.pin){lod.autoUpdate=false;for(const l of lod.levels)l.object.visible=l.object===near}
    }else if(p.pin){lod.autoUpdate=true;lod.update(cam)}
    p.pin=pin;
    runToy(p,x*x+z*z,t);if(near.visible&&parent.visible)p.motion?.(t)
  }
}
export {landmarks};
