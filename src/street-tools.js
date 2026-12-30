import {finishCabin} from './frost-detail.js';
import {ovalName} from './winter-writing.js';
import * as T from './three.module.min.js';
import {group,model,block,tube,ball,band,rod,star,tau,rand,v,halo} from './town-kit.js';
import {put,littleModel} from './sugarloaf.js';
import {tablet} from './snow-distance.js';

export const gold=0xe7a43f,white=0xf5fbff,sugar=0xffdf95,red=0xcb2334,wine=0x7f1831,navy=0x103652,ivory=0xffedbd,leaf=0x20765a,pine=0x104738,sea=0x128384,ink=0x27192b,wood=0x632e28,toffee=0xb76127,sky=0x87c6ed,light=0xffda76,pink=0xfc8990,plum=0x633056,blue=0x2268aa;
const fine=new T.SphereGeometry(1,10,7),tiny=new T.SphereGeometry(1,6,4);
export function drop(g,x,y,z,w,h,d,c,lit=false){
  const o=model(g,Math.max(w,h,d)>.178?fine:tiny,c,x,y,z,lit);o.scale.set(w,h,d);return o
}
export function part(g,name,x=0,y=0,z=0,s=1,yaw=0,paint){
  const o=put(g,tablet?littleModel(name):name,paint,x,y,z);o.rotation.y=yaw;
  if(Array.isArray(s))o.scale.set(...s);else o.scale.setScalar(s);return o
}
export function disc(g,x,y,z,r,d,c,n=20,lit=false){
  const p=tube(g,x,y,z,r,r,d,c,n,lit);p.rotation.x=1.570796327;return p
}
export function cut(g,pts,z,d,c,b=.014){
  const shape=new T.Shape(pts.map(a=>new T.Vector2(...a)));shape.closePath();
  const geom=new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1,bevelEnabled:b>0});
  return model(g,geom,c,0,0,z-d*.5)
}
export function curve(g,p,w,c,steps=18,lit=false){
  const line=new T.CatmullRomCurve3(p.map(q=>v(...q)));
  return model(g,new T.TubeGeometry(line,steps,w,6,false),c,0,0,0,lit)
}
export function beam(g,x,y,xx,yy,z,w,d,c){
  const q=block(g,(x+xx)*.5,(y+yy)*.5,z,Math.hypot(xx-x,yy-y)+.013,w,d,c);q.rotation.z=Math.atan2(yy-y,xx-x);return q
}
export function warp(parent,x=0,y=0,z=0){const q=group(parent,x,y,z);q.userData.pivot=true;return q}
// One indexed group per paint pass. Positions stay local so instanced metal
// letters, rolling wheels and other articulated parts use their own pivot.
const paints=[new T.MeshLambertMaterial({vertexColors:true}),new T.MeshBasicMaterial({vertexColors:true})];
finishCabin(paints[0]);
export function merge(root,shadow=false){
  root.updateWorldMatrix(true,true);
  function compress(p,casts){
    const packets=[[],[]],inv=p.matrixWorld.clone().invert();
    function collect(q){
      if(q!==p&&q.userData.pivot){compress(q,false);return}
      if(q.isMesh){
        const m=q.material;if(!m||m.isShaderMaterial||m.map||m.transparent||q.isInstancedMesh)return;
        packets[+!!m.isMeshBasicMaterial].push(q)
      }else for(const k of q.children)collect(k)
    }
    collect(p);
    for(const [j,packet] of packets.entries()){
      if(!packet.length)continue;
      let n=0,total=0;
      for(const o of packet){n+=o.geometry.attributes.position.count;total+=o.geometry.index?.count||o.geometry.attributes.position.count}
      const g=new T.BufferGeometry(),pos=new Float32Array(n*3),norm=new Int8Array(n*3),color=new Uint8Array(n*3),idx=n>65535?new Uint32Array(total):new Uint16Array(total);
      let inc=0,i=0;const u=v(),m=new T.Matrix4(),nrm=new T.Matrix3();
      for(const o of packet){
        const a=o.geometry.attributes,ii=o.geometry.index,start=i,paint=o.material.color;
        m.multiplyMatrices(inv,o.matrixWorld);nrm.getNormalMatrix(m);
        for(let k=0;k<a.position.count;k++,i++){
          u.fromBufferAttribute(a.position,k).applyMatrix4(m).toArray(pos,3*i);
          u.fromBufferAttribute(a.normal,k).applyMatrix3(nrm).normalize().multiplyScalar(127).round().toArray(norm,3*i);
          if(a.color)u.fromBufferAttribute(a.color,k);else u.set(paint.r,paint.g,paint.b);
          u.clampScalar(0,1).multiplyScalar(255).round().toArray(color,3*i)
        }
        for(let k=0;k<(ii?.count??a.position.count);k++)idx[inc++]=start+(ii?ii.getX(k):k);
        o.removeFromParent()
      }
      g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(norm,3,true));g.setAttribute('color',new T.BufferAttribute(color,3,true));g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();
      const q=model(p,g,paints[j]);q.castShadow=!j&&casts;q.receiveShadow=!j&&casts
    }
  }
  compress(root,shadow);
  function clear(p){for(const q of [...p.children])if(q.isGroup){clear(q);if(!q.userData.pivot&&!q.children.length)q.removeFromParent()}}
  clear(root);return root
}
const css=n=>'#'+n.toString(16).padStart(6,'0');
export function board(g,x,y,z,w,h,zh,en,bg=navy){
  const main=w>1.7&&h>.39;
  const a=w*(main?1.102:1.064),b=main?Math.max(h*1.215,a*.266):Math.max(h,a*.244);
  const center=group(g,x,y,z+.052);
  const plate=[[-.481,0],[-.405,.368],[-.253,.388],[0,.439],[.253,.388],[.405,.368],[.481,0],[.405,-.368],[.253,-.388],[0,-.439],[-.253,-.388],[-.405,-.368]];
  cut(center,plate.map(([x,y])=>[x*a,y*b]),-.083,.129,wood,.01);
  const face=new T.Mesh(new T.PlaneGeometry(a,b),ovalName(zh,en,bg));center.add(face);return face
}
