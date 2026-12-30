import * as T from './three.module.min.js';
import {group,star,halo,bake,rod,mat,v,tau,rand} from './town-kit.js';
export {T,group,star,halo,bake,rod,mat,v,tau,rand};
export const palette=[0xc63735,0x157568,0xffba43,0x478ac7,0xed8493,0x7556aa];
export const milk=0xffedcc,honey=0xf6b549,wine=0xa72e32,teal=0x175954,wood=0x89482e,coal=0x2b2834,brass=0xd59742,cacao=0x502821;
const pooled=new Map();
// Reduced tessellation is scoped to construction of the miniature on a desk.
// The workbench, saved toys and close-ups use the full profiles.
let small=false;
export function miniatureBuild(use,fn){
  const prev=small;
  small=use;
  try{return fn()}finally{small=prev}
}
export const tone=(n,b=.6)=>new T.Color(n).multiplyScalar(b).getHex();
export const css=n=>'#'+n.toString(16).padStart(6,'0');
function cache(k,create){
  if(!pooled.has(k)){const item=create();item.userData.shared=true;pooled.set(k,item)}
  return pooled.get(k)
}
export function paint(c,style='wood'){
  if(c?.isMaterial)return c;
  return cache(style+c,()=>style==='lamp'?new T.MeshBasicMaterial({color:c}):
    new T.MeshPhongMaterial({color:c,specular:style==='metal'?0xefd6ae:style==='glass'?0xfff7e2:0x382822,shininess:style==='metal'?64:style==='glass'?95:22,
      transparent:style==='glass',opacity:style==='glass'?.195:1,depthWrite:style!=='glass'}))
}
export function mesh(g,geo,c,x=0,y=0,z=0,finish){
  const m=new T.Mesh(geo,paint(c,finish));g.add(m);m.position.set(x,y,z);return m
}
const smaller=cache('preview',()=>new T.SphereGeometry(1,12,8)),dot=cache('previewBead',()=>new T.SphereGeometry(1,7,5));
const sphere=cache('orb',()=>new T.SphereGeometry(1,24,16)),tiny=cache('tiny',()=>new T.SphereGeometry(1,10,7));
export function oval(g,x,y,z,w,h,d,c,finish){
  const o=mesh(g,small?(Math.max(w,h,d)<.176?dot:smaller):Math.max(w,h,d)<.164?tiny:sphere,c,x,y,z,finish);o.scale.set(w,h,d);return o
}
export function bead(g,x,y,z,r,c,finish){return oval(g,x,y,z,r,r,r,c,finish)}
const rounded=cache('round',()=>{
  const geo=new T.BoxGeometry(1,1,1,4,4,4),pos=geo.attributes.position,n=geo.attributes.normal;
  const a=v(),b=v();
  for(let i=0;i<pos.count;i++){
    a.fromBufferAttribute(pos,i);b.copy(a).clampScalar(-.333,.333);a.sub(b).normalize();
    n.setXYZ(i,a.x,a.y,a.z);b.addScaledVector(a,.167);pos.setXYZ(i,b.x,b.y,b.z)
  }
  return geo
});
const square=cache('square',()=>new T.BoxGeometry());
export function box(g,x,y,z,w,h,d,c,finish,soft=true){
  const o=mesh(g,soft&&(!small||Math.min(w,h,d)>.127)?rounded:square,c,x,y,z,finish);o.scale.set(w,h,d);return o
}
export function drum(g,x,y,z,r,b,h,c,axis='y',style='wood',n=35){
  if(small)n=Math.min(n,r<.118?9:r<.346?14:19);
  const geo=cache('t'+r+'/'+b+'/'+n,()=>new T.CylinderGeometry(r,b,1,n));
  const m=mesh(g,geo,c,x,y,z,style);m.scale.y=h;
  if(axis==='z')m.rotation.x=Math.PI/2;if(axis==='x')m.rotation.z=Math.PI/2;return m
}
export function ring(g,x,y,z,r,w,c,flat=false,finish='metal'){
  const geo=cache((small?'miniB':'b')+r+'/'+w,()=>new T.TorusGeometry(r,w,small?5:7,small?(r<.24?10:17):r<.24?19:38));
  const m=mesh(g,geo,c,x,y,z,finish);if(flat)m.rotation.x=Math.PI/2;return m
}
export function cord(g,points,width,col,closed=false,segments=30){
  const path=new T.CatmullRomCurve3(points.map(p=>v(...p)),closed);
  return mesh(g,new T.TubeGeometry(path,small?Math.min(segments,15):segments,width,small?5:7,closed),col)
}
export function stamp(g,points,z,d,c,bevel=.024){
  const line=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));line.closePath();
  return mesh(g,new T.ExtrudeGeometry(line,{depth:d,bevelThickness:bevel,bevelSize:bevel,bevelSegments:small?1:3}),c,0,0,z)
}
export function canvasSheet(g,x,y,z,w,h,draw,r=512,k=512,lit=false){
  const canvas=document.createElement('canvas');canvas.width=r;canvas.height=k;
  const ctx=canvas.getContext('2d');draw?.(ctx,r,k);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const material=new (lit?T.MeshBasicMaterial:T.MeshLambertMaterial)({map,transparent:true,depthWrite:false});
  const sheet=mesh(g,new T.PlaneGeometry(w,h),material,x,y,z);
  sheet.userData.sheet=true;sheet.userData.ctx=ctx;return sheet
}
export function mark(g,x,y,z,w,h,title,ink='#fff1cd',bg=null){
  return canvasSheet(g,x,y,z,w,h,(c,r,k)=>{
    if(bg){c.fillStyle=bg;c.fillRect(0,0,r,k);c.lineWidth=3;c.strokeStyle='#ffda8955';c.strokeRect(6,6,r-12,k-12)}
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.round(k*.67)+'px Georgia,"Microsoft YaHei",sans-serif';c.fillText(title,r*.5,k*.537,r*.91)
  },512,Math.max(42,Math.round(512*h/w)),true)
}
export function face(g,x,y,z,r=.25){
  for(const s of [-1,1]){
    oval(g,x+s*r*.68,y,z,r*.15,r*.195,r*.105,coal);bead(g,x+s*r*.68+.02,y+r*.056,z+r*.122,r*.052,0xfffaff,'lamp');
    oval(g,x+s*r*.98,y-.34*r,z-.019,r*.213,r*.11,r*.061,0xf18a7e)
  }
  cord(g,[[x-.28*r,y-.29*r,z+.006],[x,y-.44*r,z+.014],[x+.28*r,y-.29*r,z+.006]],.068*r,coal,false,10)
}
export function ribbon(g,x,y,z,r,c){
  const p=group(g,x,y,z);p.scale.setScalar(r);
  for(const sign of [-1,1]){
    const q=group(p);q.rotation.z=sign*.22;
    oval(q,sign*.43,0,0,.48,.299,.19,c);
    oval(q,sign*.467,0,.156,.251,.105,.034,tone(c,.64));
    box(q,sign*.206,-.44,-.02,.235,.72,.124,c).rotation.z=sign*.31
  }
  bead(p,0,0,.174,.214,honey,'metal');return p
}
export function pine(g,x,y,z,size,tint=teal,decorate=true){
  const p=group(g,x,y,z);p.scale.setScalar(size);
  drum(p,0,.15,0,.061,.078,.29,cacao);
  for(let j=0;j<4;j++){
    const r=.36-j*.058,h=.4+j*.17;
    drum(p,0,h,0,.014,r,.439,j%2?tint:tone(tint,.84),'y','wood',13);
    drum(p,0,h+.069,0,.012,r*.84,.382,0xfff9eb,'y','wood',13);
    if(decorate)for(let i=0;i<7;i++){const a=i*tau/7+j*.36;bead(p,Math.sin(a)*r*.75,h-.099,Math.cos(a)*r*.75,.032,i%3?0xffce65:0xed5945,'lamp')}
  }
  if(decorate)star(p,0,1.21,0,.117);return p
}
export function critter(g,kind,x,y,z,r,c=wine){
  const p=group(g,x,y,z);p.scale.setScalar(r);
  const peng=kind==='pip',fox=kind==='fox',cat=kind==='cat',bird=kind==='bird',coat=peng?0x203553:fox?0xc85a23:cat?0xe4ab69:bird?c:0xaa6841;
  oval(p,0,.509,0,.48,.545,.402,coat);oval(p,0,.43,.14,.404,.41,.294,milk);
  for(const side of [-1,1]){
    oval(p,side*.26,.101,.126,.207,.126,.245,peng||bird?honey:coat);
    oval(p,side*.42,.59,0,.165,.302,.167,coat).rotation.z=side*.42;
    if(cat||fox){
      const ear=stamp(p,[[side*.54,1.233],[side*.471,1.762],[side*.108,1.399]],-.043,.14,coat,.053);
      stamp(p,[[side*.449,1.333],[side*.418,1.632],[side*.238,1.437]],.105,.015,0xeb9580);
    }else if(!peng&&!bird){
      bead(p,side*.418,1.46,0,.209,coat);bead(p,side*.418,1.46,.089,.144,0xe39e76)
    }
  }
  oval(p,0,1.11,0,.579,.544,.482,coat);
  for(const side of [-1,1]){
    if(peng||fox)oval(p,side*.168,1.031,.296,.308,.321,.193,milk);
    const f=side*.218;
    if(cat)cord(p,[[f-.081,1.064,.428],[f,1.114,.457],[f+.081,1.064,.428]],.024,coal);
    else{oval(p,f,1.103,.477,.061,.076,.039,coal);bead(p,f+.013,1.132,.511,.019,milk,'lamp')}
    oval(p,side*.339,.983,.417,.079,.041,.038,0xef9a85)
  }
  if(peng||bird)oval(p,0,.976,.525,.139,.066,.103,honey);
  else{oval(p,0,.948,.424,.217,.146,.125,milk);oval(p,0,.994,.541,.084,.053,.039,coal)}
  ring(p,0,.787,0,.415,.091,c,true,'wood');box(p,-.193,.544,.449,.177,.5,.081,c).rotation.z=-.23;
  if(peng||bird||fox){
    drum(p,0,1.638,0,.118,.506,.446,c);ring(p,0,1.438,0,.477,.067,milk,true,'wood');bead(p,0,1.899,0,.139,milk)
  }
  if(cat||fox)cord(p,[[.21,.25,-.12],[.656,.34,0],[.79,.622,.04],[.68,.889,.054]],.107,coat);
  if(kind==='bear')ribbon(p,0,.757,.415,.32,c);
  return p
}
// Only textures and meshes created for this visit are retired. The town's geometry cache is shared.
export function retire(root){
  if(!root)return;
  const geos=new Set(),mats=new Set();
  root.traverse(o=>{
    if(o.geometry&&!o.geometry.userData.shared&&!o.isSprite)geos.add(o.geometry);
    if(o.userData.sheet||o.isSprite||o.material?.userData?.local)mats.add(o.material)
  });
  for(const g of geos)if(!g.userData.shared)g.dispose();
  for(const m of mats){if(!m)continue;if(m.map&&m.map.image?.getContext&&m.map.userData.owned!==false&&!m.isSpriteMaterial)m.map.dispose();m.dispose()}
  root.removeFromParent()
}
