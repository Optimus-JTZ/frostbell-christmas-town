import {skyGarden} from './sky-garden.js';
import {sleigh} from './santa-ride.js';
import * as T from './three.module.min.js';
import {group,ball,block,band,star,rod,tube,bake,halo,model,tau,v} from './town-kit.js';
import {ground,clamp} from './town-map.js';
import {picture} from './winter-options.js';
import {pocket} from './pocket-stage.js';
import {readLocal,writeLocal} from './keepsake-shelf.js';
import {ParcelGames} from './parcel-games.js';
const $=id=>document.getElementById(id), gold=0xf8bb54, ivory=0xfff1ca, steel=0x222443, red=0xe2382d, jade=0x0e8d87;
const lerp=(a,b,f)=>a+(b-a)*f,step=(a,b,t)=>{const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k)};
const livery=[red,jade,0x394daa,0x8c3067];
function plane(root,tint){
  const hull=group(root),body=group(hull);
  // Turned wooden fuselage and brass cowl, nose along local X.
  const profile=[[-1.83,.04],[-1.68,.116],[-1.17,.19],[-.34,.328],[.29,.393],[.69,.394],[.96,.36],[1.13,.29]];
  model(body,new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),26),tint).rotation.z=-Math.PI/2;
  for(const [x,r,w,c] of [[1.02,.37,.21,steel],[1.15,.355,.063,gold],[.905,.385,.042,gold],[-1.12,.212,.1,ivory],[-1.29,.183,.075,ivory]]){
    tube(body,x,0,0,r,r,w,c,26).rotation.z=-Math.PI/2
  }
  ball(body,1.137,0,0,.165,.315,.315,steel);
  for(let k=0;k<12;k++)ball(body,1.176,Math.sin(k*tau/12)*.319,Math.cos(k*tau/12)*.319,.04,.027,.027,gold);
  ball(body,-1.51,.154,0,.339,.446,.076,tint).rotation.z=.39;
  ball(body,-1.42,.04,0,.411,.054,.73,ivory);
  for(const s of [-1,1]){
    star(body,-1.49,.32,s*.075,.151,ivory);
    rod(body,[-1.31,.035,.12*s],[.93,-.075,.38*s],.026,gold);
    star(body,-.34,-.012,.33*s,.136,ivory);
    for(let y of [-.28,.66]){
      const x=y<0?.073:.28,span=y<0?1.94:2.14;
      // Rounded wing tips, leading edges, ailerons and lamp housings.
      ball(body,x,y,s*span*.54,.458,.077,span*.604,tint);
      ball(body,x+.22,y,s*span*.49,.264,.066,span*.541,tint);
      rod(body,[x+.481,y,.035*s],[x+.459,y,.68*span*s],.022,gold);
      for(let j=0;j<2;j++)ball(body,x,y+.008,s*(span*.786+j*.199),.403-j*.061,.074,.057,ivory);
      ball(body,x,y,s*span*1.119,.078,.063,.073,s>0?0xff562d:0x75ffcb,true);
      if(y>0)star(body,x,y+.078,s*1.137,.232,ivory).rotation.x=-Math.PI*.5
    }
    for(const d of [-1,1]){
      rod(body,[.072+.21*d,-.28,s*1.39],[.28+.24*d,.66,s*1.49],.033,gold);
      rod(body,[.28+.31*d,.2,s*.22],[.28+.29*d,.66,s*.57],.031,steel);
      rod(body,[.42+.34*d,-.2,s*.19],[.39,-.639,s*.424],.043,steel)
    }
    rod(body,[.072,-.28,s*1.39],[.28,.66,s*.57],.012,ivory);
    band(body,.39,-.66,.437*s,.174,.067,steel,true);
    tube(body,.39,-.66,.437*s,.12,.12,.11,gold,18).rotation.x=Math.PI/2;
    ball(body,.39,-.66,.507*s,.067,.067,.04,red)
  }
  rod(body,[.39,-.67,-.44],[.39,-.67,.44],.034,gold);
  // A bear in an open cockpit, sheepskin cap and round goggles.
  ball(body,-.38,.293,0,.388,.095,.28,0x5a2a22);
  ball(body,-.38,.526,0,.268,.244,.253,0xb95e34);
  ball(body,-.42,.66,0,.264,.174,.27,0x4b2527);
  ball(body,-.166,.464,0,.132,.097,.151,ivory);
  ball(body,-.042,.488,0,.038,.035,.051,steel);
  for(const s of [-1,1]){
    ball(body,-.54,.744,.192*s,.107,.119,.083,0x9c4923);
    ball(body,-.197,.61,.132*s,.091,.108,.124,gold);
    ball(body,-.154,.61,.154*s,.078,.082,.098,0x153544);
    ball(body,-.105,.646,.2*s,.021,.02,.024,ivory,true)
  }
  ball(body,-.375,.363,0,.284,.077,.278,red);
  const prop=group(hull,1.34,0,0);
  for(const d of [-1,1]){
    ball(prop,0,.395*d,0,.049,.413,.087,steel).rotation.y=.29;
    ball(prop,0,.744*d,0,.043,.077,.055,gold)
  }
  ball(prop,.066,0,0,.203,.142,.142,gold);
  const silk=group(hull,-.58,.401,0);
  ball(silk,-.403,.043,0,.42,.059,.093,red).rotation.z=-.095;
  ball(silk,-.932,.109,.035,.25,.056,.096,red).rotation.z=.13;
  bake(body,false);bake(prop,false);bake(silk,false);
  for(const s of [-1,1])halo(hull,.28,.66,2.403*s,.655,s>0?0xff220a:0x52ffd8,.94);
  return {hull,prop,silk}
}
function parcel(root,i){
  const shell=group(root),box=group(shell),canopy=group(shell);
  const tint=[red,jade,0x6542bb][i];
  block(box,0,.26,0,.56,.488,.55,tint);
  block(box,0,.464,0,.607,.122,.602,tint);
  block(box,0,.399,0,.575,.025,.576,gold);
  block(box,0,.265,0,.113,.546,.613,gold);
  block(box,0,.265,0,.616,.546,.116,gold);
  for(const s of [-1,1]){
    const bow=band(box,.105*s,.593,0,.092,.033,gold,true);
    bow.scale.x=1.39;bow.rotation.z=s*.559
  }
  star(box,0,.258,.311,.108,ivory);
  // Eight individually coloured, scalloped parachute gores.
  const cap=group(canopy,0,1.649,0);
  for(let j=0;j<8;j++){
    const a=j*tau/8;
    model(cap,new T.SphereGeometry(.81,6,7,a,tau/8+.001,0,1.346),j%2?ivory:tint).scale.y=.733;
    ball(cap,-.706*Math.cos(a+.393),.127,.706*Math.sin(a+.393),.141,.135,.3,j%2?ivory:tint).rotation.y=a+.393;
    rod(cap,[-.785*Math.cos(a),.138,.785*Math.sin(a)],[-.237*Math.cos(a),-1.208,.237*Math.sin(a)],.011,gold)
  }
  ball(cap,0,.605,0,.067,.069,.067,gold);
  bake(box,false);bake(canopy,false);
  return {shell,box,canopy,i}
}

const skies=[[0xffef98,0xff9022,0xff3658],[0xffd1de,0xff367b,0x9f64ff],[0xe6ffff,0x1cffe5,0x398bff],[0xfff4b6,0xffc251,0xf59238],[0xffb6ed,0x9744ff,0x6cc9ff]];
// [seconds, horizontal position, height, shell radius, colour, pattern]
const shots=[
  [1.15,-.53,.52,.34,3,0],[1.59,.48,.59,.36,2,3],[2.39,.02,.755,.39,1,1],
  [3.35,-.76,.64,.185,2,0],[3.56,.74,.54,.21,1,1],[3.72,-.34,.48,.27,0,0],
  [4.25,.38,.655,.343,4,1],[4.91,.079,.64,.41,3,3],
  [5.48,-.61,.54,.3,1,2],[5.62,.63,.52,.29,2,2],
  [6.61,-.36,.72,.38,4,3],[6.79,.34,.698,.38,0,0],[7.19,0,.58,.35,1,2],
  [7.56,-.77,.43,.24,3,1],[7.67,.76,.42,.23,3,1],[8.17,-.5,.51,.34,2,3],[8.32,.5,.57,.36,1,3],[8.54,0,.73,.48,3,0]
];
const sparkVS=`
  uniform float second;
  uniform float scalePX;
  attribute vec3 speed;
  attribute vec3 rgb;
  attribute vec4 clock;
  varying vec3 ink;
  varying float fade;
  void main(){
    float age=second-clock.x;
    if(age<0. || age>clock.y){
      gl_Position=vec4(-3.,-3.,-3.,1.);gl_PointSize=0.;ink=vec3(0.);fade=0.;return;
    }
    float u=age/clock.y;
    vec3 p=position;
    ink=rgb;
    if(clock.w<0.){
      p+=speed*(1.-(1.-u)*(1.-u));
      p.x+=.11*sin(13.*age)*(1.-u);
      fade=clock.z;
    }else{
      p+=speed*(1.-exp(-age*2.34));
      p.y-=age*age*1.49;
      float shimmer=.69+.31*sin(age*19.+clock.w*897.);
      fade=clock.z*(1.-smoothstep(.29,1.,u))*mix(1.,shimmer,smoothstep(.09,.74,u));
      ink=mix(ink,vec3(1.,.51,.12),.47*u);
    }
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    gl_PointSize=max(1.3,scalePX*sqrt(fade)*(.8+.27*cos(clock.w*231.)));
  }`;
const sparkFS=`
  varying vec3 ink;
  varying float fade;
  void main(){
    vec2 d=2.*gl_PointCoord-1.;
    float q=dot(d,d);
    float k=exp(-q*4.)*.38+exp(-q*23.)*1.3;
    gl_FragColor=vec4(ink+.33*exp(-q*49.),fade*k);
  }`;
function fireworks(parent,w){
  const a=w.world.camera.aspect,short=Math.min(1,a),fat=pocket?false:picture.level>=2;
  const pos=[],vel=[],rgb=[],time=[];
  function point(x,y,z,u,b,c,col,t,life,strength,seed){
    pos.push(x,y,z);vel.push(u,b,c);rgb.push(((col>>16)&255)/255,((col>>8)&255)/255,(col&255)/255);
    time.push(t,life,strength,seed)
  }
  for(const [at,x0,h,size,k,pattern] of shots){
    const z=-11+Math.random()*10,d=33-z,H=d*Math.tan(w.world.camera.fov*Math.PI/360);
    const x=x0*H*a,y=7.45+.061*d+h*H*.816,r=size*H*short*1.13;
    for(let j=0;j<13;j++)point(x*.89,1,z,.11*x,y-1,0,0xffdf82,at-.91+j*.012,.91,2.8/(1+j*.42),-1);
    const n=Math.round((pocket?121:fat?249:173)*(size*2+.38));
    for(let j=0;j<n;j++){
      const a=j*tau/n,s=j*.618034*tau,alt=2*j/n-1,lat=Math.sqrt(1-alt*alt);
      const seed=Math.random(),len=r*(.785+seed*.29);
      let u=lat*Math.cos(s)*len,b=alt*len,c=lat*Math.sin(s)*len;
      if(pattern===1&&j%3){u=r*Math.cos(a);b=r*.89*Math.sin(a);c=r*.3*Math.cos(a)}
      if(pattern===2){
        const sc=r*(j%9?.061:.041);
        u=16*sc*Math.sin(a)**3;b=sc*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+1);c=len*.12*Math.cos(s)
      }
      if(pattern===3)b=.87*b+.94;
      const col=skies[k][(pattern===0?j%2+1:j%3)],trail=pocket?11:fat?20:15;
      const life=(pattern===3?2.22:1.73)*(.75+seed*.414);
      for(let l=0;l<trail;l++){
        const lag=l/trail;
        point(x,y,z,u,b,c,col,at+lag*(pattern===3?.443:.216),life,1.626*Math.exp(-2.36*lag),seed)
      }
    }
    if(pattern!==2)for(let j=0;j<55;j++){
      const a=j*tau/55,q=Math.random(),len=r*(.24+.39*q);
      for(let l=0;l<6;l++)point(x,y,z,len*Math.cos(a),len*Math.sin(a),len*Math.sin(j),skies[(k+3)%5][j%2+1],at+.164+.032*l,1.4+.52*q,1.47/(1+l*.58),q)
    }
    for(let j=0;j<25;j++)point(x,y,z,Math.random()-.5,Math.random()-.45,Math.random()-.5,0xfff2be,at,.26,3.1,j*.1);
  }
  const g=new T.BufferGeometry();
  for(const [id,val] of Object.entries({position:pos,speed:vel,rgb,clock:time}))g.setAttribute(id,new T.Float32BufferAttribute(val,id==='clock'?4:3));
  const mat=new T.ShaderMaterial({uniforms:{second:{value:0},scalePX:{value:9}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:sparkVS,fragmentShader:sparkFS});
  const points=new T.Points(g,mat);points.frustumCulled=false;points.renderOrder=71;parent.add(points);return points
}
function report(m,pan,soft){
  if(!m?.ctx||!m.effectsOn||!m.effectsGain)return;
  m.accentFor(1160);const c=m.ctx,t=c.currentTime,b=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  if(!m.festivalNoise){
    const buf=m.festivalNoise=c.createBuffer(1,24000,24000),samples=buf.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  b.buffer=m.festivalNoise;f.type='lowpass';f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(142,t+.2);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(soft?.198:.32,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.9);
  b.connect(f).connect(g);
  if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p).connect(m.effectsGain)}else g.connect(m.effectsGain);
  b.start(t);
  const o=c.createOscillator(),v=c.createGain();o.frequency.setValueAtTime(116,t);o.frequency.exponentialRampToValueAtTime(41,t+.24);v.gain.setValueAtTime(soft?.05:.112,t);v.gain.exponentialRampToValueAtTime(.0001,t+.63);o.connect(v).connect(m.effectsGain);o.start(t);o.stop(t+.66)
}

const key='frostbell-air-mail';
export class NightFlight{
  constructor(w){
    this.w=w;this.data=readLocal(key,{ribbons:[],paint:0,ready:false,won:[]});
    this.data.tasks??=[0,1,2];this.data.steps??=[{},{},{}];
    this.play=new ParcelGames(this);
    $('townHUD').insertAdjacentHTML('beforeend','<div id="airDock"><button id="launchMail">✈　烟花航班</button><button id="openMail" hidden>拆空投</button></div><button id="returnStreet" hidden>返回街道　×</button><div id="airPin"></div><span id="skyVoice" hidden></span>');
    $('launchMail').onclick=()=>this.start(true);
    $('openMail').onclick=()=>this.play.open();
    $('returnStreet').onclick=()=>this.finish();
    this.pins=[0,1,2].map(i=>{
      const b=document.createElement('button');b.hidden=true;
      b.className='airTag';b.textContent=['修铁路','找对称','敲铃铛'][i];
      b.onclick=()=>this.rideTo(i);$('airPin').append(b);return b
    });
    this.update()
  }
  update(){
    const left=3-this.data.won.length;
    $('openMail').hidden=!this.data.ready||!!this.live;
    $('launchMail').hidden=!!this.live||this.data.ready&&left>0;
    $('openMail').textContent=left?'寻找空投　'+left:'夜航勋章　✓';
    writeLocal(key,this.data)
  }
  mount(){
    if(!this.root){
      this.root=group(this.w.world.scene);
      this.sky=skyGarden(this.root,this.w,report);this.father=sleigh(this.root);this.packages=[0,1,2].map(i=>parcel(this.root,i));
      this.place()
    }
    this.root.visible=true;
  }
  dispatch(){
    // One route per sector. Test navigation using exactly the same graph as the penguin.
    const w=this.w,data=this.data,shuffle=items=>{for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}return items};
    const spots=[],offset=Math.random()*Math.PI*2;
    for(let i=0;i<3;i++){
      for(let j=0;j<26;j++){
        const a=offset+i*Math.PI*2/3+(Math.random()-.5)*1.12,r=.475+.466*Math.random();
        const [x,z]=w.paths.nearest(Math.cos(a)*r*51,-8+Math.sin(a)*r*39);
        if(j<23&&([...spots,...(data.stops||[])].some(([u,v])=>Math.hypot(x-u,z-v)<7.2)||!w.paths.clear(x-.69,z,x+.69,z)||!w.paths.clear(x,z-.69,x,z+.69)))continue;
        if(w.paths.route(w.x,w.z,x,z).length){spots.push([x,z]);break}
      }
      if(spots.length<=i)spots.push(w.paths.nearest(...[[22,-5],[-27,-12],[4,21]][i]))
    }
    let tasks;
    do{tasks=shuffle([...shuffle([0,1,2]).slice(0,2),3+Math.floor(Math.random()*3)])}
    while(data.tasks.slice().sort().join()===tasks.slice().sort().join());
    Object.assign(data,{stops:spots,tasks,steps:[{},{},{}],ready:true,won:[],batch:(data.batch||0)+1});
    this.update()
  }
  rideTo(i){
    if(!this.data.ready||this.live||this.data.won.includes(i))return;
    const stop=this.data.stops[i],w=this.w;
    if(Math.hypot(w.x-stop[0],w.z-stop[1])<2.37)return this.play.open(i);
    w.go({stop,id:'mail-'+i,pack:i,zh:'寻找空投 · '+this.play.title(i)})
  }
  place(){
    const w=this.w;
    if(!this.data.ready)return;
    if(!this.data.stops){const won=this.data.won;this.dispatch();this.data.won=won;this.update()}
    const stops=this.data.stops;
    for(const pkg of this.packages){
      const [x,z]=stops[pkg.i];this.pins[pkg.i].textContent=this.play.title(pkg.i);
      pkg.point=v(x,ground(x,z)+.082,z);
      pkg.shell.position.copy(pkg.point);pkg.shell.visible=this.data.ready&&!this.data.won.includes(pkg.i);pkg.canopy.visible=false
    }
  }
  start(focus){
    const w=this.w;
    if(!w.active||this.live||w.mode==='detail')return;
    this.mount();
    if(this.data.ready&&this.data.won.length<3){if(focus)this.play.open();return}
    if(focus&&w.mode==='high')w.overview();
    if(focus){w.release();w.cancel();w.post.closeTalk();w.stage.dataset.airshow='true';$('returnStreet').hidden=false;$('skyVoice').hidden=false;$('skyVoice').textContent='Watch the sky!  Here comes the Christmas mail.'}
    this.focus=focus;this.live=true;this.elapsed=0;this.dispatch();this.place();
    if(this.colour!==this.data.paint){
      if(this.air){this.air.hull.traverse(o=>{if(o.isMesh)o.geometry.dispose();if(o.isSprite)o.material.dispose()});this.air.hull.removeFromParent()}
      this.colour=this.data.paint;this.air=plane(this.root,livery[this.colour]);
    }
    this.air.hull.visible=false;
    this.pyro=fireworks(this.root,w);this.last=-.01;
    const a=w.world.camera.aspect;
    this.span=Math.max(4.18,20*Math.tan(w.world.camera.fov*Math.PI/360)*a);
    this.size=clamp(this.span/8,.56,1.06);
    this.direction=Math.random()>.5?1:-1;
    for(const p of this.packages){
      p.shell.visible=false;
      p.shell.rotation.z=0;
      p.release=3.48+p.i*1.24;
      p.altitude=this.altitude(p.release)
    }
    w.post.sound.cue('launch');w.motif([67,72,76,79,83,84],.159,'bell');
    if(focus)w.post.sound.talk('Watch the sky! Here comes the Christmas mail.');
    w.land.wonder=w.time
  }
  altitude(t){return 10.19+.79*Math.sin(t*.99+.8)+.23*Math.cos(2.1*t)}
  tick(dt,modal){
    if(!this.root?.visible)return;
    this.sky.tick(Math.min(dt,.14),modal,this.live);
    const w=this.w;
    if(!this.live){
      this.father(w.time,0,false);
      for(const p of this.packages){
        const visible=this.data.ready&&!this.data.won.includes(p.i);
        p.shell.visible=visible;
        if(visible)p.box.rotation.y=.29*Math.sin(w.time*1.7+p.i)
      }
      return
    }
    if(this.focus&&(w.ride||w.mode!=='walk'||w.path.length||w.pointer!=null||w.keys.size||w.fingers.size))return this.finish();
    if(!modal)this.elapsed+=Math.min(.145,dt);
    const t=this.elapsed;
    if(t>=12.3)return this.finish();
    const {hull,prop,silk}=this.air,side=this.direction;
    hull.visible=t>.29&&t<9.39;
    hull.position.set(this.span*(t-4.74)/3.28*side,this.altitude(t),13.85+1.88*Math.cos((t-4.7)*.8));
    hull.scale.setScalar(this.size);
    hull.rotation.order='YXZ';
    hull.rotation.set(-.159+.16*Math.sin(t*1.73),side<0?Math.PI-.238:-.239,.173*Math.cos(t*.99+.8),'YXZ');
    prop.rotation.x=t*42;silk.rotation.z=Math.sin(t*12)*.133;
    for(const [at,x,,,kind] of shots)if(t>=at&&this.last<at)report(w.post.sound.music,x,kind!==3);
    this.father(t,this.span,true);
    if(this.focus&&this.last<6.76&&t>=6.76){w.post.sound.talk('Ho, ho, ho! Merry Christmas, little penguin!');$('skyVoice').textContent='Ho, ho, ho!  Merry Christmas, little penguin!'}
    if(this.last<4.48&&t>=4.48)this.sky.begin('mail');
    this.last=t;
    this.pyro.material.uniforms.second.value=t;
    this.pyro.material.uniforms.scalePX.value=clamp((w.world.visibleHeight||w.world.canvas.height)/60,10,30);
    for(const p of this.packages){
      const age=t-p.release;
      if(age<0)continue;
      p.shell.visible=true;
      const u=clamp(age/5.44,0,1),fall=1-u;
      p.shell.position.copy(p.point);
      p.shell.position.y+=fall*p.altitude+.067*Math.abs(Math.sin(20*(age-5.44)))*step(5.91,5.44,age)*+(age>=5.44);
      const releaseX=this.span*(p.release-4.74)/3.28*side;
      p.shell.position.x=lerp(releaseX,p.point.x,step(.11,1,u))+.46*Math.sin(3.6*age)*fall;
      p.shell.position.z=lerp(13.85+1.88*Math.cos((p.release-4.7)*.8),p.point.z,step(.17,1,u));
      p.shell.rotation.z=.207*fall*Math.sin(age*3.6);p.box.rotation.y=age*1.24;
      p.canopy.visible=u<1;
      p.canopy.scale.setScalar(step(.54,.99,age)*(1-step(.87,1,u)))
    }
    if(!this.focus)return;
    const down=step(8.48,11.95,t),look=v(0,9.71-8.77*down,-4+21.4*down),eye=v(0,7.45-3.29*down,33-3.55*down);
    const factor=Math.tan(w.world.camera.fov*Math.PI/360)/.432;
    eye.sub(look).multiplyScalar(factor).add(look);
    return {eye,look,snap:true,festival:true}
  }
  finish(){
    if(!this.live)return;
    const w=this.w;
    this.sky.stop();this.live=false;this.air.hull.visible=false;this.father(99,0,true);
    this.pyro.removeFromParent();this.pyro.geometry.dispose();this.pyro.material.dispose();this.pyro=null;
    this.data.ready=true;
    for(const p of this.packages){
      p.shell.position.copy(p.point);p.shell.rotation.z=0;p.shell.visible=true;p.canopy.visible=false
    }
    this.update();
    if(this.focus){
      delete w.stage.dataset.airshow;$('returnStreet').hidden=true;$('skyVoice').hidden=true;this.focus=false;w.hop=true;
      w.say('圣诞邮件落地了！点「寻找空投」去找它们。',3.2)
    }
  }
  after(){
    const w=this.w,show=!this.focus&&w.mode==='walk'&&!w.ride;
    $('airDock').hidden=!show;
    for(const [i,b] of this.pins.entries()){
      const p=this.packages?.[i];
      if(!show||this.live||!p?.shell.visible||Math.hypot(p.point.x-w.x,p.point.z-w.z)>8.2){b.hidden=true;continue}
      const a=w.world.project(p.point.x,.84,p.point.z);
      b.hidden=!a.visible||a.y<132||a.x<55||a.x>w.world.w-55||a.y>w.world.h-111;
      if(!b.hidden)b.style.transform='translate(-50%,-100%) translate('+Math.round(a.x)+'px,'+Math.round(a.y)+'px)'
    }
  }
  tap(x,y){
    if(!this.data.ready||this.live)return false;
    for(const p of this.packages||[]){
      if(!p.shell.visible)continue;
      const q=this.w.world.project(p.point.x,.35,p.point.z);
      if(q.visible&&Math.hypot(x-q.x,y-q.y)<39){this.rideTo(p.i);return true}
    }
    return false
  }
  leave(){this.finish();if(this.root)this.root.visible=false;this.sky?.stop()}
}
