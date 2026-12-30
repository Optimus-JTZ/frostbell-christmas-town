import {pocket,studio,attachStreet,borrow,giveBack,sizeFrame} from './pocket-stage.js';
import {makePip} from './woolly.js';
import {resident,sitFriend,seatedPip} from './guest-model.js';
import * as T from './three.module.min.js';

// A separate, demand-driven view. The original buttons remain the input and accessible layer.
let gpu;
const pi=Math.PI;
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,gpu.capabilities.getMaxAnisotropy());return t
}
function inlay(w,h,c){
 return texture(w*(pocket?116:168),h*(pocket?116:168),g=>{
  g.scale(pocket?116:168,pocket?116:168);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   g.fillStyle=c?'#ffcf8a':(i+j)%2?'#29716a':'#ffedc4';g.fillRect(i,j,1,1);
   if(!c){g.strokeStyle='#41271944';g.lineWidth=.018;g.strokeRect(i+.009,j+.009,.982,.982)}
  }
  let seed=113;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<2500;i++){
   const x=rnd()*w,y=rnd()*h,l=rnd()*7-.4;
   g.lineWidth=rnd()*.021;g.strokeStyle=i%2?'#7332090d':'#fff1c91c';g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+1,y-.06,x+2,y+.1,x+l,y);g.stroke()
  }
  const sheen=g.createLinearGradient(0,0,w,h);sheen.addColorStop(0,'#fffadc25');sheen.addColorStop(.58,'#ffffff00');sheen.addColorStop(1,'#561d0738');g.fillStyle=sheen;g.fillRect(0,0,w,h);
  if(!c)return;
  g.translate(.5,.5);g.strokeStyle='#703718';g.lineWidth=.023;g.beginPath();
  const line=(x,z,a,b)=>{g.moveTo(x,z);g.lineTo(a,b)};
  for(let y=0;y<10;y++)line(0,y,8,y);
  for(let x=0;x<9;x++){line(x,0,x,4);line(x,5,x,9)}
  for(let y of [0,7]){line(3,y,5,y+2);line(5,y,3,y+2)}
  for(let y of [2,3,6,7])for(let x of y===2||y===7?[1,7]:[0,2,4,6,8])for(let d of [-1,1])for(let f of [-1,1]){
   if(x+d<0||x+d>8)continue;g.moveTo(x+d*.22,y+f*.075);g.lineTo(x+d*.075,y+f*.075);g.lineTo(x+d*.075,y+f*.22)
  }
  g.stroke();g.strokeRect(0,0,8,9);g.lineWidth=.05;g.strokeRect(-.079,-.079,8.158,9.158);
  g.fillStyle='#7c331b';g.textBaseline='middle';g.textAlign='center';g.font='bold 90px KaiTi, STKaiti, serif';g.scale(1/168,1/168);
  for(const [t,x] of [['楚',1.45],['河',2.47],['汉',5.52],['界',6.54]])g.fillText(t,x*168,4.55*168)
 })
}
function seal(glyph,red){
 return texture(256,256,g=>{
   const ink=red?'#ae1711':'#0d3334',grad=g.createLinearGradient(0,0,50,256);
   grad.addColorStop(0,'#fffbdf');grad.addColorStop(1,'#ffcd80');g.fillStyle=grad;g.fillRect(0,0,256,256);
   for(let r of [113,122]){g.strokeStyle=ink;g.lineWidth=r===113?6:2;g.beginPath();g.arc(128,128,r,0,2*pi);g.stroke()}
   g.textAlign='center';g.textBaseline='middle';g.font='bold 162px KaiTi, STKaiti, "PingFang SC","Microsoft YaHei",sans-serif';
   g.fillStyle='#ffffeb';g.fillText(glyph,128,143);g.fillStyle=ink;g.fillText(glyph,128,139)
 })
}
export function carved(main,c,cells,piece,onLeave,guest){
 if(pocket){try{gpu=borrow()}catch{return null}}else if(!gpu||gpu.getContext().isContextLost()){
   try{gpu=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch{return null}
 }
 // WebKit can discard a dormant WebGL layer after a rotation. Copy a finished
 // frame synchronously and leave a normal canvas on the page between turns.
 if(pocket)gpu.setClearColor(0x000000,0);
 const cache=pocket||/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent);
 const canvas=cache?document.createElement('canvas'):gpu.domElement,scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,6,-6,.1,100);
 const w=c?9:8,h=c?10:8, resources=new Set(),materials=new Map(),keep=x=>{resources.add(x);return x};
 const mat=(v,unlit=false)=>{if(v?.isMaterial)return v;const k=v+':'+unlit;if(!materials.has(k))materials.set(k,keep(unlit?new T.MeshBasicMaterial({color:v}):new T.MeshPhongMaterial({color:v,shininess:30,specular:0x422b1d})));return materials.get(k)};
 function put(g,geo,v,x=0,y=0,z=0){const m=new T.Mesh(keep(geo),mat(v));m.position.set(x,y,z);g.add(m);return m}
 function print(g,tex,y,a,b,disc=false){
  const m=put(g,disc?new T.CircleGeometry(a,48):new T.PlaneGeometry(a,b),keep(new T.MeshBasicMaterial({map:keep(tex),transparent:!disc,depthWrite:disc})),0,y);
  m.rotation.x=-pi/2;return m
 }
 const cube=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,20,12);
 function box(g,v,x,y,z,a,b,d){const m=put(g,cube,v,x,y,z);m.scale.set(a,b,d);return m}
 function bead(g,v,x,y,z,r){const m=put(g,ball,v,x,y,z);m.scale.setScalar(r);return m}
 function lathe(g,v,list){return put(g,new T.LatheGeometry(list.map(([x,y])=>new T.Vector2(x,y)),36),v)}
 function ring(g,y,r,s,v){let m=put(g,new T.TorusGeometry(r,s,8,44),v,0,y);m.rotation.x=pi/2;return m}
 const gold=0xe8a13e,cream=0xffe3a3,wood=0x783425;
 scene.add(new T.HemisphereLight(0xfff7ed,0xffb785,1.64));
 for(const [clr,n,x,y,z] of [[0xffedce,2.1,-6,9,4],[0xfff4d9,1.8,3,2,-4],[0xaacafa,1.25,6,3,0]]){
  const l=new T.DirectionalLight(clr,n);l.position.set(x,y,z);scene.add(l)
 }
 for(const [v,y,b,f] of [[0x371c22,-.41,.13,.62],[gold,-.325,.064,.7],[wood,-.18,.25,.62],[0xad5227,-.05,.085,.68],[gold,.005,.042,.57],[0x482421,.02,.03,.48],[gold,.035,.026,.108]])box(scene,v,0,y,0,w+f,b,h+f);
 print(scene,inlay(w,h,c),.051,w,h);
 for(let sign of [-1,1]){
  for(let d of [-1,1])box(scene,gold,sign*(w/2+.16),.06,d*(h/2+.155),.16,.055,.16).rotation.y=pi/4;
  for(let i=1;i<w;i++)box(scene,cream,i-w/2,.042,sign*(h/2+.141),.037,.025,.053)
 }
 const shade=texture(96,96,g=>{const d=g.createRadialGradient(48,48,0,48,48,48);d.addColorStop(0,'#1e0e08fa');d.addColorStop(.55,'#28130cb5');d.addColorStop(1,'#2e0d0400');g.fillStyle=d;g.fillRect(0,0,96,96)});
 const models=new Map();
 function make(p){
  if(models.has(p))return models.get(p).clone();
  const g=new T.Group(),t=p.toLowerCase(),own=p!==t,v=own?0xffebbc:0x25304b,trim=own?0xb75a2e:0xefab4d;
  const shadow=print(g,shade,.004,c?1.22:1.14,c?1.22:1.32);shadow.position.x=.046;shadow.position.z=-.041;
  if(c){
   lathe(g,0xd79349,[[0,0],[.355,0],[.406,.016],[.43,.054],[.43,.177],[.41,.222],[.38,.247],[0,.247]]);
   ring(g,.135,.429,.011,own?0xad3019:0x164448);ring(g,.205,.417,.014,gold);ring(g,.237,.393,.016,cream);
   print(g,seal(piece(p,true),own),.251,.392,0,true)
  }else{
   const height={p:.56,k:.964,q:.883,b:.812,n:.711,r:.682}[t],r=t==='p'?.89:1;
   let foot=lathe(g,v,[[.01,.008],[.29,.008],[.354,.028],[.383,.073],[.38,.098],[.34,.147],[.27,.167],[.29,.206],[.283,.225],[.23,.25],[.18,.262],[.134,.36],[.128,height*.78],[.203,height-.067],[.232,height-.04],[.219,height],[0,height]]);
   foot.scale.set(r,1,r);ring(g,.172,r*.301,.024,trim);ring(g,height-.053,r*.21,.024,trim);
   if(t==='p')bead(g,v,0,height+.12,0,.179);
   if(t==='k'){
    bead(g,v,0,height+.09,0,.18);box(g,trim,0,1.286,0,.106,.48,.112);box(g,trim,0,1.367,0,.393,.103,.116)
   }
   if(t==='q'){
    lathe(g,v,[[.15,height],[.279,1.18],[.204,1.16],[0,1.08]]);
    for(let j=0;j<7;j++)bead(g,trim,.233*Math.cos(j*2*pi/7),1.184,.233*Math.sin(j*2*pi/7),.06);
    bead(g,v,0,1.167,0,.132)
   }
   if(t==='b'){
    lathe(g,v,[[.124,.799],[.206,.902],[.202,.986],[.154,1.069],[0,1.245]]);
    box(g,trim,.046,1.078,.144,.043,.243,.064).rotation.z=-.58;bead(g,trim,0,1.231,0,.058)
   }
   if(t==='r'){
    lathe(g,v,[[.214,.606],[.292,.692],[.295,.882],[0,.882]]);
    for(let j=0;j<6;j++){let a=j*pi/3;box(g,v,.232*Math.sin(a),.94,.232*Math.cos(a),.15,.15,.12).rotation.y=a}
    ring(g,.846,.29,.018,trim)
   }
   if(t==='n'){
    const pony=new T.Group();g.add(pony);if(own)pony.rotation.y=pi;
    const shape=new T.Shape();shape.moveTo(-.214,.617);for(let [x,y] of [[-.214,.617],[-.196,.948],[-.084,1.161],[.11,1.225],[.15,1.349],[.236,1.182],[.208,1.1],[.363,.94],[.307,.823],[.11,.885],[.071,.808],[.17,.631]])shape.lineTo(x,y);
    shape.closePath();put(pony,new T.ExtrudeGeometry(shape,{depth:.186,bevelSegments:3,bevelSize:.04,bevelThickness:.056}),v,0,0,-.093);
    for(const d of [-1,1])bead(pony,trim,.127,1.091,d*.151,.043);
    for(let i=0;i<5;i++)bead(pony,trim,-.214+.012*i*i,.914+i*.074,0,.076)
   }
  }
  if(!c)g.scale.y=.91;models.set(p,g);return g
 }
 const layer=new T.Group();scene.add(layer);
 const dotGeo=new T.CylinderGeometry(.147,.147,.033,24),outline=new T.TorusGeometry(.451,.042,8,48),cursor=new T.TorusGeometry(.235,.046,8,36);
 const place=(g,i,y)=>{g.position.set(i%w-(w-1)/2,y,(i/w|0)-(h-1)/2);return g};
 const point=new T.Vector3(),anchor={position:point};
 // The side and overhead views use the same pieces, actors and input grid.
 const players=new T.Group();scene.add(players);
 const friend=resident(players,guest),child=makePip(players,pocket);
 const velvet=c?0x96323a:0x246458,plush=0x632231;
 const round=(g,v,x,y,z,w,d,b)=>{const a=bead(g,v,x,y,z,1);a.scale.set(w,b,d);return a};
 const cup=(x,z,color)=>{
  const saucer=lathe(players,cream,[[0,0],[.246,.01],[.342,.057],[.321,.083],[0,.042]]);
  saucer.position.set(x,-.459,z);
  const cocoa=lathe(players,color,[[0,0],[.129,0],[.2,.056],[.23,.188],[.234,.382],[.206,.4],[.199,.32],[0,.32]]);
  cocoa.position.set(x,-.405,z);
  round(players,0x421f13,x,-.052,z,.205,.205,.013);
  const ear=put(players,new T.TorusGeometry(.108,.037,7,16),color,x+Math.sign(x)*.228,-.201,z);
  for(let j=0;j<3;j++)bead(players,cream,x+.112*Math.cos(2.1*j),-.028,z+.112*Math.sin(2.1*j),.061)
 };
 for(const [actor,side,scale] of [[friend.root,-1,1.95],[child.root,1,1.76]]){
   const z=side*(h*.5+(side<0?1.59:2.04));
   actor.position.set(0,-.51,z);actor.rotation.y=side>0?pi+.143:.094;actor.scale.setScalar(scale);
   for(const v of [-1,1]){
    const pole=lathe(players,wood,[[0,-1.38],[.123,-1.38],[.087,.4],[.155,1.29],[.08,1.5],[0,1.5]]);
    pole.position.set(v*1.071,0,z+side*.633);
    bead(players,gold,v*1.071,1.55,pole.position.z,.152);
    box(players,wood,v*(w*.5-.074),-1.17,side*(h*.5-.45),.347,1.409,.347)
   }
   round(players,velvet,0,-.679,z,1.274,.966,.252);
   round(players,wood,0,-.872,z,1.309,.993,.162);
   round(players,plush,0,.42,z+.695*side,1.075,.208,1.225);
   round(players,wood,0,.419,z+.837*side,1.099,.137,1.266)
 }
 box(players,wood,0,-.656,0,w+2.71,.349,h+.986);
 box(players,gold,0,-.558,0,w+2.792,.067,h+1.077);
 box(players,velvet,0,-.459,0,w+2.56,.088,h+.934);
 round(players,0x191225,0,-2.18,0,w*.94,h*1.05,.33);
 round(players,0xd99247,0,-2.05,0,w*.89,h*.991,.302);
 round(players,c?0x592134:0x183943,0,-2.014,0,w*.877,h*.976,.31);
 // A stitched border in one batch, concentric with the oval rug.
 const stitch=[],thread=(a,r,delta,thick)=>{
   const pt=(b,s)=>[w*.877*s*Math.cos(b),-2.002+.31*Math.sqrt(1-s*s),h*.976*s*Math.sin(b)];
   const q=[pt(a-delta,r),pt(a,r+thick),pt(a+delta,r),pt(a,r-thick)];
   for(const k of [0,1,2,0,2,3])stitch.push(...q[k])
 };
 for(let j=0;j<72;j++){
   const a=j*pi/36;
   thread(a,.913,.028,.034);
   thread(a+pi/72,.913,.013,.012);
   thread(a,.966,.054,.006);
   thread(a,.853,.048,.005)
 }
 const border=new T.BufferGeometry();border.setAttribute('position',new T.Float32BufferAttribute(stitch,3));
 put(players,border,keep(new T.MeshBasicMaterial({color:0xe1a755,side:T.DoubleSide})));
 for(const sign of [-1,1]){
   cup(sign*(w*.5+.814),sign*(h*.5-1.24),sign<0?0xc6262a:0x118e87);
   for(const d of [-1,1])box(players,gold,sign*(w*.5+.84),-.408,d*(h*.5+.01),.207,.033,.207).rotation.y=pi/4;
   box(players,gold,sign*(w*.5+1.217),-.412,0,.034,.015,h+.652);
 }
 const pose=(t,pulse=0,me=false)=>{
   sitFriend(friend,t,.116+(me?0:pulse));seatedPip(child,t,me?pulse:.07);
   friend.root.rotation.y=.1+(me?.12:-.15)*pulse;child.root.rotation.y=pi+.143-.219*pulse
 };
 pose(.146);
 let angle=c?.55:.612,top=false,raf=0,last=null,disposed=false,profile=false,shift=0,viewFrame=0;
 main.classList.add('carved');main.prepend(canvas);canvas.setAttribute('aria-hidden','true');
 function present(){
  gpu.render(scene,camera);
  if(cache){
    const gl=gpu.domElement;
    if(canvas.width!==gl.width||canvas.height!==gl.height){canvas.width=gl.width;canvas.height=gl.height}
    const ctx=canvas.getContext('2d');ctx.globalCompositeOperation='copy';ctx.drawImage(gl,0,0)
  }
 }
 function frame(s,layout=true){
  const a=main.clientWidth,b=main.clientHeight;if(!a||!b||disposed)return;
  const pitch=angle+(1.135-angle)*s,turn=1.04*s,ratio=a/b;
  const close=(h+.83)*Math.cos(angle)+(c?.89:2.11)*Math.sin(angle);
  const full=(h+4.91)*Math.cos(angle)+2.76*Math.sin(angle);
  const half=(1-s)*.5*(top?Math.max(close,(w+.94)/ratio):Math.max(full,(w+1.48)/ratio))+s*.5*Math.max(h+2.49,(h+8.27)/ratio);
  camera.left=-half*ratio;camera.right=half*ratio;camera.top=half;camera.bottom=-half;
  const y=top?(c?-.12:.441):1.207+(.44-1.207)*s;
  camera.position.set(20*Math.sin(pitch)*Math.sin(turn),y+20*Math.cos(pitch),20*Math.sin(pitch)*Math.cos(turn));
  camera.lookAt(0,y,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  players.visible=!top;
  if(layout){
   const dx=b/(2*half),dy=dx*Math.cos(pitch);
   // The clickable shape is the projection of the square, even from the side.
   const tr='matrix('+[Math.cos(turn),Math.sin(turn)*Math.cos(pitch),-Math.sin(turn)/Math.cos(pitch),Math.cos(turn),0,0]+')';
   for(let [i,btn] of cells.entries()){
     place(anchor,i,c?.218:.342);point.project(camera);
     Object.assign(btn.style,{width:dx+'px',height:dy+'px',left:(a*(point.x+1)-dx)/2+'px',top:(b*(1-point.y)-dy)/2+'px',transform:tr})
   }
  }
  present()
 }
 function size(){
  const a=main.clientWidth,b=main.clientHeight;if(!a||!b||disposed)return;
  const k=Math.min(window.devicePixelRatio||1,pocket?1.26:2,(pocket?1160:1750)/Math.max(a,b));gpu.setSize(Math.round(a*k),Math.round(b*k),false);
  frame(shift)
 }
 function view(to){
  cancelAnimationFrame(viewFrame);
  const start=shift,t0=performance.now();
  const tick=t=>{
   if(disposed)return;
   const k=Math.max(0,Math.min(1,(t-t0)/577));
   shift=start+(to-start)*k*k*(3-2*k);
   frame(shift,k===1);
   if(k<1)viewFrame=requestAnimationFrame(tick)
  };
  viewFrame=requestAnimationFrame(tick)
 }
 function paint(s){
  cancelAnimationFrame(raf);pose(.146);layer.clear();let moving;
  for(let [i,btn] of cells.entries()){
   const f=btn.classList,p=s.a[i],selected=f.contains('selected'),target=f.contains('to'),hint=f.contains('hint'),eat=f.contains('eat');
   if(hint||selected||eat||f.contains('last')){
    const color=mat(hint?0x16caff:selected?0xffe24f:eat?0xff533a:0xe98a29,true);
    const m=place(put(layer,outline,color),i,.113);m.rotation.x=pi/2;
    if(hint)for(let d of [-1,1])for(let j of [-1,1])box(layer,color,m.position.x+.378*j,.138,m.position.z+d*.378,.125,.049,.125)
   }
   if(target){
    const m=place(put(layer,cursor,mat(hint?0x16caff:0xfff9c6,true)),i,.095);m.rotation.x=pi/2;
    place(put(layer,dotGeo,mat(hint?0x16caff:0x0a675f,true)),i,.112)
   }
   if(p==='.')continue;
   const m=place(make(p),i,selected?.223:.06);layer.add(m);
   if(last!==s&&s.last?.k===i&&last?.a[s.last.i]===p)moving=m
  }
  last=s;
  if(moving){
   const end=moving.position.clone(),start=place(moving,s.last.i,.064).position.clone(),t0=performance.now();
   const frame=t=>{const v=Math.min(1,(t-t0)/341);moving.position.lerpVectors(start,end,v);moving.position.y+=Math.sin(v*pi)*.52;pose(t*.001,Math.sin(v*pi),s.turn===-1);present();if(v<1)raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame)
  }else present()
 }
 const observer=new ResizeObserver(size);observer.observe(main);size();
 onLeave(()=>{disposed=true;observer.disconnect();cancelAnimationFrame(raf);cancelAnimationFrame(viewFrame);canvas.remove();for(const fig of [friend.root,child.root])fig.traverse(o=>{if(o.isMesh&&o.material.vertexColors&&!o.geometry.userData.shared)o.geometry.dispose()});for(const r of resources)r.dispose();gpu.renderLists.dispose();if(pocket)giveBack();else gpu.setSize(1,1,false)});
 return{paint,visit(){top=false;angle=c?.55:.612;profile=!profile;view(+profile);return profile},toggle(){cancelAnimationFrame(viewFrame);shift=0;profile=false;top=!top;angle=top?(c?.07:.38):(c?.55:.612);size();return top}}
}
