import {put} from './sugarloaf.js';
import {makePip} from './woolly.js';
import {pastry} from './atelier-finish.js';
import {scenery} from './maker-scenes.js';
import {T,group,bead,box,oval,mesh,drum,ring,cord,rod,star,halo,canvasSheet,mark,paint,tone,css,palette,critter,pine,ribbon,teal,wine,wood,coal,cacao,milk,brass,honey,v,tau,rand,bake} from './maker-kit.js';

const worlds={
 rail:[0x1d5053,0x982b26,0x2b6262,0x55311d],wood:[0x3d5346,0xbb4831,0x23605b,0x5b301f],
 cook:[0x9a4a39,0x9b3027,0x41736b,0x733d28],sleep:[0x304060,0x66476c,0x303f61,0x633722],
 sew:[0x863454,0x41475a,0x883549,0x593325],green:[0x23564b,0x9b4836,0x256057,0x483323],
 sea:[0x235772,0x9e4e30,0x285d79,0x5b3223],music:[0x613449,0x8a253d,0x5f2b38,0x482b24],
 sky:[0x192949,0x425277,0x184459,0x392836]
};
const trimColor=i=>palette[(i+1)%6];
export function roomSet(room){
  const {i:n,theme}=room,[wall,curtain,velvet,floor]=worlds[theme],hue=trimColor(n);
  const scene=new T.Scene();scene.background=new T.Color(0x2d1917);
  const st=group(scene),rig=group(scene);
  const ambient=new T.HemisphereLight(0xfff3dd,0xe5ab8b,.88);scene.add(ambient);
  const key=new T.DirectionalLight(0xffdfae,2.41);key.position.set(-4.7,7,4.8);scene.add(key);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-5.8,right:5.8,top:4.88,bottom:-4.88,near:.3,far:19});
  key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.017;key.shadow.bias=-.00021;key.shadow.radius=3;
  const rim=new T.DirectionalLight(0xaedbfa,1.17);rim.position.set(3.3,3.77,-6);scene.add(rim);
  const fire=new T.PointLight(0xff973c,13,7.3,1.8);fire.position.set(-3.94,2.76,.55);scene.add(fire);
  const glow=new T.PointLight(0xffcd7c,8,6.8,1.79);glow.position.set(4.56,3.5,-1.38);scene.add(glow);
  // Keep only the current shop portrait alive.
  const path='room/set'+String(n).padStart(2,'0')+'.webp';
  const url=typeof WinterFile==='undefined'?'./'+path:WinterFile.url(path);
  let retired=false,lastAspect=0;
  const plate=new T.TextureLoader().load(url,tex=>{
    if(retired){tex.dispose();return}
    scene.background=tex
  });
  plate.colorSpace=T.SRGBColorSpace;plate.minFilter=T.LinearFilter;plate.generateMipmaps=false;

  // Counter and turntable remain 3D in front of the same room, photographed
  // from the reverse side of the working area. Table shadows stay registered.
  const top=canvasSheet(st,0,-.028,1.913,22,11.3,(ctx,w,h)=>{
    const warm=['cook','wood','rail'].includes(theme),cool=['sky','sea'].includes(theme);
    const bg=cool?'#633e32':warm?'#894124':'#783927';
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    for(let j=0;j<11;j++){
      let y=j*h/11;
      ctx.fillStyle='rgba(255,173,83,'+(.03+rand(j)*.139)+')';
      ctx.fillRect(0,y,w,h/11);
      ctx.fillStyle='#4b241a';ctx.fillRect(0,y,w,2);
      ctx.fillStyle='#ffda9459';ctx.fillRect(0,y+2,w,1.75);
      for(let l=0;l<70;l++){
        ctx.beginPath();ctx.strokeStyle=l%2?'#fed89720':'#2106122a';
        ctx.lineWidth=.27+.471*rand(l+423);
        const d=rand(l*811+j)*h/11,u=rand(j*371+l)*w;
        ctx.moveTo(u-311,y+d);
        ctx.bezierCurveTo(u-111,y+d+9,u+81,y+d-7,u+364,y+d);ctx.stroke()
      }
    }
    const grad=ctx.createRadialGradient(w*.45,h*.26,5,w*.5,h*.41,w*.444);
    grad.addColorStop(0,'#ffca6941');grad.addColorStop(.586,'#48171528');grad.addColorStop(1,'#260d0fbb');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    for(const a of [12,23]){ctx.fillStyle='#edb459';ctx.fillRect(0,a,w,a===12?4:2)}
  },1536,768);
  top.material.transparent=false;top.material.depthWrite=true;top.rotation.x=-Math.PI/2;top.receiveShadow=true;
  const catchLight=new T.ShadowMaterial({opacity:.31,color:0x1b0b13});
  catchLight.userData.local=true;
  const counter=new T.Mesh(new T.PlaneGeometry(18,7.36),catchLight);
  counter.rotation.x=-Math.PI/2;counter.position.y=-.003;counter.receiveShadow=true;st.add(counter);
  put(st,'Spindle',[velvet]);
  const side=n%2?-1:1;
  const shadow=canvasSheet(st,0,.149,0,5.9,4.12,(c,w,h)=>{
    c.save();c.scale(w,h);const g=c.createRadialGradient(.5,.5,.018,.5,.5,.5);
    g.addColorStop(0,'#10091be8');g.addColorStop(.6,'#170c1847');g.addColorStop(1,'#0f040800');c.fillStyle=g;c.fillRect(0,0,1,1);c.restore()
  },256,160);shadow.rotation.x=-Math.PI*.5;
  const pip=makePip(rig),host=pip.root;
  pip.sled.visible=false;pip.shadow.material.userData.local=true;
  host.rotation.y=.49;pip.scarf.rotation.x=.57;
  const display=group(st,4.31,.013,-.4);
  display.scale.setScalar(.845);
  const props=scenery(room,st,rig,display,hue,side);
  if(theme==='cook'){
    for(let i=0;i<3;i++){
      const a=group(display,-.52+i*.459,0,i%2?-1.37:-1.72);drum(a,0,.46,0,.394,.37,.921,i===1?milk:0xffba7b);
      drum(a,0,1,0,.37,.419,.14,i===1?wine:teal);ring(a,0,.13,0,.366,.028,honey,true);star(a,0,.5,.385,.165)
    }
    pastry(st,room.kind,hue);
    const pin=group(st,4.118,.191,1.421);pin.rotation.y=.25;
    drum(pin,0,0,0,.181,.181,1.33,0xd1914a,'x');drum(pin,0,0,0,.077,.077,2.1,wine,'x')
  }else if(theme==='green'){
    pine(display,.15,.065,0,2.16,teal);pine(display,-.654,0,.4,1.056,hue)
  }else if(!props.distinct){
    for(let j=0;j<3;j++){
      const b=group(display,j===0?-.41:.256,j===2?.84:0,j===0?.33:-.114);
      b.rotation.y=-.3+.15*j;box(b,0,.389,0,.775,.78,.79,j===0?hue:j===1?teal:wine);
      box(b,0,.693,0,.81,.139,.82,milk);box(b,0,.409,0,.104,.805,.813,honey);ribbon(b,0,.89,0,.25,j===0?wine:honey)
    }
  }
  for(let k=0;k<2;k++){
    const x=-3.47-k*.476,z=-1.36;
    drum(st,x,.49,z,.118,.129,.98,milk);oval(st,x,1.073,z,.064,.163,.063,0xffcd70,'lamp');
    halo(st,x,1.089,z,1.72,0xffa637)
  }
  // Static sections use a single pair of geometry batches per room.
  bake(st,false);
  st.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial)o.receiveShadow=true});
  host.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true});
  const dust=new T.BufferGeometry(),pos=[];
  for(let j=0;j<104;j++)pos.push((rand(j)-.5)*17,rand(j*71)*5.86,-3.9+rand(j+74)*6.52);
  dust.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  const sparks=new T.Points(dust,new T.PointsMaterial({color:0xffc377,size:.029,transparent:true,opacity:.66,depthWrite:false}));
  sparks.material.userData.local=true;scene.add(sparks);
  return {scene,host,key,dispose(){retired=true;plate.dispose()},tick(t,aspect){
    if(aspect!==lastAspect&&aspect>0){
      lastAspect=aspect;
      const ratio=aspect/2.13;
      plate.repeat.set(Math.min(1,ratio),Math.min(1,1/ratio));
      plate.offset.set((1-plate.repeat.x)*.5,(1-plate.repeat.y)*.5)
    }
    pip.eyes.scale.y=Math.max(.055,1-1.7*Math.pow(Math.max(0,Math.sin(t*1.631)),173));
    pip.wings[0].rotation.z=-.62-.26*Math.sin(t*3.4);
    pip.wings[1].rotation.z=.17+.073*Math.sin(t*2.7);
    pip.hat.rotation.z=-.046*Math.sin(t*1.97);
    props.tick(t);host.rotation.z=.046*Math.sin(t*1.97);host.position.y=.014+Math.sin(t*3.15)*.025;
    sparks.position.y=Math.sin(t*.79)*.155;sparks.rotation.y=Math.sin(t*.335)*.112;
    fire.intensity=13+Math.sin(5*t)*.74+Math.sin(t*11)*.32
  }}
}
