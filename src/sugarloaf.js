import {library as bespoke} from './midwinter-models.js';
// Blender's evaluated mesh with split loop normals and baked contact shading.
// Each piece shares attributes, even for the different paint colours of the cottages.
import * as T from './three.module.min.js';
import {library as tinyStreet} from './avenue-tablet.js';
import {library as street} from './avenue-models.js';
import {library as mini} from './festival-tablet.js';
import {library as crafts} from './festival-models.js';
import {library as compact} from './lodge-tablet.js';
import {library as inside} from './inside-models.js';
import {library as fair} from './fair-models.js';
import {library as district} from './district-models.js';
import {atlas} from './frost-models.js';
import {library} from './hearth-models.js';
import {library as atelier} from './atelier-models.js';
import {library as voyager} from './traveller-tablet.js';
const bank=new Map();
const materials=[new T.MeshLambertMaterial({vertexColors:true}),new T.MeshBasicMaterial({vertexColors:true})];
const srgb=Float32Array.from({length:256},(_,i)=>{let f=i/255;return f<.04045?f/12.92:((f+.055)/1.055)**2.4});
function unpack([lit,n,str]){
  const bytes=str instanceof Uint8Array?str:Uint8Array.fromBase64?Uint8Array.fromBase64(str):Uint8Array.from(atob(str),c=>c.charCodeAt(0));
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),p=new Float32Array(3*n),norm=new Int8Array(3*n),tag=new Uint8Array(n);
  const ao=new Float32Array(n),rgb=new Float32Array(3*n);
  for(let i=0;i<n;i++){
    const j=14*i;tag[i]=bytes[j+12];ao[i]=bytes[j+13]/255;
    for(let k=0;k<3;k++){
      p[i*3+k]=view.getInt16(j+k*2,true)/4096;
      norm[i*3+k]=view.getInt8(j+k+6);
      rgb[i*3+k]=srgb[bytes[j+k+9]]*ao[i]
    }
  }
  const base=new T.BufferGeometry();
  base.setAttribute('position',new T.BufferAttribute(p,3));
  base.setAttribute('normal',new T.BufferAttribute(norm,3,true));
  base.setAttribute('color',new T.BufferAttribute(rgb,3));
  if(tag.some(v=>v>=8)){
    const finish=tag.slice();
    for(let i=0;i<n;i++){if(tag[i]>=8)tag[i]=0;else finish[i]=0}
    base.setAttribute('finish',new T.BufferAttribute(finish,1));
  }
  base.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,bytes.byteOffset+n*14,(bytes.byteLength-n*14)/2),1));
  base.computeBoundingSphere();base.userData.shared=true;
  const tinted=tag.some(Boolean),tints=new Map();
  return colors=>{
    if(!colors||!tinted)return [lit,base];
    const key=colors.join('.');
    if(!tints.has(key)){
      const copy=new T.BufferGeometry(),attr=base.attributes,paint=rgb.slice();
      const table=colors.map(c=>new T.Color(c));
      for(let i=0;i<n;i++)if(tag[i]){const c=table[tag[i]-1];if(c){paint[i*3]=c.r*ao[i];paint[i*3+1]=c.g*ao[i];paint[i*3+2]=c.b*ao[i]}}
      if(attr.finish)copy.setAttribute('finish',attr.finish);
      copy.setIndex(base.index);copy.setAttribute('position',attr.position);copy.setAttribute('normal',attr.normal);
      copy.setAttribute('color',new T.BufferAttribute(paint,3));copy.boundingSphere=base.boundingSphere;copy.userData.shared=true;
      tints.set(key,copy)
    }
    return [lit,tints.get(key)]
  }
}
export function littleModel(name){const k='Lite'+name;return bespoke[k]||voyager[k]||atelier[k]||tinyStreet[k]||mini[k]||compact[k]?k:name}
export function pieces(name){
  if(!bank.has(name))bank.set(name,(bespoke[name]||voyager[name]||atelier[name]||tinyStreet[name]||street[name]||crafts[name]||mini[name]||library[name]||fair[name]||inside[name]||compact[name]||district[name]||atlas[name]).map(unpack));
  return bank.get(name)
}
export function put(parent,name,colors=null,x=0,y=0,z=0){
  pieces(name);
  const root=new T.Group();root.name=name;root.position.set(x,y,z);parent.add(root);
  for(const decode of bank.get(name)){
    const [lit,geo]=decode(colors);
    const obj=new T.Mesh(geo,materials[lit]);obj.castShadow=obj.receiveShadow=!lit;
    root.add(obj)
  }
  return root
}
