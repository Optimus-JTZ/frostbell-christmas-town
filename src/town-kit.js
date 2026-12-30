import * as T from './three.module.min.js';

export const tau=2*Math.PI, v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const rand=n=>{let q=Math.sin(127.17*n+82.31)*43758.525;return q-Math.floor(q)};
export const palette={red:0xa42c37,leaf:0x16484a,green:0x277169,snow:0xf3f5ff,butter:0xffdda5,slate:0x29435c,wood:0x774634,dark:0x432e36,gold:0xe8a84d,cream:0xffe4c4};
const up=v(0,1,0),box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,11,8),bead=new T.SphereGeometry(1,7,5);
const colors=new Map(),tubes=new Map();
export function mat(c,lit=false){
  if(c?.isMaterial)return c;
  const key=c+':'+lit;
  if(!colors.has(key))colors.set(key,lit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}));
  return colors.get(key)
}
export function group(g,x=0,y=0,z=0){const a=new T.Group();g.add(a);a.position.set(x,y,z);return a}
export function model(g,geo,c,x=0,y=0,z=0,lit=false){const a=new T.Mesh(geo,mat(c,lit));a.position.set(x,y,z);g.add(a);return a}
export function block(g,x,y,z,w,h,d,c,l=false){const a=model(g,box,c,x,y,z,l);a.scale.set(w,h,d);return a}
export function ball(g,x,y,z,w,h,d,c,l=false){const a=model(g,Math.max(w,h,d)<.19?bead:sphere,c,x,y,z,l);a.scale.set(w,h,d);return a}
export function tube(g,x,y,z,rt,rb,h,c,n=12,l=false){
  const id=[rt,rb,n].join('/');
  if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(rt,rb,1,n));
  tubes.get(id).userData.shared=true;const a=model(g,tubes.get(id),c,x,y,z,l);a.scale.y=h;return a;
}
export function rod(g,a,b,s,c,n=6){
  const q=v(...a),d=v(...b).sub(q);q.addScaledVector(d,.5);
  const m=tube(g,q.x,q.y,q.z,s,s,d.length(),c,n);m.quaternion.setFromUnitVectors(up,d.normalize());return m;
}
export function band(g,x,y,z,r,width,c,upright=false,l=false,n=40){
  const m=model(g,new T.TorusGeometry(r,width,6,r<.48?Math.min(24,n):n),c,x,y,z,l);
  if(!upright)m.rotation.x=-Math.PI*.5;return m;
}
const starShape=new T.Shape();
for(let j=0;j<10;j++){
  const a=j*tau/10,r=(j%2?.48:1);
  starShape[j?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
}
starShape.closePath();
const cutStar=new T.ExtrudeGeometry(starShape,{depth:.12,bevelEnabled:true,bevelThickness:.085,bevelSize:.043,bevelSegments:1});
export function star(g,x,y,z,r,c=0xffdb7c){cutStar.userData.shared=true;const m=model(g,cutStar,c,x,y,z,true);m.scale.setScalar(r);return m}
const shared=[new T.MeshLambertMaterial({vertexColors:true}),new T.MeshBasicMaterial({vertexColors:true})];
// Bake static, repeated woodwork and lamps into two indexed draws per neighbourhood.
export function bake(root,shade=true){
  if(!root)return;
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert(),sets=[[],[]],m=new T.Matrix4(),n=new T.Matrix3(),p=v();
  root.traverse(o=>{if(o.isMesh&&!o.material.vertexColors&&!o.material.map&&!o.material.transparent)sets[+!!o.material.isMeshBasicMaterial].push(o)});
  sets.forEach((nodes,kind)=>{
    if(!nodes.length)return;
    let nv=0,ni=0;
    for(const o of nodes){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?.count||o.geometry.attributes.position.count}
    const geom=new T.BufferGeometry(),xyz=new Float32Array(nv*3),norm=new Float32Array(nv*3),rgb=new Float32Array(nv*3),index=nv>=65536?new Uint32Array(ni):new Uint16Array(ni);
    let j=0,k=0;
    for(const o of nodes){
      m.multiplyMatrices(inverse,o.matrixWorld);n.getNormalMatrix(m);
      const geo=o.geometry,attr=geo.attributes,idx=geo.index,base=j,c=o.material.color;
      for(let i=0;i<attr.position.count;i++,j++){
        p.fromBufferAttribute(attr.position,i).applyMatrix4(m).toArray(xyz,j*3);
        p.fromBufferAttribute(attr.normal,i).applyMatrix3(n).normalize().toArray(norm,j*3);
        c.toArray(rgb,j*3);
      }
      for(let i=0;i<(idx?idx.count:attr.position.count);i++)index[k++]=base+(idx?idx.getX(i):i);
      o.removeFromParent();
    }
    for(const [key,a] of Object.entries({position:xyz,normal:norm,color:rgb}))geom.setAttribute(key,new T.BufferAttribute(a,3));
    geom.setIndex(new T.BufferAttribute(index,1));geom.computeBoundingSphere();
    const merged=model(root,geom,shared[kind]);merged.castShadow=merged.receiveShadow=shade&&!kind;
  });
  for(const o of [...root.children])if(o.isGroup&&!o.children.length)root.remove(o);
}
let glowTex;
export function glowTexture(){
  if(!glowTex){
    const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');
    const a=c.createRadialGradient(48,48,0,48,48,48);
    for(const [f,b] of [[0,1],[.09,.92],[.22,.51],[.42,.23],[.61,.10],[1,0]])a.addColorStop(f,'rgba(255,255,255,'+b+')');
    c.fillStyle=a;c.fillRect(0,0,96,96);glowTex=new T.CanvasTexture(cv);
  }return glowTex;
}
export function halo(g,x,y,z,r,c=0xffad48,a=.62){
  const light=new T.Sprite(new T.SpriteMaterial({map:glowTexture(),color:c,opacity:a,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  light.scale.setScalar(r);light.position.set(x,y,z);g.add(light);return light;
}
export function label(g,x,y,z,txt,width,bg='#1d4645'){
  const cv=document.createElement('canvas');cv.width=640;cv.height=128;const c=cv.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,640,128);c.lineWidth=4;c.strokeStyle='#e9b976';c.strokeRect(7,7,626,114);
  c.textAlign='center';c.textBaseline='middle';c.font='bold 59px Georgia';c.fillStyle='#fff1bb';c.fillText(txt,320,68,588);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return model(g,new T.PlaneGeometry(width,width*.20),new T.MeshBasicMaterial({map:tex}),x,y,z);
}
export function garland(g,a,b,sag,lights,glints){
  const u=v(...a),w=v(...b);let last=a;
  for(let i=1;i<=lights;i++){
    const s=i/lights,p=u.clone().lerp(w,s);p.y-=4*s*(1-s)*sag;
    const next=p.toArray();rod(g,last,next,.015,0x443538,5);last=next;
    if(i===lights)continue;
    const c=i%5===0?0xff8d55:i%3?0xffdb88:0xfff2cc;
    tube(g,p.x,p.y-.065,p.z,.043,.056,.105,c,6,true);
    glints?.push([p.x,p.y-.07,p.z,.53,c]);
  }
}
export function shimmers(root,glints){
  const geo=new T.BufferGeometry(),p=[],a=[],b=[];
  for(const [x,y,z,r,c] of glints){p.push(x,y,z);a.push(r);const tint=new T.Color(c);b.push(tint.r,tint.g,tint.b)}
  for(const [k,x,n] of [['position',p,3],['diam',a,1],['tint',b,3]])geo.setAttribute(k,new T.Float32BufferAttribute(x,n));
  const mat=new T.ShaderMaterial({uniforms:{px:{value:850},time:{value:0}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`attribute float diam;attribute vec3 tint;uniform float px,time;varying vec3 col;void main(){
    vec4 q=modelViewMatrix*vec4(position,1.);float d=max(.1,-q.z);gl_Position=projectionMatrix*q;
    col=tint*smoothstep(2.21,3.7,d)*(.79+.18*sin(time*2.4+position.x*37.+position.y*11.))*(diam<0.?.565*(1.-smoothstep(56.,88.,d)):(1.-smoothstep(19.,54.,d)));
    gl_PointSize=clamp(px*abs(diam)/d,1.,196.);gl_Position.z-=.003;}`,
    fragmentShader:`varying vec3 col;void main(){float d=length(gl_PointCoord-.5)*2.;vec2 pt=abs(gl_PointCoord-.5)*2.;
    float a=pow(max(0.,1.-d),3.)*.79;
    a+=max(0.,1.-min(pt.x,pt.y)*41.)*pow(max(0.,1.-d),4.)*.54;
    gl_FragColor=vec4(col,a);}`});
  const obj=new T.Points(geo,mat);root.add(obj);return mat.uniforms;
}
