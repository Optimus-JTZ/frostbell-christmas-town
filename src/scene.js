import {threads} from './snow-magic.js';
import {pocket,studio,attachStreet,borrow,giveBack,sizeFrame} from './pocket-stage.js';
import {MidnightLine} from './cosmic-rail.js';
import {LakeLight, GROUND, CROWN, END, ease} from './overture.js?v=carillon';
import {pineRenderer} from './starlight.js';
import {growFir, glassOrnament, iceCrystal} from './fir.js';
import {orbitSeed,flightPose,windPoint,StarPassage} from './journey.js';
import {roomFrame} from './room-frame.js';
import {VillagePass,descendThroughWindow} from './descent.js';
import {ParlourRelief} from './room-relief.js';
import {FloorLight,floorProjection} from './sapling.js';
import {CrownFire} from './crown-fire.js';
const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
function seeded(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}
const rng = seeded(20261225);
const between = (a,b) => a + rng()*(b-a);
function galaxyPoint() {
  return orbitSeed(rng);
}
function glow(ctx,x,y,r,inner,outer='rgba(0,0,0,0)') {
  const gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,inner);gr.addColorStop(1,outer);
  ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function sparkle(ctx,x,y,r,tint) {
  ctx.fillStyle=tint;ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.11,y-r*.12,x+r*.72,y);
  ctx.quadraticCurveTo(x+r*.1,y+r*.1,x,y+r);ctx.quadraticCurveTo(x-r*.1,y+r*.1,x-r*.72,y);
  ctx.quadraticCurveTo(x-r*.11,y-r*.12,x,y-r);ctx.fill();
}
function topper(c,x,y,r,t){
  c.save();c.translate(x,y);c.rotate(.045*Math.sin(t*.66));
  const point=(angle,ratio)=>[Math.cos(angle)*r*ratio,Math.sin(angle)*r*ratio];
  const palette=['#fff8d8','#e4a444','#f7c96c','#ab591d','#ffedac','#e9ae51','#ffdf92','#fff8d7'];
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4-Math.PI/2,tip=point(a,i%2?.70:1.07);
    const ridge=point(a,.185);
    for(const side of [-1,1]){
      const inner=point(a+side*Math.PI/8,.303);
      const grad=c.createLinearGradient(0,0,...tip);
      grad.addColorStop(0,'#fff8cf');grad.addColorStop(.34,palette[(i+(side>0?3:0))%8]);
      grad.addColorStop(.94,side>0?'#edb864':'#fff5c5');
      c.fillStyle=grad;c.strokeStyle='#ffecb6';c.lineWidth=Math.max(.46,r*.018);
      c.beginPath();c.moveTo(0,0);c.lineTo(...ridge);c.lineTo(...tip);c.lineTo(...inner);c.closePath();c.fill();c.stroke();
    }
  }
  glow(c,0,0,r*.69,'rgba(255,235,170,.90)');
  sparkle(c,0,0,r*.36,'#fffde9');c.restore();
}
export class WinterScene {
  constructor(onPhoto,clock) {
    this.onPhoto=onPhoto;this.stage=document.querySelector('#stage');this.pine=document.querySelector('#needles');
    this.sky=document.querySelector('#sky');this.canvas=document.querySelector('#lights');this.ctx=this.canvas.getContext('2d');
    const pine=growFir(rng,galaxyPoint);this.data=pine.points;this.cards=[];this.angle=.2;this.mix=0;this.morph=null;this.target=0;this.drag=null;this.paused=false;
    this.letterBranch=pine.hangers.filter(b=>b.layer===8).reduce((a,b)=>b.position[2]+.5*b.position[0]>a.position[2]+.5*a.position[0]?b:a).position;
    this.clock=clock;this.fx=new LakeLight();this.scenery=document.querySelector('#scenery');this.dedication=document.querySelector('#dedication');
    this.passage=new StarPassage(document.querySelector('#passage'),rng);this.idleAngle=.36;this.guides=Array.from({length:7},(_,i)=>({p:i===0?[0,-.991,0]:pine.hangers[8+i*19].position,g:galaxyPoint(),phase:rng()*TAU,trail:[]}));this.aura=document.querySelector('#aura');
    this.drawKit=()=>{
      if(!this.drawPine)try{this.drawPine=pineRenderer(this.pine,pine)}catch(err){console.warn(err)}
      if(this.drawPine&&!this.night){
        try{this.night=new MidnightLine(document.querySelector('#cosmos'));this.passage.accelerated=true}
        catch(error){console.warn('Using canvas galaxy',error)}
      }
    };
    this.resting=pocket;if(!pocket)this.drawKit();
    this.village=new VillagePass(document.getElementById('approach'));
    this.rootLight=new FloorLight(document.getElementById('rootLight'));
    this.fire=new CrownFire(document.getElementById('crownFire'));this.beginVisit();
    this.vault={from:1,to:1,at:0,seconds:1};this.watchVault();
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.relief=pocket?{ready:false,paint(){}}:new ParlourRelief(document.getElementById('roomDepth'),this.reduced);
    this.stars=Array.from({length:410},()=>[rng(),rng(),between(.35,1.6),rng()]);
    this.dust=Array.from({length:90},()=>[between(-1.12,1.12),between(.15,1),rng(),rng()]);
    this.balls=pine.hangers.filter((_,i)=>i%3===1).map((hanger,i)=>{
      const [x,y,z]=hanger.position, radius=between(.012,.032)*(.7+.47*hanger.layer/15);
      return {p:[x,y+radius*1.5,z],g:galaxyPoint(),size:radius,
        kind:i%6===4?'crystal':i%5===1?'glacier':i%7===3?'pearl':'honey'};
    });
    this.bulbs=Array.from({length:270},(_,i)=>{
      const f=Math.sqrt(rng()),a=rng()*TAU,r=f**.84*.67;
      return {p:[r*Math.cos(a),-.96+1.76*f,r*Math.sin(a)],g:galaxyPoint(),v:rng(),phase:i*2.399};
    });
    this.ballSprites={honey:glassOrnament('honey'),glacier:glassOrnament('glacier'),
      pearl:glassOrnament('pearl'),crystal:iceCrystal()};
    const plate=new Image();plate.src='./bauble-macro.webp';
    plate.decode().then(()=>{
      for(const kind of ['honey','glacier','pearl'])this.ballSprites[kind]=glassOrnament(kind,plate);
    }).catch(()=>{});
    this.resize();new ResizeObserver(()=>this.resize()).observe(this.stage);
    this.canvas.addEventListener('pointerdown',e=>{if(e.button!==0||this.clock.phase!=='live')return;this.drag={x:e.clientX};this.canvas.setPointerCapture(e.pointerId)});
    this.canvas.addEventListener('pointermove',e=>{if(this.drag){this.angle+=(e.clientX-this.drag.x)*.008;this.drag.x=e.clientX}});
    this.canvas.addEventListener('lostpointercapture',()=>this.drag=null);
    this.brush={x:0,y:0,at:-5000,level:0,soundAt:-5000,band:-1};
    this.stage.addEventListener('pointermove',e=>{
      this.night?.look(e.clientX,e.clientY);
      if(!this.stage.dataset.magic&&!e.target.closest('button,dialog,input,textarea'))this.comb(e.clientX,e.clientY);
    },{passive:true});
    this.last=performance.now();requestAnimationFrame(t=>this.frame(t));
  }
  park(){
    if(!pocket||this.resting)return;
    this.resting=true;
    for(const id of ['sky','lights','needles','approach','passage','rootLight','crownFire','roomFx']){
     const c=document.getElementById(id);c.width=c.height=1
    }
    if(this.night){this.night.renderer.setDrawingBufferSize(1,1,1);this.night.skySized=false;this.night.width=0;this.night.w=0}
  }
  wake(){
    if(!this.resting)return;
    this.resting=false;this.drawKit();this.resize();this.last=performance.now()
  }
  resize(){
    const w=this.stage.clientWidth,h=this.stage.clientHeight,small=w<=760,dpr=Math.min(devicePixelRatio||1,pocket?1:1.8);
    const room=roomFrame(w,h);const bottom=room.top+room.height*.846;
    const unit=room.height*.377;
    const x=room.left+room.width*.482,galaxyScale=Math.min(1,(w-x-18)/(unit*1.46));
    this.home={w,h,dpr,x,y:bottom-unit*.90,unit,galaxyScale,bottom};
    this.g={...this.home};
    if(this.resting)return;
    for(const c of [this.sky,this.canvas,this.pine]){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
    this.fire.resize(w,h,dpr);this.village.resize(w,h,dpr);this.passage.resize(w,h,dpr);this.rootLight.resize(w,h,dpr);this.paintSky();
  }
  paintSky(){
    const {w,h,dpr}=this.g,ctx=this.sky.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    for(const [sx,sy,r,level] of this.stars){
      if(sy>.65)continue;
      ctx.globalAlpha=(.07+level*.22);
      if(level>.966)sparkle(ctx,sx*w,sy*h,r*2.7,'#eddec2');
      else{ctx.fillStyle=level>.65?'#dfd3bb':'#afc5d9';ctx.beginPath();ctx.arc(sx*w,sy*h,r*.68,0,TAU);ctx.fill()}
    }
    ctx.globalAlpha=1;
  }
  project(x,y,z){
    const X=x*this.cos+z*this.sin,Z=z*this.cos-x*this.sin;
    return floorProjection(this.g,X,y*this.g.vertical-Z*this.g.pitch,Z,1,y);
  }
  place(p,orbit,phase=3.14159265){return windPoint(p,orbit,phase,this.g)}
  grown(y){
    const rise=this.g.houseProgress??1;if(rise>=1)return 1;
    const tier=Math.min(1,Math.max(0,(.90-y)/1.891));return ease(tier*.72,tier*.72+.19,rise);
  }
  beginVisit(){
    try{this.hasBloomed=localStorage.getItem('winter-fir-bloomed-v1')==='1'||!!this.hasBloomed}catch{}
    this.firstArrival=!this.hasBloomed;this.liveGrowth=null;this.morph=null;
    if(this.brush){this.brush.at=-5000;this.brush.level=0}
  }
  arriveLive(cutAt){
    if(this.firstArrival&&cutAt<53.85)this.liveGrowth={at:performance.now()/1000,start:Math.max(41.70,cutAt)};
    this.finishVisit();
  }
  finishVisit(){
    if(this.hasBloomed)return;this.hasBloomed=true;
    try{localStorage.setItem('winter-fir-bloomed-v1','1')}catch{}
  }
  vaultPosition(now){
    const v=this.vault;return v.from+(v.to-v.from)*ease(0,1,(now-v.at)/v.seconds);
  }
  watchVault(){
    const watch=new MutationObserver(()=>{
      const open=!!document.querySelector('#treasureDlg[open]');
      const now=performance.now()/1000,to=open?0:1;
      if(open)this.liveGrowth=null;
      if(to===this.vault.to)return;
      const posted=!open&&this.letterLanding;this.letterLanding=false;
      const current=this.vaultPosition(now),seconds=this.reduced?.18:(open?2.3:posted?1.50:4.2)*Math.max(.18,Math.abs(to-current));
      this.vault={from:current,to,at:now,seconds};
    });
    for(const id of ['treasureDlg'])watch.observe(document.getElementById(id),{attributes:true,attributeFilter:['open']});
  }
  comb(x,y){
    if(this.reduced||this.clock.phase!=='live'||this.stage.dataset.trip!=='home'||this.paused||document.querySelector('dialog[open]'))return;
    const g=this.g,dx=(x-g.x)/g.unit,dy=(y-g.y)/g.unit;
    if(this.mix<.5?(Math.abs(dx)>.51+dy*.35||dy>1.04||dy< -1.07):Math.hypot(dx,dy)>1.46)return;
    const now=performance.now(),b=this.brush;
    b.aimX=x;b.aimY=y;b.at=now;
    if(b.level<.03){b.x=x;b.y=y}
    const band=clamp(Math.floor((1.-dy)*3.6),0,7);
    if(now-b.soundAt>375&&(band!==b.band||now-b.soundAt>1850)){
      b.soundAt=now;b.band=band;this.chime?.([74,76,78,81,83,86,88,90][band],dx);
    }
  }
  setMode(mode){
    const target=mode==='galaxy'?1:0;
    if(this.target!==target && this.clock.phase==='live'){
      if(target&&this.liveGrowth)this.mix=1-clamp(this.g.land,0,1);
      this.morph={at:performance.now()/1000,from:this.mix,to:target,
        duration:this.reduced?.32:Math.max(.48,Math.abs(this.mix-target)*(target?3.65:4.32))};
    }
    this.target=target;if(this.target)this.liveGrowth=null;
    if(this.target||this.clock.phase!=='live')this.vault={from:1,to:1,at:0,seconds:1};
  }
  setPhotos(items){
    const holder=document.querySelector('#ornaments');holder.replaceChildren();
    // Stagger the six lockets like ornaments on different storeys, with a clear path for the letter.
    const layout=[[-.066,-.52],[.196,-.218],[-.265,-.058],[.015,.219],[-.403,.465],[.374,.53]];
    const extras=[[-.20,.661],[.095,.698],[-.096,-.301],[.332,.017],[-.412,.243],[.15,.437],
      [-.20,.328],[.54,.676],[.13,-.45],[-.04,.014],[.022,.493],[.584,.439]];
    const spots=[...layout,...extras];
    this.cards=items.slice(0,18).map((item,i,arr)=>{
      const a=i*2.399+.8;
      let [x,y]=spots[i];if(arr.length===1){x=0;y=-.074}
      const p=[x,y,Math.sqrt(Math.max(.011,(.427+.345*y)**2-x*x))];
      const oa=(i%6)*Math.PI/3+.31+Math.floor(i/6)*.32,gr=.828+.28*Math.floor(i/6);
      const g=[gr*Math.cos(oa),Math.sin(oa*3)*.057,gr*Math.sin(oa)];
      const el=document.createElement('button');el.className='ornament locket';el.setAttribute('aria-label',item.label?'放大示例照片 · '+item.label:'放大第 '+(i+1)+' 张照片');
      const img=document.createElement('img');img.src=item.url;img.alt='';
      const hook=document.createElement('i');hook.setAttribute('aria-hidden','true');
      el.append(hook,img);holder.append(el);el.onclick=()=>this.onPhoto(i);
      return {el,p,g,x:0,y:0,base:(i%4-1.5)*2,phase:a};
    });
  }
  aim(x,y){
    let nearest=null,dist=Infinity;
    this.cards.forEach((card,i)=>{
      if(card.el.hidden)return;
      const d=Math.hypot(card.x-x,card.y-y);
      if(d<dist){dist=d;nearest=i}
    });
    if(dist>Math.max(55,this.g.unit*.4))nearest=null;
    this.cards.forEach((c,i)=>c.el.classList.toggle('aimed',i===nearest));
    return nearest;
  }
  frame(now){
    const dt=Math.min(.08,(now-this.last)/1000);this.last=now;
    if(pocket){
      const off=this.stage.dataset.trip==='yard'||this.stage.hasAttribute('data-gate')||document.body.classList.contains('isAtLodge')||this.clock.phase==='idle'||this.clock.phase==='loading';
      if(off)this.park();else this.wake()
    }
    if(!this.resting && !document.hidden && !document.body.classList.contains('isAtLodge') && this.stage.dataset.travelView!=='yard' && (!this.paused || this.needsDraw)){
      this.needsDraw=false;
      const age=this.clock.time();if(age>39.64&&this.clock.phase==='playing')this.toCabin?.();
      const idle=age<0,performing=this.clock.phase!=='live';
      if(idle&&!this.reduced)this.idleAngle+=dt*.034;
      const base=roomFrame(this.home.w,this.home.h,now);
      const stage=this.stage,w=this.home.w,h=this.home.h;
      this.home.x=base.left+base.width*.482;
      this.home.unit=base.height*.377;this.home.bottom=base.top+base.height*.846;
      this.home.y=this.home.bottom-this.home.unit*.90;
      const vault=this.vaultPosition(now/1000);
      const journey=performing?ease(33.2,41.82,age):vault;
      const veil=1-ease(.82,.97,journey);
      const aerial=(performing?ease(30.9,33.4,age):(1-this.mix))*veil;
      let path={room:base};
      if(aerial>.001&&this.getWorld){
        const world=this.getWorld();world.render(.016,this.worldTime?.()??now/1000,{...world.approach(journey),beforeFir:performing&&this.firstArrival});
        path=descendThroughWindow(w,h,base,journey,world);
      }
      let room=path.room;
      if(performing&&this.firstArrival&&age>41.82&&age<54.1&&!this.reduced){
        const u=ease(41.82,54.1,age),push=.145*Math.sin(Math.PI*u)**1.3;
        room={...room,left:room.left-room.width*.482*push,top:room.top-room.height*(.85-.65*u)*push,
          width:room.width*(1+push),height:room.height*(1+push)};
      }
      if(!this.prevRoom||Math.abs(room.left-this.prevRoom.left)>.025||Math.abs(room.width-this.prevRoom.width)>.025||Math.abs(room.top-this.prevRoom.top)>.025){
        for(const [key,v] of Object.entries({x:room.left,y:room.top,w:room.width,h:room.height}))stage.style.setProperty('--room-'+key,v+'px');
        this.prevRoom=room;
      }
      const pose=flightPose(this.home,age,this.idleAngle,this.reduced);
      if(performing){
        this.angle=pose.yaw;this.mix=1-pose.land;
        Object.assign(this.g,pose);this.g.galaxyScale=1;
      }else{
        if(!this.drag&&!this.reduced)this.angle+=dt*(.060+this.mix*.034);
        if(this.morph){
          const {from,to,at,duration}=this.morph;
          this.mix=from+(to-from)*ease(0,duration,now/1000-at);
          if(now/1000-at>=duration)this.morph=null;
        }else this.mix=this.target;
        Object.assign(this.g,this.home,{spool:1-ease(.18,.96,this.mix),land:1-this.mix,tilt:.57,skew:.22,vertical:1,pitch:.14});
      }
      const dock=performing?ease(30.86,33.3,age):1;
      const elevation=(1-journey)*dock;
      this.g.vertical=1-.25*elevation;
      this.g.pitch+=.43*elevation;
      const targetUnit=room.height*.377, treeX=room.left+room.width*.482;
      const treeY=room.top+room.height*.846-.90*this.g.vertical*targetUnit;
      this.g.x+=(treeX-this.g.x)*dock;this.g.y+=(treeY-this.g.y)*dock;this.g.unit+=(targetUnit-this.g.unit)*dock;
      if(!performing){
        const m=this.mix;this.g.x+=(w*.53-this.g.x)*m;this.g.y+=(h*.423-this.g.y)*m;
        this.g.unit+=(Math.min(w*.74,h*.811)-this.g.unit)*m;
        this.g.galaxyScale+=(1-this.g.galaxyScale)*m;
      }
      this.cos=Math.cos(this.angle);this.sin=Math.sin(this.angle);
      Object.assign(this.g,{cos:this.cos,sin:this.sin,angle:this.angle});
      const inHouseShot=performing&&age>=31.0;
      const growAge=performing?age:this.liveGrowth?this.liveGrowth.start+now/1000-this.liveGrowth.at:56;
      if(!performing&&growAge>=53.85)this.liveGrowth=null;
      const growAtHome=performing?inHouseShot&&this.firstArrival:!!this.liveGrowth;
      const rise=growAtHome?ease(41.7,53.85,growAge):1;
      this.g.gather=growAtHome&&rise<1;this.g.houseProgress=rise;this.g.plant=1;
      this.g.quiet=this.reduced;
      this.g.coil=performing?(age>=12?1:0):1-ease(.58,.986,this.mix);
      if(performing&&age>=12&&age<30.9)this.g.galaxyScale=.57+.11*Math.sin(this.g.land*Math.PI);
      if(this.g.gather){
        this.g.spool=ease(41.7,51.05,growAge);this.g.land=rise;this.g.coil=1;
        this.g.galaxyScale=.16+.48*ease(41.7,46.55,growAge);this.mix=0;
      }
      if(growAtHome&&growAge>=41.82)this.finishVisit();
      const depart=performing?(age<31.0?1-ease(29.85,31.0,age):
        growAtHome?ease(41.72,43.05,age):ease(31.30,33.4,age)):(growAtHome?ease(41.72,43.05,growAge):1);
      this.pine.style.opacity=this.canvas.style.opacity=depart;
      stage.style.setProperty('--root-growth',rise.toFixed(4));stage.dataset.root=rise<.995?'shoot':'grown';
      this.rootLight.paint(this.g,growAge,growAtHome,this.reduced);
      const dust=performing?pose.dust:this.mix;
      const sky=performing&&age>=12?{...this.g,x:w*.58,y:h*.46,unit:Math.max(w*.42,h*.55),angle:.66+age*.017,tilt:.49,skew:.26,galaxyScale:1}:this.g;
      this.night?.paint(sky,dust,performing?pose.dive:0,now*.001,performing?age:null,this.reduced);
      this.passage.paint(sky,dust,performing?pose.dive:0,now*.001,this.reduced);
      const roomLight=performing?ease(31.35,33.45,age):1-ease(.03,.94,this.mix);
      this.g.hearth=roomLight;
      const b=this.brush,held=!performing&&stage.dataset.trip==='home'&&now-b.at<245;
      b.level+=((held?1:0)-b.level)*(1-Math.exp(-dt*(held?9:3.2)));
      if(b.aimX!=null){
        b.x+=(b.aimX-b.x)*(1-Math.exp(-dt*13));b.y+=(b.aimY-b.y)*(1-Math.exp(-dt*13));
      }
      this.g.touch=b;
      this.passage.glow(this.g,now*.001,age,performing,depart);
      this.relief.paint(room,journey,roomLight,now/1000);
      stage.style.setProperty('--room-light',roomLight.toFixed(3));
      stage.style.setProperty('--white-cut',(performing?pose.white:0).toFixed(3));
      stage.style.setProperty('--room-surround',((1-aerial)*roomLight).toFixed(3));
      stage.dataset.here=roomLight>.90&&journey>.985?'home':'space';
      stage.dataset.camera=performing?(age<12?'orbit':age<27?'branches':journey<.985?'arrival':rise<.99?'plant':'room'):(vault<.985?'arrival':this.mix>.5?'orbit':rise<.99?'plant':'room');
      this.village.paint(path,aerial);this.fire.paint(performing?age:-1,this.g,this.reduced,at=>{
        const p=flightPose(this.home,at,this.idleAngle,this.reduced);return [p.x,p.y-.991*p.unit];
      });
      this.dedication.style.opacity=String(ease(53.6,55.1,age)*(1-ease(56.0,58.0,age))*(1-.85*this.mix));
      this.paint(this.reduced?0:now*.001,age);
      if(stage.dataset.here==='home'){
        const star=this.project(0,-.991,0);
        this.stage.style.setProperty('--tip-x',((star[0]-room.left)/room.width*100).toFixed(3)+'%');
        this.stage.style.setProperty('--tip-y',((star[1]-room.top)/room.height*100).toFixed(3)+'%');
        const ruby=this.place([.22,-.14,.37],[0,0,0]);
        this.stage.style.setProperty('--ruby-x',((ruby[0]-room.left)/room.width*100).toFixed(3)+'%');
        this.stage.style.setProperty('--ruby-y',((ruby[1]-room.top)/room.height*100).toFixed(3)+'%');
      }
      this.positionPhotos(age);this.placeIce?.();
    }
    requestAnimationFrame(n=>this.frame(n));
  }
  paint(t,age){
    const ctx=this.ctx,{dpr,w,h,unit,x,y}=this.g,m=this.mix;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const growth=this.g.land;
    const pulseAge=age<35?age-CROWN:age-53.85;
    const flash=pulseAge>=0?Math.exp(-pulseAge*2.05):0;
    const wave=pulseAge<0?-4:Math.min(4,-1.15+pulseAge*1.46);
    if(this.drawPine)this.drawPine(this.g,t,flash,wave);
    else {
      const d=this.data;
      for(let i=0;i<d.length;i+=66){
        if(!growth && i%132)continue;
        let [sx,sy,z,opened]=this.place(d.subarray(i,i+3),d.subarray(i+3,i+6),d[i+10]);
        if(opened<.025)continue;
        const dock=ease(.0,.32,growth*1.35-clamp((.847-d[i+1])/1.802,0,1));
        ctx.fillStyle=dock<.78?(d[i+10]>3?'#fad095':'#82c9e0'):d[i+6]>.65?'#d7e8df':'#36735f';
        ctx.globalAlpha=clamp((.48+z*.22)*ease(.025,.35,opened),.07,.92);
        let size=Math.max(1,d[i+9]*Math.min(unit,450)/390);
        const b=this.brush;
        if(b.level>.02&&d[i+9]>.81){
          const dx=sx-b.x,dy=sy-b.y,r=Math.min(unit*.35,h*.19);
          const touch=b.level*(1-ease(.1,1,Math.hypot(dx,dy)/r));
          if(touch>.02){
            const a=touch*1.96,phi=d[i+10]*3.91+t*3.45;
            sx+=touch*(.76*(dx*Math.cos(a)+dy*Math.sin(a))-dx+Math.cos(phi)*r*.22);
            sy+=touch*(.76*(dy*Math.cos(a)-dx*Math.sin(a))-dy+Math.sin(phi)*r*.22);
            ctx.fillStyle='#ffdd95';ctx.globalAlpha=clamp(.33+.65*touch,0,1);size+=touch*1.25;
          }
        }
        ctx.fillRect(sx,sy,size,size);
      }ctx.globalAlpha=1;
    }
    if(this.clock.phase==='playing')threads(this,ctx,age);
    const live=this.clock.phase==='live';
    const ornamentUnit=unit*Math.max(.025,this.g.plant**.82);
    const visibility=f=>ease(0,.1,growth*1.12-(1-clamp(f,0,1)));
    if(!this.drawPine && growth>.28 && m<.99){
      ctx.save();ctx.globalAlpha=ease(.28,.76,growth)*(1-m)*.73*ease(.60,.94,this.g.plant);
      const grad=ctx.createLinearGradient(x-.04*unit,0,x+.04*unit,0);
      grad.addColorStop(0,'#15222c');grad.addColorStop(.42,'#56504a');grad.addColorStop(.62,'#3e403b');grad.addColorStop(1,'#17212a');
      ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(x-unit*.022,y+unit*.78);ctx.lineTo(x+unit*.02,y+unit*.78);ctx.lineTo(x+unit*.031,y+unit*.9);ctx.lineTo(x-unit*.034,y+unit*.9);ctx.fill();ctx.restore();
    }
    if(!this.drawPine)this.fx.ribbon(ctx,this,growth,t,m);
    if(!this.drawPine){
    const sorted=this.balls.map(b=>({b,at:this.place(b.p,b.g)})).sort((a,b)=>a.at[2]-b.at[2]);
    for(const {b,at:[bx,by,bz]} of sorted){
      const vis=Math.max(live?m*.62:0,visibility((b.p[1]+.96)/1.74))*this.grown(b.p[1]);if(!vis)continue;
      const size=Math.max(1,b.size*ornamentUnit*(3.10+bz*.52));ctx.globalAlpha=vis*(bz<-.15?.51:.96)*(1-m*.65);
      ctx.drawImage(this.ballSprites[b.kind],bx-size*.5,by-size*.5,size,size);
    }
    ctx.globalAlpha=1;
    for(const b of this.bulbs){
      const vis=Math.max(live?m:0,visibility((b.p[1]+.96)/1.76))*this.grown(b.p[1]);if(!vis)continue;
      const [bx,by,bz]=this.place(b.p,b.g),pulse=.72+.28*Math.sin(t*1.65+b.phase);
      const r=ornamentUnit*(.0025+b.v*.006)*(1+bz*.17);
      ctx.globalAlpha=vis*(bz<-.22?.46:.92)*pulse;
      if(b.v>.68){glow(ctx,bx,by,r*5.8,'rgba(255,194,104,.45)');sparkle(ctx,bx,by,r*(1.55+pulse),'#fff2d1')}
      else{ctx.fillStyle=b.v>.35?'#f4d6a0':'#c9e0e7';ctx.beginPath();ctx.arc(bx,by,Math.max(.6,r),0,TAU);ctx.fill()}
    }ctx.globalAlpha=1;
    }
    if(growth>.35 && m<.40&&this.grown(-.14)>0){
      const jewel=this.place([.22,-.14,.37],[0,0,0]),r=ornamentUnit*.029,xx=jewel[0],yy=jewel[1];
      ctx.save();ctx.globalAlpha=ease(.35,.70,growth)*(1-m)*this.grown(-.14);
      ctx.strokeStyle='#c3ad76';ctx.lineWidth=Math.max(.6,unit*.002);ctx.beginPath();ctx.moveTo(xx,yy-r*.88);ctx.lineTo(xx,yy-r*1.77);ctx.stroke();
      const grad=ctx.createRadialGradient(xx-r*.34,yy-r*.45,r*.02,xx+r*.17,yy+r*.18,r*1.16);
      grad.addColorStop(0,'#ffe5bd');grad.addColorStop(.16,'#e99571');grad.addColorStop(.34,'#ab4854');grad.addColorStop(.76,'#61242e');grad.addColorStop(1,'#281b29');
      ctx.fillStyle=grad;ctx.beginPath();ctx.arc(xx,yy,r,0,TAU);ctx.fill();ctx.restore();
    }
    const star=this.place([0,-.991,0],[0,0,0]);
    if(m>.02 && live && !this.night){
      ctx.save();ctx.translate(star[0],star[1]);ctx.rotate(-.22);ctx.scale(1,.51);
      glow(ctx,0,0,unit*.61*this.g.galaxyScale,'rgba(174,144,237,'+m*.29+')');
      glow(ctx,0,0,unit*.23*this.g.galaxyScale,'rgba(255,215,160,'+m*.59+')');ctx.restore();
      sparkle(ctx,star[0],star[1],unit*.043*m,'#fff4d6');
    }
    const crownLight=ease(.892,.993,growth)*ease(.882,.986,this.g.houseProgress??1);
    if(crownLight>.004 && (live||age>20)){
      this.fx.polarStar(ctx,star[0],star[1],unit*(.185+.10*flash),crownLight*(.58+.41*flash));
      ctx.globalAlpha=crownLight;topper(ctx,star[0],star[1],unit*(.082-.025*m)*(.73+.27*crownLight),t);ctx.globalAlpha=1;
    }
    if(!live && age>=0 && age<12){
      for(const [i,guide] of this.guides.entries()){
        const pos=this.place(guide.p,guide.g,guide.phase),trail=guide.trail;
        if(!trail.length||age<trail[trail.length-1].age)trail.length=0;
        if(!trail.length||age-trail[trail.length-1].age>.023)trail.push({pos,age});
        while(trail.length && age-trail[0].age>.72)trail.shift();
        ctx.save();ctx.globalCompositeOperation='lighter';
        for(let k=1;k<trail.length;k++){
          ctx.globalAlpha=.42*(k/trail.length)**2;ctx.strokeStyle=i%2?'#9cdbff':'#ffdd9a';
          ctx.lineWidth=.4+1.2*k/trail.length;ctx.beginPath();ctx.moveTo(...trail[k-1].pos.slice(0,2));ctx.lineTo(...trail[k].pos.slice(0,2));ctx.stroke();
        }
        this.fx.bloom(ctx,pos[0],pos[1],(i===0?18:9)*(1+.3*Math.sin(age*2+i)),i%2?this.fx.ice:this.fx.ivory,.94);
        ctx.restore();
      }
    }
    if(growth>.002&&growth<.996)this.fx.leadingLight(ctx,this.g,growth,t);
    if(age>12 && age<31){
      this.fx.atmosphere(ctx,this.g,age,t);
      this.fx.reflection(ctx,this.g,this.pine,this.canvas,ease(12.1,13.45,age)*.40,t);
    }
  }
  positionPhotos(age){
    const {unit,land,x,y,w,h,vertical}=this.g,m=this.mix,live=this.clock.phase==='live';
    const t=this.reduced?0:performance.now()*.001;
    const reveal=live||this.clock.phase==='playing'&&age>43;
    const size=clamp(unit*(this.cards.length>12?.152:this.cards.length>6?.183:.199),this.cards.length>12?25:32,79);
    for(const [i,card] of this.cards.entries()){
      const [px,py,pz]=card.p;
      const sway=Math.sin(t*.67+card.phase);
      const open=reveal?this.grown(py)*(live?1:ease(46.4+1.4*(-py),49.15+1.4*(-py),age)):0;
      const alpha=open*(live?1:ease(.058,.31,land*1.35-(.847-py)/1.802));
      const mix=ease(.095,.978,m),glide=Math.sin(mix*Math.PI);
      // Slight parallax keeps the fronts readable. Outside the room the pendants orbit the core.
      const shift=.072*Math.sin(this.angle+card.phase*.37);
      const ox=x+unit*(px+pz*shift),oy=y+unit*(py*vertical-pz*.042+.006*sway);
      const phi=Math.atan2(card.g[2],card.g[0])-.43*this.angle;
      const dist=Math.hypot(card.g[0],card.g[2]);
      const extent=Math.min(w*.36,h*.465)*(this.cards.length>12?.87:1);
      const dx=extent*dist*Math.cos(phi);
      const dy=Math.min(h*(this.cards.length>12?.209:.265),w*.337)*dist*Math.sin(phi)-.179*dx;
      const xx=ox+(x+dx-ox)*mix+unit*.18*glide*Math.sin(card.phase+mix*4.);
      const yy=oy+(y+dy-oy)*mix-unit*.163*glide*Math.cos(card.phase+mix*3.0);
      const span=size*(.67+.33*ease(.04,.9,open))*(1-.35*glide);
      const turn=card.base+sway*3.+glide*12*Math.sin(card.phase);
      const img=card.el;
      img.style.opacity=alpha;img.hidden=alpha<.022;
      img.style.setProperty('--hang',Math.max(4,span*.18)+'px');
      img.style.width=span+'px';img.style.transform='translate('+xx+'px,'+yy+'px) translate(-50%,-50%) rotate('+turn+'deg)';
      img.style.zIndex=String(Math.floor(8+5*Math.sin(phi)));card.x=xx;card.y=yy;
    }
  }
}
