import {houses} from './town-blocks.js';
import {dist,clamp} from './town-map.js';
import {group,v,ball,rod,block,star,bake,halo,tau} from './town-kit.js';
import {readLocal,writeLocal} from './keepsake-shelf.js';
const $=id=>document.getElementById(id);
const mailKey='frostbell-letters-v1';
// The mailbox positions are relative to each front door, including the rotation of the house.
const letters=[
  [19,'玩具工坊','Toymaker','A train for you!'],
  [2,'松针旅店','Pine Inn','Sleep tight!'],
  [5,'雪花小屋','Snowflake','Let it snow!'],
  [10,'糖霜小屋','Sugar House','Stay sweet!'],
  [13,'丝带商店','Ribbons','Tie a bow!'],
  [17,'姜饼人家','Gingerbread','Merry Christmas!']
];
function letterModel(root){
  const g=group(root);
  block(g,0,0,0,.76,.48,.06,0xffebc7,true);
  for(const j of [-1,1])rod(g,[j*.37,.228,.04],[0,-.053,.04],.017,0x995040);
  ball(g,0,-.05,.061,.078,.077,.04,0xbd3834);
  bake(g,false);return g
}
export class PostRoute{
  constructor(game){
    this.game=game;this.land=game.land;
    this.sent=letters.map(a=>a[0]).filter(id=>readLocal(mailKey,[])?.includes?.(id));
    this.jobs=letters.map(([id,zh,en,words])=>{
      const [x,z,s,yaw]=houses[id],sn=Math.sin(yaw),co=Math.cos(yaw);
      const door=v(x+sn*1.86*s,1.35*s,z+co*1.86*s);
      const stop=game.paths.nearest(x+sn*(1.93*s+1.27),z+co*(1.93*s+1.27));
      const roof=v(x,(id%3===0?5.25:4.72)*s,z);
      const topper=group(this.land.root,roof.x,roof.y,roof.z);
      const lamp=star(topper,0,0,0,.338,0xffdf84);halo(topper,0,0,0,2.65,0xff9644,.9);
      const ribbon=group(topper,0,-1.87*s,1.77*s);
      for(let i=0;i<12;i++){
        const r=.4*s;
        ball(ribbon,Math.sin(i*tau/12)*r,Math.cos(i*tau/12)*r,0,.122*s,.117*s,.11*s,i%3===0?0xffc564:0x297054,i%3===0)
      }
      bake(ribbon,false);topper.rotation.y=yaw;topper.visible=this.sent.includes(id);
      return {id:'post'+id,house:id,do:'投递贺卡',verb:'Deliver',anchor:door.toArray(),stop,zh,en,words,lamp,topper,yaw,door}
    });
    this.letter=letterModel(this.land.root);
    this.letter.visible=false;this.spark=halo(this.letter,0,0,.14,1.48,0xffcf73,.56);
    this.boot=group(this.land.pip.bird,0,1.24,.304);
    star(this.boot,0,0,0,.091,0xffdc71);this.boot.visible=this.sent.length===6;
    this.pin=document.createElement('button');this.pin.id='parcelPin';this.pin.hidden=true;$('townHUD').append(this.pin);
    this.pin.onclick=()=>this.next();this.updateBook()
  }
  updateBook(){
    const count=this.sent.length,b=$('postGame');b.innerHTML='<i>✉</i><span>'+(count===6?'再送一轮':count?'继续送贺卡':'小小邮差')+'<small>Christmas Post</small></span><b>'+count+'/6</b>'
  }
  begin(){
    if(this.sent.length===6){
      this.sent=[];this.jobs.forEach(j=>j.topper.visible=false);writeLocal(mailKey,[])
    }
    this.next()
  }
  next(){
    const job=this.jobs.find(j=>!this.sent.includes(j.house));
    if(!job)return;
    this.game.go(job,false);this.job=job;
    this.game.say('✉　把贺卡送到'+job.zh+'　·　'+job.en,2.88)
  }
  deliver(){
    const j=this.job;if(!j||this.flying)return;
    this.job=null;this.flying={job:j,at:this.game.time,from:v(this.game.x,1.17,this.game.z)};
    this.game.cancel();this.game.near=null;this.game.post.sound.cue('launch');
    this.sent.push(j.house);this.game.routebook?.mark('letter'+j.house);writeLocal(mailKey,this.sent);this.updateBook();this.pin.hidden=true;
  }
  hide(){
    if(this.flying)this.flying.job.topper.visible=true;
    this.job=this.flying=null;this.letter.visible=false;this.pin.hidden=true;
  }
  animate(t){
    const g=this.game,fly=this.flying,j=fly?.job||this.job,letter=this.letter;
    for(const item of this.jobs)item.lamp.rotation.y=t*1.37;
    const play=g.mode==='walk'&&!g.ride;
    letter.visible=!!j&&!g.ride;
    const pending=!this.job&&!this.flying&&this.sent.length>0&&this.sent.length<6;
    this.pin.hidden=!play||!!g.path.length||!pending||!!g.near;
    if(!this.pin.hidden)this.pin.textContent='✉　下一封　'+this.sent.length+'/6　›';
    if(!j)return;
    letter.quaternion.copy(g.world.camera.quaternion);
    if(fly){
      const u=clamp((t-fly.at)/1.25,0,1);
      letter.position.lerpVectors(fly.from,j.door,u);letter.position.y+=1.66*Math.sin(Math.PI*u);
      letter.scale.setScalar(1-u**5);letter.rotateZ(-.25*Math.sin(u*tau));
      if(u===1){
        j.topper.visible=true;this.flying=null;this.letter.visible=false;
        g.burst(j.door.x,j.door.y,j.door.z,'hearts');g.motif([67,72,76,79],.125);
        g.say(j.zh+' 收到了！　'+j.words);
        if(this.sent.length===6){
          this.boot.visible=true;g.festival(true);g.say('六封贺卡都送到了！小企鹅获得金星帽徽　·　Super Postie!',5.54)
        }
      }
    }else{
      letter.position.copy(j.door);letter.position.y+=.46+.103*Math.sin(t*3);
      letter.scale.setScalar(1.13);
      if(play&&!g.path.length&&dist(g.x,g.z,...j.stop)<2.3)g.near=j
    }
  }
}
