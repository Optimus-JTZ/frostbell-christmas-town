import {pocket,bridgeRooms,studio,attachStreet,borrow,giveBack,sizeFrame} from './pocket-stage.js';
import {T,group,v,retire,rand,tau} from './maker-kit.js';
import {velvet} from './starlit.js';
import {roomSet} from './house-interior.js';
import {product,redraw} from './maker-toys.js';
import {fresh,instructions,choose,demo,motion,inkable,swatches,playName} from './bench-games.js';

const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const keyButton=(action,title,en,cls='')=>'<button data-work="'+action+'" class="'+cls+'"><b>'+title+'</b><small>'+en+'</small></button>';
const inside=`<dialog id="workScene" aria-labelledby="workName">
  <div class="workWorld"><canvas id="workClay" aria-label="三维手作台，可拖动或轻点"></canvas><canvas id="workSnow"></canvas></div>
  <div class="workHeader">
    <button data-work="back" id="workBack">‹　出门</button>
    <div><small id="workEn"></small><h2 id="workName"></h2></div>
    <button data-work="bag" id="workBag">我的背包</button>
  </div>
  <div class="workBrief"><span id="workStep"></span><strong id="workTip"></strong><small id="workSub"></small></div>
  <div id="workRow"></div><div id="workNotice" role="status" hidden></div>
  <div id="workTools"></div>
  <button data-work="new" id="workNew">↻　重做</button>
  <button data-work="audio" id="workAudio">音效开</button>
  <div id="workDrag" hidden></div>
</dialog>`;
export class WorkBench{
  constructor(doors){
    this.parent=doors;this.game=doors.game;this.post=this.game.post;this.tune=0;this.drafts=new Map();
    document.body.insertAdjacentHTML('beforeend',inside);
    this.shell=$('workScene');this.tools=$('workTools');this.canvas=$('workClay');this.fx=$('workSnow').getContext('2d');
    this.ray=new T.Raycaster();this.camera=new T.PerspectiveCamera(38,1,.12,49);this.live=false;
    this.events();this.timers=new Set()
  }
  sound(n,d=.48,instrument='glass',vol=.079){this.post.room.orchestra.voice(n,0,d,instrument,0,vol)}
  later(fn,time){
    const timer=setTimeout(()=>{this.timers.delete(timer);if(this.live)fn()},time);
    this.timers.add(timer);return timer
  }
  clear(){
    cancelAnimationFrame(this.raf);for(const id of this.timers)clearTimeout(id);this.timers.clear();
    this.tune++;this.grip=null;this.endDrag();this.shell.classList.remove('ovenHot');
    this.stars=[];$('workNotice').hidden=true;
    if(this.toy){retire(this.toy.root);this.toy=null}
    if(this.set){this.set.dispose?.();this.set.key.shadow.dispose();retire(this.set.scene);this.set=null}
  }
  ensureRenderer(){
    if(!this.renderer){
      try{
        // On WebKit a rotated modal may keep the previous WebGL compositor layer.
        // Present through the touch canvas and keep the 3D drawing buffer independent.
        if(pocket){
          this.renderer=studio();this.surface=this.renderer.domElement;
          if(bridgeRooms)this.view=this.canvas.getContext('2d',{alpha:false});
          this.canvas.width=this.canvas.height=1;return true
        }
        const bridge=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent);
        this.surface=bridge?document.createElement('canvas'):this.canvas;
        this.view=bridge?this.canvas.getContext('2d',{alpha:false}):null;
        this.renderer=new T.WebGLRenderer({canvas:this.surface,alpha:true,antialias:true,powerPreference:'low-power'});
        this.renderer.outputColorSpace=T.SRGBColorSpace;
        this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;
      }catch{this.post.notify('手作台需要 WebGL，请关闭多余网页后重试。');return}
    }
    return true
  }
  open(room,item=null,again=false){
    this.clear();
    if(!this.ensureRenderer())return;
    this.parent.lodge?.suspend();
    this.shell.querySelector('.workWorld').prepend(this.canvas);
    if(pocket)borrow(this.canvas.parentNode,this.canvas);
    this.renderer.shadowMap.enabled=true;
    this.room=room;this.item=item;this.viewOnly=!!item;
    this.d=item?JSON.parse(JSON.stringify(item.data)):(!again&&this.drafts.get(room.i)||fresh());
    if(!item)this.drafts.set(room.i,this.d);
    const fromHouse=this.post.mode==='yard';
    $('workBack').textContent=this.parent.lodge?.active?'‹　回到屋里':fromHouse?'‹　出门':'‹　回客厅';
    $('workName').textContent=room.zh;$('workEn').textContent=room.en;
    $('workAudio').textContent=$('effects').getAttribute('aria-pressed')==='true'?'音效开':'音效关';
    this.blockClick=-1;this.resetUntil=-1;this.jump=-3;this.attach=-1;this.pen=0;this.run={};this.kick=0;this.yaw=0;this.clock=0;this.playUntil=0;this.last=0;
    this.game.release();this.post.sound.hush();this.post.sound.cue('window');this.live=true;
    this.shell.dataset.kind=room.kind;
    if(!this.shell.open)this.shell.showModal();
    this.width=0;this.set=roomSet(room);velvet(this.set.scene);
    this.rebuild();this.panel();this.fly(22);
    this.shell.querySelector('.workWorld').animate([{opacity:.05,scale:1.09},{opacity:1,scale:1}],{duration:608,easing:'ease-out'});
    if(['echo','lights'].includes(room.game)&&!this.d.ready)this.later(()=>demo(this),752);
    if(pocket)this.raf=requestAnimationFrame(t=>this.frame(t));else this.frame(performance.now());
    if(item)this.perform()
  }
  close(){
    if(!this.live)return;
    this.live=false;this.clear();if(pocket){this.fx.canvas.width=1;this.fx.canvas.height=1;this.renderer.renderLists.dispose()}
    if(this.shell.open)this.shell.close();
    if(pocket&&!this.parent.lodge?.active)giveBack();
    this.parent.lodge?.resume();
    this.post.sound.cue('view');this.game.release();this.post.last=performance.now()
  }
  repaint(){if(this.toy.sheet)redraw(this.toy.sheet,this.d,this.room.kind)}
  rebuild(){
    if(this.toy)retire(this.toy.root);
    this.toy=product(this.room,this.d);velvet(this.toy.root);
    this.toy.root.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true}});
    this.set.scene.add(this.toy.root);this.pop=this.clock
  }
  changed(){
    this.rebuild();this.attach=this.clock;this.panel();this.fly(13);this.sound(62+this.d.p*2,.33,'wood');this.sound(74+this.d.p%5,.322,'glass',.048)
  }
  win(){
    this.d.ready=true;this.tune++;this.changed();this.post.walk.motif([64,67,71,76,79],.109,'bell');
    this.fly(81);this.playUntil=this.clock+2.88;this.yaw=0;this.pop=this.clock;
  }
  say(txt){
    $('workNotice').textContent=txt;$('workNotice').hidden=false;this.expire=this.clock+1.9
  }
  panel(){
    const info=instructions(this),d=this.d,r=this.room;
    this.shell.dataset.game=r.game;this.shell.dataset.ready=String(d.ready);
    $('workStep').textContent=info.step;$('workStep').hidden=!info.step;
    $('workTip').textContent=info.tip;$('workSub').textContent=info.sub;
    $('workNew').hidden=this.viewOnly;
    this.tools.innerHTML=info.tools;
    $('workRow').innerHTML='';
    if(d.ready){
      this.tools.innerHTML=keyButton('play',playName(r.kind),'Play')+
        (this.viewOnly?keyButton('place','摆到客厅','Display','workGold')+keyButton('make','再做一个','Make another'):
        keyButton('pack','放进背包','Pack')+keyButton('take','带回家','Take home','workGold'));
      if(!this.viewOnly){
        if(inkable(this))$('workRow').innerHTML=keyButton('edit','再画几笔','Keep drawing');
        else if(!['scarf','cone','chart'].includes(r.kind))$('workRow').innerHTML=swatches(this)
      }
    }else if(['train','build','stack','drink','couple','bake','garden','frost'].includes(r.game)&&!inkable(this)){
      $('workRow').innerHTML=swatches(this)
    }
    this.tools.setAttribute('aria-label',info.tip);
    this.tools.querySelectorAll('.swoop').forEach(z=>{
      const move=e=>{const q=z.getBoundingClientRect();this.run.slide=clamp((e.clientX-q.left)/q.width,.03,.97);this.run.touch=true};
      z.onpointerdown=e=>{z.setPointerCapture(e.pointerId);move(e)};
      z.onpointermove=e=>{if(z.hasPointerCapture(e.pointerId))move(e)}
    })
  }
  trigger(value){
    if(value==='back'){this.close();return}
    if(value==='audio'){$('effects').click();$('workAudio').textContent=$('effects').getAttribute('aria-pressed')==='true'?'音效开':'音效关';return}
    if(value==='bag'){this.parent.bag();return}
    if(value==='play'){this.perform();return}
    if(value==='edit'){this.d.ready=false;this.yaw=0;this.playUntil=0;this.panel();return}
    if(value==='make'||value==='new'){
      if(value==='new'&&!this.d.ready&&(this.d.p||this.d.a.length||this.d.ink.length)&&this.clock>(this.resetUntil||-1)){
        this.resetUntil=this.clock+2.45;this.say('再点一次重做，清空这件半成品');return
      }
      this.resetUntil=0;this.open(this.room,null,true);return
    }
    if(value==='pack'||value==='take'){
      if(!this.d.ready||this.viewOnly)return;
      const entry=this.parent.keep(this);if(!entry)return;
      this.drafts.delete(this.room.i);
      if(value==='take')this.parent.place(entry);
      else{
        this.close();this.post.walk.motif([76,79,83,84],.106,'bell');
        if(this.parent.lodge?.active)this.parent.lodge.say('已装进背包 · '+entry.name);else if(this.game.active)this.game.say('已装进背包　·　'+entry.name,2.8);else this.post.notify('已装进背包　·　'+entry.name)
      }
      return
    }
    if(value==='place')this.parent.place(this.item)
  }
  perform(){
    this.playUntil=this.clock+4.78;this.fly(68);const k=this.room.kind;
    if(['train','tram','coach'].includes(k)){
      this.post.room.orchestra.whistle(.13);this.say('呜——出发啦！　All aboard!')
    }else if(['echo','lights'].includes(this.room.game))demo(this);
    else if(this.room.game==='glide')this.post.sound.cue('launch');
    else this.game.motif([72,76,79,84,83,79,76],.176,k==='bell'?'bell':'glass')
  }
  events(){
    const dlg=this.shell,cv=this.canvas;
    dlg.addEventListener('cancel',e=>{e.preventDefault();this.close()});
    dlg.addEventListener('close',()=>{if(!dlg.open&&this.live)this.close()});
    dlg.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      if(b.dataset.work)this.trigger(b.dataset.work);
      else if(b.dataset.choice!=null){if(this.clock>(this.blockClick??-1))choose(this,b.dataset.choice)}
      else if(b.dataset.pen!=null){this.pen=+b.dataset.pen;this.panel();this.sound(72+this.pen)}
      else if(b.dataset.tint!=null){this.d.c=+b.dataset.tint;this.rebuild();this.panel();this.sound(67+this.d.c)}
    });
    this.tools.addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-choice]');if(!b||b.disabled||!['train','build','stack','couple','bake','drink','garden','frost','stamp','scoop','story'].includes(this.room.game))return;
      b.setPointerCapture(e.pointerId);this.carry={b,id:e.pointerId,x:e.clientX,y:e.clientY}
    });
    this.tools.addEventListener('pointermove',e=>{
      const p=this.carry;if(!p||p.id!==e.pointerId)return;
      if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<9&&!p.go)return;
      const ghost=$('workDrag');
      if(!p.go){p.go=true;ghost.innerHTML=p.b.innerHTML;ghost.hidden=false}
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'
    });
    this.tools.addEventListener('pointerup',e=>{
      const p=this.carry;if(!p||p.id!==e.pointerId)return;
      this.endDrag();
      if(p.go){
        this.blockClick=this.clock+.12;
        if(e.clientY<innerHeight*.82&&e.clientX>innerWidth*.1&&e.clientX<innerWidth*.9)choose(this,p.b.dataset.choice);
        else this.say('把零件放到中间的桌上')
      }
    });
    this.tools.addEventListener('pointercancel',()=>this.endDrag());
    cv.onpointerdown=e=>{
      if(!this.live)return;
      if(this.grip)return;
      const centre=this.set.host.localToWorld(v(0,.906,0)).project(this.camera);
      const px=(1+centre.x)*this.width/2,py=(1-centre.y)*this.height/2;
      if(Math.hypot(e.clientX-px,(e.clientY-py)*.72)<this.height*.103&&px>0){
        this.jump=this.clock;this.fly(41,e.clientX,e.clientY);
        this.game.motif([76,71,74,79],.094,'wood');
        const lines={train:'我想带姜饼人去兜风！　All aboard!',cookie:'能帮我做辆小火车吗？　Choo choo!',scarf:'想戴你织的围巾去看雪！　So cozy!',fox:'我看见雪地里的脚印啦！　Follow the tracks!',snow:'胡萝卜是鼻子，还是晚餐？　Yum!',bear:'抱抱，也是一种魔法。　Hug me!',boat:'留个座位给我！　Ahoy, captain!',cone:'我的那份加两球！　Two scoops!',tram:'先转最左上角那块试试。　Turn the tracks!'};
        this.say(lines[this.room.kind]||['你是我的手作老师！　Show me how!','把它带回家，给圣诞树看看！　Let’s go home!','我的翅膀也会跳舞！　Dance with me!','给你一捧星星！　Make a wish!'][this.room.i%4]);return
      }
      cv.setPointerCapture(e.pointerId);
      this.grip={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0,dist:0};
      if(inkable(this)&&!this.d.ready)this.stroke(e,true)
    };
    cv.onpointermove=e=>{
      const p=this.grip;if(!p||p.id!==e.pointerId)return;
      const dx=e.clientX-p.x,dy=e.clientY-p.y;
      p.moved+=Math.hypot(dx,dy);p.dist+=Math.hypot(dx,dy);p.x=e.clientX;p.y=e.clientY;
      if(inkable(this)&&!this.d.ready){this.stroke(e,false);return}
      if(this.room.game==='bake'&&this.d.p===1){
        if(p.dist>innerHeight*.165){p.dist=0;choose(this,'roll')}return
      }
      if(this.room.game==='clay'&&!this.d.p&&p.dist>28){
        p.dist=0;choose(this,dx>0?'wide':'thin');return
      }
      if(this.room.game==='wind'&&!this.d.ready&&p.dist>innerHeight*.216){p.dist=0;choose(this,'wind');return}
      this.yaw+=dx*.011
    };
    cv.onpointerup=e=>{
      const p=this.grip;if(!p||p.id!==e.pointerId)return;
      this.grip=null;
      if(p.moved>7||inkable(this)&&!this.d.ready)return;
      const {game}=this.room;
      if(this.d.ready)this.perform();
      else if(game==='wind')choose(this,'wind');
      else if(game==='bake'&&this.d.p>0)choose(this,'tool');
      else if(game==='rock'||game==='wrap')choose(this,'beat');
      else{this.fly(18,e.clientX,e.clientY);this.sound(79,.19,'bell')}
    };
    cv.onpointercancel=()=>this.grip=null;
  }
  endDrag(){this.carry=null;$('workDrag').hidden=true}
  stroke(e,start){
    const s=this.toy.sheet;if(!s)return;
    const r=this.canvas.getBoundingClientRect(),p=this.grip;
    this.ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},this.camera);
    const hit=this.ray.intersectObject(s,false)[0];if(!hit)return;
    const x=Math.round((hit.uv.x-.5)*3000)/1000,y=Math.round((.5-hit.uv.y)*3000)/1000;
    if(start||!p.stroke){
      if(this.d.ink.length>=120){this.say('糖霜快用完啦，试试撤一笔');return}
      p.stroke=[this.pen,[]];this.d.ink.push(p.stroke);this.sound(76+this.pen,.223,'glass',.047)
    }
    const points=p.stroke[1];
    if(points.length>1&&Math.hypot(points.at(-2)-x,points.at(-1)-y)<.018||points.length>=766)return;
    points.push(x,y);this.repaint()
  }
  fly(count,x=this.width*.5,y=this.height*.46){
    for(let j=0;j<count;j++){
      const a=j*2.39+this.clock,s=(.31+.58*rand(j+63))*this.height*.53;
      this.stars.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-this.height*.23,start:this.clock,age:.72+rand(j)*.79,color:['#fff9da','#ffce66','#ed7b65','#b5f6ef'][j%4]})
    }
  }
  confetti(){
    const c=this.fx;c.clearRect(0,0,this.width,this.height);
    this.stars=this.stars.filter(p=>this.clock-p.start<p.age);
    c.save();c.globalCompositeOperation='lighter';
    for(const p of this.stars){
      const u=(this.clock-p.start)/p.age,r=(1-u)*5,x=p.x+p.vx*u,y=p.y+p.vy*u+this.height*.39*u*u;
      c.globalAlpha=(1-u)**.8;c.fillStyle=p.color;
      c.beginPath();c.moveTo(x,y-r*1.6);c.lineTo(x+r*.34,y-r*.22);c.lineTo(x+r,y);c.lineTo(x+r*.33,y+r*.28);
      c.lineTo(x,y+r*1.6);c.lineTo(x-r*.31,y+r*.27);c.lineTo(x-r,y);c.lineTo(x-r*.24,y-r*.21);c.fill()
    }
    c.restore()
  }
  align(t,dt){
    const root=this.toy.root,k=this.room.kind,ready=this.d.ready,painting=inkable(this)&&!ready;
    const play=this.playUntil>t,vehicle=['train','tram','coach'].includes(k),run=play&&vehicle;
    const broad=this.width/this.height;
    const aspectFit=clamp(broad/.995,.596,1);
    const lift=ready||this.d.p>.1?0:.04;
    const kick=painting?0:Math.exp(-6.11*(t-this.pop));
    const s=aspectFit*(1-.09*kick);
    root.position.set(run?.363*Math.sin(t*2):0,.17+lift+.127*kick,0);
    root.scale.setScalar(s);
    const small=Math.max(0,1.94-this.toy.height*s);
    root.position.y+=small*.155;
    this.kick*=Math.exp(-dt*2.28);
    let yaw=vehicle?-.382:.23;
    if(['ginger','cookie','card','chart','book','wing','flake','cottage','tram'].includes(k))yaw=-.09;
    root.rotation.set(painting?-.271:-.062,painting?0:this.yaw+yaw+this.kick+Math.sin(t*.725)*.091,0);
    if(play&&!vehicle&&!['cookie','chart','flake','wing','card'].includes(k)){
      const f=clamp(1-(this.playUntil-t)/4.78);
      if(k==='plane'||k==='kite'){root.position.y+=.495*Math.sin(f*Math.PI);root.position.x+=Math.sin(t*2.02)*.566;root.rotation.z=Math.sin(t*2.62)*.212}
      else root.rotation.y+=.24*Math.sin(t*3.69)
    }
    if(k==='cookie'&&this.run.baking){
      // Finish the return flight before offering icing. The drawing plane then stays still.
      const elapsed=performance.now()-this.run.inAt,cook=elapsed<1230;
      const progress=clamp(cook?elapsed/675:(elapsed-1230)/570);
      const easing=progress*progress*(3-2*progress),u=cook?easing:1-easing;
      const arc=4*u*(1-u);
      root.position.lerp(v(-1.737,.921,-2.499),u);
      root.position.y+=.725*arc;
      root.rotation.z=.28*arc*(cook?-1:1);
      root.rotation.y*=1-u;
      root.scale.setScalar(s*(1-u)+.421*u);
    }
    this.toy.tick(t,play,clamp((t-this.attach)/.453));
    this.set.tick(t,this.camera.aspect);
    const hop=clamp((t-this.jump)/1.08),pip=this.set.host;
    pip.position.y+=Math.sin(hop*Math.PI)*.721;
    pip.rotation.y=.49+tau*hop*hop*(3-2*hop);
    const edge=clamp((broad-.67)/.92);
    pip.position.x=-(1.72+2.3*edge);
    pip.position.z=-1.48+edge*1.82;
    pip.scale.setScalar(.59+.32*edge)
  }
  frame(now){
    if(!this.live)return;
    this.raf=requestAnimationFrame(t=>this.frame(t));
    const dt=Math.min(.074,(now-(this.last||now))/1000);this.last=now;
    if(document.hidden||$('makerBook').open||$('craftBag').open)return;
    const w=innerWidth,h=innerHeight;
    if(this.width!==w||this.height!==h){
      this.width=w;this.height=h;if(pocket)sizeFrame(this.renderer,w,h,devicePixelRatio||1,1296);else{this.renderer.setPixelRatio(Math.min(this.view?1.6:2,Math.max(devicePixelRatio||1,this.view?1:1.35),(this.view?1840:2880)/Math.max(w,h)));
      this.renderer.setSize(w,h,false)}
      if(this.view&&(this.canvas.width!==this.surface.width||this.canvas.height!==this.surface.height)){this.canvas.width=this.surface.width;this.canvas.height=this.surface.height}
      this.fx.canvas.width=w;this.fx.canvas.height=h;
      this.camera.aspect=w/h;this.camera.position.set(0,3.11,8.52);this.camera.lookAt(0,1.345,0);this.camera.updateProjectionMatrix()
    }
    const t=this.clock+=dt;
    if(this.expire<t)$('workNotice').hidden=true;
    motion(this,t);this.align(t,dt);
    this.renderer.render(this.set.scene,this.camera);
    if(this.view)this.view.drawImage(this.surface,0,0);
    this.confetti()
  }
  thumbnail(){
    const scene=new T.Scene(),r=this.toy.root,cam=new T.OrthographicCamera(-2.88,2.88,2.06,-2.06,.1,39);
    cam.position.set(0,3.78,12);cam.lookAt(0,1.398,0);scene.add(r);
    r.position.set(0,.11,0);r.rotation.set(-.093,this.room.kind==='train'?-.286:-.174,0);r.scale.setScalar(Math.min(1.21,2.81/Math.max(2.2,this.toy.height)));
    if(['train','tram','coach'].includes(this.room.kind))r.scale.setScalar(.962);
    // A tiny, transparent inventory portrait has no floor. Don't allocate another
    // shadow target for every item saved to the backpack.
    for(const light of this.set.scene.children.filter(a=>a.isLight)){
      const copy=light.clone();copy.castShadow=false;scene.add(copy)
    }
    this.toy.tick(0,false);
    this.renderer.setClearColor(0,0);this.renderer.render(scene,cam);
    const c=document.createElement('canvas');c.width=276;c.height=198;
    c.getContext('2d').drawImage(this.surface,0,0,276,198);
    this.set.scene.add(r);this.align(this.clock,0);this.renderer.render(this.set.scene,this.camera);
    return c.toDataURL('image/webp',.865)
  }
}
