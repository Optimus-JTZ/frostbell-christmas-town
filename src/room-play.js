import {roomObjects,roomCombinations} from './room-objects.js';
import {RoomTheatre} from './room-theatre.js';
import {lookAt,trainAt,followEngine} from './room-frame.js';
import {ToyOrchestra} from './room-sound.js';
import {roomWords} from './winter-words.js';
const $=id=>document.getElementById(id);
const key='galaxy-home-discoveries-v1';
function load(){
  try{const value=JSON.parse(localStorage.getItem(key)||'[]');return new Set(Array.isArray(value)?value:[])}catch{return new Set()}
}
export class ChristmasRoom{
  constructor(concert,gifts,goHome){
    this.concert=concert;this.gifts=gifts;this.goHome=goHome;this.seen=load();this.aimed=null;this.enabled=false;this.hiddenTimer=0;
    this.legal=new Set([...roomObjects,...roomCombinations].map(o=>o.id));
    this.buttons=roomObjects.map(o=>{
      const b=document.createElement('button'),label=document.createElement('span');
      b.className='room-target';b.type='button';b.dataset.object=o.id;b.setAttribute('aria-label',o.name+' · '+roomWords[o.id][0]);label.textContent=o.name+' · '+roomWords[o.id][0];b.append(label);
      this.place(b,o.x,o.y,o.w,o.h);b.onclick=()=>this.trigger(o);$('roomHits').append(b);return b;
    });
    this.orchestra=new ToyOrchestra(concert);
    this.cars=[['coach','星灯客车','小兔挥挥手，车顶的知更鸟跟车飞了一站。',[79,83,86]],['post','松针邮车','邮袋开了，小邮差正举着一封火漆信。',[71,76,79]],['lanternCar','红灯守车','列车的尾灯打起暗号，萤火虫跟上了最后一节车。',[74,81,86]]];
    const vehicles=[this.buttons[roomObjects.findIndex(o=>o.id==='train')]];
    for(const [i,[id,name]] of this.cars.entries()){
      const b=document.createElement('button'),s=document.createElement('span');b.className='room-target';b.type='button';
      b.dataset.coach=id;b.setAttribute('aria-label',name);s.textContent=name;b.append(s);b.onclick=()=>this.car(i);
      $('roomHits').append(b);vehicles.push(b);this.buttons.push(b);
    }
    this.show=new RoomTheatre($('roomFx'),roomObjects,(i,x,y,w,h)=>{
      this.place(vehicles[i],x,y,w,h);if(i===0)trainAt(x,y);
    });
    const rail=this.show.railway;
    rail.onChuff=(speed,pan)=>this.orchestra.breath(.090+.020*speed,.051,pan,770+160*speed);
    rail.onPark=()=>{this.orchestra.play('wreath',[78,74],550);this.say('列车停靠在树下的小站。点车头可以再出发。');this.refreshTrain()};
    $('trainWhistle').onclick=async()=>{
      const b=$('trainWhistle');rail.cue('train',performance.now()/1000);
      const muted=!this.concert.effectsOn;b.dataset.sounding='yes';b.textContent=muted?'冒蒸汽 · 音效关':'呜—— Woo-woo!';
      clearTimeout(this.whistleTimeout);this.whistleTimeout=setTimeout(()=>{delete b.dataset.sounding;b.textContent='鸣笛'},1680);
      if(!muted){try{await this.concert.unlock();this.orchestra.whistle((rail.poses?.[0]?.x||0)/5.02)}catch{this.say('汽笛音频未就绪。再按一次鸣笛。')}}
    };
    $('trainPace').onclick=()=>{if(!rail.running)rail.start();rail.fast=!rail.fast;rail.stopAt=null;this.refreshTrain()};
    $('trainPark').onclick=()=>{rail.park();this.refreshTrain()};
    $('trainFollow').onclick=()=>this.follow(!this.tracking);
    $('trainFold').onclick=()=>{this.follow(false);$('railControls').hidden=true};
    $('roomBook').onclick=()=>{this.update();$('roomGuide').showModal()};
    $('roomEncore').onclick=()=>{this.visit(.5,()=>this.celebrate())};
    for(const btn of $('roomNav').querySelectorAll('button'))btn.onclick=()=>this.pan(Number(btn.dataset.pan));
    this.update();
  }
  place(b,x,y,w,h){
    b.style.left=(100*x/1672)+'%';b.style.top=(100*y/941)+'%';
    b.style.width=(100*w/1672)+'%';b.style.height=(100*h/941)+'%';
  }
  pan(n){
    this.follow(false);
    lookAt(n);for(const btn of $('roomNav').querySelectorAll('button'))btn.setAttribute('aria-pressed',String(n===Number(btn.dataset.pan)));
  }
  follow(on){this.tracking=on;followEngine(on);$('trainFollow').setAttribute('aria-pressed',String(on));$('trainFollow').textContent=on?'回到全景':'跟车镜头'}
  refreshTrain(){
    const rail=this.show.railway;
    $('trainPace').setAttribute('aria-pressed',String(rail.fast));$('trainPace').textContent=rail.fast?'慢一档':'加一档';
    $('trainPark').disabled=!rail.running||rail.stopAt!==null;$('trainPark').textContent=rail.stopAt!==null?'驶向车站':rail.running?'到站停车':'已经到站';
  }
  car(index){
    if(!this.enabled||$('stage').dataset.here!=='home')return;
    const [id,,story,notes]=this.cars[index],p=this.show.railway.poses?.[index+1];this.show.play(id);
    this.orchestra.play(id,notes,806+(p?.x||0)*100);this.say(story,id);$('railControls').hidden=false;this.refreshTrain();
  }
  visit(station,action){
    $('roomGuide').close();this.goHome();
    if(innerWidth/innerHeight<1.18)this.pan(station);
    const started=performance.now();
    const wait=()=>{if(!this.enabled)return;
      if($('stage').dataset.here==='home' && (innerWidth/innerHeight>=1.18||performance.now()-started>610))action();
      else requestAnimationFrame(wait)};
    requestAnimationFrame(wait);
  }
  setEnabled(on){
    this.enabled=on;$('roomHits').inert=!on;$('roomNav').hidden=!on;
    clearTimeout(this.hintTimer);
    if(!on){clearTimeout(this.vaultTimer);this.pan(.5);this.clearAim();this.show.clear();$('railControls').hidden=true;$('discoveryLine').classList.remove('show');return}
    if(!this.count)this.hintTimer=setTimeout(()=>{if(!this.count&&!document.querySelector('dialog[open]'))this.say('点点火苗、发条小火车或热可可。')},900);
  }
  get count(){return roomObjects.filter(o=>this.seen.has(o.id)).length}
  mark(id){
    for(const old of load())if(this.legal.has(old))this.seen.add(old);
    this.seen.add(id);
    try{localStorage.setItem(key,JSON.stringify([...this.seen]))}catch{}
  }
  update(){
    $('roomCount').textContent=this.count+'/'+roomObjects.length;
    const combos=roomCombinations.filter(o=>this.seen.has(o.id)).length;
    $('roomProgress').textContent='找到 '+this.count+' / '+roomObjects.length+' 件物品　·　发现 '+combos+' / 3 个组合。点选图册可以去找它。';
    const grid=$('roomIndex');grid.replaceChildren();
    roomObjects.forEach((o,i)=>{
      const btn=document.createElement('button'),thumb=document.createElement('span'),label=document.createElement('span');
      btn.type='button';btn.dataset.object=o.id;btn.classList.toggle('seen',this.seen.has(o.id));
      thumb.className='thumb';thumb.style.backgroundImage="url('./room/contact.webp')";thumb.style.backgroundSize='500% 500%';
      thumb.style.backgroundPosition=(i%5*25)+'% '+(Math.floor(i/5)*25)+'%';label.textContent=o.name;const en=document.createElement('small');en.lang='en';en.textContent=roomWords[o.id][0];btn.append(thumb,label,en);
      btn.onclick=()=>this.visit(o.x<595?0:o.x>1070?1:.5,()=>this.trigger(o));grid.append(btn);
    });
    for(const o of roomCombinations){
      if(!this.seen.has(o.id))continue;
      const b=document.createElement('button');b.type='button';b.textContent='✦ '+o.title;b.className='combo-choice';
      b.onclick=()=>this.visit(o.id==='marshmallow'?1:.5,()=>{this.show.play(o.id);this.orchestra.play(o.id,[81,86,90],o.id==='marshmallow'?1430:980);this.say(o.story,o.id)});grid.append(b);
    }
    $('roomEncore').hidden=this.count!==roomObjects.length;
  }
  say(msg,id){
    const el=$('discoveryLine');el.textContent=msg;
    const read=$('roomRead');read.hidden=!roomWords[id];
    if(roomWords[id]){
      const en=document.createElement('small');
      en.lang='en';en.textContent=roomWords[id][1];read.onclick=()=>this.onListen?.('room-'+id);read.title=en.textContent;el.append(en);
    }
    el.classList.add('show');clearTimeout(this.hiddenTimer);
    this.hiddenTimer=setTimeout(()=>el.classList.remove('show'),id?6800:3600);
  }
  celebrate(){
    this.show.play('finale');this.orchestra.play('bridge',[62,69,74,78,81,86,90,93],811);this.say('收班的汽笛响了。窗外的纸鹿，来给最后一班列车送行。');
  }
  trigger(o){
    if(!this.enabled||$('stage').dataset.here!=='home')return;
    clearTimeout(this.hintTimer);clearTimeout(this.vaultTimer);const before=this.count;
    this.mark(o.id);this.show.play(o.id);this.orchestra.play(o.id,o.notes,o.x);this.say(o.story,o.id);
    if(o.id==='train'){$('railControls').hidden=false;this.refreshTrain()}
    for(const combo of roomCombinations){
      if(!this.seen.has(combo.id)&&combo.needs.every(n=>this.seen.has(n))){
        this.mark(combo.id);this.show.play(combo.id);this.orchestra.play(combo.id,[74,78,81,86],o.x);this.say(combo.title+' · '+combo.story,combo.id);
      }
    }
    this.update();
    if(before<roomObjects.length&&this.count===roomObjects.length)this.celebrate();
    if((o.id==='horse'||o.id==='bear')&&this.explorer?.doors?.lodge){
      const walk=this.explorer.doors.lodge;
      if(!walk.active){walk.home();if(walk.active)walk.go(walk.set.hits.find(h=>h.id===o.id))}
    }
    if(o.id==='present'||o.id==='letter')this.vaultTimer=setTimeout(()=>{
      if(!this.enabled||$('stage').dataset.here!=='home'||document.querySelector('dialog[open]'))return;
      this.follow(false);
      if(o.id==='present')$('giftBook').click();else this.gifts.reveal(11);
    },1150);
  }
  clearAim(){if(this.aimed!==null)this.buttons[this.aimed].classList.remove('aimed');this.aimed=null}
  hit(x,y){
    this.clearAim();if(!this.enabled||$('stage').dataset.here!=='home')return null;
    let nearest=1;
    this.buttons.forEach((b,i)=>{
      if($('stage').dataset.root==='shoot'&&['star','bauble'].includes(b.dataset.object))return;
      const r=b.getBoundingClientRect();
      const d=Math.hypot((x-r.x-r.width/2)/Math.max(15,r.width*.57),(y-r.y-r.height/2)/Math.max(15,r.height*.57));
      if(d<nearest){nearest=d;this.aimed=i}});
    if(this.aimed!==null)this.buttons[this.aimed].classList.add('aimed');return this.aimed;
  }
  pick(){if(this.aimed===null)return;if(this.aimed<roomObjects.length)this.trigger(roomObjects[this.aimed]);else this.car(this.aimed-roomObjects.length)}
}
