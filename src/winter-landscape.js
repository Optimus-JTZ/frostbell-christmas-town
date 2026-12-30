import {picture} from './winter-options.js';
import {tablet} from './snow-distance.js';
import * as T from './three.module.min.js';

const vec=(x,y,z)=>new T.Vector3(x,y,z);
const tau=Math.PI*2;
const rand=n=>{const a=Math.sin(74.771*n+8.712)*19642.179;return a-Math.floor(a)};
const waterLevel=.135;

function groundTint(x,z){
  let level=1;
  if(z>7)level-=Math.min(.08,(z-7)*.01);
  // Low-frequency occlusion at snow/building contacts, evaluated once per vertex.
  const places=[[-5.12,-2.38,3.56,2.16],[-9.32,-5.51,1.26,1.60],[3.8,-4.5,1.48,1.50],
    [8,-6.63,1.80,1.61],[-1.45,-6.80,1.38,1.48],[-7.1,3.5,.41,.38],[-.81,4.8,.6,.6]];
  let warmth=0;
  for(const [cx,cz,rx,rz] of places){
    const d=((x-cx)/rx)**2+((z-cz)/rz)**2;
    level-=.39*Math.exp(-Math.max(0,d-.39)*2.16);
  }
  for(const [cx,cz,w,depth] of [[-7.1,-.48,1.19,1.75],[-4.43,-.55,1.55,1.40],[8,-5.48,1.13,1.2],
    [-9.55,-4.48,1.23,.92],[-5.7,3.2,1.61,1.54],[-8.4,1,1.56,1.62],[3.8,-3.55,1.13,1.43],
    [4,2.4,1.35,1.26],[7.75,-2.4,1.45,1.37],[-3,-5.4,1.63,1.48],[1,-4.4,1.38,1.40]]){
    const d=((x-cx)/w)**2+((z-cz)/depth)**2;
    warmth+=Math.exp(-d*1.44)*.95;
  }
  return [level*.73+warmth*1.01,level*.81+warmth*.39,level*.99+warmth*.055];
}
export function makeSnowfield(texture,fade){
  const geo=new T.PlaneGeometry(132,132,tablet?68:110,tablet?68:110);
  geo.rotateX(-Math.PI/2);
  const coords=geo.attributes.position,colors=[];
  for(let i=0;i<coords.count;i++){
    const x=coords.getX(i),z=coords.getZ(i)-1,d=Math.hypot(x,z);
    const drift=Math.sin(.65*x+.64*z)*.61+Math.cos(x*1.46-z*.71)*.29+.21*Math.cos(x*3.+z*1.82);
    const edge=Math.max(0,Math.min(1,(Math.max(Math.abs(x),Math.abs(z)*1.08)-56)*.13));
    const y=drift*(.022+edge*.34)+(.018*Math.sin(4.72*x+z*.94))+.042*edge+rand(i)*.009;
    coords.setY(i,y);
    colors.push(...groundTint(x,z));
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const surface=new T.MeshStandardMaterial({map:texture,vertexColors:true,alphaMap:fade,
    transparent:true,depthWrite:false,roughness:.82,bumpMap:texture,bumpScale:.018});
  const ground=new T.Mesh(geo,surface);
  ground.position.set(0,-.018,-1);ground.receiveShadow=true;ground.renderOrder=-1;
  return ground;
}

// A real mirrored camera supplies the trees, little skater and lamps at the current viewpoint.
const waterVS=`
varying vec3 world;
varying vec4 reflected;
uniform mat4 mirrorVP;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  world=p.xyz;reflected=mirrorVP*p;gl_Position=projectionMatrix*viewMatrix*p;
}`;
const waterFS=`
uniform sampler2D lakeImage;
uniform float seconds;uniform float reflectIce;
varying vec3 world;
varying vec4 reflected;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
  vec2 q=world.xz;
  float shore=length((q-vec2(2.,4.55))/vec2(3.19,2.2));
  float brook=smoothstep(.84,1.12,shore);
  float time=seconds;
  float currents=noise(q*vec2(6.,11.)+vec2(time*.31,time*1.25));
  float wake=sin(q.y*56.+q.x*12.+time*3.3+currents*2.5);
  float grain=noise(q*vec2(7.,22.));
  float streak=noise(q*vec2(1.8,36.)+.38*grain);
  vec2 uv=reflected.xy/reflected.w*.5+.5;
  uv+=vec2(.0035*(grain-.5),.003*(streak-.5));
  uv+=vec2(currents-.5,wake)*vec2(.012,.009)*brook;
  vec4 refl=texture2D(lakeImage,uv);
  vec3 eye=normalize(cameraPosition-world);
  float edge=1.-clamp(eye.y,.0,1.);
  vec3 sky=mix(vec3(.079,.159,.267),vec3(.386,.53,.70),edge);
  vec3 reflection=mix(sky,refl.rgb+sky*(1.-refl.a),reflectIce);
  vec3 deep=mix(vec3(.003,.051,.073),vec3(.014,.102,.143),noise(q*.87));
  vec3 color=mix(deep,reflection,.38+.46*pow(edge,2.));
  // Fine arcs scratched by the two blades, worn away near the banks.
  vec2 r=(q-vec2(2.,4.36))/vec2(1.8,1.13);
  float scratch=0.;
  for(int i=0;i<5;i++){
    float f=float(i);
    float d=length(r+vec2(.14*cos(f*3.1),.28*sin(f*1.8)));
    float ring=abs(fract(d*7.1+.33*f)-.5);
    scratch+=smoothstep(.94,1.,noise(q*2.3+vec2(f*23.,f))+.19)*exp(-120.*ring);
  }
  color+=vec3(.37,.48,.59)*scratch*(1.-brook);
  color+=vec3(.030,.065,.085)*(grain*.42+streak*.24)*(1.-brook);
  float frost=smoothstep(.72,1.02,shore+.063*grain)*(1.-brook);
  color=mix(color,vec3(.44,.59,.68),frost*.43);
  color+=vec3(.23,.29,.31)*pow(max(0.,streak),18.);
  color+=vec3(.27,.28,.22)*pow(max(0.,wake),9.)*currents*.39*brook;
  float glisten=pow(max(0.,.5+.50*sin(q.x*26.+q.y*3.+4.*grain)),15.);
  color+=vec3(.43,.188,.046)*smoothstep(.60,.97,currents)*glisten*brook;
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function brookPoint(t){
  const z=4.38-t*12.1;
  const x=3.41+3.16*Math.sin(t*3.15)+.30*Math.sin(t*9.2);
  // The far bend slides past the bell tower and ends behind the treeline.
  return [x+(Math.max(0,t-.64)**2)*11,z,.81+.18*Math.sin(t*8.5)+.14*Math.sin(t*14.4)];
}
export class SkatingLake{
  constructor(village){
    this.village=village;this.surface=new T.Group();village.scene.add(this.surface);
    this.target=new T.WebGLRenderTarget(tablet?400:640,tablet?225:360,{depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
    this.camera=new T.PerspectiveCamera();
    this.uniforms={reflectIce:{value:1},lakeImage:{value:this.target.texture},seconds:{value:0},mirrorVP:{value:new T.Matrix4()}};
    const material=new T.ShaderMaterial({vertexShader:waterVS,fragmentShader:waterFS,
      side:T.DoubleSide,uniforms:this.uniforms});
    const disk=new T.Mesh(new T.CircleGeometry(1,104),material);
    disk.scale.set(3.23,2.24,1);disk.rotation.x=-Math.PI/2;disk.position.set(2,waterLevel,4.55);this.surface.add(disk);
    const p=[],index=[];
    for(let j=0;j<=88;j++){
      const [x,z,w]=brookPoint(j/88);
      p.push(x-w,waterLevel-.002,z,x+w,waterLevel-.002,z);
      const k=j*2;if(j)index.push(k-2,k-1,k,k,k-1,k+1);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(index);
    this.surface.add(new T.Mesh(geo,material));
    this.reflectionPoint=vec(0,0,0);this.last=-1;
    this.testVP=new T.Matrix4();this.volume=new T.Frustum();
    this.pool=new T.Sphere(vec(2,waterLevel,4.55),3.52);
  }
  render(now){
    const {renderer,scene,camera,target,floor,focus}=this.village;
    this.uniforms.seconds.value=now;this.uniforms.reflectIce.value=picture.reflect?1:0;if(!picture.reflect)return;
    const nearWater=focus==='pond'||focus==='lamps';
    const p=camera.position;
    if(p.y<waterLevel+.04)return;
    if(tablet&&!nearWater){
      // Skip the second pass entirely when the pond falls outside the lens.
      if(p.distanceToSquared(this.pool.center)>625)return;
      this.testVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(!this.volume.setFromProjectionMatrix(this.testVP).intersectsSphere(this.pool))return;
      this.readyAt??=now+.436;
      if(now<this.readyAt)return;
      if(this.last>=0&&now-this.last<.42)return
    }
    if(this.village.economy&&!nearWater&&this.last>=0&&now-this.last<(p.y>12?.96:.379))return;
    if(tablet&&!nearWater&&Math.hypot(p.x-2,p.z-4.55)>16&&now-this.last<1.37)return;
    if(!nearWater&&now-this.last<(Math.abs(p.x)>13||Math.abs(p.z)>13?.48:tablet?.195:.095))return;
    if(!nearWater&&p.distanceToSquared(this.surface.position)>1100&&now-this.last<1.4)return;
    // The pond is behind the lens when we are near the cottage window.
    const dir=this.reflectionPoint.copy(target).sub(p).normalize();
    if(dir.z<-.38&&p.z<-.30&&p.x<.5)return;
    if(now>=this.last&&now-this.last<(nearWater?.026:.046)&&this.camera.position.distanceToSquared(vec(p.x,2*waterLevel-p.y,p.z))<.0025)return;
    this.last=now;
    const reflected=this.camera;
    reflected.projectionMatrix.copy(camera.projectionMatrix);
    reflected.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    reflected.position.set(p.x,2*waterLevel-p.y,p.z);
    reflected.lookAt(target.x,2*waterLevel-target.y,target.z);reflected.updateMatrixWorld(true);
    this.uniforms.mirrorVP.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
    const previous=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,needs=renderer.shadowMap.needsUpdate;
    this.surface.visible=false;floor.visible=false;
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
    try{
      renderer.setRenderTarget(this.target);renderer.clear();renderer.render(scene,reflected);
    }finally{
      renderer.setRenderTarget(previous);floor.visible=true;this.surface.visible=true;
      renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=needs;
    }
  }
}

// A branch is a ridged, slightly drooping fan with an uneven cap of fresh powder.
export function snowBoughs(festive=false){
  // Four original cedar sprays with uneven snow coverage. Each is draped over a
  // curved ridgeline, so that separate sprays still read clearly in silhouette.
  const cv=document.createElement('canvas');cv.width=1024;cv.height=512;
  const c=cv.getContext('2d');
  function line(x,y,x1,y1,w,col){
    c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();
  }
  for(let k=0;k<4;k++){
    c.save();c.translate(k*256,0);c.beginPath();c.rect(0,0,256,512);c.clip();
    line(128,0,127,471,6,'#43342d');
    for(let j=0;j<48;j++){
      const t=j/48,d=j*427+83*k,sgn=j%2?1:-1,root=3+t*438;
      const reach=sgn*(.68+.36*rand(d))*(98-65*t*t),rise=52+41*rand(d+84)-33*t;
      line(128,root,128+reach,root+rise,3.3,'#26413e');
      for(let m=0;m<34;m++){
        const f=rand(d+m*37),x=128+reach*f,y=root+rise*f;
        const side=m%2?1:-1,a=Math.atan2(rise,reach)+side*(.15+rand(d+m*67)*1.03);
        const len=(13+24*rand(d+m*43))*(1-f*.34);
        line(x,y,x+Math.cos(a)*len,y+Math.sin(a)*len,1.2+rand(d+m*74)*2.6,
           (festive?['#0c352e','#175342','#277154','#438764','#123c36']:['#223a36','#2e4b40','#4a665c','#5d7a70','#243e39'])[Math.floor(rand(d+m*41)*5)]);
      }
    }
    for(let j=0;j<37;j++){
      const f=j/37,d=j*31+841*k,sgn=j%2?1:-1,r=rand(d);
      if(festive?(r<[.86,.932,.975,.994][k]):((k<3&&r<.15)||(k===3&&r<.7)))continue;
      const x1=sgn*(.57+.53*r)*(88-58*f*f),y1=6+397*f;
      for(let z=0;z<3;z++){
        for(let i=0;i<13;i++){
          const u=i/13,x=128+x1*u,y=y1+(51-21*f)*u-z*5;
          const rx=(12+10*rand(d+i*41))*(1-.47*u);
          c.beginPath();c.ellipse(x,y,rx,rx*.74+3,.55*sgn,0,tau);
          c.fillStyle=['#7f97aa','#becdd7','#f4f6f5'][z];c.fill();
        }
      }
    }
    c.restore();
  }
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshLambertMaterial({map,alphaTest:.39,side:T.DoubleSide,vertexColors:true});
}
function spruceMesh(layers=13,steps=5){
  const coords=[],colors=[],indices=[],uv=[];
  for(let i=0;i<layers;i++){
    const level=(i+.54)/layers,y=1.022-.705*level,n=5+Math.round(7*level);
    for(let j=0;j<n;j++){
      const id=i*31+j,a=(j+.22*rand(id))*tau/n+i*2.3999;
      const r=(.036+.299*level**.76)*(.78+.31*rand(id+752)),w=(.028+.092*level)*(.91+.21*rand(id+89));
      const tile=Math.floor(rand(id+894)*4),start=coords.length/3;
      const shade=.75+.29*rand(id);
      for(let m=0;m<=steps;m++){
        const f=m/steps,rad=r*f,ang=a+(.5-rand(id+415))*f*.41;
        for(let k=0;k<=2;k++){
          const s=k-1,h=w*s*(1-.11*f);
          const sink=rad*(.83-.34*f)+(.019+.041*rand(id+517))*Math.sin(f*2.59);
          const crest=y-sink-.014*f+.011*rand(id+4)+w*(.29-.66*s*s)*(1-f*.5);
          const light=(.38+.52*f+.12*level)*shade*(1-.13*Math.abs(s));
          coords.push(rad*Math.cos(ang)-h*Math.sin(ang),crest,rad*Math.sin(ang)+h*Math.cos(ang));
          colors.push(.92*light,.96*light,light);uv.push((tile+.012+k*.488)/4,1-f);
          if(m&&k){
            const q=start+m*3+k;indices.push(q-4,q-1,q-3,q-3,q-1,q);
          }
        }
      }
    }
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
export function plantGrove(scene,trees,outer=[]){
  const material=snowBoughs(),horizon=tablet?spruceMesh(5,1):spruceMesh(7,2);
  const near=tablet?spruceMesh(9,3):spruceMesh(11,4);
  const clusters=new Map();
  for(const tree of trees){
    const bin=Math.floor(tree[0]/12)+','+Math.floor(tree[1]/12);
    if(!clusters.has(bin))clusters.set(bin,[]);clusters.get(bin).push(tree)
  }
  for(const cluster of clusters.values()){
    const far=tablet&&cluster.every(([x,z])=>Math.abs(x)>27||z< -24);
    forestChunk(scene,cluster,material,far?horizon:near,true)
  }
  for(let i=0;i<outer.length;i+=16)forestChunk(scene,outer.slice(i,i+16),material,horizon,false)
}
function forestChunk(scene,trees,material,geometry,shade){
  const grove=new T.InstancedMesh(geometry,material,trees.length),transform=new T.Object3D();
  const trunks=new T.InstancedMesh(new T.CylinderGeometry(.006,.021,.84,10),
    new T.MeshLambertMaterial({color:0x614739}),trees.length);
  for(const [i,[x,z,size]] of trees.entries()){
    transform.position.set(x,-.01,z);transform.scale.set(size*(.86+.25*rand(i)),size,size*.93);
    transform.rotation.y=tau*rand(i+71);transform.updateMatrix();grove.setMatrixAt(i,transform.matrix);
    transform.position.y=.41*size;transform.updateMatrix();trunks.setMatrixAt(i,transform.matrix);
  }
  grove.castShadow=grove.receiveShadow=trunks.castShadow=shade;scene.add(grove,trunks);
}

