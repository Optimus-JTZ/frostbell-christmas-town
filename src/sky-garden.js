import * as T from './three.module.min.js';
import {pocket} from './pocket-stage.js';

// Firework positions are local to a single world-space launch frame. No sprites,
// textures or JS particle updates during the show. The 3 waves reuse one buffer.
const vertexShader=`
uniform float second,pointsPx,phase,wide;
attribute vec4 shell;
attribute vec4 path;
attribute vec3 flame;
varying vec3 tint;
varying float opacity;
void main(){
 float t=second-shell.z;
 float lag=path.x;
 float a=t-lag*.47;
 float duration=path.y;
 if(a<-.52||a>duration){
   gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=0.;tint=flame;opacity=0.;return;
 }
 vec3 center=vec3(shell.x*wide,shell.y,0.);
 vec3 p;
 float size=1.;
 tint=flame;
 if(a<0.){
   if(path.z>.09){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=0.;opacity=0.;return;}
   float u=max(0.,1.+a/.52);
   p=mix(vec3(0.,-.42,0.),center,1.-(1.-u)*(1.-u));
   p.x+=.012*sin(path.w+u*9.);
   opacity=.76*(1.-lag);tint=vec3(1.,.74,.36);
 }else{
   float v=a/duration;
   float spread=1.-exp(-2.67*a);
   float ang=phase+shell.w+path.w*.04;
   mat2 rot=mat2(cos(ang),sin(ang),-sin(ang),cos(ang));
   p=center+vec3(rot*position.xy,position.z)*spread;
   p.y-=a*a*.152;p.x+=a*.018*sin(path.w);
   float sparkle=.72+.28*sin(path.w*216.+22.*a);
   opacity=(1.-smoothstep(.34,1.,v))*exp(-2.1*lag)*sparkle;
   float core=1.-smoothstep(.02,.22,a);
   tint=mix(tint,vec3(1.,.71,.24),v*v);
   tint+=vec3(1.,.94,.81)*core;
   size=1.12+.76*core+.72*(1.-lag);
   if(path.z<.048){size*=2.;opacity*=.72;}
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=max(1.8,pointsPx*size*(1.-.67*lag));
}`;
const fragmentShader=`
varying vec3 tint;
varying float opacity;
void main(){
 vec2 uv=gl_PointCoord*2.-1.;
 float d=dot(uv,uv);
 float star=pow(max(0.,1.-abs(uv.x*uv.y)*21.),5.)*max(0.,1.-d);
 float glow=exp(-d*4.2);
 gl_FragColor=vec4(tint+.29*exp(-d*36.),opacity*(1.35*exp(-d*27.)+.37*glow+star*.49));
}`;
export function skyGarden(parent,w,boom){
 const palette=[[0xff2855,0xffcb62],[0x27efec,0xffffff],[0xffb32b,0xffe8b9],[0xc574ff,0xff8abc],[0x58aeff,0xaffaff],[0xff3851,0xffe07d],[0xffc379,0xffffff]];
 const schedule=[[.44,-.42,.39,.36],[.78,.44,.44,.4],[1.26,-.06,.66,.343],[1.96,.68,.31,.236],[2.11,-.65,.36,.26],[2.61,.02,.51,.495],[3.22,.39,.57,.29],[3.39,-.37,.56,.304],[3.88,0,.54,.41]];
 const position=[],shell=[],path=[],flame=[];
 schedule.forEach(([start,x,y,r],i)=>{
  const n=pocket?78:132;
  for(let k=0;k<n;k++){
   const f=k/n,t=f*Math.PI*2,u=Math.random(),radius=r*(.72+.28*u),kind=i%4;
   const petals=kind===2?.62+.38*Math.pow(.5+.5*Math.cos(5*t),.69):1;
   const len=(kind===1?r:radius)*petals;
   const angle=kind===3?Math.round(f*8)*Math.PI/4+(u-.5)*.115:t;
   const col=palette[i%palette.length][k%4===0?1:0],tails=pocket?7:11;
   for(let l=0;l<tails;l++){
     position.push(Math.cos(angle)*len,Math.sin(angle)*len,(u-.5)*.53);
     shell.push(x,y,start,.28*i);path.push(l/tails,1.37+.81*u,f,u);
     flame.push(((col>>16)&255)/255,((col>>8)&255)/255,(col&255)/255)
   }
  }
 });
 const geo=new T.BufferGeometry();
 for(const [k,values] of Object.entries({position,shell,path,flame}))geo.setAttribute(k,new T.Float32BufferAttribute(values,k==='position'||k==='flame'?3:4));
 const uniforms={second:{value:0},phase:{value:0},pointsPx:{value:5},wide:{value:1}};
 const m=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const flower=new T.Points(geo,m);flower.visible=false;flower.frustumCulled=false;flower.renderOrder=79;parent.add(flower);
 let age=0,due=31,beat=0,kind='';
 function begin(occasion){
   kind=occasion;age=0;beat=0;due=45+Math.random()*32;
   uniforms.phase.value=Math.random()*6.28;flower.visible=true;frame()
 }
 function frame(){
   const c=w.world.camera,manual=kind==='basket',mail=kind==='mail';
   const d=manual?(w.alt?6.3:12.8):mail?28:Math.max(6,Math.min(17,w.range*.88));
   const h=d*Math.tan(c.fov*Math.PI/360);
   flower.quaternion.copy(c.quaternion);
   flower.position.set(0,kind==='village'?h*.19:0,-d).applyQuaternion(c.quaternion).add(c.position);
   flower.scale.setScalar(h*Math.min(1,c.aspect+.15));
   uniforms.wide.value=Math.max(.83,Math.min(1.63,c.aspect));
   uniforms.pointsPx.value=Math.min(14,Math.max(5.3,(w.world.visibleHeight||w.world.canvas.height)/(manual?85:108)));
 }
 function tick(dt,modal,show){
   if(modal||document.hidden)return;
   if(!show&&!flower.visible&&!w.post.reduced&&!w.ride&&w.mode==='walk'&&(due-=dt)<=0)begin('village');
   if(!flower.visible)return;
   if(kind==='basket'&&w.ride!=='balloon'||kind==='mail'&&!show||kind==='village'&&(show||w.ride)){flower.visible=false;return}
   age+=dt;uniforms.second.value=age;
   if(kind==='basket'||kind==='mail')frame();
   if(beat<schedule.length&&age>=schedule[beat][0]){
    if(kind!=='mail'&&!w.post.sound.music.narrating&&(kind==='basket'||beat%3===0))boom(w.post.sound.music,schedule[beat][1],true);
    beat++
   }
   if(age>6.52)flower.visible=false
 }
 return {begin,tick,flower,stop(){flower.visible=false}}
}
