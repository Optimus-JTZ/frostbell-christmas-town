import {pass} from './north-pass.js';
import {TownWalk} from './town-walk.js';
import {SnowVillage} from './snow-village.js';
import {drawAirframe,desk,yardShot,cabinShot,flightLength,flightChapter,yardOpacity} from './paper-pilot.js';
import {followPaper} from './room-frame.js';
import {stops,logbook} from './winter-words.js';
import {outdoorSlots,readLocal,writeLocal} from './keepsake-shelf.js';
const $=id=>document.getElementById(id);
const clamp=(x,a=-1,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,n)=>a+(b-a)*n;
const routeOrder=[0,1,2,3,12,5,6,7,8,9,10,13,4,11,14,15,16,17,18];
const zero=()=>({x:0,y:0});
const outdoorKey='winter-post-fieldnotes-v1';
export class AirPost{
  constructor(room,gifts,shelf,sound,home,cam,notify){
    Object.assign(this,{room,gifts,shelf,sound,home,cam,notify});
    this.mode='home';this.world=null;this.alpha=0;this.leg=-1;this.inputs=zero();this.steer=zero();this.look=zero();this.viewStick=zero();
    this.keys=new Set();this.visits=readLocal(outdoorKey,{})||{};this.pin=null;this.clock=0;this.last=performance.now();this.aimed=null;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.stage=$('stage');this.ink=$('planeFilm').getContext('2d');
    const cv=$('foldedPlane').querySelector('canvas'),c=cv.getContext('2d');drawAirframe(c,105,65,67,-1.07,-.18,.70,true);
    $('foldedPlane').onclick=$('paperTrip').onclick=$('yardFly').onclick=()=>this.launch();
    $('courtyard').onclick=()=>this.yard();$('yardHome').onclick=()=>this.walk.doors.lodge.home();$('yardWide').onclick=()=>{this.world.overview();this.closeTalk();this.sound.cue('view')};
    $('yardDisplay').onclick=()=>pass.open();
    $('pilotCamera').onclick=$('yardCamera').onclick=()=>cam();
    $('pilotPause').onclick=()=>this.hover();$('pilotView').onclick=()=>this.changeView();$('pilotLand').onclick=()=>this.land();
    $('flightListen').onclick=()=>this.hear('flight-'+routeOrder[Math.max(0,this.leg)]);
    $('openGifts').onclick=()=>{$('roomGuide').close();$('giftBook').click()};$('writeWish').onclick=()=>{$('roomGuide').close();gifts.reveal(11)};
    $('homeDisplay').onclick=()=>{$('roomGuide').close();pass.open()};
    $('giftListen').onclick=()=>this.hear('gift-'+gifts.id);room.onListen=id=>this.hear(id);
    this.shelf.onChange=()=>this.refreshWorldGifts();this.shelf.currentSide=()=>this.mode==='yard'?'yard':'home';
    this.walk=new TownWalk(this);this.room.explorer=this.walk;this.makePins();this.controls();this.setMode('home');requestAnimationFrame(t=>this.frame(t));
    $('yardHits').addEventListener('click',e=>{
      if(this.walk.active||e.target!==$('yardHits')||this.mode!=='yard')return;
      this.yardObject(e.clientX,e.clientY)?.click();
    });
    $('yardHits').addEventListener('pointermove',e=>{if(this.mode==='yard'&&!this.walk.active)$('yardHits').style.cursor=this.yardObject(e.clientX,e.clientY)?'pointer':''});
  }
  hear(...keys){
    if(!this.sound.music.effectsOn){this.notify('先打开右上角「音效」，就能听英语。 Turn sound effects on to listen.');return}
    const pending=this.sound.speak(...keys),ticket=this.sound.serial;
    pending.then(ok=>{if(!ok&&this.sound.music.effectsOn&&this.sound.serial===ticket)this.notify('英文音轨尚未就绪，请再试一次。')});
  }
  makePins(){
    this.pins=stops.map((s,i)=>{
      const b=document.createElement('button');b.type='button';b.className='yard-pin';b.dataset.landmark=s.id;b.setAttribute('aria-label',s.zh+' · '+s.en);
      const dot=document.createElement('i'),label=document.createElement('span');dot.textContent=['✉','✧','✦','♪','✷','⚙','☆'][i];label.textContent=s.en;b.append(dot,label);
      b.onclick=()=>this.stopAt(i);$('yardHits').append(b);return b;
    });this.giftPins=[];
  }
  loadWorld(){if(!this.world){this.world=new SnowVillage($('winterYard'));this.refreshWorldGifts()}return this.world}
  refreshWorldGifts(){
    if(!this.world)return;this.world.place(this.shelf.yardItems(),outdoorSlots,this.gifts.images);
    for(const b of this.giftPins)b.remove();
    this.giftPins=this.shelf.yardItems().map(([i,slot])=>{
      const b=document.createElement('button');b.className='placed-yard';b.dataset.placed=i;b.dataset.slot=slot;b.title=this.gifts.buttons[i].getAttribute('aria-label');
      b.setAttribute('aria-label',b.title);b.onclick=()=>this.shelf.showItem(i);$('yardHits').append(b);return b;
    });
  }
  closeTalk(){this.sound.hush();const talked=this.stop!=null;this.stop=null;if(talked&&this.walk.active){this.walk.mode='walk';this.walk.sync()}}
  setMode(mode){
    if(mode!=='yard')this.walk?.leave();
    this.mode=mode;this.stage.dataset.trip=mode;
    $('pilotLog').hidden=$('pilotBar').hidden=mode!=='flight';$('yardLegend').hidden=$('exploreBar').hidden=mode!=='yard';
    if(mode!=='flight'){$('pilotHint').hidden=true;followPaper(null);this.sound.wind(false);this.pin=null;this.keys.clear()}
    $('yardHits').inert=mode!=='yard';this.stage.querySelector('footer').inert=mode!=='home'||this.stage.dataset.show!=='live';
    $('roomHits').inert=mode!=='home'||this.stage.dataset.show!=='live';$('ornaments').inert=$('roomHits').inert;
    $('reticle').hidden=true;this.clearAim();
  }
  clearAim(){this.aimed?.classList.remove('hand-aim');this.aimed=null}
  yardObject(x,y){const i=this.world?.objectAt(x,y);if(i==null)return null;return this.pins[i]||$('yardHome')}
  readyTravel(){
    if(this.stage.dataset.show!=='live')return false;
    clearTimeout(this.room.hintTimer);clearTimeout(this.room.vaultTimer);this.room.follow(false);$('railControls').hidden=true;
    $('discoveryLine').classList.remove('show');this.closeTalk();this.home();return true;
  }
  yard(slot=null){
    if(!this.readyTravel())return;
    const world=this.loadWorld();this.setMode('yard');world.overview(true);this.walk.enter(world,slot);this.sound.cue('window');
    if(Number.isInteger(slot)){
      const [x,y,z]=outdoorSlots[slot].point;world.eye.set(x+2.45,y+2.15,z+3.4);world.look.set(x,y+.51,z);world.focus='keepsake';
    }
  }
  exit(){
    const was=this.mode;this.closeTalk();this.setMode('home');this.stage.dataset.travelView='inside';this.home();
    if(was!=='home')this.sound.cue('land');
  }
  stopAt(i){
    const s=stops[i],w=this.walk;
    w.cancel();w.release();w.mode='walk';w.sync();
    const prev=Array.isArray(this.visits[s.id])?this.visits[s.id]:[];
    const answer=((prev[prev.length-1]??-1)+1)%s.answers.length;
    this.visits[s.id]=[answer];writeLocal(outdoorKey,this.visits);
    this.world.act(s.id,answer);this.sound.cue(s.id,0,answer);
    w.say(s.answers[answer][3]+'　'+s.answers[answer][2],4.36);
    this.sound.speak(s.id+'-r'+answer)
  }
  launch(fromRoom=false){
    this.flightFromLodge=fromRoom;if(!this.readyTravel())return;this.loadWorld();this.setMode('flight');
    this.t=15.16;this.paused=false;this.view=0;this.leg=-1;this.inputs=zero();this.steer=zero();this.look=zero();this.viewStick=zero();
    this.fresh=true;this.lastWind=-10;this.lastTurn=-10;this.trail=[];this.snapYard=true;this.blockGestureUntil=performance.now()+320;
    this.syncPilot();this.sound.cue('launch');$('planeFilm').focus({preventScroll:true});$('pilotHint').hidden=false;this.hintAt=this.clock+9;
    $('pilotHint').firstChild.textContent=$('cameraView').hidden?'拖动或用方向键掌舵，点「侧后视角」换镜位。':'移动指尖掌舵，捏住环顾，握拳悬停。';
    this.showLeg(flightChapter(this.t));this.stage.dataset.steering='0.00,0.00';this.stage.dataset.look='0.00,0.00';
  }
  syncPilot(){
    const b=$('pilotPause');b.setAttribute('aria-pressed',String(this.paused));b.innerHTML=this.paused?'续航 <small>Resume</small>':'悬停 <small>Hover</small>';
    const eye=$('pilotView');eye.setAttribute('aria-pressed',String(!!this.view));eye.innerHTML=this.view?'尾随视角 <small>Chase view</small>':'侧后视角 <small>Side view</small>';
  }
  hover(){this.paused=!this.paused;this.syncPilot();this.sound.cue(this.paused?'paper':'launch')}
  changeView(){this.view=this.view?0:1;this.syncPilot();this.sound.cue('view')}
  land(){this.sound.hush();if(yardOpacity(this.t)>.5){this.flightFromLodge=false;this.yard();this.sound.cue('land')}else this.finishFlight()}
  finishFlight(){
    const walk=this.flightFromLodge;this.flightFromLodge=false;this.sound.hush();
    if(walk){this.exit();this.walk.doors.lodge.returnInside()}else this.yard()
  }
  showLeg(i){
    const k=routeOrder[i];this.sound.speak('flight-'+k);
    this.leg=i;this.stage.dataset.leg=String(i);$('legEnglish').textContent=logbook[k][2];$('legChinese').textContent=(i+1)+' / '+logbook.length+'　  '+logbook[k][0];
    if(i===18)this.sound.cue('window');else if(i===16)this.sound.voice(74,0,.92,'bell',-.25,.052);
  }
  controls(){
    const film=$('planeFilm');
    film.addEventListener('pointerdown',e=>{
      if(this.mode!=='flight')return;e.preventDefault();film.setPointerCapture(e.pointerId);this.drag={x:e.clientX,y:e.clientY,look:e.shiftKey||e.button===2};
    });
    film.addEventListener('contextmenu',e=>e.preventDefault());
    film.addEventListener('pointermove',e=>{
      if(!this.drag)return;const source=this.drag.look?this.viewStick:this.inputs;
      source.x=clamp((e.clientX-this.drag.x)/Math.max(48,innerWidth*.18));source.y=clamp((e.clientY-this.drag.y)/Math.max(46,innerHeight*.18));this.stickAt=this.clock;
    });
    film.addEventListener('lostpointercapture',()=>{this.drag=null;this.inputs=zero();this.viewStick=zero()});
    window.addEventListener('blur',()=>{this.keys.clear();this.drag=null;this.pin=null;this.inputs=zero();this.viewStick=zero()});
    window.addEventListener('keydown',e=>{
      if(this.mode!=='flight'||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
      const key=e.key.toLowerCase();
      if(key===' '&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();if(!e.repeat)this.hover();return}
      if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(key)){e.preventDefault();this.keys.add(key)}
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()));
  }
  hand(p,kind){
    if(this.mode==='home')return false;
    if(!p){this.groundPoint=null;this.pin=null;this.inputs=zero();this.viewStick=zero();this.clearAim();$('reticle').hidden=true;return true}
    if(this.mode==='flight'){
      $('reticle').hidden=true;
      if(kind==='pinch'){
        if(!this.pin)this.pin={x:p.x,y:p.y};this.viewStick={x:clamp((p.x-this.pin.x)*5.2),y:clamp((p.y-this.pin.y)*5.2)};
        this.inputs=zero();$('handStatus').textContent='环顾 · Look around';
      }else{
        this.pin=null;this.viewStick=zero();this.inputs=kind==='fist'?zero():{x:clamp((p.x-.5)*3.4),y:clamp((p.y-.46)*3.3)};
        $('handStatus').textContent=kind==='fist'?'握拳 · Hover':'指尖掌舵 · Steer';
      }
      this.stickAt=this.clock;return true;
    }
    const x=p.x*this.stage.clientWidth,y=p.y*this.stage.clientHeight;
    this.clearAim();const can=kind==='point'||kind==='pinch';const dot=$('reticle');dot.hidden=!can;this.groundPoint=can?[x,y]:null;
    if(can){dot.style.left=x+'px';dot.style.top=y+'px';
      this.aimed=document.elementFromPoint(x,y)?.closest('#townHUD button,#yardHits button,#exploreBar button,#yardLegend button')||(this.walk.active?null:this.yardObject(x,y));
      this.aimed?.classList.add('hand-aim');
    }
    $('handStatus').textContent=this.aimed?'捏合选择 · Pinch to choose':this.walk.active?'指向雪地，捏合前往 · Pinch to walk':'指向雪院物件 · Point';return true;
  }
  gesture(kind){
    if(this.mode==='flight'){if(kind==='fist'&&performance.now()>this.blockGestureUntil)this.hover();return true}
    if(this.mode==='yard'){
      if(kind==='pinch'){
        if(this.aimed)this.aimed.click();
        else if(this.walk.active&&this.groundPoint&&!this.walk.ride&&this.walk.mode!=='detail')this.walk.tap(...this.groundPoint)
      }else if(kind==='fist'){
        if(this.walk.ride)this.walk.off();
        else if(this.stop!=null)this.closeTalk();
        else if(this.walk.active)this.walk.overview();
        else{this.closeTalk();this.world.overview();this.sound.cue('view')}
      }
      return true
    }
    return false;
  }
  pinAt(b,location){
    if(b.hidden!==!location.visible)b.hidden=!location.visible;if(!b.hidden){
      if(b.classList.contains('townPin')){
        b.style.left='0';b.style.top='0';
        b.style.transform='translate3d('+location.x.toFixed(1)+'px,'+location.y.toFixed(1)+'px,0) translate(-50%,-100%)'
      }else{b.style.left=location.x.toFixed(1)+'px';b.style.top=location.y.toFixed(1)+'px'}
    }
  }
  drawPlane(pos,t){
    const c=this.ink,w=this.stage.clientWidth,h=this.stage.clientHeight,d=Math.min(devicePixelRatio||1,1.5),canvas=c.canvas;
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);if(!pos)return;
    const s=pos.size;
    if(!this.reduced&&!this.paused){
      const tail={x:pos.x-Math.sin(pos.heading)*s*.33,y:pos.y+Math.cos(pos.heading)*s*.30,t};
      if(!this.trail.length||Math.hypot(tail.x-this.trail.at(-1).x,tail.y-this.trail.at(-1).y)>Math.max(w,h)*.21)this.trail=[];
      this.trail.push(tail);
    }
    this.trail=this.trail.filter(q=>t-q.t<.63).slice(-46);
    if(this.trail.length>1){
      c.lineCap='round';for(let i=1;i<this.trail.length;i++){const p=this.trail[i-1],q=this.trail[i],a=i/this.trail.length;
        c.strokeStyle='rgba(255,216,155,'+(.46*a)+')';c.lineWidth=.45+1.7*a;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke()}
    }
    c.save();c.shadowColor='#442e2780';c.shadowBlur=s*.12;c.shadowOffsetY=s*.065;drawAirframe(c,pos.x,pos.y,s,pos.heading,pos.bank,pos.tilt);c.restore();
  }
  frame(now){
    requestAnimationFrame(t=>this.frame(t));const elapsed=(now-this.last)/1000;this.last=now;
    if(document.hidden||this.routebook?.d?.open||document.getElementById('snowPal')||document.getElementById('schoolPlay')||this.walk?.doors?.lodge?.active||this.walk?.doors?.bench.live)return;const dt=elapsed>.9?.05:Math.min(.34,elapsed);this.clock+=dt;
    if(this.mode==='home'&&this.alpha<.003){
      this.shelf.positionWish();if(this.filmPainted){this.ink.clearRect(0,0,this.ink.canvas.width,this.ink.canvas.height);this.filmPainted=false}return;
    }
    let outside=this.mode==='yard'?1:0,pose=null,paper=null;
    const modal=!!document.querySelector('dialog[open]');
    let aperture=null;
    if(this.mode==='flight'){
      if(!this.paused&&!modal)this.t+=dt;if(this.t>=flightLength){this.finishFlight();return}
      const k=this.keys,dx=Number(k.has('d')||k.has('arrowright'))-Number(k.has('a')||k.has('arrowleft')),dy=Number(k.has('s')||k.has('arrowdown'))-Number(k.has('w')||k.has('arrowup'));
      const shift=k.has('shift'),n=1-Math.exp(-dt*8.4);
      for(const [axis,delta] of [['x',dx],['y',dy]]){
        const intent=clamp(this.inputs[axis]+(shift?0:delta)),steer=Math.sign(intent)*Math.max(0,(Math.abs(intent)-.07)/.93);
        this.steer[axis]=lerp(this.steer[axis],steer,Math.abs(steer)<.01?1-Math.exp(-dt*13):n);
        this.look[axis]=lerp(this.look[axis],clamp(this.viewStick[axis]+(shift?delta:0)),n);
      }
      const leg=flightChapter(this.t);if(leg!==this.leg)this.showLeg(leg);
      this.stage.dataset.steering=this.steer.x.toFixed(2)+','+this.steer.y.toFixed(2);this.stage.dataset.look=this.look.x.toFixed(2)+','+this.look.y.toFixed(2);
      $('routeProgress').style.width=(100*(this.t-15.16)/(flightLength-15.16)).toFixed(2)+'%';
      if(this.clock>this.hintAt)$('pilotHint').hidden=true;
      outside=yardOpacity(this.t);
      const inside=cabinShot(this.t,this.steer,{x:this.look.x+(this.view?.58:0),y:this.look.y});
      followPaper(inside);
      if(outside>.001){pose=yardShot(this.t,this.steer,this.look,this.view);pose.snap=this.snapYard;this.snapYard=false}
      if(this.clock-this.lastWind>.22){this.sound.wind(!modal&&!this.paused,.68+.26*Math.abs(this.steer.y),this.steer.x);this.lastWind=this.clock}
      if(Math.abs(this.steer.x)>.76&&this.clock-this.lastTurn>2.4){this.sound.cue('turn',this.steer.x);this.lastTurn=this.clock}
      const rect=$('deskPlane').getBoundingClientRect(),w=this.stage.clientWidth,h=this.stage.clientHeight;
      if(outside>.001&&outside<.999&&!this.reduced){
        const cx=clamp(rect.x+.861*rect.width,0,w),cy=clamp(rect.y+.273*rect.height,0,h);
        const reach=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy)),r=Math.max(4,reach*outside*1.16);
        aperture='radial-gradient(circle at '+cx.toFixed(1)+'px '+cy.toFixed(1)+'px, black '+(r*.83).toFixed(1)+'px, transparent '+r.toFixed(1)+'px)';
      }
      const moving=clamp(this.t/.9,0,1)*clamp((flightLength-this.t)/1.4,0,1);
      paper={x:rect.x+inside.x*rect.width,y:rect.y+inside.y*rect.height,
        size:lerp(rect.width*.032,Math.min(w,h)*.086,moving),heading:lerp(-1.07,inside.heading,moving),bank:inside.bank,tilt:.68};
    }
    this.alpha=this.mode==='flight'?outside:lerp(this.alpha,outside,this.reduced?1:1-Math.exp(-dt*5.9));
    if(Math.abs(this.alpha-outside)<.003)this.alpha=outside;
    if(this.paintedAlpha!==this.alpha||this.paintedMask!==aperture||this.stage.dataset.travelView!==(this.alpha>.998?'yard':'inside')){
      this.paintedAlpha=this.alpha;this.paintedMask=aperture;
      this.stage.style.setProperty('--yard-alpha',this.alpha.toFixed(4));$('winterYard').style.maskImage=aperture||'none';
      this.stage.dataset.travelView=this.alpha>.998?'yard':'inside'
    }
    if(this.alpha>.001&&this.world){
      if(this.mode==='yard'&&this.walk.active)pose=this.walk.pose(dt,this.clock,modal);
      this.world.render(dt,this.clock,pose);
      if(this.mode==='yard'){
        if(!this.walk.active)this.pins.forEach((b,i)=>this.pinAt(b,this.world.project(...stops[i].anchor)));
        for(const b of this.giftPins){const [x,y,z]=outdoorSlots[Number(b.dataset.slot)].point;this.pinAt(b,this.world.project(x,y+.6,z))}
        if(this.walk.active)this.walk.after()
      }
      if(pose&&paper){
        const p=this.world.project(pose.p.x,pose.p.y,pose.p.z),q=this.world.project(pose.ahead.x,pose.ahead.y,pose.ahead.z);
        const heading=Math.atan2(q.x-p.x,-(q.y-p.y));
        const a=this.alpha;paper.x=lerp(paper.x,p.x,a);paper.y=lerp(paper.y,p.y,a);paper.size=lerp(paper.size,Math.min(this.world.w,this.world.h)*(this.view?.079:.093),a);
        const ang=Math.atan2(Math.sin(heading-paper.heading),Math.cos(heading-paper.heading));paper.heading+=ang*a;
        paper.bank=lerp(paper.bank,pose.bank,a);paper.tilt=lerp(.68,.73,a);
      }
    }
    if(paper){this.drawPlane(paper,this.clock);this.filmPainted=true}else if(this.filmPainted){this.drawPlane(null,this.clock);this.filmPainted=false}
  }
}
