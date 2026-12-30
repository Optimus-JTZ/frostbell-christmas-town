import {growInRoom} from './snow-magic.js';
import {pass} from './north-pass.js';
import {picture} from './winter-options.js';
import {HouseGuests} from './house-guests.js';
import {pocket,studio,attachStreet,borrow,giveBack,sizeFrame} from './pocket-stage.js';
import {aperture,setLens,roomDolly,frameSubject} from './standard-lens.js';
import {sceneFrame,endScene,beginScene} from './cuddle.js';
import {Secrets,card} from './cabinet-guide.js';
import * as T from './three.module.min.js';
import {TownPilot,padVector} from './town-pilot.js';
import {animatePip} from './woolly.js';
import {showRoom} from './lens.js';
import {bakeLight} from './cosy-light.js';
import {LodgeSet} from './lodge-set.js';
import {roomObjects} from './room-objects.js';
import {list} from './maker-names.js';

const $=id=>document.getElementById(id);
const limit=(x,a,b)=>Math.min(b,Math.max(a,x));
const spin=(x,y)=>Math.atan2(Math.sin(y-x),Math.cos(y-x));
const ease=(x,y,hz,dt)=>x+(y-x)*(1-Math.exp(-dt*hz));
const distance=(x,z,[a,b])=>Math.hypot(x-a,z-b);
const markup=`<dialog id="lodge" aria-label="小企鹅的屋内探险">
 <div id="roomWalkView"></div><button id="cutFilm" hidden>跳过开场　›</button><div id="homeDedication" hidden>愿每一颗星，都找到回家的路。<small>May every star find its way home.</small></div><div class="cabinShade"></div>
 <header class="cabinHead"><button id="lodgeLeave">‹　去小镇</button>
 <div><small id="cabinEn"></small><strong id="cabinName"></strong></div>
 <button id="cabinPack">我的背包</button></header>
 <div class="cabinAudio"><button id="lodgeTune" aria-label="音乐和音效" aria-expanded="false"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M9 17V6l11-2v11M9 10l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/></svg></button><div id="lodgeMix" hidden><button id="lodgeMusic"></button><button id="lodgeFX"></button><button id="roomPicture">画质</button><button id="roomSongs">选曲</button></div></div>
 <div class="cabinShort"><button id="cabinFocus"></button><button id="cabinPrize">成长礼物</button><button id="cabinIndex">小屋地图</button></div>
 ${card}
 <div id="cabinFlags"></div><div id="pathPin" hidden>✧</div>
 <div id="roomStick" role="group" aria-label="移动小企鹅"><b></b><span>✦</span></div>
 <div id="roomLens"><button id="roomCenter" aria-label="镜头回正" title="镜头回正">◎</button><button id="roomScale" title="镜头远近" aria-label="切换镜头远近">＋</button></div>
 <div id="cabinHint" role="status" hidden></div>
 <button id="roomAct" hidden><span aria-hidden="true">✧</span><div><strong></strong><small></small></div></button>
 <small class="cabinCredit">Copyright © 柱子AI · 2026</small>
</dialog>`;

// A compact navigation grid for these furnished rooms. Walk through an open aisle,
// including diagonals, without cutting the corner of a chair or the train track.
function route(map,x,z,goal){
  const gap=.152,cols=106,rows=94;
  const grid=(a,b)=>limit(Math.round((a+7.93)/gap),0,cols-1)+cols*limit(Math.round((b+6.12)/gap),0,rows-1);
  const node=i=>[i%cols*gap-7.93,Math.floor(i/cols)*gap-6.12];
  const clear=(a,b,c,d)=>{
    const n=Math.ceil(Math.hypot(c-a,d-b)/.091);
    for(let j=1;j<=n;j++)if(!map.walkable(a+(c-a)*j/n,b+(d-b)*j/n))return false;
    return true
  };
  if(clear(x,z,...goal))return [goal];
  const start=grid(x,z),queue=[start],prev=new Int16Array(cols*rows).fill(-1);
  prev[start]=start;let best=start,len=distance(x,z,goal);
  for(let n=0;n<queue.length;n++){
    const i=queue[n],[a,b]=i===start?[x,z]:node(i),s=distance(a,b,goal);
    if(s<len){best=i;len=s;if(s<.155)break}
    for(const d of [-1,1,-cols,cols]){
      const j=i+d;
      if(j<0||j>=prev.length||prev[j]>=0)continue;
      const [c,f]=node(j);
      if(Math.abs(c-a)>.32||!map.walkable(c,f)||!map.walkable((a+c)/2,(b+f)/2))continue;
      prev[j]=i;queue.push(j)
    }
  }
  const reversed=[];
  for(let i=best;i!==start;i=prev[i])reversed.push(node(i));
  const path=[];
  while(reversed.length){
    let k=0;while(k<reversed.length-1&&!clear(x,z,...reversed[k]))k++;
    [x,z]=reversed[k];path.push([x,z]);reversed.length=k
  }
  if(len<.32&&clear(x,z,...goal))path.push(goal);
  return path
}

export class LodgeWalk{
  constructor(doors){
    this.doors=doors;this.post=doors.post;this.bench=doors.bench;this.game=doors.game;
    document.body.insertAdjacentHTML('beforeend',markup);
    this.shell=$('lodge');this.pad=$('roomStick');this.active=false;this.mode='walk';
    this.guests=new HouseGuests(this,route);
    this.yaw=0;this.pitch=.156;this.stick=[0,0];this.keys=new Set();this.fingers=new Map();
    this.pilot=new TownPilot(this,{pad:this.pad,center:$('roomCenter')});
    this.camera=new T.PerspectiveCamera(42,1,.072,64);
    this.ray=new T.Raycaster();this.onFrame=t=>this.frame(t);
    this.guide=new Secrets(this);this.options();this.touch()
  }
  options(){
    this.shell.addEventListener('cancel',e=>{e.preventDefault();this.leave()});
    const sync=()=>{
      for(const [id,key,label] of [['lodgeMusic','music','音乐'],['lodgeFX','effects','音效']]){
        const active=$(key).getAttribute('aria-pressed')==='true';
        $(id).textContent=label+(active?'开':'关');$(id).setAttribute('aria-pressed',String(active));
      }
    };
    $('roomPicture').onclick=()=>picture.open();$('roomSongs').onclick=()=>$('recordCabinet').click();
    $('lodgeTune').onclick=()=>{sync();$('lodgeMix').hidden=!$('lodgeMix').hidden;$('lodgeTune').setAttribute('aria-expanded',String(!$('lodgeMix').hidden))};
    $('lodgeMusic').onclick=()=>{$('music').click();sync()};
    $('lodgeFX').onclick=()=>{$('effects').click();sync()};
    this.shell.addEventListener('pointerdown',e=>{if(!e.target.closest('.cabinAudio')){$('lodgeMix').hidden=true;$('lodgeTune').setAttribute('aria-expanded','false')}},true);
    $('lodgeLeave').onclick=()=>this.leave();
    $('roomScale').onclick=()=>{
      this.manualView=true;this.zoom=this.zoom===1?.68:this.zoom<1?1.75:1;
      $('roomScale').textContent=this.zoom===1?'＋':this.zoom<1?'−':'↺'
    };
    $('roomCenter').onclick=()=>{
      this.pilot.center();this.zoom=1;this.pitch=this.site?.187:.112;$('roomScale').textContent='＋'
    };
    $('cabinFocus').onclick=()=>this.site?this.go(this.set.hits.find(a=>a.id==='bench')):this.focus();
    $('cutFilm').onclick=()=>this.endFilm(true);
    $('cabinPrize').onclick=()=>pass.open();
    $('cabinIndex').onclick=()=>{this.release();this.doors.directory()};
    $('cabinPack').onclick=()=>{this.release();this.doors.bag()};
    $('roomAct').onclick=()=>{if(this.playing)endScene(this);else if(this.tour)this.endTour();else if(this.near)this.perform(this.near)};
    const b=document.createElement('button');b.id='enterLounge';b.textContent='小企鹅漫游  ›';
    document.getElementById('homePack').after(b);b.onclick=()=>this.returnInside()
  }
  returnInside(){
    const pose=this.beforeCloseup;this.beforeCloseup=null;
    this.open(null);
    if(pose&&this.active&&this.set.walkable(pose.x,pose.z)){
      Object.assign(this,pose);this.camX=pose.x;this.camZ=pose.z;this.pilot.snap();
      this.say('欢迎回来！　Welcome back!')
    }
  }
  home(){
    if(this.active)this.close();
    if(this.post.mode!=='home')this.post.exit();
    this.open(null)
  }
  open(site){
    const depot=globalThis.frostDepot;
    if(depot&&!depot.ready){
      this.pendingSite=site;
      if(this.waiting)return;
      this.waiting=true;this.game.release();
      const caption=document.getElementById('graphicsNote');caption.textContent='正在点亮小屋…';caption.hidden=false;
      depot.inside().then(()=>{this.waiting=false;caption.hidden=true;this.open(this.pendingSite)},()=>{
        this.waiting=false;delete this.post.stage.dataset.gate;caption.textContent='小屋还没连上电脑，请检查 Wi-Fi 后再点一次。';
        setTimeout(()=>caption.hidden=true,4600)
      });return
    }
    if(this.active)this.close();
    const bench=this.bench;
    if(!bench.ensureRenderer()){if(site?.arcade)this.doors.play(site);else if(site)bench.open(site);return}
    this.game.friends?.endGame();this.post.closeTalk();this.post.room.follow(false);this.game.release();
    this.site=site;this.tour=null;this.active=true;this.walking=false;this.clock=0;this.travelled=0;this.movedOnce=false;
    this.shell.dataset.home=String(!site);this.shell.dataset.room=String(site?.i??'home');
    clearTimeout(this.post.room.stroll);this.set=new LodgeSet(site,this.doors);this.paths=this.set;
    this.x=site?0:-.29;this.z=site?5.173:5.476;this.yaw=0;this.facing=Math.PI;this.pitch=site?.187:.112;this.zoom=1;
    const saved=this.views?.get(site?.i??-1);this.manualView=!!saved;if(saved)Object.assign(this,saved);
    this.pilot.reset();this.pilot.snap();this.path=[];this.goal=null;this.near=null;this.lookAt=null;this.sitting=false;
    this.clock=0;this.hintUntil=0;this.performanceScale=this.game.smooth?.82:1;this.strain=0;
    this.camX=this.x;this.camZ=this.z;this.overlap=0;this.lift=null;this.camDist=(site?6.354:7.328)*roomDolly(innerWidth/innerHeight);
    this.flags=this.set.hits.map(a=>{
      const button=document.createElement('button');button.type='button';button.className='cabinPin';
      button.setAttribute('aria-label',a.zh);button.title=a.zh;button.dataset.nearby=a.id;
      button.innerHTML='<i>✦</i><span>'+a.zh+'</span>';button.onclick=()=>this.go(a);
      $('cabinFlags').append(button);return {a,button}
    });
    $('cabinName').textContent=site?.zh||'星星的家';
    $('cabinEn').textContent=site?.en||'Home for Christmas';
    $('cabinFocus').textContent=site?.arcade?'去玩'+site.title+'  ›':site?'去工作台  ›':'照片与心愿';
    $('roomScale').textContent='＋';$('roomAct').hidden=true;
    this.game.release();this.post.sound.hush();this.post.sound.cue('window');
    if(!this.shell.open)this.shell.showModal();
    document.body.classList.add('isAtLodge');delete this.post.stage.dataset.gate;document.getElementById('graphicsNote').hidden=true;
    if(this.intro&&!site&&this.post.sound.music.phase==='playing'){
      this.shell.dataset.cinema='1';$('cutFilm').hidden=false;
      if(this.intro.grow)this.intro.bloom=growInRoom(this.set)
    }else this.intro=null;
    this.guests.open();this.resume();
    if(!pocket&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('roomWalkView').animate([{opacity:.24,transform:'scale(1.042)'},{opacity:1,transform:'scale(1)'}],{duration:536,easing:'cubic-bezier(.22,.71,.34,1)'})
    }
    this.guide.refresh();this.routebook?.inside();
    this.say(site?'试试「'+this.set.shop.effects[0].zh+'」　·　点彩蛋让企鹅带路':'左手走动，右手环顾。点地板或物件也能走过去。',4.81)
  }
  suspend(){
    if(!this.active)return;
    this.release();cancelAnimationFrame(this.raf);this.suspended=true
  }
  resume(){
    if(!this.active||this.bench.live)return;
    const b=this.bench;$('roomWalkView').append(b.canvas);
    if(pocket)borrow(b.canvas.parentNode,b.canvas);
    this.suspended=false;b.renderer.shadowMap.enabled=false;b.renderer.setClearColor(0x1c111a,1);
    this.set.knit();this.set.refreshWall?.();this.width=0;this.last=0;
    cancelAnimationFrame(this.raf);
    if(!pocket){bakeLight(this.set,b.renderer);this.frame(performance.now());return}
    // Only a live room may submit its shadow pass. A quick exit cancels both stages.
    const show=()=>{if(this.active&&!this.suspended)this.frame(performance.now())};
    if(this.set.shadowBuffer){this.raf=requestAnimationFrame(show);return}
    this.shell.dataset.arrival='1';
    this.raf=requestAnimationFrame(()=>{
      if(!this.active||this.suspended)return;
      this.resize();bakeLight(this.set,b.renderer);
      this.raf=requestAnimationFrame(show)
    })
  }
  refreshGoods(){
    if(!this.active||this.site)return;
    const before=this.set;this.set=new LodgeSet(null,this.doors);this.paths=this.set;
    for(const f of this.flags){
      const a=this.set.hits.find(o=>o.id===f.a.id);f.a=a;
      f.button.onclick=()=>this.go(a);
    }
    this.near=null;$('roomAct').hidden=true;this.goal=null;this.path=[];
    this.guests.open();before.dispose();bakeLight(this.set,this.bench.renderer)
  }
  release(){
    this.stick=[0,0];this.padId=null;this.fingers.clear();this.path=[];this.goal=null;this.keys.clear();
    this.pad.style.setProperty('--u','0px');this.pad.style.setProperty('--v','0px');
    this.pilot.unlock();this.pilot.reset();$('pathPin').hidden=true;
  }
  close(){
    if(!this.active)return;
    if(this.intro)this.endFilm(true);
    this.airTour=null;delete this.shell.dataset.launch;this.shell.style.removeProperty("--windowFlash");
    this.views??=new Map();
    if(this.manualView)this.views.set(this.site?.i??-1,{yaw:this.yaw,pitch:this.pitch,zoom:this.zoom});else this.views.delete(this.site?.i??-1);
    endScene(this,true);this.spotlight=null;this.endTour();this.active=false;this.release();cancelAnimationFrame(this.raf);
    $('cabinFlags').replaceChildren();$('cabinHint').hidden=true;this.flags=[];
    this.guests.close();this.set?.dispose();this.paths=this.set=null;this.bench.renderer.renderLists?.dispose();this.near=null;
    if(!this.bench.live){this.bench.shell.querySelector('.workWorld').prepend(this.bench.canvas);if(pocket){if(this.bench.view)this.bench.canvas.width=this.bench.canvas.height=1;giveBack()}}
    if(this.shell.open)this.shell.close();
    document.body.classList.remove('isAtLodge');
    this.post.sound.hush();this.post.last=performance.now();this.game.release();
  }
  leave(){
    this.close();if(this.post.mode!=='yard')this.post.yard();else{this.game.sync();this.post.sound.cue('window')}
  }
  focus(fn=null){
    this.release();this.set.events.tree=this.clock;
    if(fn)fn();else pass.open('tree')
  }
  takeOff(){
    if(this.airTour||this.site)return;
    this.beforeCloseup={x:this.x,z:this.z,yaw:this.yaw,facing:this.facing,pitch:this.pitch,zoom:this.zoom};
    const path=new T.CatmullRomCurve3([this.set.paper.position.clone(),...[ [5.82,2.31,-3.69],[4.69,3.04,-2.2],[3.85,3.68,-.25],[3.664,3.58,1.78],[3.21,3.27,2.711],[2.46,3.31,1.82],[2.326,3.513,.24],[2.08,3.31,-2.42],[.23,2.755,-5.81] ].map(a=>new T.Vector3(...a))]);
    const chase=new T.CatmullRomCurve3([this.camera.position.clone(),...[ [6.45,2.55,-1.05],[6.22,3.36,.39],[6.016,4.11,1.79],[5.26,4.203,3.56],[4.86,4.12,4.37],[3.17,3.952,4.19],[2.768,3.871,2.488],[2.427,3.532,-.18],[1.232,3.19,-3.72] ].map(a=>new T.Vector3(...a))]);
    this.airTour={age:0,path,chase};this.shell.dataset.launch='1';this.post.sound.cue('launch');
    this.say('折一架纸飞机，飞出雪窗。　Ready for takeoff!',4);
    this.post.sound.talk('Ready for takeoff! Let’s fly out of the window.')
  }
  followPlane(dt){
    const a=this.airTour,p=this.set.paper,cam=this.camera;
    const u=Math.min(1,(a.age+=dt)/5.45),t=u*u*(2-u);
    const at=a.path.getPoint(t),forward=a.path.getTangent(t);
    p.position.copy(at);p.lookAt(at.clone().add(forward));p.rotateZ(.27*Math.sin(9*t));p.scale.setScalar(1-.428*Math.min(1,6*t));
    cam.position.copy(a.chase.getPoint(t));cam.lookAt(at.clone().addScaledVector(forward,.096));cam.updateMatrixWorld();
    this.shell.style.setProperty('--windowFlash',String(limit((u-.911)/.078,0,1)));
    if(u<1){this.paint();return}
    this.close();this.post.launch(true)
  }
  say(msg,d=2.54){
    $('cabinHint').textContent=msg;$('cabinHint').hidden=false;this.hintUntil=this.clock+d
  }
  go(a){
    if(!a||!this.active||this.suspended)return;endScene(this,true);this.spotlight=null;this.endTour();
    if(this.sitting)this.stand();
    if(distance(this.x,this.z,a.stop)<=a.r&&(this.near===a||distance(this.x,this.z,a.stop)<.539)){this.perform(a);return}
    this.moveTo(a.stop,a)
  }
  moveTo(dest,a){
    this.path=route(this.paths,this.x,this.z,dest);this.goal=a;
    this.pilot.reset();this.pilot.look=null;
    if(!this.path.length){this.goal=null;return}
    this.target=this.path[this.path.length-1];this.hintUntil=0;
    this.post.sound.cue('paper')
  }
  stand(){
    if(!this.sitting)return;this.sitting=false;this.pilot.snap()
  }
  perform(a){
    if(!this.active||this.suspended)return;
    const id=a.id,r=this.set,t=this.clock;
    if(distance(this.x,this.z,a.stop)>a.r+.025){this.go(a);return}
    this.release();this.stand();
    if(id==='door'){this.leave();return}
    if(id!=='bench'&&id!=='shelf'&&id!=='tree'&&id!=='display')pass.discover((this.site?.i??'home')+'-'+id);
    if(a.trigger){
      this.facing=Math.atan2(a.at.x-this.x,a.at.z-this.z);this.pilot.look=null;
      r.events[id]=t;r.lastAction=id;
      this.game.motif(a.notes,.137,'bell');
      const message=a.trigger(t,this);
      const medal=this.guide.stamp(a);this.routebook?.refresh();
      this.spotlight=(this.tour||beginScene(this,a))?null:{a,start:t};
      this.say((medal?'★　'+this.site.zh+'集齐啦！　':'')+message,medal?5:3.88);return
    }
    if(id==='shelf'||id==='display'){
      this.facing=Math.atan2(a.at.x-this.x,a.at.z-this.z);
      this.doors.bag();return
    }
    if(id==='bench'){this.facing=Math.atan2(a.at.x-this.x,a.at.z-this.z);if(this.site?.arcade)this.doors.play(this.site);else this.bench.open(this.site);return}
    if(id==='tree'){this.routebook?.mark('home-tree');this.focus();return}
    if(id==='plane'){this.takeOff();return}
    this.facing=Math.atan2(a.at.x-this.x,a.at.z-this.z);
    const item=roomObjects.find(q=>q.id===id),p=this.post.room;
    if(!this.site&&item){p.mark(id);p.update();p.orchestra.play(id,item.notes,item.x)}
    else this.game.motif(id==='chest'?[67,71,74,79,86]:id==='special'?[72,76,79,81,84,81,79]:[69,76,81],.112,'bell');
    r.events[id]=t;
    if(!beginScene(this,a)&&['chest','clock','fire','window','soldier'].includes(id))this.spotlight={a,start:t};
    if(id==='train'){r.running=!r.running;p.orchestra.whistle(.17,true);this.say(r.running?'出发啦！　All aboard!':'到站啦。　Next stop, home!');return}
    if(id==='couch'){
      this.sitting=true;this.satAt=t;this.facing=this.site?-Math.PI/2:Math.PI/2;this.say('暖暖的沙发　·　移动就能站起来');return
    }
    if(id==='fire'){
      const sound=this.post.sound;
      if(sound.music.effectsOn){
        for(const [i,n] of [76,81,83,88,91].entries())sound.voice(n,1.59+.147*i,.92,'glass',-.31+.14*i,.064)
      }
    }
    if(id==='gram'){this.game.motif([76,76,76,76,76,76,76,79,72,74,76],.19,'bell')}
    this.say(({window:'又下雪了！　Let it snow!',chest:'小猫在箱子里躲猫猫！　Peekaboo!',bear:'给你一个大大的拥抱！',soldier:'听，小鼓手开演啦！',friend:'再来一次！　High five!',horse:'摇呀摇　·　Rock with me!',clock:'布谷，布谷！　Cuckoo!',cocoa:'给你一杯冒着热气的可可。',fire:'嘘，火里跳出了一只小鹿！　A little deer!',gram:'铃儿响叮当　·　Jingle Bells'})[id]||a.zh)
  }
  trainTour(car){
    this.tour={car,start:this.clock,length:car.way.total/3.42+1.1};
    this.shell.dataset.ride='yes'
  }
  endTour(){
    if(!this.tour)return;
    this.tour.car.target=2.05;this.tour=null;delete this.shell.dataset.ride;
    this.release();this.pilot.snap()
  }
  touch(){
    const pad=this.pad,view=$('roomWalkView');this.pilot.bindMouse(view);
    const move=e=>{
      const r=pad.getBoundingClientRect(),m=r.width*.33;
      let x=(e.clientX-r.left-r.width*.5)/m,z=(e.clientY-r.top-r.height*.5)/m;
      const d=Math.max(1,Math.hypot(x,z));x/=d;z/=d;
      this.stick=padVector(x,z);
      pad.style.setProperty('--u',m*x+'px');pad.style.setProperty('--v',m*z+'px')
    };
    pad.onpointerdown=e=>{
      if(this.padId!=null)return;e.preventDefault();pad.setPointerCapture(e.pointerId);
      this.endTour();this.padId=e.pointerId;this.path=[];this.goal=null;this.stand();move(e)
    };
    pad.onpointermove=e=>{if(this.padId===e.pointerId)move(e)};
    pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{
      if(this.padId!==e.pointerId)return;this.padId=null;this.stick=[0,0];
      pad.style.setProperty('--u','0px');pad.style.setProperty('--v','0px')
    };
    view.onpointerdown=e=>{
      if(![0,2].includes(e.button)||this.tour||document.pointerLockElement)return;e.preventDefault();view.setPointerCapture(e.pointerId);
      this.fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,length:e.button===2?10:0});
      if(this.fingers.size>1)for(const p of this.fingers.values())p.length=100
    };
    view.onpointermove=e=>{
      const p=this.fingers.get(e.pointerId);if(!p)return;
      const dx=e.clientX-p.x,dy=e.clientY-p.y;
      if(this.fingers.size>1){
        const q=[...this.fingers.values()].find(x=>x!==p);
        this.pilot.zoomBy(Math.max(8,Math.hypot(q.x-p.x,q.y-p.y))/Math.max(8,Math.hypot(q.x-e.clientX,q.y-e.clientY)))
      }else{
        p.length+=Math.hypot(dx,dy);
        if(p.length>5)this.pilot.drag(dx,dy,e.pointerType==='mouse')
      }
      p.x=e.clientX;p.y=e.clientY
    };
    view.onpointerup=e=>{
      const p=this.fingers.get(e.pointerId);this.fingers.delete(e.pointerId);
      if(p&&p.length<5)this.pick(e.clientX,e.clientY)
    };
    view.onlostpointercapture=view.onpointercancel=e=>this.fingers.delete(e.pointerId);
    view.onwheel=e=>this.pilot.wheel(e);
    window.addEventListener('keydown',e=>{
      if(!this.active||this.suspended||this.intro||this.airTour||this.blocked()||e.altKey||e.ctrlKey||e.metaKey)return;
      const k=e.key.toLowerCase();
      if(!['arrowleft','arrowright','arrowup','arrowdown','w','s','a','d','q','e','r','c','v','-','=',' ','enter'].includes(k))return;
      e.stopImmediatePropagation();e.preventDefault();
      if(this.tour){this.endTour();if(k==='enter'||k===' ')return}
      if(k==='enter'||k===' '){if(!e.repeat){if(this.playing)endScene(this);else if(this.near)this.perform(this.near)}return}
      if(k==='r'||k==='c'){$('roomCenter').click();return}
      if(k==='v'){if(!e.repeat)this.pilot.lock();return}
      if(k==='-'||k==='='){this.pilot.zoomBy(k==='-'?1.18:1/1.18);return}
      if(!['q','e'].includes(k)){this.path=[];this.goal=null;this.stand()}
      this.keys.add(k)
    },true);
    window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()),true);
    window.addEventListener('blur',()=>{if(this.active)this.release()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.active)this.release()})
  }
  blocked(){return !!document.querySelector('dialog[open]:not(#lodge)')}
  pick(x,y){
    const ray=this.ray;
    ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},this.camera);
    if(this.guests.hit(ray.ray))return;
    const candidates=[...this.set.hits.flatMap(q=>q.objects),this.set.floor];
    for(const hit of ray.intersectObjects(candidates,true)){
      let o=hit.object,spot=null,hidden=false,photo=null;
      if(o.isSprite||o.isPoints)continue;
      while(o){if(!o.visible)hidden=true;if(o.userData.spot)spot=o.userData.spot;if(o.userData.photo!=null)photo=o.userData.photo;o=o.parent}
      if(hidden||hit.distance<.39)continue;
      if(spot){
        if(photo!==null&&this.near?.id==='tree'){this.focus(()=>document.querySelectorAll('#ornaments .ornament')[photo]?.click());return}
        this.go(spot);return
      }
      if(hit.object===this.set.floor){
        this.stand();this.moveTo([limit(hit.point.x,-7.71,7.71),limit(hit.point.z,-5.85,7.84)],null);break
      }
    }
  }
  motion(dt){
    const held=k=>this.keys.has(k);
    const ox=this.x,oz=this.z,speed=3.85;
    const mx=this.stick[0]+(held('d')||held('arrowright'))-(held('a')||held('arrowleft'));
    const mz=this.stick[1]+(held('s')||held('arrowdown'))-(held('w')||held('arrowup'));
    if(this.playing&&(this.path.length||Math.hypot(mx,mz)>.106))endScene(this,true);
    if(this.path.length){
      let step=speed*dt;
      while(step>0&&this.path.length){
        const aim=this.path[0],d=distance(this.x,this.z,aim);
        if(d<=step){[this.x,this.z]=this.path.shift();step-=d}
        else {this.x+=(aim[0]-this.x)*step/d;this.z+=(aim[1]-this.z)*step/d;step=0}
      }
    }else this.pilot.steer(mx,mz,speed,dt);
    const moved=Math.hypot(this.x-ox,this.z-oz);
    this.travelled+=moved;
    if(moved>.001){
      this.facing+=spin(this.facing,Math.atan2(this.x-ox,this.z-oz))*(1-Math.exp(-17*dt));
      if(!this.movedOnce&&this.travelled>1.27){this.movedOnce=true;this.hintUntil=0}
    }
    if(!this.path.length&&this.goal){
      const a=this.goal;this.goal=null;
      if(distance(this.x,this.z,a.stop)<=a.r+.01)this.perform(a);
      else this.say('换个方向靠近看看。');
      if(!this.active||this.suspended)return
    }
    if(held('q')||held('e'))this.pilot.orbit((held('q')-held('e'))*dt*2.4,0);
    if(this.sitting&&this.clock-this.satAt>(this.guests.f?16:6))this.stand();
    const sit=this.sitting;
    let x=this.x,z=this.z,y=.018,face=this.facing;
    if(sit){
      x=this.site?-6.723:6.873;z=this.site?3.051:4.08;y=.858;face=this.site?Math.PI/2:-Math.PI/2
    }
    this.pilot.follow(dt,this.fingers.size>0||held('q')||held('e'));
    const s=this.set,p=s.pip;
    if(this.playing)p.root.rotation.set(0,face,0);
    animatePip(p,x,z,y,face,this.travelled*4.187,Math.min(1,moved/dt),false,true,this.clock,moved/dt);
    p.shadow.visible=!sit;
    if(sit)for(const foot of p.feet){foot.position.z=.242;foot.rotation.x=-.42}
    this.camX=ease(this.camX,x,16,dt);this.camZ=ease(this.camZ,z,16,dt);
    const c=this.camera;
    const pitch=this.pilot.elevation??this.pitch,d=(sit?3.43:this.site?6.354:7.328)*this.zoom*roomDolly(c.aspect);
    this.camDist=ease(this.camDist,d,7.9,dt);
    const yaw=this.pilot.filtered??this.yaw,sn=Math.sin(yaw),cs=Math.cos(yaw);
    const base=this.camDist*Math.cos(pitch);
    // Frame a traveller near a side wall on the outside third. Slide the lens
    // sideways, keeping the user's angle and boom length even by the curtains.
    const edge=limit((Math.abs(this.camX)-4.45)/2.29,0,1);
    const easeEdge=edge*edge*(3-2*edge);
    const shift=-Math.sign(this.camX)*easeEdge*cs*Math.min(1.27,base*c.aspect*.136);
    const span=base,angle=pitch;
    const high=(sit?2.33:this.site?2.381:2.737)+(this.zoom-1)*1.56;
    this.lift=ease(this.lift??high,high,9,dt);
    const eyeY=Math.max(.72,this.lift+this.camDist*Math.sin(pitch));
    c.position.set(this.camX+sn*span+cs*shift,this.manualView?Math.max(.91,this.lift+span*Math.tan(pitch)):eyeY,this.camZ+cs*span-sn*shift);
    c.rotation.set(-angle,yaw,0,'YXZ');
    // Raise the composition to see an effect above the penguin. Panning or
    // walking takes back control immediately, without changing the stick axes.
    const hero=this.spotlight;
    if(hero&&(this.fingers.size||this.path.length||this.keys.size||this.padId!=null||moved>.011&&this.clock-hero.start>.01))hero.out??=this.clock;
    if(hero){
      const u=this.clock-hero.start,fall=hero.out==null?(7.5-u)/1.15:1-(this.clock-hero.out)*4;
      const q=limit(Math.min(u/.748,fall),0,1),h=q*q*(3-2*q);
      const rise=limit((hero.a.at.y-2.051)*.047+.019,.013,.093);
      c.rotation.x+=h*rise*(this.site?.616:1);
      c.position.y+=h*(this.site?.069:.124);
      // Keep the feet clear of subtitles when a high prop moves.
      if(this.site)c.translateZ(1.36*h*rise/.093);
      const detail={chest:[-7.724,2.525,2.792],clock:[3.28,4.583,-2.169],soldier:[-1.548,4.835,-.269],fire:[-3.543,1.996,.21],window:[1.895,3.49,.338]}[hero.a.id];
      if(detail&&!this.site){
        const initial=c.quaternion.clone(),at=hero.a.at.clone();
        if(hero.a.id==='clock')at.y+=.138;
        c.position.lerp(frameSubject(new T.Vector3(...detail),at,c.aspect),h);c.lookAt(at);c.quaternion.copy(initial.slerp(c.quaternion,h))
      }
      if(fall<=0)this.spotlight=null
    }
    c.updateMatrixWorld();s.update(this.clock,c,x,z,dt);sceneFrame(this);
    if(hero&&!this.site&&this.clock-hero.start>.4){s.sight(c,hero.a.at,true);hero.a.objects.forEach(o=>{for(let q=o;q&&q!==s.scene;q=q.parent)q.visible=true})}
    if(this.tour){
      const u=this.clock-this.tour.start,{car,length}=this.tour;
      const p=car.way.point(car.d-1.65),h=car.way.point(car.d-1.921);
      const blend=limit(Math.min(u/.76,(length-u)/.794),0,1);
      const f=blend*blend*(3-2*blend);
      const eye=new T.Vector3(h.x-3.68*Math.sin(h.a)-1.68*Math.cos(h.a),Math.min(6.42,h.y+1.91),h.z+3.68*Math.cos(h.a)-1.68*Math.sin(h.a));
      const look=new T.Vector3(p.x,p.y+.615,p.z);
      const quat=c.quaternion.clone();c.position.lerp(frameSubject(eye,look,c.aspect),f);c.lookAt(look);
      c.quaternion.copy(quat.slerp(c.quaternion,f));c.updateMatrixWorld();
      if(f>.38)s.sight(c,look,true);
      if(u>=length)this.endTour()
    }
  }
  hud(){
    const w=this.width,h=this.height,c=this.camera,areas=[],list=this.flags;
    let nearest=null,best=10,count=0;
    for(const q of list){
      const a=q.a;
      q.d=distance(this.x,this.z,a.stop);
      if(q.d<=a.r&&q.d<best){nearest=a;best=q.d}
      q.rank=q.d-((a.id==='bench'||a.id==='tree')?5:0);
      q.show=false;
    }
    const act=$('roomAct');
    if(this.playing){
      const [zh,en]=({hug:['松开小熊','Let go'],cup:['喝好啦','All done'],dance:['休息一下','Take a break']})[this.playing.kind]||['从木马上下来','Hop off'];
      act.hidden=false;act.querySelector('strong').textContent=zh;act.querySelector('small').textContent=en;
      for(const q of list)q.button.hidden=true;return
    }
    if(this.tour){
      act.hidden=false;act.querySelector('strong').textContent='回到企鹅身边';act.querySelector('small').textContent='End the ride';
      for(const q of list)q.button.hidden=true;return
    }
    if(act.querySelector('small').textContent==='End the ride'){this.near=null;act.hidden=true}
    if(this.sitting||this.path.length)nearest=null;
    if(this.near!==nearest||nearest&&act.querySelector("strong").textContent!==nearest.zh){
      this.near=nearest;act.hidden=!nearest;
      if(nearest){
        act.querySelector('strong').textContent=nearest.zh;
        act.querySelector('small').textContent=nearest.en;
      }
    }
    list.sort((a,b)=>a.rank-b.rank);
    const v=this.vp||(this.vp=new T.Vector3());
    for(const q of list){
      const a=q.a,button=q.button;
      if(this.spotlight&&a===this.spotlight.a||this.sitting||count>=5||q.d>10.7||a.id==='door'&&!this.set.walls[3].visible)continue;
      if(a.objects.length&&!a.objects.some(obj=>{while(obj){if(!obj.visible)return false;obj=obj.parent}return true}))continue;
      v.copy(a.at).project(c);
      const x=(v.x+1)*w*.5,y=(1-v.y)*h*.5;
      if(x<159&&y<202||v.z<0||v.z>1||y<82||y>h-83||x<32||x>w-35||(x>w-150&&y<202)||(x<226&&y>h-199)||areas.some(([u,v])=>Math.abs(x-u)<77&&Math.abs(y-v)<59))continue;
      if(!this.site&&a.id!=='tree'&&a.id!=='train'){
        const dx=c.position.x-a.at.x,dz=c.position.z-a.at.z;
        const t=limit(-(dx*a.at.x+dz*a.at.z)/(dx*dx+dz*dz),0,1);
        if(Math.hypot(a.at.x+dx*t,a.at.z+dz*t)<2.24)continue
      }
      if(a.id==='train')button.querySelector('span').textContent=a.zh;
      const title=(a.id==='bench'&&!this.site||this.site&&this.set.shop.effects[0]===a&&!this.movedOnce||a===nearest||a===this.goal)&&x>93&&x<w-97;
      q.show=true;button.classList.toggle('inRange',a===nearest);
      button.classList.toggle('showTitle',title);
      button.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-50%)';
      areas.push([x,y]);count++
    }
    for(const q of list)if(q.button.hidden===q.show)q.button.hidden=!q.show;
    const pin=$('pathPin');pin.hidden=true;
    if(this.path.length&&this.target){
      v.set(this.target[0],.145,this.target[1]).project(c);
      if(v.z>0&&v.z<1){pin.hidden=false;pin.style.left=(v.x+1)*50+'%';pin.style.top=(1-v.y)*50+'%'}
    }
    if(this.clock>=this.hintUntil)$('cabinHint').hidden=true
  }
  resize(){
    const b=this.bench,w=this.width=innerWidth,h=this.height=innerHeight;
    if(pocket)sizeFrame(b.renderer,w,h,Math.min(devicePixelRatio||1,this.game.sharp?1.6:1.24)*this.performanceScale,this.game.sharp?1700:1408);else{b.renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio||1,this.set.tablet?1:(this.game.cinema?2:this.game.sharp?1.79:1.35)),this.set.tablet&&!this.game.sharp?1.6:2,(this.set.tablet?(this.game.sharp?2096:1840):this.game.cinema?4096:this.game.sharp?3584:2740)/Math.max(w,h))*this.performanceScale);
    b.renderer.setSize(w,h,false)}
    if(b.view&&(b.canvas.width!==b.surface.width||b.canvas.height!==b.surface.height)){b.canvas.width=b.surface.width;b.canvas.height=b.surface.height}
    setLens(this.camera,w/h)
  }
  endFilm(skip){
    if(!this.intro)return;
    const movie=this.post.sound.music;
    if(skip)movie.skip();
    this.intro.bloom?.(1);this.intro=null;
    this.set.tree.visible=true;this.set.pip.root.visible=true;
    delete this.shell.dataset.cinema;
    $('cutFilm').hidden=$('homeDedication').hidden=true;
    this.shell.style.removeProperty('--entryGlow');
    this.say('欢迎回家。　Welcome home!',3.4);this.release();this.pilot.snap()
  }
  direct(){
    const music=this.post.sound.music,t=music.time();
    if(music.phase!=='playing'||t>=56){this.endFilm(false);return}
    const smooth=u=>{u=limit(u,0,1);return u*u*(3-2*u)};
    const u=smooth((t-39.69)/14.81),q=limit((t-41.74)/11.83,0,.999);
    const cam=this.camera,set=this.set;
    this.intro.bloom?.(q);
    const w=smooth((t-51.2)/4.73);
    const eye=cam.position.clone(),rot=cam.quaternion.clone();
    if(!this.post.reduced){
      cam.position.set(3.07*Math.cos(4.63*u),1.481+2.615*u,7.707+4.334*u);
      cam.lookAt(0,1.242+2.053*u,-.199);
      cam.position.lerp(eye,w);cam.quaternion.slerp(rot,w);cam.updateMatrixWorld();
      set.sight(cam,new T.Vector3(0,2.84,-.19));set.tree.visible=true
    }
    this.shell.style.setProperty('--entryGlow',String(1-smooth((t-39.72)/1.22)));
    const dedication=$('homeDedication');dedication.hidden=t<52.84;dedication.style.opacity=String(smooth((t-52.84)/1.38)*(1-smooth((t-55.28)/.72)))
  }
  paint(){
    const b=this.bench;
    showRoom(this.set,b.renderer,this.camera,this.performanceScale);
    if(b.view)b.view.drawImage(b.surface,0,0);if(this.shell.dataset.arrival)delete this.shell.dataset.arrival
  }
  frame(now){
    if(!this.active||this.suspended)return;
    this.raf=requestAnimationFrame(this.onFrame);
    if(this.routebook?.d?.open||this.blocked()||document.hidden){this.last=0;return}
    const elapsed=this.last?(now-this.last)*.001:1/60;
    if(this.set.tablet&&this.last&&elapsed<.0134)return;
    const dt=limit(elapsed,.001,.077);this.last=now;this.clock+=dt;
    if(!this.game.sharp&&this.clock>1.5&&elapsed<.55){
      this.strain=limit(this.strain+(elapsed>.039?1:elapsed<.026?-.54:-.15),-270,72);
      const p=this.performanceScale;
      if(this.strain>58&&p>.721)this.performanceScale=Math.max(.72,p-.14);
      if(this.strain<-228&&p<.979)this.performanceScale=Math.min(1,p+.14);
      if(p!==this.performanceScale){this.width=0;this.strain=0}
    }
    if(innerWidth!==this.width||innerHeight!==this.height)this.resize();
    if(this.airTour)return this.followPlane(dt);
    this.motion(dt);
    if(!this.active||this.suspended)return;
    if(this.airTour)return this.followPlane(dt);
    this.guests.tick(dt);
    if(this.intro){this.direct();this.paint();return}
    this.hud();
    this.paint()
  }
}
