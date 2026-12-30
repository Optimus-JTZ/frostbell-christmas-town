import {pocket,studio,attachStreet,borrow,giveBack,sizeFrame} from './pocket-stage.js';
import * as T from './three.module.min.js';
import {carriageBody,wheels,enamelRoom} from './railway.js';
import {ease} from './overture.js';

const tau=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,u)=>a+(b-a)*u;
function randomStream(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
const screenVertex=`
  varying vec2 coord;
  void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}
`;
const galaxyFragment=`
precision highp float;
varying vec2 coord;
uniform sampler2D nebula,spiral,cloud;
uniform vec2 aspect,origin;
uniform vec4 plane; // projected radius, inclination, roll, phase
uniform vec4 ride; // time, transit, darkness at title, intensity
uniform vec4 finger;
const float PI=3.14159265;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float gauss(float a){return exp(-a*a);}
float sat(float q){return clamp(q,0.,1.);}
vec2 rayPlane(vec2 pixel,float altitude){
  vec2 v=pixel/plane.x;
  v.y+=plane.z*v.x;
  float sy=sqrt(max(.01,1.-plane.y*plane.y));
  float depth=(v.y-altitude*sy)/max(.14,plane.y+sy*v.y*.225);
  return vec2(v.x*(1.-.225*depth*sy),depth);
}
vec3 sky(vec2 p,float s){
  // Very distant gas, viewed through a rotating pinhole camera.
  vec3 dir=normalize(vec3(p,1.54+s*.46));
  dir.xy=turn(.022*sin(ride.x*.15)-.045*s)*dir.xy;
  vec2 uv=dir.xy/dir.z*vec2(.79,1.41)+.5+vec2(.019*sin(ride.x*.12),.009*cos(ride.x*.21));
  vec3 edge=texture2D(nebula,clamp(vec2(uv.x,1.-uv.y),vec2(.001),vec2(.999))).rgb;
  return vec3(.005,.012,.045)+edge*vec3(.44,.52,.62);
}
void main(){
  vec2 uv=vec2(coord.x,1.-coord.y);
  vec2 pixel=(uv-origin)*aspect;
  float hour=ride.x,warp=ride.y;
  vec2 brush=(uv-finger.xy)*aspect;
  float field=exp(-48.*dot(brush,brush))*finger.z;
  pixel+=field*vec2(-brush.y,brush.x)*.46;
  vec2 view=(uv-.5)*aspect;
  vec3 stardust=sky(view,warp);
  float rr=length(pixel),distanceFromCore=rr/plane.x;
  vec2 center=rayPlane(pixel,0.);
  float radius=length(center);
  float theta=atan(center.y,center.x);
  float drift=plane.w-.072*log(.065+radius);
  float fronts=length(vec2(pixel.x,(pixel.y+plane.z*pixel.x)*1.68))/plane.x;
  // Each layer contains a different plane of hot ionised gas or cold obscuring dust.
  // Rays intersect them at different distances and accumulate from back to front.
  vec3 farLight=vec3(.067,.141,.32)*gauss(fronts*1.69)+vec3(.209,.083,.032)*gauss(fronts*3.6);
  vec3 glow=vec3(0.);

  for(int i=0;i<7;i++){
    float layer=float(i)/6.-.5;
    float z=layer*(.103+.084*exp(-radius*5.));
    vec2 p=rayPlane(pixel,z);
    float r=length(p);
    float phi=atan(p.y,p.x);
    vec2 q=turn(drift-.16*layer+.31*warp*(1.-r))*p;
    vec2 noiseUV=q*.91+layer*vec2(.45,.35);
    vec3 cloudlet=texture2D(cloud,noiseUV).rgb;
    vec2 bend=(cloudlet.yz-.5)*(.051+.026*r);
    vec2 uvMap=clamp((q+bend)*.365+.5,.001,.999);
    vec3 gas=texture2D(spiral,uvMap).rgb;
    float l=dot(gas,vec3(.35,.46,.19));
    float f=phi+drift-.91*log(.067+r)-1.16*r+cloudlet.x*.44-.23;
    float spine=.5+.5*cos(f*3.);
    float wake=pow(spine,5.)*.28+.38*pow(.5+.5*sin(2.*f-1.4),6.);
    float falloff=1.-smoothstep(.69,1.64,r);
    float luminous=l*(.86+.33*cloudlet.y)+(wake+.085)*falloff*cloudlet.x;

    float fog=smoothstep(.05,.84,luminous);
    float knots=cloudlet.y*.59+cloudlet.z*.41;
    float temperature=smoothstep(.16,.91,r+.16*(cloudlet.x-.50));
    vec3 cool=mix(vec3(.109,.41,1.13),vec3(.12,.84,1.19),smoothstep(.28,.71,knots));
    vec3 hot=mix(vec3(1.51,.46,.119),vec3(.85,.503,.82),smoothstep(.11,.53,r+cloudlet.x*.14));
    vec3 emission=mix(hot,cool,temperature);
    emission=mix(emission,vec3(1.26,.30,.49),sat((gas.r-gas.b)*3.2-.17)*temperature);
    float axis=exp(-12.*layer*layer);
    float dust=(1.-smoothstep(.24,.46,knots))*smoothstep(.14,.58,l)*axis*falloff;
    glow*=1.-dust*.545;
    glow+=emission*(.195*axis+.033)*luminous*(.39+.99*fog)*falloff;
    glow+=pow(gas,vec3(3.25))*vec3(.67,.71,.95)*(.21+.16*axis);

  }
  // Star-forming knots, a bright bulge and a thin diffraction spike.
  vec2 sharpUV=turn(drift+.31*warp*(1.-radius))*center;
  vec3 detail=texture2D(spiral,clamp(.5+.365*sharpUV,.001,.999)).rgb;
  float v=dot(detail,vec3(.38,.4,.22));
  vec3 threads=mix(vec3(1.31,.58,.17),vec3(.28,.71,1.25),smoothstep(.24,.83,radius));
  glow=glow*(.14+v*1.03)+threads*(.12*v+.40*v*v);
  glow+=vec3(.84,.23,.40)*max(0.,detail.r-detail.g-.055)*1.75;
  glow+=vec3(.05,.45,.83)*pow(v,5.)*.76;
  glow+=vec3(1.13,.57,.146)*gauss(distanceFromCore*6.2)*.47;
  glow+=vec3(1.54,.99,.45)*exp(-fronts*18.)*1.84;
  glow+=vec3(1.15,1.05,.88)*gauss(distanceFromCore*26.)*1.34;
  float star=exp(-abs(pixel.y)*670.-abs(pixel.x)*7.)+.38*exp(-abs(pixel.x)*440.-abs(pixel.y)*28.);
  glow+=vec3(1.,.81,.51)*star*(.72+.14*sin(hour*2.));
  glow+=vec3(.12,.38,.59)*exp(-abs(pixel.y)*132.-abs(pixel.x)*3.)*.43;
  vec3 color=stardust*.79+farLight*.67+glow*.88;
  // A short, rotating passage through a light well, continuous into the white cut.
  if(warp>.01){
    float phi=atan(pixel.y,pixel.x)+warp*.68+.21*log(.05+rr);
    float shaft=max(.012,rr);
    vec2 q=vec2(1.92*phi+.057/shaft+warp*.18,.25/(.021+shaft)+warp*4.);
    float lane=texture2D(cloud,q*vec2(.24868,.086)).x;
    float line=texture2D(cloud,q*vec2(2.07232,.041)).z;
    float curtain=pow(sat(lane*.62+line*.63),4.);
    float n=smoothstep(.01,.95,warp);
    vec3 tunnel=mix(vec3(.045,.38,.82),vec3(1.3,.47,.16),smoothstep(.25,.83,lane+.24*sin(4.*phi+warp*4.)));
    vec3 gate=tunnel*(.046+curtain*2.43)+vec3(.56,1.19,1.53)*exp(-abs(shaft-.092-.089*warp)*29.);
    gate+=vec3(1.64,1.26,.77)*exp(-shaft*16.)*(.72+warp*2.08);
    color=mix(color,gate,n*.941);
  }
  // Optical shoulder preserves the deep blue background and luminous whites.
  color=1.-exp(-1.11*color);
  color*=.93+.095*exp(-rr*2.);
  color*=1.-ride.z*.78*(1.-smoothstep(.13,.54,uv.x))*smoothstep(.20,.64,uv.y);
  color*=1.-.38*smoothstep(.46,.92,length((uv-.5)*vec2(1.24,1.05)));
  gl_FragColor=vec4(color,1.);
}
`;
function turbulence(){
  const w=512,random=randomStream(4929),buffer=new Uint8Array(w*w*4);
  const noise=new Float32Array(w*w);
  for(let n=0;n<noise.length;n++)noise[n]=random();
  function lattice(x,y,n){
    const a=x|0,b=y|0,c=(a+1)%n,d=(b+1)%n;
    const i=x-a,j=y-b;
    return lerp(lerp(noise[a+b*w],noise[c+b*w],i),lerp(noise[a+d*w],noise[c+d*w],i),j);
  }
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
    const k=(y*w+x)*4;
    let v=0,m=0,h=0;
    for(let i=4;i<=512;i*=2){
      const f=lattice(x*i/w,y*i/w,i)-.5;
      v+=f*(4/i)**.52;
      if(i>=16)m+=f*(16/i)**.63;
      if(i>=64)h+=f*(64/i)**.63;
    }
    buffer[k]=255*clamp(.5+v*.60);buffer[k+1]=255*clamp(.5+m*.74);
    buffer[k+2]=255*clamp(.5+h*.65);buffer[k+3]=255;
  }
  const map=new T.DataTexture(buffer,w,w,T.RGBAFormat);map.magFilter=map.minFilter=T.LinearFilter;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;return map;
}
const pinVertex=`
attribute vec3 col;
attribute float seed;
uniform vec2 aspect,origin;
uniform vec4 plane,ride;
uniform float pixelSize;
varying vec3 tint;
varying float glint;
void main(){
  vec3 p=position;
  float time=ride.x,warp=ride.y;
  float r=length(p.xy),star=fract(seed*7.71);
  float phi=atan(p.y,p.x)-plane.w+.072*log(.065+r)-.31*warp*(1.-r)+p.z*.81;
  p.xy=vec2(cos(phi),sin(phi))*r;
  float sy=sqrt(1.-plane.y*plane.y);
  float d=1.-.225*p.y*sy;
  vec2 q=plane.x*vec2(p.x,p.y*plane.y+p.z*sy)/d;
  q.y-=plane.z*q.x;
  vec2 uv=origin+q/aspect;
  gl_Position=vec4(uv*vec2(2.,-2.)+vec2(-1.,1.),.99,1.);
  float twinkle=.24+.76*pow(.5+.5*cos(time*(.52+1.74*seed)+seed*683.9),4.);
  float special=step(.989,star);
  glint=special*(.36+.64*twinkle);
  float power=(.13+.24*twinkle+.74*special)*(1.-smoothstep(.27,.90,warp));
  power*=1.-ride.z*.79*(1.-smoothstep(.12,.53,uv.x))*smoothstep(.27,.66,uv.y);
  tint=col*power;
  gl_PointSize=clamp(pixelSize*(1.4+seed*1.26+special*(7.+24.*twinkle))/d,.78,61.);
}
`;
const pinFragment=`
varying vec3 tint;
varying float glint;
void main(){
  vec2 p=abs(gl_PointCoord-.5)*2.;
  float r=dot(p,p);if(r>1.)discard;
  float l=exp(-r*5.);
  if(glint>.01){
    l=.13*l+.43*exp(-r*23.)+1.45*exp(-r*186.)+glint*.93*exp(-min(p.x,p.y)*84.)*pow(1.-max(p.x,p.y),2.);
  }
  gl_FragColor=vec4(tint*l,1.);
}
`;
function spiralArms(uniforms){
  const rand=randomStream(12252026),points=[],colors=[],seeds=[];
  for(let i=0;i<78000;i++){
    const radius=.026+rand()**.71*1.46;
    const phi=(i%3)*tau/3+.91*Math.log(.067+radius)+radius*1.16+(rand()+rand()-1)*.56;
    const x=Math.cos(phi)*radius,y=Math.sin(phi)*radius;
    const z=(rand()+rand()+rand()-1.5)*(.045+.21*Math.exp(-radius*7));
    points.push(x,y,z);seeds.push(rand());
    const warm=clamp(1.-radius*1.06+.39*(rand()-.5)),v=(.4+rand()*.83)*(1-ease(.85,1.49,radius));
    colors.push(v*(.52+warm*.54),v*(.78+rand()*.14),v*(1.22-warm*.65));
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('col',new T.Float32BufferAttribute(colors,3));geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
  const p=new T.Points(geo,new T.ShaderMaterial({uniforms,vertexShader:pinVertex,fragmentShader:pinFragment,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  p.frustumCulled=false;p.renderOrder=-9;return p;
}



// Rail coordinates are laid out in lens space, then lifted onto a real 3D spline.
// Distances along the spline, never a shared angle, locate the bogies and couplers.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function mount(parent,geo,mat,x=0,y=0,z=0){
  const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
const yAxis=V(0,1,0);
function stretch(rod,a,b){
  rod.position.copy(a).lerp(b,.5);rod.scale.y=a.distanceTo(b);
  rod.quaternion.setFromUnitVectors(yAxis,b.clone().sub(a).normalize());
}
function glareMap(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [k,col] of [[0,'#ffffee'],[.085,'#fff2c0'],[.22,'#ffbb64cb'],[.49,'#f893493f'],[1,'#f3944700']])g.addColorStop(k,col);
  c.fillStyle=g;c.fillRect(0,0,128,128);const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;return map;
}
function railTrack(curve,scale,uniforms){
  const root=new T.Group(),total=curve.getLength(),p=[],f=[],tri=[];
  const n=420;
  for(const sign of [-1,1]){
    for(let i=0;i<=n;i++){
      const d=i/n*total,at=curve.getPointAt(i/n),normal=curve.getTangentAt(i/n).cross(yAxis).normalize();
      const id=p.length/3;
      for(const s of [-1,1]){
        const q=at.clone().addScaledVector(normal,(sign*.15+s*.126)*scale);
        p.push(q.x,q.y,q.z);f.push(d,s);
      }
      if(i)tri.push(id-2,id-1,id,id,id-1,id+1);
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('track',new T.Float32BufferAttribute(f,2));geo.setIndex(tri);
  const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,uniforms,
    vertexShader:`attribute vec2 track;varying vec2 rail;void main(){rail=track;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    uniform vec4 engine;varying vec2 rail;
    void main(){
      float d=(rail.x-engine.x)/engine.y;
      float side=abs(rail.y);
      float aura=.14*exp(-side*3.)+.91*exp(-side*side*157.);
      float light=(1.-smoothstep(.9,engine.z,d))*smoothstep(-11.,-4.5,d);
      float gleam=.71+.20*cos(rail.x*46.-engine.w*2.3);
      gl_FragColor=vec4(mix(vec3(.89,.41,.08),vec3(1.,.92,.55),pow(1.-side,6.)),aura*light*gleam);
    }`});
  const line=mount(root,geo,mat);line.renderOrder=2;
  const sleepers=new T.InstancedMesh(new T.BoxGeometry(.044*scale,.018*scale,.39*scale),new T.MeshBasicMaterial({
    color:0xf4b64a,transparent:true,opacity:.54,depthWrite:false}),Math.floor(total/(scale*.191)));
  sleepers.count=0;root.add(sleepers);root.userData.ties=sleepers;
  return root;
}
class CelestialTrain{
  constructor(scene){
    const group=this.group=new T.Group();scene.add(group);
    const map=this.map=glareMap();
    const addLight=(p,x,y,z,size)=>{
      const bulb=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      bulb.scale.set(size,size,1);bulb.position.set(x,y,z);bulb.renderOrder=4;p.add(bulb);return bulb;
    };
    const frame=this.cars=[],coupler=new T.MeshStandardMaterial({color:0xb57738,metalness:.54,roughness:.34});
    for(const [kind,base,r,s] of [[0,.75,.135,0],[1,.73,.107,1.25],[2,.56,.102,2.34],[3,.58,.104,3.34]]){
      const b=carriageBody(kind);group.add(b);
      const axles=[-1,1].map(()=>{const carrier=new T.Group(),tyre=new T.Group();wheels(tyre,r);carrier.add(tyre);group.add(carrier);return {carrier,tyre}});
      const rod=kind?mount(group,new T.CylinderGeometry(.0028,.0028,1,9),coupler):null;
      if(kind===0){
        this.headlight=addLight(b,.54,.675,0,.75);
        addLight(b,.547,.675,0,.27);this.chimney=new T.Object3D();this.chimney.position.set(.258,.84,0);b.add(this.chimney);
        for(const side of [-1,1])addLight(b,-.35,.58,.17*side,.34);
      }
      if(kind===1)for(const x of [-.36,-.12,.12,.36])for(const side of [-1,1])addLight(b,x,.655,side*.174,.275);
      if(kind===3)addLight(b,-.06,.81,0,.38);
      frame.push({b,base,r,s,axles,rod});
    }
    const brass=new T.MeshStandardMaterial({color:0xf8ce84,roughness:.21,metalness:.64});
    const cap=new T.MeshStandardMaterial({color:0xb62521,roughness:.39,metalness:.15});
    this.cranks=[-1,1].map(side=>{
      const bar=mount(group,new T.CylinderGeometry(.017,.017,1,10),brass);
      const pins=this.cars[0].axles.map(({tyre})=>{
        const pin=new T.Group();tyre.add(pin);pin.position.set(0,side*.068,side*.238);
        mount(pin,new T.CylinderGeometry(.032,.032,.068,16),cap,0,0,-side*.018).rotation.x=Math.PI/2;
        mount(pin,new T.CylinderGeometry(.022,.022,.031,16),brass,0,0,side*.014).rotation.x=Math.PI/2;
        return pin;
      });
      return {bar,pins,a:V(),b:V()};
    });
    this.uniforms={engine:{value:new T.Vector4()}};
    this.beacon=new T.PointLight(0xffa533,1,1.25,2);group.add(this.beacon);
    this.steam=Array.from({length:26},(_,i)=>{
      const mist=new T.SpriteMaterial({map,transparent:true,opacity:.20,color:i%3?0xffd4a0:0xb2dcff,depthWrite:false,blending:T.AdditiveBlending});
      const puff=new T.Sprite(mist);group.add(puff);return puff;
    });
    this.arrow=addLight(group,0,0,0,1);
    const count=1440,trail=new T.BufferGeometry(),coords=new Float32Array(count*3),tints=new Float32Array(count*3);
    const seed=randomStream(2026);
    this.halo=Array.from({length:count},(_,i)=>{
      const b=seed();
      tints.set([1.,.64+.29*b,.27+.62*b],i*3);
      return [seed(),seed(),seed(),seed()];
    });
    trail.setAttribute('position',new T.BufferAttribute(coords,3));trail.setAttribute('color',new T.BufferAttribute(tints,3));
    this.sparks=new T.Points(trail,new T.PointsMaterial({size:.0027,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.72}));
    this.sparks.frustumCulled=false;group.add(this.sparks);
  }
  layout(ratio){
    const narrow=ratio<1.06;
    const set=narrow?[
      [2.52,.696,.02],[1.54,.586,.18],[1.10,.524,.28],[.871,.524,.393],[.525,.563,.505],
      [.279,.59,.443],[.10,.558,.26],[.146,.459,.02],[.277,.404,-.35],[.59,.39,-.93],
      [.84,.43,-1.35],[.8,.45,-1.96],[.562,.47,-3.83],[.502,.49,-10.6]
    ]:[
      [1.76,.863,.02],[1.276,.665,.03],[1.013,.549,.035],[.849,.63,.261],[.658,.801,.46],
      [.49,.839,.474],[.331,.793,.35],[.229,.614,.03],[.315,.495,-.313],[.534,.603,-.751],
      [.758,.548,-1.31],[.704,.405,-2.08],[.536,.437,-3.83],[.502,.49,-10.6]
    ];
    const curve=this.route=new T.CatmullRomCurve3(set.map(([x,y,z])=>V((x-.5)*ratio*(1.2-z)/1.2,(.5-y)*(1.2-z)/1.2,z)));
    curve.arcLengthDivisions=960;curve.updateArcLengths();
    this.total=curve.getLength();this.scale=narrow?Math.min(.077,.117*ratio):Math.min(.137,.082*ratio);
    const stops=curve.getLengths(13*60);this.platform=stops[4*60];this.bend=stops[9*60];
    if(this.track){
      this.group.remove(this.track);
      this.track.traverse(node=>{node.geometry?.dispose();node.material?.dispose();if(node.isInstancedMesh)node.dispose()});
    }
    this.track=railTrack(curve,this.scale,this.uniforms);this.group.add(this.track);
    for(const {b,axles} of this.cars){
      b.scale.setScalar(this.scale);axles.forEach(({carrier})=>carrier.scale.setScalar(this.scale));
    }
  }
  update(time,age,opacity,w,h,quiet,phase){
    const aspect=w/h;
    if(this.ratio!==aspect){this.ratio=aspect;this.layout(aspect)}
    const idle=age<0&&age!==null,ongoing=age===null;
    const {scale,route,total}=this;let d=this.platform;
    if(idle)d+=quiet?0:.017*Math.sin(time*.56);
    else if(ongoing){
      const cycle=quiet?.22:phase;
      const f=clamp((cycle-.22)/.48);
      d=cycle<.22?lerp(0,this.platform,cycle/.22):lerp(this.platform,this.bend,.71*f+.29*ease(0,1,f));
      d=lerp(d,total,ease(.70,.98,cycle)**1.62);
    }else{
      const early=ease(0,5.93,age);
      d+=lerp(0,this.bend-this.platform,early*.59+Math.min(1,age/5.93)*.41);
      d+=(this.total-d)*ease(5.93,9.79,age)**1.64;
    }
    const point=s=>route.getPointAt(clamp(s/total));
    const ties=this.track.userData.ties;
    const north=Math.max(0,Math.floor((d+scale*(idle?.97:1.15))/(scale*.191)));
    const first=Math.max(0,north-41);
    ties.count=Math.min(41,north);
    const loc=new T.Object3D();
    for(let j=0;j<ties.count;j++){
      const u=clamp((first+j)*scale*.191/total);
      const tan=route.getTangentAt(u),side=tan.clone().cross(yAxis).normalize();
      loc.position.copy(route.getPointAt(u)).addScaledVector(side.clone().cross(tan),-.020*scale);
      loc.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(tan,side.clone().cross(tan),side));
      loc.scale.set(.78,.78,ease(0,6,j)*(1-ease(38,43,j)));loc.updateMatrix();ties.setMatrixAt(j,loc.matrix);
    }
    ties.instanceMatrix.needsUpdate=true;ties.frustumCulled=false;
    this.uniforms.engine.value.set(d,scale,idle?2.36:ongoing?3.7:5.2,time);
    let previous=null;
    for(const {b,base,r,s,axles,rod} of this.cars){
      const span=d-scale*s;
      const front=point(span+base*scale*.5),back=point(span-base*scale*.5);
      const tangent=front.clone().sub(back).normalize(),side=tangent.clone().cross(yAxis).normalize();
      const up=side.clone().cross(tangent);
      b.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(tangent,up,side));
      b.position.copy(front).lerp(back,.5).addScaledVector(up,-.066*scale);
      for(const [j,{carrier,tyre}] of axles.entries()){
        carrier.position.copy(j?front:back).addScaledVector(up,(.012+r)*scale);
        carrier.quaternion.copy(b.quaternion);tyre.rotation.z=-d/(r*scale);
      }
      if(rod)stretch(rod,previous,front.clone().addScaledVector(up,.177*scale));
      previous=back.clone().addScaledVector(up,.177*scale);
    }
    for(const {bar,pins,a,b} of this.cranks){
      pins[0].getWorldPosition(a);pins[1].getWorldPosition(b);stretch(bar,a,b);bar.scale.x=bar.scale.z=scale;
    }
    const p=this.cars[0].b;
    this.inLens=new T.Vector2(.5+p.position.x*1.2/((1.2-p.position.z)*aspect),.5-(p.position.y+scale*.285)*1.2/(1.2-p.position.z));
    this.beacon.position.copy(V(.71,.62,0).applyQuaternion(p.quaternion).multiplyScalar(scale)).add(p.position);
    this.beacon.intensity=.54*scale*scale;this.beacon.distance=scale*2.78;
    this.headlight.material.opacity=.67+.15*Math.sin(3*time);
    for(let i=0;i<this.steam.length;i++){
      const puff=this.steam[i],f=(time*.39+i*.61803)%1,pt=point(d+scale*(.26-f*1.61));
      puff.position.copy(pt);puff.position.y+=scale*(.79+Math.sqrt(f)*1.18);
      puff.position.x+=Math.sin(i*72+time*1.8)*f*.38*scale;
      puff.material.opacity=.33*(1-f)**1.37;
      puff.scale.setScalar(scale*(.26+f*1.61));
    }
    this.arrow.position.copy(point(d+scale*1.31));this.arrow.scale.setScalar(.215*scale);
    const pos=this.sparks.geometry.attributes.position;
    for(let i=0;i<this.halo.length;i++){
      const [a,b,c,k]=this.halo[i],u=(time*.267+a)%1;
      const steam=i%3===0,q=point(d+scale*(steam?.29-2.7*u:1.64-u*9.36));
      const fan=steam?u*.65:.62*u+.071;
      q.x+=scale*fan*((b-.5)+.27*Math.sin(4*u+time+k*8));
      q.y+=scale*(steam?.76+u*(1.4+1.28*c):fan*(c-.31));
      q.z+=scale*((k-.5)*fan*1.77+(steam?0:b>.5?.166:-.166));
      pos.setXYZ(i,q.x,q.y,q.z);
    }
    pos.needsUpdate=true;
  }
}

export class MidnightLine{
  constructor(canvas){
    this.cv=canvas;this.renderer=new T.WebGLRenderer({canvas,antialias:!pocket,alpha:false,powerPreference:'high-performance'});
    const world=this.world=new T.Scene();
    this.view=new T.PerspectiveCamera(2*Math.atan(.5/1.2)*180/Math.PI,1,.01,50);this.view.position.set(0,0,1.2);
    const load=url=>{const map=new T.TextureLoader().load(url);map.anisotropy=4;return map};
    const uniforms=this.u={nebula:{value:load('./room/night-veil.webp')},spiral:{value:load('./galaxy-dust.webp')},
      cloud:{value:turbulence()},aspect:{value:new T.Vector2(1,1)},origin:{value:new T.Vector2(.5,.5)},
      plane:{value:new T.Vector4()},ride:{value:new T.Vector4()},pixelSize:{value:1},finger:{value:new T.Vector4()}};
    const mat=new T.ShaderMaterial({uniforms,vertexShader:screenVertex,fragmentShader:galaxyFragment,depthWrite:false,depthTest:false});
    const space=mount(world,new T.PlaneGeometry(2,2),mat);
    space.frustumCulled=false;space.renderOrder=-30;
    world.add(spiralArms(uniforms));world.environment=enamelRoom();world.environmentIntensity=.36;
    const rim=new T.DirectionalLight(0xadd3ff,2.74);rim.position.set(3,6,-4);
    const key=new T.DirectionalLight(0xffcf82,2.31);key.position.set(-4,4,3);
    world.add(rim,key,new T.HemisphereLight(0xffe5c0,0x493335,.91));
    this.line=new CelestialTrain(world);
    this.x=this.y=this.mx=this.my=0;this.phase=.32;
  }
  look(x,y){this.mx=x;this.my=y}
  paint(g,amount,warp,time,age,quiet){
    const {w,h}=g,u=this.u,idle=age!==null&&age<0,play=age===null;
    if(amount<.001){this.mounted=false;if(this.visible)this.cv.style.opacity='0';this.visible=false;return}
    this.visible=true;
    if(w!==this.w||h!==this.h){
      this.w=w;this.h=h;
      const res=Math.min(pocket?1:1.67,Math.max(1.36,devicePixelRatio||1),2512/Math.max(w,h));
      this.renderer.setPixelRatio(res);this.renderer.setSize(w,h,false);
      this.view.aspect=w/h;this.view.updateProjectionMatrix();
      u.aspect.value.set(w/h,1);u.pixelSize.value=res*Math.max(.77,h/932);
    }
    const t=quiet?0:time;
    const intro=idle?1:play?0:1-ease(0,1.39,age);
    this.x=lerp(this.x,this.mx,.069);this.y=lerp(this.y,this.my,.069);
    const brush=g.touch||{};
    u.finger.value.set((brush.x||0)/w,(brush.y||0)/h,play?brush.level||0:0,0);
    this.cv.style.opacity=amount.toFixed(4);
    u.origin.value.set(g.x/w,g.y/h);
    const offset=idle&&!quiet&&this.mx?this.x/w-.5:0;
    const nod=idle&&!quiet&&this.my?this.y/h-.5:0;
    u.plane.value.set(g.unit*g.galaxyScale/h,g.tilt+.073*nod,g.skew+.053*offset,g.angle);
    u.ride.value.set(t,warp,intro,amount);
    const rail=this.line;
    if(play&&amount>.48){
      if(!this.mounted)this.depart=t;
      this.mounted=true;this.phase=((t-this.depart)/19)%1;
    }else this.mounted=false;
    rail.group.visible=idle||(play?amount>.48:age<9.70);
    if(rail.group.visible)rail.update(t,age,amount,w,h,quiet,this.phase);
    this.renderer.render(this.world,this.view);
  }
}
