import {pass} from './north-pass.js';
import * as T from './three.module.min.js';
import {group,v,bake,rod,band,ball,block,tube,star,halo,rand,tau,glowTexture} from './town-kit.js';
import {palette,retire} from './maker-kit.js';
import {product} from './maker-toys.js';
import {list} from './maker-names.js';

const gold=0xe8ab52,flax=0xffdda2,berry=0xb0182c,pine=0x155147;
const trays={
  cook:['loaf','cake','jar','cake','jar','loaf','cake','jar'],
  rail:['toy','book','toy','pine','toy','book','jar','toy'],
  wood:['book','toy','pine','book','toy','toy','pine','toy'],
  sea:['jar','book','toy','book','jar','toy','book','toy'],
  sky:['pine','book','jar','pine','jar','book','pine','book'],
  music:['book','jar','toy','book','toy','jar','book','pine'],
  sew:['skein','toy','skein','skein','book','skein','toy','jar'],
  sleep:['book','pine','toy','book','pine','toy','book','toy'],
  green:['flower','pine','jar','flower','pine','flower','pine','jar']
};
const shade=(x)=>Math.max(0,Math.min(1,x));
export function furnishShop(set,x,yaw,side,n){
  const scale=.978,table=trays[set.theme],paint=[set.coat[1],set.coat[2],palette[(n+3)%6]];
  const shelf=set.part('Armoire',x,0,-5.701,yaw,scale,set.scene,paint);
  for(let i=0;i<5;i++){
    const name=table[(i+(side>0?3:0)+3*n)%table.length];
    const piece=set.part('Tray'+name,0,.777+.894*i,0,0,1,shelf,paint);
    if((n+i)%2===1)piece.scale.x=-1
  }
  const display=group(shelf);
  for(let j=0;j<7;j++){
    const x=(j-3)*.421,h=.115*Math.abs(j-3);
    ball(display,x,5.11+h*.44,.681,.066,.078,.071,j%2?gold:flax,true);
    if(j)rod(display,[x-.421,5.11+.051*Math.abs(j-4),.679],[x,5.11+h*.44,.679],.013,gold)
  }
  bake(display,false);set.dress(display)
}

export function bayMagic(set,wall){
  const k=set.theme;
  const turning=[],duration=5.6;
  const room=set.site;
  if(k==='rail'||k==='wood'){
    for(const s of [-1,1]){
      turning.push(set.part('BrassGear',s*1.23,2.968,.111,0,1,wall));
      turning.push(set.part('BrassGear',s*.876,1.954,.105,0,.729,wall));
    }
  }else if(k==='sea'){
    turning.push(set.part('ShipWheel',0,2.682,0,0,1,wall));
  }
  const lights=group(wall);lights.userData.noShadow=true;
  const blobs=[];
  for(let i=0;i<13;i++){
    const b=halo(lights,0,0,0,.74,k==='green'?0xcbff4d:k==='sky'?0x89ddff:0xffbd4f,.82);
    blobs.push(b)
  }
  const cake=k==='cook'?set.part('Traycake',0,.746,.62,0,.684,wall):null;
  if(cake){cake.visible=false;cake.userData.noShadow=true;halo(wall,0,1.37,.673,3.944,0xff6712,.535)}
  const rainbow=k==='sew'?group(wall):null;
  if(rainbow){
    for(let j=0;j<6;j++)set.part('ParcelA',(j-2.5)*.48,1.403,.731,0,.338,rainbow,[palette[(j+2)%6]]);
    rainbow.visible=false;rainbow.userData.noShadow=true
  }
  let turns=0;
  const tune=[3,5,7,5,3,5,6,7,8,7,11,12,8,6,5];
  set.actions.push((t,c,dt)=>{
    const age=t-(set.events.special??-8),u=shade(age/duration);
    const pulse=shade(Math.sin(u*Math.PI)*2.88);
    turns+=dt*(.051+pulse*1.539);
    for(const [i,q] of turning.entries())q.rotation.z=k==='sea'?.284*Math.sin(t*.909)+turns*.785:(i%2?1.373:-1.)*turns;
    if(cake){cake.visible=pulse>.01;cake.position.z=.538+pulse*.526;cake.position.y=.739+.546*pulse}
    if(rainbow){rainbow.visible=pulse>.01;rainbow.position.y=.241+pulse*.822;rainbow.rotation.z=.068*Math.sin(age*5)}
    lights.visible=u<1&&age>=0;
    if(!lights.visible)return;
    for(const [i,b] of blobs.entries()){
      const a=t*.69+i*2.399,r=1.446*(.327+.66*rand(i+8)),q=(u*2+i*.181)%1;
      b.material.opacity=pulse*.779*(.656+.344*Math.sin(a*6));
      b.scale.setScalar(.55+.448*rand(i+803));
      if(k==='music'){
        b.position.set((i-6)*.233,1.18,.77);b.material.opacity=i===tune[Math.floor(u*15)]?1:.08;
        if(b.material.opacity===1)b.scale.setScalar(1.98)
      }else if(k==='sky'){
        b.position.set(1.124*r*Math.sin(a),2.669+.78*r*Math.cos(a),.56)
      }else if(k==='green'||k==='sleep'){
        b.position.set(1.24*r*Math.cos(a),2.148+1.44*r*Math.sin(a),.674+1.696*rand(i+55)*pulse);
        b.scale.setScalar(.373+.112*Math.sin(a*2))
      }else if(k==='sew'){
        b.position.set((i%6-2.5)*.48,2.06+Math.floor(i/6)*.786,.649);
        b.material.color.setHex(palette[(i+Math.floor(age*2.33))%6])
      }else{
        b.position.set((rand(i)-.5)*2.838,1.293+q*2.523,.816+.14*Math.sin(a));b.material.opacity*=Math.sin(q*Math.PI)
      }
    }
  })
}

// Tiny lights are batched into one layer per wall. Each has a hot centre and
// a much broader falloff, with no fullscreen bloom pass on iPad.
function lights(set,parent,p,color,size){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const mat=new T.ShaderMaterial({
    uniforms:{time:set.uni.time,flame:{value:new T.Color(color)},power:{value:size}},
    vertexShader:`uniform float time,power;varying float lit;
    void main(){
      vec4 eye=modelViewMatrix*vec4(position,1.);
      float f=dot(position,vec3(1.7,4.3,2.6));
      lit=(.66+.26*cos(f*6.21+time*1.39))*smoothstep(1.,2.6,-eye.z);
      gl_PointSize=clamp(power*(.8+.32*lit)/max(.1,-eye.z),1.,112.);
      gl_Position=projectionMatrix*eye;
    }`,
    fragmentShader:`uniform vec3 flame;varying float lit;
    void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);
      gl_FragColor=vec4(flame+vec3(.22,.214,.18)*exp(-65.*d),lit*(.46*exp(-15.*d)+.82*exp(-136.*d)+.84*exp(-760.*d)));
    }`,blending:T.AdditiveBlending,depthWrite:false,transparent:true
  });
  set.materials.add(mat);
  const q=new T.Points(geo,mat);q.frustumCulled=false;parent.add(q);return q
}
export function starlamps(set,wall){
  const a=[];
  for(const center of [-5.1,0,5.1])for(let j=0;j<13;j++){
    const x=j*.383-2.298;
    a.push(center+x,5.768-.696*Math.cos(x*Math.PI/5.03)+.021*Math.sin(2*j),.778)
  }
  lights(set,wall,a,0xffb948,601)
}
export function glass(set,win){
  const n=57,geo=new T.BufferGeometry();
  const p=new Float32Array(3*n);
  for(let i=0;i<n;i++){
    p[i*3]=(rand(i+304)-.5)*3.445;p[i*3+1]=rand(i+145);p[i*3+2]=.432+rand(i)*.05
  }
  geo.setAttribute('position',new T.BufferAttribute(p,3));
  const mat=new T.ShaderMaterial({uniforms:{time:set.uni.time,snow:{value:0}},transparent:true,depthWrite:false,
    vertexShader:`uniform float time,snow;varying float k;
    void main(){
      vec3 v=position;
      float d=fract(v.y-time*(.062+.024*cos(v.x*5.3))+v.z*4.);
      v.y=1.173+d*(3.978-.451*v.x*v.x);
      v.x+=.12*cos(1.47*time+position.y*18.);
      k=(.32+.41*snow)*smoothstep(.01,.1,d)*smoothstep(.0,.12,1.-d);
      vec4 p=modelViewMatrix*vec4(v,1.);
      gl_Position=projectionMatrix*p;gl_PointSize=clamp((24.+17.*sin(position.y*32.)+29.*snow)/max(.1,-p.z),1.,11.);
    }`,fragmentShader:`varying float k;
    void main(){gl_FragColor=vec4(.78,.924,1.,k*(1.-smoothstep(.2,.5,distance(gl_PointCoord,vec2(.5)))));}`});
  set.materials.add(mat);
  const snow=new T.Points(geo,mat);snow.frustumCulled=false;win.add(snow);
  const reflection=halo(win,.578,4.167,.392,2.377,0x82cbff,.464);
  set.actions.push(t=>{
    const f=shade(1-(t-(set.events.window??-12))*.127);
    mat.uniforms.snow.value=f;reflection.material.opacity=.31+.363*f
  })
}

export function underTree(set){
  pass.room(set);
  const spark=lights(set,set.scene,[ -6.348,3.631,-3.734,-5.653,3.593,-3.681,-4.967,3.625,-3.736,-4.164,3.62,-3.677,-5.395,.88,-3.237],0xff922b,1300);
  const cabin=group(set.scene);
  for(let j=0;j<4;j++){
    const b=block(cabin,6.023+j*.081,2.17,-1.607,.07,.06,.072,flax,true);
    b.rotation.y=.2
  }
  const fluff=[];
  for(let i=0;i<16;i++){
    const m=ball(cabin,0,0,0,.034,.04,.047,flax,true);
    fluff.push(m)
  }
  cabin.userData.noShadow=true;
  const firefly=group(set.scene,-5.345,0,-2.943);
  const points=new T.BufferGeometry(),verts=[];
  for(let i=0;i<42;i++)verts.push(rand(i+221)*1.38-.689,rand(i+32),rand(i+55)*.23);
  points.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  const m=new T.ShaderMaterial({uniforms:{time:set.uni.time,warm:set.uni.fire},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float time,warm;varying float k;
    void main(){
      vec3 p=position;float h=fract(p.y+time*(.312+.185*cos(9.*p.x)));
      p.y=.54+h*(1.45+.077*warm)-.568*p.x*p.x;p.x+=.13*sin(4.2*h+p.x*27.);
      k=sin(h*3.14);
      vec4 a=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*a;
      gl_PointSize=clamp((29.+warm)*k/max(.1,-a.z),1.,8.);
    }`,fragmentShader:`varying float k;void main(){gl_FragColor=vec4(1.,.479,.059,k*(1.-smoothstep(.03,.48,distance(gl_PointCoord,vec2(.5)))));}`});
  set.materials.add(m);firefly.add(new T.Points(points,m));
  set.actions.push(t=>{
    const time=t-(set.events.cocoa??-9),q=shade(time*.211);
    cabin.visible=q<1;
    if(q<1)for(let i=0;i<16;i++){
      const p=fluff[i],a=tau*i/16,r=.493*Math.sin(q*2.832);
      p.position.set(5.61+r*Math.pow(Math.sin(a),3),2.041+q*1.827+.073*Math.cos(t*2)+r*(.813*Math.cos(a)-.312*Math.cos(a*2)-.122*Math.cos(a*3)),.077+.076*Math.sin(a*3+t));
      p.scale.setScalar(.043*Math.sin(q*Math.PI))
    }
    spark.material.uniforms.power.value=1016+76*Math.sin(9.43*t)
  })
}

export function keepsakes(set){
  // A gallery above the paper-plane desk shows the three slots from the bag.
  const wall=group(set.scene,6.235,0,-5.679),oak=0x6e311f;
  wall.name='Gallery';const frame=group(wall);
  block(frame,0,3.447,-.131,3.346,2.055,.197,oak);
  block(frame,0,3.447,-.024,3.187,1.916,.113,0x144244);
  for(const sign of [-1,1]){
    block(frame,0,3.455+sign*.916,.063,3.181,.041,.038,gold);
    block(frame,sign*1.545,3.452,.063,.041,1.849,.039,gold)
  }
  for(let i=-1;i<2;i++){
    block(frame,i*1.016,3.057,.331,.986,.093,.648,oak);
    block(frame,i*1.016,3.058,.659,.992,.036,.024,gold);
    star(frame,i*1.016,3.653,.076,.165,gold)
  }
  bake(frame,false);set.dress(frame);
  set.brass(wall,0,2.777,.044,'MY   TREASURES',1.864);
  const display=group(wall);display.userData.noShadow=true;
  set.spot('display','看看我的作品','My treasures',[6.239,3.514,-5.052],[5.912,-3.353],.944,[wall]);
  let previous='';
  const goods=[];
  set.refreshWall=()=>{
    const ids=set.doors.display,stamp=ids.join(',');
    if(stamp===previous)return;
    for(const toy of goods)retire(toy.root);
    previous=stamp;goods.length=0;
    ids.forEach((id,j)=>{
      const item=set.doors.items.find(q=>q.id===id);if(!item)return;
      if(item.i===19||item.i===29&&ids.some(key=>set.doors.items.find(q=>q.id===key)?.i===19))return;
      const s=list[item.i],row=product(s,item.data);
      const root=row.root;
      root.scale.setScalar(Math.min(.18,.812/row.height));root.position.set([0,-1,1][j]*1.016,3.111,.438);
      root.rotation.y=-.173;display.add(root);set.dress(root);
      goods.push(row)
    })
  };
  set.refreshWall();
  set.actions.push((t,c)=>{
    display.visible=c.position.z>-5.67;
    for(const [i,o] of goods.entries()){o.tick(t,false);o.root.rotation.y=-.246+.231*Math.sin(.681*t+i)}
  })
}
