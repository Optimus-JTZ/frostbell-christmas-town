import {resident,rideSeats,toss,catchBall,stopToss,playthings} from './guest-model.js';
import * as T from './three.module.min.js';
import {group,bake,ball,tube,block,rod,star} from './town-kit.js';
import {cast,portrait} from './tiny-faces.js';
import {ground,dist} from './town-map.js';
import {readLocal,writeLocal} from './keepsake-shelf.js';
import {friendChallenge} from './friend-play.js';

const $=id=>document.getElementById(id),bookKey='frostbell-pals',walks=[
  [-3.38,15.12,-8.8,10.61],[-19,-31.2,-5.3,-32],[5,-32,24.7,-31.1],[-9.1,-3.72,-4.6,4.2],
  [4.53,15.24,7.74,11.84],[-36,11,-36,-13.5],[36,-18.7,36,5.72],[10.61,2.77,4.45,8.88]
];
const hello=[
 '我团了几颗雪球，伸手接住它们吧！','听我拍个节奏，你也来试一试。','我把四颗小铃铛调好了音。要不要一起演奏？','猜猜我的小铃铛躲到哪儿去了？',
 '天快黑了，我们一起把灯点亮吧！','栗子把冬天的宝贝画成了小卡片，能帮我配成对吗？','我在天上找到了北斗七星，一起把它画出来吧。','小邮差，能帮我给大家分礼物吗？'
];
export class StreetFriends{
 constructor(w){
  this.w=w;this.root=group(w.land.root);this.starred=new Set(readLocal(bookKey,[]));this.follower=null;
  this.all=walks.map(([x,z,a,b],i)=>{
    const start=w.paths.nearest(x,z),end=w.paths.nearest(a,b),model=resident(this.root,i);
    return Object.assign(model,{start,end,x:start[0],z:start[1],toEnd:true,path:[],idle:3+i*.29})
  });
  if(Number.isInteger(w.palID))this.escort(this.all[w.palID],true);
  $('yardLegend').insertAdjacentHTML('beforeend','<button id="neighbours">伙伴</button>');
  this.label=document.createElement('button');this.label.id='friendHello';this.label.hidden=true;
  $('townHUD').append(this.label);this.label.onclick=()=>{if(this.near)this.standWith(this.near)};
  this.actions=document.createElement('div');this.actions.id='streetTogether';this.actions.className='palStrip';$('townHUD').append(this.actions);this.hide();
  this.count();$('neighbours').onclick=()=>this.open();
 }
 count(){$('neighbours').innerHTML='伙伴<small>'+this.starred.size+' / 8</small>'}
 tick(dt,t,modal){
  const w=this.w;
  const active=this.root.visible=w.mode!=='detail'&&!w.ride;
  if(!active||w.doors.lodge.active){this.hide();this.label.hidden=true;return}
  if(modal)return;
  const follow=this.follower;

  for(const f of this.all){
   let d=dist(f.x,f.z,w.x,w.z),near=d<3.98;
   const step=Math.min(.1,dt),pal=follow===f;
   if(pal&&d>14){[f.x,f.z]=w.paths.nearest(w.x+1.32,w.z+.5);d=1.45;near=true;f.path=[]}
   // Yield sideways when someone stands between the traveller and the camera.
   if(near&&!pal){
    const dx=f.x-w.x,dz=f.z-w.z,co=Math.cos(w.yaw),si=Math.sin(w.yaw);
    const sideways=dx*co-dz*si,depth=dx*si+dz*co;
    if(d<1.04||(depth>0&&Math.abs(sideways)<.94)){
     const offset=(sideways<0?-1:1)*Math.min(.16,step*2.45);
     const a=f.x+co*offset,b=f.z-si*offset;
     if(w.paths.valid(a,b)){
      f.x=a;f.z=b;
      if(f.path.length){f.path=[];f.toEnd=!f.toEnd;f.idle=.5}
     }
    }
   }
   if(pal&&t>(f.nav||0)){
    f.nav=t+.34;
    const a=w.yaw+1.36;
    let x=w.x+Math.sin(a)*1.5,z=w.z+Math.cos(a)*1.5;
    const beside=w.paths.clear(w.x,w.z,x,z);
    if(!beside){x=w.x;z=w.z}
    f.goal=beside?.22:1.33;
    f.path=dist(f.x,f.z,x,z)<=f.goal?[]:w.paths.clear(f.x,f.z,x,z)?[[x,z]]:w.paths.route(f.x,f.z,x,z)
   }
   if(!pal&&!f.path.length){
     f.idle-=step;if(f.idle<=0){f.path=w.paths.route(f.x,f.z,...(f.toEnd?f.end:f.start));f.toEnd=!f.toEnd;f.idle=2.41}
   }
   const walking=f.path.length&&(pal?dist(f.x,f.z,...f.path[f.path.length-1])>(f.goal||.2):!near);
   let yaw=f.root.rotation.y;
   if(walking){
     const [a,b]=f.path[0],len=dist(f.x,f.z,a,b),amt=Math.min(1,step*(pal?Math.min(7,1.03+d*1.34):.76)/Math.max(.001,len));
     yaw=Math.atan2(a-f.x,b-f.z);f.x+=(a-f.x)*amt;f.z+=(b-f.z)*amt;if(amt===1)f.path.shift()
   }else if(d<10)yaw=Math.atan2(w.x-f.x,w.z-f.z);
   if(!walking&&near&&!pal)yaw+=Math.atan2(Math.sin(w.yaw-yaw),Math.cos(w.yaw-yaw))*.42;
   f.root.visible=d<(w.world.tablet?13:21)&&w.mode==='walk';
   if(!f.root.visible)continue;
   const angle=yaw-f.root.rotation.y;f.root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,step*8);
   const g=ground(f.x,f.z),wave=Math.sin(7*t+f.i),s=walking?wave*.63:0;
   f.root.position.set(f.x,g-.003,f.z);
   f.bob.position.y=walking?Math.abs(s)*.131:.019*Math.cos(3*t)+.019;
   f.bob.rotation.z=walking?s*.146:wave*.029;
   f.arms[0].rotation.z=near&&!walking?-2.18+wave*.349:-.45;f.arms[1].rotation.z=.45;
   for(const [j,sign] of [[0,-1],[1,1]]){f.feet[j].rotation.x=s*sign;f.arms[j].rotation.x=-s*sign}
  }
 }
 project(t){
  const {w,label}=this;
  if(this.ball){
    if(!this.follower||!this.root.visible||w.doors.lodge.active||w.mode!=='walk'||w.path.length||w.moving)this.endGame();
    else if(!catchBall(this.ball,this.follower,w.land.pip,t,v=>w.motif([v],.17,'bell')))this.ball=null;
    if(this.ball){label.hidden=true;return}
  }
  if(this.chosen){if(dist(this.chosen.x,this.chosen.z,w.x,w.z)>6.5||w.path.length||w.moving)this.hide();else{label.hidden=true;return}}
  if(!this.root.visible||w.mode!=='walk'||w.doors.lodge.active||w.path.length){label.hidden=true;return}
  let best=5.41,pick=null,tip;
  for(const f of this.all){
    if(!f.root.visible)continue;
    const r=dist(f.x,f.z,w.x,w.z);if(r>best)continue;
    const p=w.world.project(f.x,f.root.position.y+f.top,f.z);
    if(!p.visible||(p.x<225&&p.y>w.world.h-218)||p.y<89||p.y>w.world.h*.87||p.x<65||p.x>w.world.w-65||!w.paths.clear(w.x,w.z,f.x,f.z))continue;
    best=r;pick=f;tip=p
  }
  label.hidden=!pick;
  if(pick){
   if(pick!==this.near)label.textContent='和'+cast[pick.i][0]+'玩';
   label.style.transform='translate('+Math.round(tip.x)+'px,'+Math.round(tip.y-4)+'px) translate(-50%,-100%)';
  }
  this.near=pick
 }
 tap(x,y){
  if(!this.root.visible||this.w.mode!=='walk')return false;
  let pick=null,delta=Infinity;
  for(const f of this.all){
    if(!f.root.visible)continue;
    const p=this.w.world.project(f.x,f.root.position.y,f.z),q=this.w.world.project(f.x,f.root.position.y+f.top,f.z);
    if(!q.visible||y>p.y+8||y<q.y-6||Math.abs(x-q.x)>Math.max(25,(p.y-q.y)*.31))continue;
    const d=dist(f.x,f.z,this.w.x,this.w.z);if(d>=delta||d>10.8||!this.w.paths.clear(this.w.x,this.w.z,f.x,f.z))continue;
    pick=f;delta=d
  }
  if(!pick)return false;
  this.standWith(pick);return true
 }
 escort(pal,move=false){
  const w=this.w;
  if(this.follower&&this.follower!==pal){this.follower.path=[];this.follower.idle=0}
  this.follower=pal;w.palID=pal?.i??null;
  if(!pal)return;
  pal.path=[];pal.nav=0;
  if(move||dist(w.x,w.z,pal.x,pal.z)>5.2){
   for(let j=0;j<8;j++){
    const a=w.yaw+1.36+j*.77;
    const [x,z]=w.paths.nearest(w.x+1.85*Math.sin(a),w.z+1.85*Math.cos(a));
    if(dist(w.x,w.z,x,z)>1.16&&w.paths.clear(w.x,w.z,x,z)){pal.x=x;pal.z=z;break}
   }
  }
 }
 standWith(pal,summon=false){
  const w=this.w,name=cast[pal.i][0],d=this.actions;
  w.release();w.cancel();w.post.closeTalk();w.postRoute.hide();
  if(w.mode==='high')w.overview();
  if(summon)this.escort(pal,true);
  this.endGame();this.chosen=pal;d.hidden=false;
  const i=pal.i;
  d.innerHTML='<button data-together="close" aria-label="收起">×</button><button data-together="invite">'+(pal===this.follower?'和'+name+'道别':'和'+name+'同行')+'</button><button data-together="home">请到我家</button><button data-together="ride">一起坐火车</button><button data-together="missile">'+('抛'+playthings[i])+'</button><button data-together="visit">去'+w.doors.rooms[i+34].zh+'</button><button data-together="play">'+cast[i][6]+'</button>';
  d.onclick=e=>{
   const k=e.target.closest('[data-together]')?.dataset.together;if(!k)return;
   this.hide();
   if(k==='close')return;
   if(k==='play')return this.open(pal,true);
   if(k==='invite'&&this.follower===pal){
    this.escort(null);pal.idle=1.1;w.say('回头见，'+name+'！　See you soon.');return
   }
   this.escort(pal);
   if(k==='ride'){w.board('rail');return}
   if(k==='home'){w.doors.lodge.home();return}
   if(k==='visit'){w.doors.travel(w.doors.rooms[pal.i+34],false);return}
   if(k==='missile'){
    this.endGame();this.ball=toss(this.root,pal.i,w.time,$('townHUD'),()=>{
      w.motif([67,72,76,79],.14,'bell');w.say(name+'接到了！　Great teamwork!')
    });w.post.sound.talk('Are you ready?', 'Yes! Throw it to me!');w.say('接住，再抛给我！　Catch!');return
   }
   w.post.sound.talk('Can I come with you?', 'Of course! Let’s go together!');w.say(name+'会跟着你进屋，也可以一起坐火车。')
  }
 }
 endGame(){stopToss(this.ball);this.ball=null}
 hide(){
   this.actions.hidden=true;this.chosen=null;this.actions.onclick=null
 }
 pass(t,rail){
  if(rail){this.hide();rideSeats(this,true,t);return}
  if(this.rider||this.coach?.visible)rideSeats(this,false,t)
 }
 open(f,play=false){
  const w=this.w;
  if($('snowPal'))return;
  w.release();w.cancel();w.post.closeTalk();w.postRoute.hide();
  const d=document.createElement('dialog');d.id='snowPal';d.setAttribute('aria-label','霜铃镇的小伙伴');document.body.append(d);
  d.innerHTML='<div class="palFrame"><button class="bye" aria-label="关掉伙伴手册">×</button><section></section></div>';
  const stage=d.querySelector('section');
  const snd=w.post.sound,note=(n,b=0)=>{if(snd.music.effectsOn&&snd.music.ctx)snd.voice(n,b,.47,'glass',0,.13)};
  let abort;
  const stop=()=>{abort?.abort();abort=new AbortController()};
  d.querySelector('.bye').onclick=()=>d.close();d.addEventListener('keydown',e=>e.stopPropagation());
  d.onclose=()=>{stop();d.remove();w.release()};
  const crown=k=>this.starred.has(k)?'♥　':'';
  const heading=t=>'<small>FROSTBELL　·　FRIENDS</small><h2>'+t+'</h2>';
  const directory=()=>{
    stop();
    stage.innerHTML=heading('雪地里的伙伴')+'<p>选一位朋友玩游戏，或邀请它一起逛街。　♥ '+this.starred.size+' / 8</p><div class="palList">'+cast.map(([name,en,,,,,game],i)=>'<button data-pal="'+i+'">'+portrait(i)+'<b>'+crown(i)+name+'</b><small>'+game+'</small></button>').join('')+'</div>';
    for(const btn of stage.querySelectorAll('[data-pal]'))btn.onclick=()=>{d.close();this.standWith(this.all[+btn.dataset.pal],true)}
  };
  const greet=pal=>{
    stop();const i=pal.i,shop=w.doors.rooms[i+34],name=cast[i][0];
    stage.innerHTML=heading(crown(i)+name+' · '+cast[i][1])+'<div class="talkTo">'+portrait(i)+'<p>'+hello[i]+'</p></div><div class="palMoves"><button class="hot" id="palPlay">'+cast[i][6]+'</button><button id="palWalk">'+(this.follower===pal?'去玩吧，回头见':'陪我逛街')+'</button><button id="palVisit">一起去'+shop.zh+'</button><button class="mint" id="palBook">看看其他伙伴</button></div>';
    $('palBook').onclick=directory;
    const together=()=>{
      if(this.follower&&this.follower!==pal){this.follower.path=[];this.follower.idle=0}
      this.follower=pal;w.palID=pal.i;pal.path=[];pal.nav=0;
      let x=w.x,z=w.z;
      for(let j=0;j<8;j++){
       const a=w.yaw+1.36+j*.77;[x,z]=w.paths.nearest(w.x+1.75*Math.sin(a),w.z+1.75*Math.cos(a));
       if(dist(w.x,w.z,x,z)>1.16&&w.paths.clear(w.x,w.z,x,z))break
      }
      pal.x=x;pal.z=z;note(72);note(79,.12)
    };
    $('palWalk').onclick=()=>{
      if(this.follower===pal){this.follower=null;w.palID=null;pal.path=[];pal.idle=1.2;d.close();w.say('回头见！　See you soon.');return}
      together();d.close();if(w.mode==='high')w.overview();w.say(name+'和你一起逛小镇。　Let’s go!')
    };
    $('palVisit').onclick=()=>{together();d.close();if(w.mode==='high')w.overview();w.doors.travel(shop,false)};
    $('palPlay').onclick=()=>{
     stop();
     friendChallenge(i,stage,note,abort.signal,()=>greet(pal),()=>{
       this.starred.add(i);w.routebook?.mark('pal'+i);writeLocal(bookKey,[...this.starred]);this.count();
       note(72);note(76,.13);note(79,.26);note(84,.38)
     })
    }
  };
  note(68);if(f)greet(f);else directory();d.showModal();if(play)$('palPlay').click()
 }
}
