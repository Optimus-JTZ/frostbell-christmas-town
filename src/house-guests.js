import {cast,portrait} from './tiny-faces.js';
import {resident,toss,catchBall,sitFriend,stopToss,playthings} from './guest-model.js';
import {group,ball,tube,band,bake,v} from './town-kit.js';
import {retire} from './maker-kit.js';

function cocoa(g,col){
 const mug=group(g);
 tube(mug,0,.102,0,.113,.094,.182,col,18);
 tube(mug,0,.193,0,.105,.105,.014,0x632f1e,18);
 band(mug,.12,.109,0,.065,.017,col,true);
 band(mug,0,.201,0,.114,.008,0xffe7ae);
 for(let j=0;j<3;j++)ball(mug,.052*Math.cos(j*2.09),.214,.052*Math.sin(j*2.09),.044,.036,.039,0xfff4dd);
 bake(mug,false);return mug
}
const dist=Math.hypot;
export class HouseGuests{
 constructor(l,route){
  this.l=l;this.route=route;
  const bar=this.menu=document.createElement('div');
  bar.className='palStrip';bar.id='houseTogether';bar.hidden=true;
  const b=this.key=document.createElement('button');b.id='houseGuest';
  l.shell.append(b,bar);
  b.onclick=()=>this.options();
  bar.onclick=e=>{
    const el=e.target.closest('button');if(!el)return;
    const k=el.dataset.job;
    this.hide();
    if(k==='close')return;
    stopToss(this.orb);this.orb=null;
    if(el.dataset.call!==undefined){
     this.pick(+el.dataset.call);
     l.post.sound.talk('Welcome to my home!', 'Thank you! Your tree is beautiful.');l.say(cast[this.f.i][0]+'来做客了！　Welcome!');
     this.options();return
    }
    if(k==='bye'){l.stand();this.pick(null);l.say('下回见！　See you!');return}
    if(k==='home'){l.home();return}
    if(k==='game'){l.go(l.set.hits.find(a=>a.id==='bench'));return}
    if(k==='ride'){
     l.leave();
     if(l.game.active)l.game.board('rail');
     return
    }
    if(k==='chair'){l.go(l.set.hits.find(a=>a.id==='couch'));return}
    if(k==='change')return this.options(true);
    l.stand();l.release();
    if(k==='dance'){this.dance=l.clock;l.game.motif([64,64,64,64,64,64,64,67,60,62,64],.3,'glass');l.post.sound.talk('Can you dance with me?', 'Yes! One, two, three!');l.say('跟我一起跳！　Dance with me!')}
    if(k==='ball'){
     stopToss(this.orb);
     this.dance=-10;
     this.orb=toss(l.set.scene,this.f.i,l.clock,l.shell,()=>{
       l.say(cast[this.f.i][0]+'接到啦！　Great teamwork!');this.dance=l.clock;l.game.motif([72,76,79,84],.13,'glass')
     });l.say('接住，再抛给我！　Catch!')
    }
  }
 }
 hide(){this.menu.hidden=true}
 options(list=false){
  const l=this.l,stage=this.menu;
  if(!stage.hidden){this.hide();return}
  if(l.playing||l.tour)return;
  l.release();stage.hidden=false;
  const act=(key,label)=>'<button data-job="'+key+'">'+label+'</button>';
  let items=act('close','×');
  if(list||!this.f)items+=cast.map(([name],j)=>'<button data-call="'+j+'">'+portrait(j)+name+'</button>').join('');
  else items+=act('dance','一起跳舞')+act('ball','抛'+playthings[this.f.i])+(l.site?act('game',l.site.arcade?'一起玩':'去工作台')+act('home','请到我家'):act('chair','喝热可可'))+act('ride','坐火车')+act('change','换伙伴')+act('bye','道别');
  stage.innerHTML=items
 }
 open(){
  const l=this.l;
  this.f=null;this.hide();this.pick(l.game.palID??null);
  if(!l.site){
   this.mugs=[cocoa(l.set.scene,0xba3531),cocoa(l.set.scene,0x13735f)];
   for(const g of this.mugs){l.set.dress(g,true);g.visible=false}
  }else this.mugs=null
 }
 close(){
  stopToss(this.orb);this.hide();this.seated=false;this.f=null;this.orb=null;this.mugs=null
 }
 releaseSeat(){
  const p=this.l.set?.pip;
  if(p)for(const arm of p.wings)arm.position.z=0;
  if(this.f)for(const arm of this.f.arms)arm.position.z=0;
  if(this.l.set?.seats?.horse)this.l.set.seats.horse.obj.visible=true;
  this.seated=false
 }
 pick(i){
  const l=this.l,w=l.game;
  if(this.seated)this.releaseSeat();
  if(this.f){this.f.root.removeFromParent();this.f.root.traverse(o=>{if(o.isMesh&&o.material.vertexColors)o.geometry.dispose()})}
  stopToss(this.orb);this.orb=null;this.dance=-10;
  if((w.palID??null)!==i){
    w.palID=i;
    if(w.friends)w.friends.escort(i===null?null:w.friends.all[i],true)
  }
  this.f=null;this.key.innerHTML=i===null?'邀请伙伴':portrait(i)+'<span>'+cast[i][0]+'</span>';
  if(i===null)return;
  const f=this.f=resident(l.set.scene,i);l.set.dress(f.root,true);f.root.scale.setScalar(.934);
  this.path=[];this.at=0;this.seated=false;
  const start=this.place();f.root.position.set(start[0],.04,start[1]);f.root.rotation.y=.14;
 }
 place(){
  const {x,z,yaw,set}=this.l;
  for(const r of [1.52,1.21,1.94])for(const off of [1.81,-1.81,1.24,-1.24,2.37,-2.37,.7,-.7,3,0]){
    const a=x+Math.sin(yaw+off)*r,b=z+Math.cos(yaw+off)*r;
    if(set.walkable(a,b))return [a,b]
  }
  return [x,z]
 }
 hit(ray){
  if(!this.f)return false;
  const f=this.f.root,center=f.position.clone();center.y+=.96;
  if(ray.distanceSqToPoint(center)>.54)return false;
  this.options();return true
 }
 tick(dt){
  const f=this.f,l=this.l,s=l.set,p=s.pip,t=l.clock;
  this.key.hidden=!!(l.playing||l.tour);
  
  if(l.path.length||l.padId!=null||l.playing||l.tour)this.hide();
  const sit=!!f&&l.sitting&&!l.site;
  if(this.orb&&(l.playing||l.tour||l.sitting||l.path.length||l.padId!=null)){stopToss(this.orb);this.orb=null}
  if(this.mugs)for(const g of this.mugs)g.visible=sit;
  if(!f)return;
  const a=f.root.position;
  if(sit){
    this.seated=true;
    a.set(6.888,.862,3.472);f.root.rotation.y=-1.32;
    p.root.position.z=4.644;p.root.rotation.y=-1.83;
    sitFriend(f,t,.18+.12*Math.sin(t*2));
    // Move both mugs in the drinker's local frame. Fold the flippers and
    // paws inward to cup the sides, then raise them together for each sip.
    for(const [j,g] of this.mugs.entries()){
      const rise=Math.pow(.5+.5*Math.sin(t*2.13-j*.87),1.5),actor=j?f.root:p.root;
      const yaw=actor.rotation.y,dist=j?.441:.457;
      g.position.set(0,(j?.398:.361)+rise*.133,dist-.023*rise);
      g.position.multiply(actor.scale).applyQuaternion(actor.quaternion).add(actor.position);
      g.rotation.set(-rise*.18,yaw,0,'YXZ');
      for(const side of [0,1]){
        const arm=j?f.arms[side]:p.wings[side];
        arm.position.z=j?.118:.142;
        arm.rotation.set((j?-1.017:-1.291)-rise*.409,0,(side?1:-1)*(j?-.431:-.914))
      }
    }
    l.camera.position.set(2.791,2.245,4.478);l.camera.lookAt(6.81,1.664,4.073);l.camera.updateMatrixWorld();s.couch.visible=true;
    s.sight(l.camera,v(6.84,1.61,4.08),false);s.couch.visible=true;s.seats.horse.obj.visible=false;
    for(const obj of [p.root,f.root,...this.mugs]){obj.updateMatrix();obj.updateMatrixWorld(true)}return
  }
  if(this.seated){this.releaseSeat();const q=this.place();a.set(q[0],.04,q[1]);f.feet.forEach(m=>m.position.y=.267);this.at=0}
  f.shade.visible=true;
  const d=dist(l.x-a.x,l.z-a.z);
  if(t>=this.at){
    this.at=t+.31;const dest=this.place();
    this.path=dist(dest[0]-a.x,dest[1]-a.z)>.42?this.route(s,a.x,a.z,dest):[]
  }
  const b=this.path[0],moving=!!b;
  let yaw=Math.atan2(l.x-a.x,l.z-a.z);
  if(moving){
    const dx=b[0]-a.x,dz=b[1]-a.z,amount=Math.min(1,dt*Math.min(6.7,1.23+1.41*d)/Math.max(.01,dist(dx,dz)));
    a.x+=dx*amount;a.z+=dz*amount;yaw=Math.atan2(dx,dz);if(amount===1)this.path.shift()
  }
  const dance=t-this.dance,u=Math.sin(dance*7.31),jump=Math.max(u,0),party=dance>=0&&dance<4.6&&!l.playing;
  if(party)yaw=l.yaw+u*.47+Math.PI*2*Math.max(0,Math.min(1,(dance-2)*.88));
  const diff=yaw-f.root.rotation.y;f.root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*9);
  const wave=moving?.61*Math.sin(10*t):0;
  f.bob.rotation.x=0;f.bob.rotation.z=party?u*.24:.047*Math.sin(t*2);
  f.bob.position.y=party?.261*jump:.075*Math.abs(wave)+.017*Math.cos(t*3);
  for(const [j,k] of [[0,-1],[1,1]]){
    f.arms[j].rotation.x=wave*k;f.arms[j].rotation.z=k*(party?1.59+.83*u:.45+.13*Math.sin(3.3*t));
    f.feet[j].rotation.x=-wave*k;
    if(party)p.wings[j].rotation.z=k*(1.2-.81*u)
  }
  if(party){p.root.rotation.y=l.yaw-.41*u;p.bird.position.y=.243*jump;p.bird.rotation.z=-.192*u}
  if(this.orb){p.root.rotation.y=l.yaw+.21}
  if(this.orb&&!catchBall(this.orb,f,p,t,n=>l.game.motif([n],.13,'bell')))this.orb=null
 }
}
