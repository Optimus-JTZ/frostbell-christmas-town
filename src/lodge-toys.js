import {firModel} from './silver-fir.js';
import * as T from './three.module.min.js';
import {put} from './sugarloaf.js';
import {group,bake,rod,star,block,tube,ball,band,v,halo,tau,rand,glowTexture} from './town-kit.js';
import {miniatureBuild} from './maker-kit.js';
import {product,homeEngine} from './maker-toys.js';
import {list} from './maker-names.js';

const gold=0xf5b943,claret=0xb11a2b,leaf=0x155b49,alabaster=0xffebcd;
export function showcase(set,site,x,y,z){
  const k=site.i;
  const stored=set.doors.items.find(a=>a.i===k);
  const c=(k*5+1)%6,make={ready:true,p:5,c,a:[0,1,2,3,4,5],ink:[]};
  if(site.kind==='cone'||site.kind==='card')make.a=[2,1,0];
  if(site.kind==='chart')make.a=[0,1,2,3,4,5,6];
  if(site.kind==='cookie'||site.kind==='train')make.c=0;
  const sample=miniatureBuild(set.tablet,()=>product(site,stored?.data||make));
  const g=group(set.bench);g.position.y=y;g.add(sample.root);
  const tall=Math.min(.49,1.177/Math.max(.1,sample.height));
  sample.root.scale.setScalar(tall);
  set.dress(sample.root);
  set.actions.push(t=>{
    const age=t-(set.events.special??-12),magic=Math.max(0,1-age*.199);
    g.position.y=y+.415*Math.sin(Math.PI*magic);
    g.rotation.y=-.094+.36*Math.sin(.731*t)-tau*magic*magic*(3-2*magic);
    sample.tick(t,magic>0,1)
  });
  return sample
}

export function decorateFir(set){
  const tree=group(set.scene,0,.062,-.199);set.tree=tree;
  const branches=set.branches=group(tree);
  const fir=firModel().clone();branches.add(fir);set.dress(fir);
  for(const name of ['Velvet','Jewel0','Jewel1','Crown'])set.part(name,0,0,0,0,1,branches);
  set.shade(0,0,6.96,6.81,.946);
  const summit=halo(tree,0,6.489,.184,2.785,0xffc052,.818);
  const silk=group(tree);
  // The live, local photo gallery is reused by the miniature frame meshes.
  const photos=[...document.querySelectorAll('#ornaments .ornament img')];
  const frames=[];
  for(let j=0;j<Math.min(photos.length,18);j++){
    const image=photos[j];
    const y=[4.969,3.964,3.158,2.212,1.313,1.58][j%6]+.032*(j%3);
    const a=[-.141,.702,-.834,.213,-.661,.96][j%6]+Math.floor(j/6)*2.172;
    const r=.258+2.872*((6.23-y)/5.714)**.853,rad=.253+(.159*(1.-y/6.3));
    const f=group(silk,r*Math.sin(a),y,r*Math.cos(a));f.rotation.y=a;
    band(f,0,0,0,rad,.042,gold,true,false,28);
    band(f,0,rad+.046,0,.064,.021,gold,true,false,12);
    rod(f,[0,rad+.095,0],[0,rad+.239,-.193],.013,gold);
    const cv=document.createElement('canvas');cv.width=cv.height=224;
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=3;
    function draw(){
      if(set.disposed||!image.naturalWidth)return;
      const ctx=cv.getContext('2d'),n=Math.min(image.naturalWidth,image.naturalHeight);
      ctx.drawImage(image,(image.naturalWidth-n)/2,(image.naturalHeight-n)/2,n,n,0,0,224,224);tex.needsUpdate=true
    }
    if(image.complete)draw();else image.addEventListener('load',draw,{once:true});
    const m=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});
    const q=new T.Mesh(new T.CircleGeometry(rad,32),m);q.position.z=.006;f.add(q);q.userData.sheet=true;q.userData.photo=j;
    frames.push(q)
  }
  bake(silk,false);set.dress(silk);
  const geo=new T.BufferGeometry(),pos=[],sizes=[];
  for(let k=0;k<2;k++)for(let j=0;j<89;j++){
    const u=(j+.41)/89,a=j*2.4+k*Math.PI,r=.147+2.849*u**.862;
    pos.push(r*Math.cos(a),6.211-5.713*u,r*Math.sin(a));sizes.push(1+rand(j+27*k))
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('weight',new T.Float32BufferAttribute(sizes,1));
  const mat=new T.ShaderMaterial({uniforms:{time:set.uni.time,gleam:{value:1}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`attribute float weight;uniform float time,gleam;varying float life;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);life=(.84+.268*sin(weight*17.+time*weight*1.32))*gleam;
     gl_Position=projectionMatrix*p;gl_PointSize=clamp((246.+weight*151.)*life/-p.z,1.,138.);
    }`,fragmentShader:`varying float life;
    void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q);
      gl_FragColor=vec4(1.,.62,.21,life*(.21*exp(-18.*d)+.55*exp(-200.*d)+.98*exp(-881.*d)));
    }`});
  set.materials.add(mat);const bulbs=new T.Points(geo,mat);tree.add(bulbs);
  set.spot('tree','看照片和心愿','Christmas tree',[.06,3.661,1.938],[0,3.712],1.691,[tree]);
  set.actions.push((t,c)=>{
    const a=t-(set.events.tree??-10),pulse=Math.max(0,1-a/3);
    const lateral=Math.abs(c.position.x*c.matrixWorld.elements[10]-(c.position.z+.199)*c.matrixWorld.elements[8]);
    const axial=-c.position.x*c.matrixWorld.elements[8]-(c.position.z+.199)*c.matrixWorld.elements[10];
    tree.visible=!(axial>.18&&lateral<2.49);
    tree.rotation.y=.021*Math.sin(t*.247);
    summit.material.opacity=.779+.14*Math.sin(3*t);mat.uniforms.gleam.value=1+pulse;
    const view=c.position.lengthSq();
    bulbs.visible=summit.visible=view>7.114
  })
}

export function trainSet(set){
  const track=group(set.scene),rolling=group(set.scene);
  rolling.userData.noShadow=true;const r=3.017,wood=0x5e3320;
  const poses=a=>[r*Math.sin(a),.065,r*Math.cos(a)];
  for(let j=0;j<82;j++){
    const a=tau*j/82;block(track,r*Math.sin(a),.062,r*Math.cos(a),.098,.055,.594,wood).rotation.y=a;
  }
  for(const k of [-1,1])band(track,0,.103,0,r+.156*k,.026,gold,false,false,121);
  bake(track,false);set.dress(track);
  const cars=[],shadows=[],names=[leaf,claret,0x2b6763,0xcc7522];
  const shown=set.doors.display.map(id=>set.doors.items.find(t=>t.id===id)).filter(Boolean);
  const train=shown.find(t=>t.i===19),cookie=shown.find(t=>t.i===29);
  for(let i=0;i<4;i++){
    const body=group(rolling);
    if(i===0){
      if(train){const built=homeEngine(train.data);built.position.y=.016;body.add(built)}
      else put(body,set.tablet?'LiteNorthStar':'NorthStar');
      for(let s of [-1,1])put(body,set.tablet?'LiteDriverAxle':'DriverAxle',null,.361*s,.136,0);
      halo(body,.58,.549,.14,.91,0xffba38,.85)
    }else{
      block(body,0,.236,0,1.022,.125,.448,wood);
      if(i===1&&cookie){
        block(body,0,.412,0,1.021,.296,.46,names[i]);
        for(const side of [-1,1]){
          block(body,0,.525,.233*side,1.039,.023,.035,gold);
          for(let k=0;k<4;k++)star(body,.306*(k-1.5),.415,.237*side,.067,alabaster)
        }
        const passenger=product(list[29],cookie.data);passenger.root.scale.setScalar(.228);
        passenger.root.position.y=.539;body.add(passenger.root)
      }else put(body,set.tablet?'LiteBirchCoach':'BirchCoach',[names[i]]);
      for(const s of [-1,1])for(const h of [-1,1]){
        const tire=tube(body,s*.337,.124,.17*h,.129,.129,.068,0x38242a,14);tire.rotation.x=Math.PI*.5;
        band(body,s*.337,.123,h*.207,.086,.018,gold,true,false,12)
      }
      block(body,.603,.252,0,.288,.033,.039,gold);bake(body,false)
    }
    set.dress(body);cars.push(body);shadows.push(set.shade(0,0,1.56,.87,.923))
  }
  const steam=[];
  for(let i=0;i<7;i++){
    const mat=new T.SpriteMaterial({map:glowTexture(),color:0xffecc6,opacity:.42,depthWrite:false,transparent:true});
    const puff=new T.Sprite(mat);rolling.add(puff);steam.push(puff)
  }
  set.running=true;let head=-.462;
  const point=set.spot('train','鸣笛停车','Whistle & stop',[-1.781,1,2.538],[-2.055,3.127],1.505,[rolling,track]);
  set.actions.push((t,c,dt=.016)=>{
    if(set.running)head=(head+dt*.442)%tau;
    for(let i=0;i<cars.length;i++){
      const a=head-i*.408,x=r*Math.sin(a),z=r*Math.cos(a);
      cars[i].position.set(x,.136,z);cars[i].rotation.y=a;
      shadows[i].position.set(x,.04,z);shadows[i].rotation.z=a;
    }
    const age=t-(set.events.train??-7);
    for(const [i,p] of steam.entries()){
      const q=(t*1.066+i/7)%1,a=head+.112-q*(set.running?.425:.065);
      p.position.set((r+.04*Math.sin(q*8))*Math.sin(a),1.026+q*(1.026+Math.max(0,1.814-age)*.63),r*Math.cos(a));
      p.material.opacity=(age<1.318?.923:set.running?.576:.136)*(1-q*q);
      p.scale.setScalar(.263+q*.581)
    }
    point.zh=set.running?'鸣笛停车':'鸣笛发车';point.en=set.running?'Whistle & stop':'All aboard'
  });
}
