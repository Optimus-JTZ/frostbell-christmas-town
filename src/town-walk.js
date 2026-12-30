import {pass} from './north-pass.js';
import {NightFlight} from './night-flight.js';
import {picture} from './winter-options.js';
import {StreetFriends} from './street-friends.js';
import {riding} from './cuddle.js';
import {padVector,TownPilot} from './town-pilot.js';
import * as T from './three.module.min.js';
import {sites,all,clamp,dist,Paths,ground,mapArt} from './town-map.js';
import {Doors} from './open-doors.js';
import {PostRoute} from './town-post.js';
import {readLocal,writeLocal} from './keepsake-shelf.js';
import {tau,rand,v} from './town-kit.js';

const $=id=>document.getElementById(id),key='frostbell-stars-v1';
const xy=a=>[a.anchor[0],a.anchor[2]];
const damp=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const label=(b,a,en)=>{if(b.dataset.lbl!==a){b.dataset.lbl=a;b.innerHTML=a+'<small lang="en">'+en+'</small>'}};
const notes=[60,62,64,65,67,69,71,72];
const menu=`
<div id="townHUD" hidden>
  <button id="townAtlas" title="小镇地图 · Map (M)" aria-label="打开小镇地图"><canvas width="300" height="300" aria-hidden="true"></canvas><i>N</i><strong>地图 <span id="townCount">✦ 0/7</span></strong></button>
  <div id="townPad" aria-label="拖动摇杆移动"><i></i><b></b></div>
  <button id="townCenter" title="回到身后视角 · Center (C)" aria-label="回正视角"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5M9 14l3-6 3 6-3-1Z"/></svg>回正</button>
  <div id="townTicker" hidden role="status"></div>
  <div id="townNav" hidden><span></span><button aria-label="停止带路">×</button></div>
  <button id="townAction" hidden></button>
  <div id="townRideBar" hidden><button id="townBell"></button><button id="townSpeed"></button><button id="trainView" hidden></button><button id="townOff"></button></div>
  <div id="townKeys" hidden></div><div id="organGame" hidden><button id="repeatTune">旋律接龙</button><span></span></div>
</div>`;
const book=`<dialog id="townBook" aria-labelledby="townHeading">
<button class="dismiss" id="townClose" aria-label="关闭地图">×</button>
<div class="townPage">
  <div class="townChart">
    <div><p>F R O S T B E L L　 ·　 2 0 2 6</p><h2 id="townHeading">霜铃圣诞镇</h2></div>
    <canvas width="1024" height="864" aria-label="小镇地图，点数字前往"></canvas>
    <div class="townCaption"><span>▲　你在这里</span> <span>●　环镇列车</span> <span>✦　已收集</span></div>
    <div class="snowOptions">
      <div id="snowReading"><span>刚才的漫游</span><b id="snowRate">— FPS</b></div>
      <div role="group" aria-label="漫游画质">
        <button type="button" id="autoSnow" aria-pressed="true">自动<small>Auto</small></button>
        <button type="button" id="clearSnow" aria-pressed="false">高清<small>Sharp</small></button>
        <button type="button" id="easySnow" aria-pressed="false">流畅<small>Smooth</small></button>
      </div>
    </div>
  </div>
  <div class="townIndex">
    <div id="townTabs"><button id="townRoute" aria-pressed="true">带我走过去</button><button id="townJump" aria-pressed="false">星光直达</button></div>
    <h3>街角奇遇 <small>STREET FRIENDS</small></h3>
    <div id="townFriends"></div>
    <h3>寻找七颗星 <span id="townScore"></span></h3>
    <div id="townSites"></div>
    <h3>雪院老街 <small>OLD TOWN</small></h3>
    <div id="townOld"></div>
    <p>珊瑚红是街头彩蛋。点地名出发，走近再按右下角动作。</p>
  </div>
</div>
</dialog>`;
export class TownWalk{
  constructor(post){
    this.post=post;this.active=false;this.x=-.68;this.z=17.867;this.yaw=-.109;this.facing=Math.PI-.109;
    this.range=10.35;this.pitch=.169;this.path=[];this.ride=null;this.mode='walk';this.sled=false;
    this.keys=new Set();this.fingers=new Map();this.stick=[0,0];this.flash=[];this.delays=[];
    this.stamps=sites.map(s=>s.id).filter(id=>readLocal(key,[])?.includes?.(id));
    this.stage=post.stage;this.stage.insertAdjacentHTML('beforeend',menu);document.body.insertAdjacentHTML('beforeend',book);
    $('exploreBar').insertAdjacentHTML('afterbegin','<button id="townRide">雪橇<small>Sled</small></button>');
    this.pins=all.map((s,i)=>{
      if(s.old!=null||s.id==="home")return null;
      const b=document.createElement('button');b.className='townPin';b.hidden=true;
      b.innerHTML='<i>✦</i><span>'+s.zh+'</span>';b.dataset.site=s.id;b.setAttribute('aria-label',s.zh+' '+s.en);
      b.onclick=()=>this.near===s?this.act(s):this.go(s);$('yardHits').append(b);return b
    });
    this.entries=all.map((s,i)=>{
      const b=document.createElement('button');b.innerHTML='<i>'+(i===14?'⌂':i+1)+'</i><span>'+s.zh+'<small>'+s.en+'</small></span>';
      (s.lane?$('townFriends'):i<7?$('townSites'):$('townOld')).append(b);b.onclick=()=>{$('townBook').close();this.go(s,this.jump)};return b
    });
    $('townSites').insertAdjacentHTML('beforeend','<button id="postGame" title="帮企鹅送六封贺卡 · Deliver six cards"></button>');
    $('postGame').onclick=()=>{$('townBook').close();this.postRoute.begin()};
    picture.walk=this;this.smooth=picture.level===0;this.sharp=picture.level>=2;this.cinema=picture.level===3;
    this.frames=new Float64Array(512);this.head=0;this.size=0;
    $('autoSnow').onclick=()=>this.renderChoice(false);
    $('clearSnow').onclick=()=>this.renderChoice(false,true,true);
    $('easySnow').onclick=()=>this.renderChoice(true);
    this.mini=$('townAtlas').querySelector('canvas');this.chart=$('townBook').querySelector('canvas');
    this.chart.onclick=e=>{
      const r=this.chart.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*119-59.5,z=((e.clientY-r.top)/r.height-.5)*100.40625-9.5;
      const near=all.map(s=>[s,dist(x,z,...xy(s))]).sort((a,b)=>a[1]-b[1])[0];
      $('townBook').close();this.go(near[1]<1.73?near[0]:this.doors.map(x,z)||{stop:[x,z]},this.jump)
    };
    $('townAtlas').onclick=()=>this.atlas();$('townClose').onclick=()=>$('townBook').close();
    $('townBook').addEventListener('click',e=>{if(e.target===$('townBook'))$('townBook').close()});
    $('townRoute').onclick=$('townJump').onclick=e=>{
      this.jump=e.currentTarget.id==='townJump';
      $('townRoute').setAttribute('aria-pressed',String(!this.jump));$('townJump').setAttribute('aria-pressed',String(this.jump))
    };
    $('townAction').onclick=()=>this.act(this.near);
    $('townRide').onclick=()=>this.toggle();$('yardWide').onclick=()=>this.overview();
    $('townNav').querySelector('button').onclick=()=>{if(this.routebook){this.routebook.pending=null;this.routebook.stop=null}this.cancel()};
    $('repeatTune').onclick=()=>this.listenTogether();$('townBell').onclick=()=>this.chime();$('townSpeed').onclick=()=>this.speed();
    $('trainView').onclick=()=>{
      if(this.ride!=='rail')return;
      this.railLens=(this.railLens+1)%3;this.spin=0;
      this.railFrom={eye:this.world.camera.position.clone(),look:this.world.target.clone(),start:this.time};
      this.sync();this.post.sound.cue('view')
    };$('townOff').onclick=()=>this.off();
    for(const [i,n] of ['C','D','E','F','G','A','B','C′'].entries()){
      const b=document.createElement('button');b.textContent=n;b.onclick=()=>this.pressPipe(i);$('townKeys').append(b)
    }
    this.doors=new Doors(this);this.pilot=new TownPilot(this);this.night=new NightFlight(this);this.controls()
  }
  enter(world,slot){
    if(!world.town){this.world=world;$('townRide').hidden=true;this.post.notify('当前浏览器未开启 WebGL，保留雪院导览模式。');return}
    this.world=world;this.land=world.town;world.explorer=this;
    this.renderChoice(picture.level===0,false,picture.level>=2,picture.level===3,true);this.size=0;
    if(!this.paths){this.paths=new Paths(this.land);this.doors.mount();this.land.makeTokens(sites);this.postRoute=new PostRoute(this);this.friends=new StreetFriends(this)}
    this.active=true;pass.refresh();this.routebook?.refresh();this.night.mount();this.ride=null;this.mode=Number.isInteger(slot)?'detail':'walk';this.marker=null;
    this.time=this.post.clock;this.hop=true;
    if(this.mode==='walk'){if(!this.manualView)this.yaw=this.facing+Math.PI;this.pilot.snap()}this.chase=0;this.lastMap=-5;this.land.balloon.returnTrip=null;this.land.balloon.envelope.position.set(-22,.08,-13.2);
    this.stage.dataset.town='walk';$('townHUD').hidden=false;this.land.marks.visible=true;
    this.cancel();this.score();this.sync();
    if(!this.toured){this.toured=true;this.say('左手走路　·　右手环视，双指缩放',5);$('townTicker').classList.add('firstTip')}
  }
  leave(){
    if(!this.active)return;
    this.night.leave();this.friends?.endGame();this.friends?.hide();this.postRoute.hide();this.active=false;this.release();this.cancel();this.off(true);this.flash=[];this.delays=[];
    this.friends.root.visible=false;this.land.pip.root.visible=this.land.marks.visible=false;if(this.trail)this.trail.visible=false;this.world.explorer=null;
    delete this.stage.dataset.town;$('townHUD').hidden=true;$('townTicker').hidden=true;
    $('yardLegend').hidden=$('exploreBar').hidden=true;this.pins.forEach(p=>{if(p)p.hidden=true})
  }
  score(){
    $('townCount').textContent='✦ '+this.stamps.length+'/7';$('townScore').textContent=this.stamps.length+' / 7';
    this.entries.forEach((b,i)=>b.classList.toggle('visited',this.stamps.includes(all[i].id)||!!this.post.visits[all[i].id]))
  }
  say(txt,seconds=2.5){
    $('townTicker').classList.remove('firstTip');$('townTicker').hidden=false;$('townTicker').textContent=txt;this.until=this.time+seconds
  }
  renderChoice(light,save=true,sharp=false,cinema=false,fromMenu=false){
    if(!fromMenu){picture.preset(light?0:cinema?3:sharp?2:1);return picture.save()}
    this.cinema=cinema;
    if(save)writeLocal("frostbell-sharp-v1",sharp);
    this.sharp=sharp;
    $("clearSnow").setAttribute("aria-pressed",String(sharp&&!cinema));
    this.smooth=light;
    if(save)writeLocal('frostbell-smooth-v1',light);
    $('autoSnow').setAttribute('aria-pressed',String(!light&&!sharp));
    $('easySnow').setAttribute('aria-pressed',String(light));
    if(!this.world)return;
    if(!!this.world.smooth!==light||!!this.world.sharp!==sharp||this.world.cinema!==cinema){
      this.world.cinema=cinema;
      this.world.sharp=sharp;this.world.extent=0;
      const w=this.world;w.smooth=light;w.worldScale=light?.8:1;
      w.w=0;w.pressure=0;w.averageStep=.031;w.ramp=0;
    }
  }
  readSpeed(){
    // The last two seconds of completed outdoor frames before opening the map.
    // Idle time in menus, interiors and background tabs does not count.
    let n=0,dt=0;
    const end=this.frames[(this.head-1)&511];
    for(let j=1;j<this.size;j++){
      const delta=end-this.frames[(this.head-1-j)&511];
      if(delta>2200||delta-dt>500)break;
      dt=delta;n=j;
    }
    return dt>=546?Math.round(n*1000/dt)+' FPS':'— FPS'
  }
  atlas(){
    if(!this.active)return;
    $('snowRate').textContent=this.readSpeed();this.size=0;
    this.release();this.score();this.postRoute.updateBook();mapArt(this,this.chart);
    if(!$('townBook').open)$('townBook').showModal()
  }
  overview(){
    if(!this.active){this.world?.overview();this.post.closeTalk();return}
    this.returnView=this.mode==='high';this.release();const wide=this.mode!=='walk';this.post.closeTalk();this.mode=wide?'walk':'high';
    if(this.mode==='high'){this.beforeYaw=this.yaw;this.yaw=0;this.say('点一处雪地，小企鹅就会走过去　·　Tap to walk')}
    else if(this.beforeYaw!=null){this.yaw=this.beforeYaw;this.pilot.snap();this.horizon={eye:this.world.camera.position.clone(),look:this.world.target.clone()}}
    this.sync();this.post.sound.cue('view')
  }
  toggle(){
    if(!this.active||this.ride)return;
    this.post.closeTalk();if(this.mode==='detail')this.mode='walk';
    this.sled=!this.sled;label($('townRide'),this.sled?'步行':'雪橇',this.sled?'Walk':'Sled');
    this.post.sound.cue(this.sled?'launch':'land');this.say(this.sled?'雪橇加速出发！　Let’s go!':'慢慢散步　·　Take a stroll',1.45);this.sync()
  }
  sync(){
    if(!this.active)return;
    const riding=!!this.ride,detail=this.mode==='detail',talk=this.post.stop!=null;
    $('townRideBar').hidden=!riding;$('townKeys').hidden=$('organGame').hidden=this.ride!=='tune';
    $('townCenter').hidden=riding||detail||talk;
    $('townPad').hidden=(riding&&this.ride!=='balloon')||detail;$('townAtlas').hidden=riding||talk;$('exploreBar').hidden=riding||talk;
    $('yardLegend').hidden=riding||talk||detail;$('townAction').hidden=true;
    label($('yardWide'),this.mode==='walk'?'俯瞰':'漫游',this.mode==='walk'?'Panorama':'Explore');
    this.stage.dataset.town=riding?'ride':this.mode;
    if(riding||detail)$('parcelPin').hidden=true;
    if(riding){
      const [a,b,c,d,e,f]={
        rail:['鸣笛','Whistle',this.land.train.fast?'慢行':'加速',this.land.train.fast?'Slower':'Faster','在这里下车','Hop off'],
        balloon:['放烟花','Fireworks','换视角','View','降落','Land'],
        carol:['挥手摇铃','Wave & ring','换视角','View','下来','Hop off'],
        tune:['演奏','Jingle Bells','换一首','Next song','离开','Leave']
      }[this.ride];
      $('trainView').hidden=this.ride!=='rail';
      if(this.ride==='rail')label($('trainView'),...[['看全车','Scenic'],['当司机','Driver'],['回车厢','Friends']][this.railLens||0]);
      label($('townBell'),a,b);label($('townSpeed'),c,d);label($('townOff'),e,f);
    }
  }
  release(){
    this.pilot?.unlock();this.pilot?.reset();this.keys.clear();this.fingers.clear();this.stick=[0,0];this.pointer=null;
    $('townPad').firstElementChild.style.transform=''
  }
  controls(){
    const field=$('yardHits'),pad=$('townPad');this.pilot.bindMouse(field);
    const joy=e=>{
      const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.32),y=(e.clientY-r.top-r.height/2)/(r.height*.32),n=Math.max(1,Math.hypot(x,y));
      this.stick=padVector(x,y);pad.firstElementChild.style.transform='translate('+x/n*r.width*.32+'px,'+y/n*r.height*.32+'px)'
    };
    pad.onpointerdown=e=>{if(!this.active||this.pointer!=null||e.button>0)return;e.preventDefault();pad.setPointerCapture(e.pointerId);this.pointer=e.pointerId;joy(e)};
    pad.onpointermove=e=>{if(this.pointer===e.pointerId)joy(e)};
    pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(this.pointer===e.pointerId){this.stick=[0,0];this.pointer=null;pad.firstElementChild.style.transform=''}};
    const gap=()=>{const [a,b]=this.fingers.values();return dist(a.x,a.y,b.x,b.y)};
    field.addEventListener('pointerdown',e=>{
      if(!this.active||e.target!==field||this.mode==='detail'||document.pointerLockElement||![0,2].includes(e.button))return;
      field.setPointerCapture(e.pointerId);this.fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,sum:e.button===2?8:0});
      if(this.fingers.size>1){this.gap=gap();for(const a of this.fingers.values())a.sum=20}
    });
    field.addEventListener('pointermove',e=>{
      const p=this.fingers.get(e.pointerId);if(!p)return;
      const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.sum+=Math.hypot(dx,dy);
      if(this.fingers.size>1){
        const g=gap();this.pilot.zoomBy(Math.max(5,this.gap)/Math.max(g,5));this.gap=g;return
      }
      if(p.sum<5)return;
      if(this.ride){const limit=this.ride==='rail'?1.05:this.ride==='carol'?.39:Infinity;this.spin=clamp(this.spin-dx*.008,-limit,limit)}
      else this.pilot.drag(dx,dy,e.pointerType==='mouse')
    });
    field.addEventListener('pointerup',e=>{
      const p=this.fingers.get(e.pointerId);this.fingers.delete(e.pointerId);
      if(!p||p.sum>=5||this.ride||this.pointer!=null)return;
      this.tap(e.clientX,e.clientY)
    });
    field.addEventListener('pointercancel',e=>this.fingers.delete(e.pointerId));
    field.addEventListener('lostpointercapture',e=>this.fingers.delete(e.pointerId));
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.release()});
    field.addEventListener('wheel',e=>{if(this.active){if(this.night.focus)this.night.finish();this.pilot.wheel(e)}},{passive:false});
    window.addEventListener('keydown',e=>{
      if(!this.active||e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
      const k=e.key.toLowerCase();
      if(['a','d','s','w','q','e','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){e.preventDefault();this.keys.add(k)}
      if(e.repeat)return;
      if(k==='enter'&&this.doors.near&&!this.ride){e.preventDefault();this.doors.open(this.doors.near);return}
      if(k==='escape'){
        if(this.night.focus)this.night.finish();else if(this.ride)this.off();else if(this.mode==='detail'){this.post.closeTalk();this.mode='walk';this.sync()}else if(this.mode==='high')this.overview();else this.cancel()
      }else if(k==='m')this.atlas();
      else if(k==='c')this.pilot.center();
      else if(k==='v')this.pilot.lock();
      else if(k==='-'||k==='=')this.pilot.zoomBy(k==='-'?1.18:1/1.18);
      else if(k==='f')this.ride?this.chime():this.act(this.near);
      else if(k==='r')this.toggle();
      else if(this.ride==='tune'&&/^[1-8]$/.test(k))this.pressPipe(+k-1)
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur',()=>this.release())
  }
  tap(x,y){
    const r=$('yardHits').getBoundingClientRect();
    const world=this.world,dir=v((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2,.5).unproject(world.camera).sub(world.camera.position).normalize();
    const eye=world.camera.position;
    if(this.night.tap(x-r.left,y-r.top)||this.friends?.tap(x-r.left,y-r.top)||this.doors.tap(eye,dir))return;
    if(dir.y>-.035)return;
    const spot=eye.clone().addScaledVector(dir,-eye.y/dir.y);
    for(const s of all){
      const [a,,b]=s.anchor,p=world.project(a,0,b),q=world.project(a,s.anchor[1]+.87,b);
      const width=clamp(Math.abs(q.y-p.y)*.42,15,135);
      if(Math.abs(x-r.left-p.x)<width&&y-r.top>=q.y&&y-r.top<=p.y&&eye.distanceTo(v(a,1,b))<19&&p.visible){
        if(this.near===s)this.act(s);else this.go(s);return
      }
    }
    this.go({stop:[spot.x,spot.z]})
  }
  cancel(){
    this.pauseHere=null;this.path=[];this.dest=null;$('townNav').hidden=true;if($('townTicker').classList.contains('firstTip'))$('townTicker').hidden=true;
    if(this.land)this.land.target.visible=false
  }
  go(site,jump=false){
    if(!this.active)return;
    if(this.ride)this.off(true);
    this.doors.pinned=null;this.post.closeTalk();this.postRoute.hide();this.flash=[];this.release();this.cancel();if(this.mode==='high'){this.yaw=this.beforeYaw??0;this.mode='walk';this.pilot.snap()}
    if(this.mode==='detail')this.mode='walk';
    const [a,b]=this.paths.nearest(...site.stop);
    if(jump){
      this.mode='walk';this.x=a;this.z=b;this.hop=true;this.land.steps.forEach(m=>m.visible=false);
      this.arrive(site);this.post.sound.cue('land')
    }else{
      this.path=this.paths.route(this.x,this.z,a,b);
      if(!this.path.length){this.say('这里有点挤，换个落脚点吧！');return}
      this.dest=site;this.land.target.visible=true;this.land.target.position.set(a,ground(a,b)+.049,b);
      $('townNav').hidden=false;$('townNav').querySelector('span').textContent='➤　'+(site.zh||'前往雪地');
      this.post.sound.cue('view')
    }
    this.sync()
  }
  arrive(site){
    this.cancel();if(!site?.id)return;
    if(site.pack!=null){this.night.play.open(site.pack);return}
    const [a,b]=xy(site);
    if(this.mode==='high')this.mode='walk';
    if(!this.manualView&&dist(this.x,this.z,a,b)>.42)this.facing=Math.atan2(a-this.x,b-this.z);
    this.sync();this.collect(site);this.doors.arrived(site);this.routebook?.arrived(site);
    if(!sites.includes(site)||this.time-this.collectedAt>.4)this.say(site.zh+'　·　'+site.en,1.98)
  }
  collect(site){
    if(!sites.includes(site)||this.stamps.includes(site.id))return;
    this.stamps.push(site.id);writeLocal(key,this.stamps);this.score();this.collectedAt=this.time;
    this.burst(this.x,1.2,this.z,'star');this.motif([72,76,79,84],.087);
    this.say('✦　'+site.zh+'　·　星光 '+this.stamps.length+' / 7',2.7);
    if(this.stamps.length===7){
      this.say('七星齐了，整座小镇为你闪耀！　·　You did it!',6);
      if(site.id!=='ever')this.festival(true)
    }
  }
  motif(list,d=.155,kind='glass'){
    list.forEach((n,i)=>this.post.room.orchestra.voice(n,i*d,.52,kind,.1,.074))
  }
  act(site){
    if(!this.active||!site||this.ride)return;
    if(site.roomNo==null&&site.id!=='home'&&site.id!=='ever'&&site.id!=='deer')pass.discover('town-'+site.id);
    this.cancel();this.collect(site);const land=this.land,t=this.time;
    if(site.lane){
      this.facing=Math.atan2(site.anchor[0]-this.x,site.anchor[2]-this.z);
      if(this.sled)this.sled=false;
      land.lane.start(site.id,this);this.sync();return
    }
    if(site.roomNo!=null){this.doors.open(site);return}
    if(site.house!=null){this.postRoute.deliver();return}
    if(site.id==='home'){this.doors.lodge.home();return}
    if(site.old!=null){this.post.stopAt(site.old);return}
    if(site.id==='snow'){
      if(land.snowball.visible)return;
      if(land.manCount>=3)land.manCount=0;
      land.snowball.visible=true;land.throwFrom=v(this.x,1.15,this.z);land.tossAt=t;
      this.post.sound.cue('launch');this.burst(23,1.22+1.29*land.manCount,-8.1,'snow',.55);
      this.motif([60,64,67,72].slice(0,land.manCount+2),.119,'wood');
      this.say(['先滚一个大雪球　·　One!','再加一个肚子　·　Two!','你好，雪人先生！　·　Hello, Snowy!'][land.manCount]);
    }else if(site.id==='cocoa'){
      land.poured=t;this.motif([74,76,71,79,83],.136,'glass');
      this.say('给你一杯棉花糖可可！　·　Warm wishes!');
    }else if(site.id==='ever'){
      pass.discover('town-ever');
      if(this.night.data.ready&&this.night.data.won.length<3)this.night.sky.begin('village');
      else this.night.start(true)
    }
    else this.board(site.id)
  }
  board(id){
    this.release();this.postRoute.hide();this.flash=[];this.ride=id;this.since=this.time;this.spin=0;this.alt=false;
    this.mode='walk';this.song=0;this.delays=[];this.hop=id==='rail'||id==='tune';this.land.pip.root.scale.setScalar(1);
    this.land.pip.shadow.visible=false;this.flight=null;this.descend=null;
    if(id==='rail'){
      this.railLens=0;this.railFrom=null;const r=this.land.train;r.d=1.7;r.fast=false;r.paused=false;
      this.post.room.orchestra.whistle(.1);this.say('环镇列车出发！随时可以下车　·　All aboard!',3.3)
    }else if(id==='tune'){
      this.say('弹一段旋律吧　·　Play your own tune');this.chime()
    }else if(id==='carol'){
      this.motif([72,76,79,76,72,76,79,84],.209,'bell');this.say('坐稳咯！　·　Round and round!')
    }else{
      this.post.sound.cue('launch');this.skyLine=-1;this.say('滑动摇杆自由飞行，拖动画面环顾四周　·　Fly!',4.8)
    }
    this.sync()
  }
  listenTogether(){
    this.delays=[];this.echoStep=0;
    this.echoLine=[[2,2,2,2,2,2,2,4,0,1,2],[5,5,4,3,2,1,0,0,1,2],[0,0,4,4,5,5,4,3,3,2,2,1,1,0]][this.song];
    this.demoLine();this.promptPipe()
  }
  demoLine(){
    const line=this.echoLine.slice(this.echoStep,this.echoStep+4);
    this.delays=line.map((i,j)=>({i,at:this.time+.36+j*.49}));
    this.say('听一小段，再跟着金色琴键弹。',2.28)
  }
  promptPipe(){
    const line=this.echoLine,panel=$('organGame'),a=panel.querySelector('span');
    panel.querySelector('button').textContent=line?'从头示范':'旋律接龙';
    a.textContent=line?(this.delays.length?'先听 …':this.echoStep+' / '+line.length+'　'+line.slice(this.echoStep,this.echoStep+4).map(i=>'CDEFGABĆ'[i]).join('  ')):'';
    for(const [i,b] of [...$('townKeys').children].entries())b.classList.toggle('nextNote',!!line&&!this.delays.length&&line[this.echoStep]===i)
  }
  pressPipe(i){
    if(this.echoLine&&this.delays.length)return;
    this.routebook?.mark('tune');this.note(i);
    if(!this.echoLine)return;
    if(this.echoLine[this.echoStep]!==i){this.say('看看金色琴键，再试一试。',1.4);return}
    if(++this.echoStep===this.echoLine.length){
      this.echoLine=null;this.say('完整弹出来了！　·　Bravo!',2.8);this.motif([60,64,67,72],.107,'bell');
      this.land.wonder=this.time
    }else if(this.echoStep%4===0)this.demoLine();
    this.promptPipe()
  }
  note(i){
    this.land.pipes[i].userData.at=this.time;this.post.room.orchestra.voice(notes[i]+12,.002,.68,'glass',(i-3.5)/6,.114);
    this.post.room.orchestra.voice(notes[i],.002,.606,'string',(i-3.5)/6,.064);
    const b=$('townKeys').children[i];b.classList.add('down');clearTimeout(b.end);b.end=setTimeout(()=>b.classList.remove('down'),230);
    this.burst(2+(i-3.5)*.719,5.1-.24*i,-18.12,'music')
  }
  chime(){
    if(this.descend)return;
    if(this.ride==='rail'){
      this.routebook?.mark('rail');this.post.room.orchestra.whistle(.05);this.land.flashAt=this.time;
      const p=this.land.train.at(this.land.train.d+.65);this.burst(p.x,1.5,p.z,'steam');this.say('呜——　·　Choo choo!',1.36)
    }else if(this.ride==='tune'){
      this.echoLine=null;this.promptPipe();const tunes=['222_222_24012___3333322221101_4_','5543210_0120_1__2312345_43210___','0044554_3322110_4433221_4433221_'];
      this.delays=Array.from(tunes[this.song],(c,i)=>({at:this.time+i*.267,i:+c})).filter(e=>Number.isFinite(e.i));
      this.say(['铃儿响叮当　·　Jingle Bells','普世欢腾　·　Joy to the World','小星星　·　Twinkle, Twinkle'][this.song],2.1)
    }else if(this.ride==='carol'){this.motif([72,79,84,79,83],.127,'bell');this.waveAt=this.time;this.say('嗨，大家好！　Hello, friends!',1.0)}
    else if(this.ride==='balloon'){
      this.routebook?.mark('balloon');this.night.sky.begin('basket');this.motif([76,79,83,86,91],.123,'bell');
      this.say('星星在窗外开花啦！　·　A sky full of stars!',2.15)
    }
  }
  speed(){
    if(this.descend)return;
    if(this.ride==='rail'){this.land.train.fast=!this.land.train.fast;this.post.sound.cue('view');this.sync()}
    else if(this.ride==='tune'){this.song=(this.song+1)%3;this.chime()}
    else{this.alt=!this.alt;this.spin=0;this.post.sound.cue('view')}
  }
  off(silent=false){
    if(!this.ride)return;
    const what=this.ride,l=this.land;
    if(what==='carol')riding(l.pip,0);
    if(what==='balloon'&&!silent){
      if(this.descend)return;
      const p=l.balloon.envelope.position;
      const [x,z]=this.paths.nearest(p.x,p.z);this.descend={x,z,at:this.time,p:p.clone(),yaw:this.skyYaw||0};
      this.alt=false;$('townPad').hidden=true;this.release();
      this.say('寻找安全的雪地　·　Coming in to land',2.5);this.post.sound.cue('land');return
    }
    if(what==='rail'){
      const r=l.train,d=r.d-1.8,p=r.at(d).addScaledVector(r.side(d),-2.38);
      [this.x,this.z]=this.paths.nearest(p.x,p.z);r.fast=false;const normal=r.side(d);
      if(!this.manualView){this.yaw=Math.atan2(normal.x,normal.z);this.pitch=.47;this.range=7.84}this.facing=this.yaw+Math.PI;this.hop=true
    }
    this.friends?.pass(this.time,false);this.ride=null;this.delays=[];this.marker=null;this.release();this.descend=null;l.pip.shadow.visible=true;l.pip.root.scale.setScalar(1);
    if(!silent){this.post.sound.cue('land');this.say('继续探索小镇　·　Let’s explore!',1.4)}
    this.sync()
  }
  rideView(dt,t){
    const l=this.land,elapsed=t-this.since,p=l.pip.root;let eye,look;
    p.visible=false;
    if(this.ride==='rail'){
      this.friends?.pass(t,true);
      const r=l.train,d=r.d-2.54,wide=this.railLens===1,driver=this.railLens===2;
      const seat=r.at(d),n=r.side(d),f=r.forward(d),k=1/(this.world.dollyScale||1);
      this.marker=[seat.x,seat.z];
      // Meter the cab in world space. Aim down the curve instead of banking with the engine.
      if(driver){
        eye=r.at(r.d-.91);eye.y=2.62;
        look=r.at(r.d+6.9).addScaledVector(n,4.85*this.spin);look.y=.92
      }else{
        const angle=this.spin+(wide?.42:.113);
        look=wide?r.at(r.d-3.46):seat;look.y=wide?1.08:1.29;
        eye=look.clone().addScaledVector(n,(wide?11.5:5.63)*Math.cos(angle)).addScaledVector(f,(wide?11.5:5.63)*Math.sin(angle));
        eye.y=wide?8.9:3.11
      }
      const prev=this.railFrom;
      if(prev){
        const u=ease((t-prev.start)/.87);
        eye.lerp(prev.eye,1-u);look.lerp(prev.look,1-u);
        eye.y+=1.26*Math.sin(Math.PI*u);
        if(u>=1)this.railFrom=null
      }
      eye.sub(look).multiplyScalar(k).add(look);
    }else if(this.ride==='balloon'){
      const lines=[['Welcome aboard! Can you see the red roofs?','欢迎登上热气球，看到红屋顶了吗？'],['Look for the little train. It goes around our town.','找找那辆绕小镇行驶的小火车。'],['The bakers make warm bread for us.','面包师为我们烤好了热面包。'],['Wave to our friends down below!','和下面的小伙伴挥挥手吧！'],['The stars are shining over Frostbell.','星星照亮了霜铃镇。']];
      const n=Math.floor((elapsed-2.45)/8.8);
      if(!this.descend&&n>=0&&n<lines.length&&this.skyLine!==n){
        this.skyLine=n;this.post.sound.talk(lines[n][0]);this.say(lines[n][1]+'　'+lines[n][0],6.1)
      }
      const f=ease(elapsed/5.23),a=elapsed*.116,at=l.balloon.envelope.position;
      const is=k=>this.keys.has(k),u=this.stick[0]+(is('d')||is('arrowright')?1:0)-(is('a')||is('arrowleft')?1:0),
            w=this.stick[1]+(is('s')||is('arrowdown')?1:0)-(is('w')||is('arrowup')?1:0);
      const mag=Math.hypot(u,w),down=this.descend;
      if(mag>.09&&!this.flight&&!down){
        this.flight={x:at.x,z:at.z,yaw:Math.atan2(at.x,at.z)};
        this.say('你在驾驶！　·　You’re the pilot!',1.71)
      }
      const drift=this.flight,yaw=(drift?drift.yaw:Math.atan2(at.x,at.z))+this.spin;
      if(down){
        const k=ease((t-down.at)/2.28);
        at.lerpVectors(down.p,v(down.x,.06,down.z),k);this.skyYaw=down.yaw;
        if(k===1){
          this.x=down.x;this.z=down.z;if(!this.manualView){this.yaw=down.yaw;this.pitch=.415;this.range=7.65}
          this.facing=this.yaw+Math.PI;this.burst(this.x,.57,this.z,'snow');
          l.balloon.returnTrip={at:t,p:at.clone()};
          this.off(true);this.descend=null;this.say('着陆成功！　·　Welcome back!');
          return {eye:this.world.camera.position.clone(),look:this.world.target.clone()}
        }
      }else{
        if(drift){
          const d=7.8*Math.min(dt,.16)*ease(elapsed/2.34)/Math.max(mag,1),sn=Math.sin(yaw),co=Math.cos(yaw);
          drift.x=clamp(drift.x+(u*co+w*sn)*d,-45,45);drift.z=clamp(drift.z+(w*co-u*sn)*d,-41,25);
        }
        at.set(drift?drift.x:-22+f*(21-11*Math.cos(a)),f*(12.81+1.25*Math.sin(a*1.33))+.114,drift?drift.z:-13.2+f*(11.2+11*Math.sin(a)));
        this.skyYaw=yaw
      }
      this.marker=[at.x,at.z];
      const y=this.skyYaw;
      p.visible=!this.alt;p.position.copy(at).add(v(0,.51,0));p.rotation.y=y;p.scale.setScalar(1.08);
      const side=v(Math.sin(y),0,Math.cos(y)),lift=clamp(at.y/12,0,1);
      if(this.alt){eye=at.clone().add(v(0,1.35,0)).addScaledVector(side,-1.22);look=eye.clone().addScaledVector(side,-11);look.y-=3.77+6*lift}
      else{
        eye=at.clone().addScaledVector(side,10.37+5.43*lift);eye.y+=6.64+6.8*lift;
        look=at.clone();look.y+=2.54;
      }
    }else if(this.ride==='carol'){
      const a=l.carousel.deck.rotation.y+Math.PI*1.5,h=l.carousel.riders[6].position.y;
      p.visible=true;p.scale.setScalar(.711);
      p.position.copy(l.carousel.riders[6].localToWorld(v(-.068,.196,0)));p.rotation.y=a+Math.PI*.5;
      const hand=t-(this.waveAt??-12);
      riding(l.pip,1,ease(hand*4)*ease((2.58-hand)*3)*(.842+.146*Math.sin(12*hand)));
      const yaw=a+this.spin+.43;
      look=p.position.clone().add(v(.151*Math.cos(a),.19,-.151*Math.sin(a)));
      eye=this.alt?v(-22.6+7.64*Math.sin(this.spin+.51),4.78,9+7.64*Math.cos(this.spin+.51)):v(-22.6+4.778*Math.sin(yaw),h+1.275,9+4.778*Math.cos(yaw));
      if(this.alt)look=v(-22.6,2.02,9);
    }else{look=v(2,2.19,-17.72);eye=v(2,4.36,-9.72)}
    return {eye,look}
  }
  walk(dt,t,modal){
    const step=Math.min(.138,dt),is=k=>this.keys.has(k),u=+!!(is('d')||is('arrowright'))-!!(is('a')||is('arrowleft')),w=+!!(is('s')||is('arrowdown'))-!!(is('w')||is('arrowup'));
    let [mx,mz]=[u+this.stick[0],w+this.stick[1]],mag=Math.hypot(mx,mz),fromX=this.x,fromZ=this.z;
    let reached=false;
    let speed=this.sled?7.5:is('shift')?6:this.world.tablet?3.43:3.95;
    if(!modal&&this.mode!=='detail'){
      if(is('q')||is('e'))this.pilot.orbit(step*1.86*(is('q')?1:-1),0);
      if(mag>.002&&(this.dest||this.land.target.visible||!$('townTicker').hidden&&$('townTicker').classList.contains('firstTip')))this.cancel();
      if(!this.path.length)this.pilot.steer(mx,mz,speed,step);
      else{
        let left=step*(this.sled?8.94:4.94);
        while(left>0&&this.path.length){
          const [a,b]=this.path[0],d=dist(a,b,this.x,this.z);
          const k=Math.min(1,left/Math.max(.00001,d));this.x+=(a-this.x)*k;this.z+=(b-this.z)*k;
          left-=d;if(d<=.001||k>=1)this.path.shift()
        }
        if(!this.path.length){reached=!!this.dest?.id;this.arrive(this.dest)}
      }
    }
    const moved=dist(fromX,fromZ,this.x,this.z);
    this.moving=mag>.025&&moved>.0001&&!this.ride&&!modal;
    if(this.moving)this.stepsThisWay=Math.atan2(this.x-fromX,this.z-fromZ);
    if(moved>.0001){
      const dir=Math.atan2(this.x-fromX,this.z-fromZ);if(!reached)this.facing=damp(this.facing,dir,1-Math.exp(-16*dt));

      if(t>(this.nextStep||0)){
        this.nextStep=t+(this.sled?.63:.314);this.post.room.orchestra.voice(this.sled?82:49+Math.round(rand(t)*4),0,.09,this.sled?'bell':'wood',.12,.013)
      }
    }
    if(!modal&&this.mode!=='detail')this.pilot.follow(step,this.fingers.size>0||is('q')||is('e'));
    const g=ground(this.x,this.z);
    this.land.step(this.x,this.z,g,this.facing,dt,moved/Math.max(.001,dt),this.sled,this.mode!=='detail',t);
    this.land.pip.bird.rotation.z+=this.pilot.lean*(this.sled?.225:.128);
    this.near=null;
    if(this.mode!=='detail'){
      let closest=Infinity;
      for(const s of all){
        const d=dist(this.x,this.z,...s.stop),e=dist(this.x,this.z,...xy(s));
        if(d<1.14)this.collect(s);
        const r=Math.min(d,e-(s.id==='ever'||s.id==='carol'?1.84:s.id==='balloon'?1.15:0));
        if(r<closest&&r<2.15){closest=r;this.near=s}
      }
    }
    this.postRoute.animate(t);this.doors.check();
    if(this.land.target.visible)this.land.target.scale.setScalar(.98+.18*Math.sin(t*5.9));
    return g
  }
  pose(dt,t,modal){
    this.time=t;const w=this.world,l=this.land;this.friends?.tick(dt,t,modal);const flight=this.night.tick(dt,modal);if(flight)return flight;
    if(modal)this.release();
    if(t>this.until)$('townTicker').hidden=true;
    if(!modal)while(this.delays[0]?.at<=t){this.note(this.delays.shift().i);if(!this.delays.length&&this.echoLine)this.promptPipe()}
    let eye,look;
    if(this.ride)({eye,look}=this.rideView(dt,t));
    else{
      const g=this.walk(dt,t,modal);
      if(this.mode==='detail'){$('townTicker').hidden=true;return null}
      const s=Math.sin(this.yaw),c=Math.cos(this.yaw);
      if(this.mode==='high'){
        const k=Math.max(1.64,2.21/w.camera.aspect);
        look=v(0,1,-8.5);
        eye=v(31.4*k*s,72.5*k,31.4*k*c-8.5);
      }else{
        ({eye,look}=this.pilot.frame(Math.min(.138,dt),g));l.lane.frame(this,eye,look)
      }
    }
    const free=!this.ride&&this.mode==='walk';
    if(free){
      if(this.hop||!this.horizon)this.horizon={eye:eye.clone(),look:look.clone()};
      const gap=eye.distanceTo(this.horizon.eye);
      if(gap<1.05||this.hop)this.returnView=false;
      const k=1-Math.exp(-Math.min(.138,dt)*(this.returnView?5.8:55));
      this.horizon.eye.lerp(eye,k);this.horizon.look.lerp(look,k);
      this.hop=false;
      return {eye:this.horizon.eye,look:this.horizon.look,snap:true}
    }
    this.horizon=null;
    const k=this.hop?1:1-Math.exp(-dt*(this.mode==='high'?3.66:this.ride==='rail'?13:this.ride==='carol'?18:7.6));this.hop=false;
    // Interpolate in rig space. The optical dolly is applied exactly once by SnowVillage.
    const camera=w.camera.position.clone().sub(w.target).multiplyScalar(1/(w.dollyScale||1)).add(w.target).lerp(eye,k),aim=w.target.clone().lerp(look,k);
    return {eye:camera,look:aim,snap:true}
  }
  after(){
    this.night.after();this.friends?.project(this.time);
    const t=this.time,w=this.world;
    if(!$('townBook').open&&this.mode!=='detail'&&!document.hidden){
      const now=performance.now();
      if(now-this.frames[(this.head-1)&511]>500)this.size=0;
      this.frames[this.head]=now;this.head=(this.head+1)&511;this.size=Math.min(512,this.size+1)
    }
    if(t-this.lastMap>(w.tablet?(w.economy?.26:.18):.107)&&!this.ride&&this.mode!=='detail'){
      mapArt(this,this.mini,true);this.lastMap=t;if($('townBook').open)mapArt(this,this.chart)
    }
    const normal=!this.ride&&this.mode==='walk',high=this.mode==='high',show=this.near&&normal&&!this.path.length;
    const mt=w.tablet&&this._hudAt!=null&&t-this._hudAt<.049&&t>=this._hudAt;
    if(mt&&this.mode===this._hudMode&&this.near===this._hudNear&&this.ride===this._hudRide&&this.doors.near===this._doorNear)return;
    this._hudAt=t;this._hudMode=this.mode;this._hudNear=this.near;this._hudRide=this.ride;this._doorNear=this.doors.near;
    if($('townAction').hidden!==!show)$('townAction').hidden=!show;
    if(show){
      const s=this.near,done=this.land.manCount===3&&!this.land.snowball.visible;
      label($('townAction'),s.id==='snow'&&done?'重堆雪人':s.do,s.id==='snow'&&done?'Again':s.verb);
    }
    this.doors.showPrompt();
    const items=[],stale=[];
    for(const [i,s] of all.entries()){
      if(s.id==='home')continue;
      const p=w.project(...s.anchor),b=s.old!=null?this.post.pins[s.old]:this.pins[i];
      const d=dist(this.x,this.z,...xy(s));
      if(s.id==='ever'&&normal&&w.w>720&&d<11){
        const slide=clamp(1370/w.camera.position.distanceTo(v(0,4,12.5)),74,156);
        p.x+=p.x>w.w*.66?-slide:slide;p.y+=47
      }
      if(!b.hidden)stale.push(b);
      if(!(normal||high)||this.near===s&&!high||!p.visible||p.y<75||p.x<57||p.x>w.w-57||p.y>w.h-118||p.x>w.w-195&&p.y<248||p.x<227&&p.y<190)continue;
      if(high?s.old!=null:d>(s.old!=null?5.6:s.lane?8.3:14.1))continue;
      if(!high&&this.pilot.shop>.52&&d>2.487)continue;
      items.push({p,b,d})
    }
    const placed=[];
    for(const {p,b} of items.sort((a,b)=>a.d-b.d)){
      if(placed.some(q=>Math.abs(p.x-q.x)<112&&Math.abs(p.y-q.y)<58))continue;
      placed.push(p);this.post.pinAt(b,p);const live=stale.indexOf(b);if(live>=0)stale.splice(live,1)
    }
    for(const b of stale)b.hidden=true;
    if(this.pauseHere){for(const item of items)item.b.hidden=true}
    if(this.ride)for(const b of this.post.giftPins)b.hidden=true
  }
  festival(grand){
    this.night.start(!this.ride&&this.mode==='walk'&&this.near?.id==='ever')
  }
  burst(x,y,z,type,delay=0){this.flash.push({x,y,z,type,start:this.time+delay,life:type==='hearts'?3.61:type==='music'?1.04:1.58,seed:Math.floor(this.time*97)})}
  snowTrail(scene){
    if(!this.trail){
      const pts=[];
      for(const h of [0,.182])for(const s of [-1,1]){
        const a=[0,0,h+.119],b=[s*.14,0,h],c=[s*.14,0,h-.046],d=[0,0,h+.073];
        pts.push(...a,...b,...c,...a,...c,...d)
      }
      const strip=new T.BufferGeometry();
      strip.setAttribute('position',new T.Float32BufferAttribute(pts,3));
      this.trail=new T.Mesh(strip,new T.MeshBasicMaterial({side:T.DoubleSide,color:0xffe49e,transparent:true,opacity:.879,depthWrite:false}));
      scene.add(this.trail)
    }
    const q=this.trail;
    q.visible=!!(this.active&&this.moving&&this.mode==='walk'&&!this.ride);
    if(!q.visible)return;
    const a=this.stepsThisWay,sn=Math.sin(a),co=Math.cos(a);
    const d=.59+(this.sled?.37:.12)+(Math.cos(a-this.pilot.yaw)<-.3?.63:0);
    const x=this.x+d*sn,z=this.z+d*co;
    q.position.set(x,ground(x,z)+.067,z);
    q.rotation.set(Math.atan((ground(x,z)-ground(x+.298*sn,z+.298*co))/.298),a,0,'YXZ')
  }
  weather(c,t){
    const w=this.world.w,h=this.world.h;
    this.flash=this.flash.filter(e=>t-e.start<e.life);
    if(!this.trail&&this.moving&&this.mode==='walk'&&!this.ride){
      // Two tiny chevrons in the snow show the actual heading after wall sliding.
      const sn=Math.sin(this.stepsThisWay),co=Math.cos(this.stepsThisWay);
      const pos=(d,s)=>{
        const x=this.x+sn*d+s*co,z=this.z+co*d-s*sn;
        return this.world.project(x,ground(x,z)+.082,z)
      };
      const forward=co*Math.cos(this.pilot.yaw)+sn*Math.sin(this.pilot.yaw);
      const offset=(this.sled?.37:.12)+(forward<-.3?.63:0);
      c.save();c.lineCap='round';c.lineJoin='round';c.shadowColor='#623321';c.shadowBlur=4;
      for(let i=0;i<2;i++){
        const d=.59+offset+i*.17,a=pos(d,-.145),b=pos(d+.141,0),e=pos(d,.145);
        if(!b.visible)continue;
        c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(e.x,e.y);
        c.strokeStyle=i?'#ffebaaab':'#fff5d3eb';c.lineWidth=i?2.1:3;c.stroke()
      }
      c.restore()
    }
    if(this.path.length&&!this.ride&&this.mode!=='detail'){
      c.save();c.shadowColor='#ab4f16';c.shadowBlur=5;
      let ax=this.x,az=this.z,left=.67-((t*1.4)%.67),gap=0;
      for(const [bx,bz] of this.path){
        const d=dist(ax,az,bx,bz);
        while(left<d&&gap+left<12){
          const k=left/d,x=ax+(bx-ax)*k,z=az+(bz-az)*k;
          const p=this.world.project(x,ground(x,z)+.11,z);
          if(p.visible&&gap+left>1.13){
            const r=this.mode==='high'?2.36:clamp(37/Math.max(1,this.world.camera.position.distanceTo(v(x,0,z))),2.1,5.17);
            c.fillStyle='#ffdb78';c.beginPath();c.arc(p.x,p.y,r,0,tau);c.fill();
            c.fillStyle='white';c.beginPath();c.arc(p.x,p.y,r*.5,0,tau);c.fill()
          }
          left+=.67
        }
        gap+=d;if(gap>12)break;
        left-=d;ax=bx;az=bz
      }
      c.restore()
    }
    if(!this.flash.length||this.mode==='detail')return;
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.textAlign='center';
    for(const effect of this.flash){
      const {type,x,y,z,seed,start,life}=effect,age=t-start;if(age<0)continue;
      const sky=type==='sky',p=sky?{x:x*w,y:y*h,visible:true}:this.world.project(x,y,z);
      if(!p.visible)continue;
      if(sky&&!effect.boom){effect.boom=true;this.post.room.orchestra.voice(35,0,.41,'wood',x-.5,.115);this.post.room.orchestra.voice(81+seed%7,0,.74,'bell',x-.5,.038)}
      const k=age/life,soft=type==='hearts'||type==='steam'||type==='music';
      const radius=sky?Math.min(w,h)*(.15+.19*rand(seed)):Math.min(w,h)*.144;
      const n=sky?117:type==='music'?2:soft?16:38;
      const tint=sky?['#ff8676','#ffe3a5','#9cd6ff','#ffa8d8','#79edc9'][seed%5]:type==='hearts'?'#ffafb8':type==='star'?'#ffd56a':'#daeaff';
      if(sky){
        const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,radius*1.11);
        g.addColorStop(0,tint+'98');g.addColorStop(.24,tint+'37');g.addColorStop(1,tint+'00');
        c.fillStyle=g;c.globalAlpha=(1-k)**3;c.fillRect(p.x-radius*1.2,p.y-radius*1.2,radius*2.4,radius*2.4)
      }
      for(let i=0;i<n;i++){
        const a=i*tau/n+seed,r=(.52+.48*rand(i+seed))*radius,zoom=1-(1-k)**3;
        const sx=Math.cos(a)*r,sy=Math.sin(a)*r;
        const dx=p.x+sx*(soft?.61*k:zoom),dy=p.y+(soft?-(k*2.07*radius+sy*.51*k):sy*zoom+k*k*radius*1.01);
        c.globalAlpha=(1-k)*(.54+.46*Math.sin(i+age*13)**2);c.fillStyle=c.strokeStyle=i%4?tint:'#fff4cb';
        if(type==='hearts'||type==='music'){
          c.font=(15+13*rand(i+seed))+'px Georgia';c.fillText(type==='music'?'♪':'♥',dx,dy)
        }else if(type==='steam'){c.beginPath();c.arc(dx,dy,(.19+k)*radius*.24,0,tau);c.globalAlpha*=.36;c.fill()}
        else{
          c.lineWidth=sky?1.84:2;c.beginPath();c.moveTo(dx,dy);c.lineTo(dx-sx*.084*(1-k),dy-sy*.084*(1-k)-radius*.076*k);c.stroke();
          c.fillRect(dx-1.31,dy-1.31,2.62,2.62);
          if(sky&&i%2===0){
            const head=c.globalAlpha;
            c.globalAlpha=head*.32;c.lineWidth=1.16;c.beginPath();c.moveTo(dx,dy);
            const u=Math.max(0,k-.126),weight=1-(1-u)**3;
            c.quadraticCurveTo(dx-sx*.077*(1-k),dy-sy*.077*(1-k)-radius*.116*k,p.x+sx*weight,p.y+sy*weight+u*u*radius*1.01);c.stroke();
            if(i%6===0){c.globalAlpha=head*.89;c.fillStyle='#fff5bd';c.fillRect(dx-4.5,dy-.56,9,1.13);c.fillRect(dx-.56,dy-4.5,1.13,9)}
          }
        }
      }
    }
    c.restore();
  }
}
