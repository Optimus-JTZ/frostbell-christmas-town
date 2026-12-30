import {pass} from './north-pass.js';
import {portrait} from './tiny-faces.js';
import {playArcade,awards} from './arcade.js';
import {entrances,flags,hitHouse,list,sections} from './house-list.js';
import {homeEngine,product} from './maker-toys.js';
import {retire,palette} from './maker-kit.js';
import {LodgeWalk} from './lodge-walk.js';
import {WorkBench} from './work-bench.js';
import {dist,clamp} from './town-map.js';
import {readLocal,writeLocal} from './keepsake-shelf.js';

const $=id=>document.getElementById(id),storeKey='frostbell-makers-v1';
const houseSVG='<svg viewBox="0 0 28 28" aria-hidden="true"><path d="m2 13 12-10 12 10M6 11v13h16V11m-11 13v-9h6v9m2-17V4h4v7"/></svg>';
const library=`<dialog class="makerAlbum" id="makerBook" aria-labelledby="makerTitle">
 <div class="makerCover"><button class="dismiss" aria-label="关闭手作地图">×</button>
 <small>FROSTBELL　 /　 MAKERS’ TRAIL</small>
 <div><h2 id="makerTitle">今天去哪间小屋？</h2><button id="doorPack">我的背包</button></div>
 <div class="makerSwitch"><button data-way="fast" aria-pressed="true">直接进屋</button><button data-way="walk" aria-pressed="false">步行过去</button></div>
 <span id="makerTally"></span></div>
 <div id="makerNav"></div>
 <div id="makerList"></div>
 <p class="makerFine">点喜欢的作品就能进屋。把小火车和姜饼人一起带回家，看看谁坐上了车。</p>
</dialog>
<dialog class="makerAlbum" id="craftBag" aria-labelledby="bagTitle">
 <div class="makerCover"><button class="dismiss" aria-label="关闭背包">×</button><small>FROSTBELL　 /　 MY TREASURES</small>
 <div><h2 id="bagTitle">我的手作背包</h2><button id="bagToTown">去做新作品　›</button></div>
 <span id="bagTally"></span></div>
 <div id="bagItems"></div>
 <p class="makerFine">轻点作品就能拿出来玩。客厅有三个展示位，摆满时最早的作品会收回背包。作品保存在当前浏览器。</p>
</dialog>`;
const stampSheet='./room/maker-stamps.webp';
const safeThumb=src=>typeof src==='string'&&/^data:image\/(?:png|webp);base64,[A-Za-z0-9+/=]+$/.test(src);
const homes=[[.2,.806,.128],[.683,.832,.119],[.81,.619,.101]];
export class Doors{
  constructor(game){
    this.game=game;this.post=game.post;this.fast=true;this.tab=0;this.rooms=[];this.near=null;this.pinned=null;
    const seen=readLocal(storeKey,{});
    this.items=(Array.isArray(seen?.items)?seen.items:[]).filter(a=>a&&list[a.i]&&a.data);
    for(const item of this.items)if(!safeThumb(item.thumb))item.thumb=null;
    this.display=Array.isArray(seen?.display)?seen.display.filter(id=>this.items.some(v=>v.id===id)).slice(0,3):[];
    this.bench=new WorkBench(this);document.body.insertAdjacentHTML('beforeend',library);
    $('makerBook').style.setProperty('--sample','url("'+stampSheet+'")');
    $('yardLegend').insertAdjacentHTML('beforeend','<button id="doorIndex">'+houseSVG+'<span>小镇指南<small>42 doors</small></span></button><button id="yardPack" title="打开作品背包">背包 · 0</button>');
    $('townHUD').insertAdjacentHTML('beforeend','<button id="enterHouse" hidden></button>');
    $('townOld').insertAdjacentHTML('afterend','<button id="mapDoors">'+houseSVG+' 小镇指南　 <small>手作与游乐街</small>　›</button>');
    $('homeKeepsakes').insertAdjacentHTML('afterend','<div class="room-frame" id="workShelf"></div><button id="homePack"><b>我的作品</b><small></small></button>');
    $('enterHouse').onclick=()=>{if(this.near)this.open(this.near)};
    $('homePack').onclick=$('yardPack').onclick=()=>this.bag();
    $('doorIndex').onclick=()=>this.directory(1);
    $('yardLegend').insertAdjacentHTML('beforeend','<button id="learnLane"><span>游乐街</span><small>8 games</small></button>');
    $('yardLegend').insertBefore($('learnLane'),$('yardPack'));
    $('learnLane').onclick=()=>this.directory(0);
    $('doorPack').onclick=()=>{$('makerBook').close();this.bag()};
    $('mapDoors').onclick=()=>{$('townBook').close();this.directory()};
    $('bagToTown').onclick=()=>{
      $('craftBag').close();this.bench.close();this.lodge.close();
      if(!this.game.active)this.post.yard();this.directory()
    };
    $('makerNav').innerHTML=sections.map(([n],i)=>'<button data-zone="'+i+'">'+n+'</button>').join('');
    $('makerBook').addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.zone!=null){this.tab=+b.dataset.zone;this.showPage()}
      if(b.dataset.way){this.fast=b.dataset.way==='fast';this.showPage()}
      if(b.dataset.quick!=null){
        $('makerBook').close();this.play(this.rooms[+b.dataset.quick]||list[+b.dataset.quick]);return
      }
      if(b.dataset.room!=null){
        $('makerBook').close();this.travel(this.rooms[+b.dataset.room]||list[+b.dataset.room],this.fast)
      }
    });
    $('craftBag').addEventListener('click',e=>{
      const b=e.target.closest('[data-item]');if(!b)return;
      const item=this.items.find(a=>a.id===b.dataset.item);if(!item)return;
      if(b.dataset.hide){this.display=this.display.filter(q=>q!==item.id);this.persist();this.refreshShelf();this.lodge.refreshGoods();this.listItems();return}
      $('craftBag').close();this.bench.open(list[item.i],item)
    });
    this.refreshShelf();this.lodge=new LodgeWalk(this)
  }
  mount(){
    if(this.rooms.length)return;
    this.rooms=entrances(this.game.paths);this.knit()
  }
  directory(tab){
    if(Number.isInteger(tab))this.tab=tab;
    this.game.release();
    if(!this.rooms.length&&!this.lodge.active){this.post.notify('请在支持 WebGL 的浏览器里打开小镇。');return}
    this.showPage();if(!$('makerBook').open)$('makerBook').showModal()
  }
  showPage(){
    const made=new Set(this.items.map(a=>a.i));
    for(const b of $('makerBook').querySelectorAll('[data-way]'))b.setAttribute('aria-pressed',String(this.fast===(b.dataset.way==='fast')));
    for(const b of $('makerNav').children)b.setAttribute('aria-pressed',String(+b.dataset.zone===this.tab));
    $('makerTally').textContent=this.tab===0?'点一家店，跟小企鹅进去玩。也可以直接开始游戏。':'手作 '+made.size+' / 34 '+'　·　彩蛋集齐 '+this.lodge.guide.total+' 间';
    const badges=awards();
    $('makerBook').querySelector('.makerFine').textContent=this.tab===0?'每家店都藏了两个小机关。完成挑战，收集八枚奖章。':'点一家店进去做手工，也可以把作品带回家。';
    $('makerList').classList.toggle('gameRows',this.tab===0);
    $('makerList').innerHTML=sections[this.tab][1].map(i=>{
      const r=list[i],item=this.items.find(q=>q.i===i),progress=this.bench.drafts.has(i);
      if(r.arcade)return '<div class="arcadeRow"><button data-room="'+i+'"><i class="lilToken" style="--gem:#'+r.wall.toString(16).padStart(6,'0')+'">'+portrait(i-34)+'</i><span><b>'+(badges[r.kind]?'★ ':'')+r.title+'</b><small>'+r.zh+' · '+(r.title===r.subject?r.en:r.subject)+'</small></span></button><button data-quick="'+i+'">开玩</button></div>';
      return '<button data-room="'+i+'" data-theme="'+r.theme+'"><i class="albumIcon" style="--x:'+(i%6*20)+'%;--y:'+(Math.floor(i/6)*20)+'%">'+(item?.thumb?'<img alt="" src="'+item.thumb+'">':'')+'</i><span><b>'+(this.lodge.guide.done(i)?'★ ':this.lodge.guide.got(i).length?'☆ ':'')+r.zh+'</b><small>'+r.title+'　·　'+r.en+'</small></span><em>'+(progress?'继续':made.has(i)?'✓':'›')+'</em></button>'
    }).join('')
  }
  bag(){
    this.game.release();this.listItems();
    if(!$('craftBag').open)$('craftBag').showModal()
  }
  listItems(){
    $('bagTally').textContent=this.items.length+' 件作品　·　'+this.display.length+' 件摆在客厅';
    const box=$('bagItems');box.replaceChildren();
    if(!this.items.length){
      box.innerHTML='<p>背包里还空着呢。<br>去玩具工坊造一辆小火车，或者给姜饼人画个笑脸吧。</p>';return
    }
    for(const item of this.items){
      const r=list[item.i],cell=document.createElement('div'),b=document.createElement('button');
      b.dataset.item=item.id;
      if(item.thumb){const img=new Image();img.src=item.thumb;img.alt=r.title;b.append(img)}
      else b.append(r.en);
      const title=document.createElement('b'),desc=document.createElement('small');
      title.textContent=r.title;desc.textContent=r.zh;b.append(title,desc);cell.append(b);
      if(this.display.includes(item.id)){
        const undo=document.createElement('button');undo.textContent='从客厅收回';undo.dataset.item=item.id;undo.dataset.hide='1';cell.append(undo)
      }
      box.append(cell)
    }
  }
  persist(){return writeLocal(storeKey,{items:this.items,display:this.display})}
  keep(bench){
    const item={i:bench.room.i,id:Date.now().toString(36),name:bench.room.title,data:JSON.parse(JSON.stringify(bench.d)),thumb:bench.thumbnail()};
    this.items.unshift(item);
    if(!this.persist()){
      item.thumb=null;
      if(!this.persist()){
        this.items.shift();bench.say('这里存不下了，清理浏览器空间后再试');return null
      }
    }
    pass.make();this.post.routebook?.made(item.i);this.refreshShelf();return item
  }
  place(item){
    this.display=[item.id,...this.display.filter(id=>id!==item.id)].slice(0,3);
    if(!this.persist())this.post.notify('展示位置只保留到本次离开');
    this.bench.close();this.lodge.close();this.post.exit();this.refreshShelf(true);
    this.game.motif([67,72,76,79,84],.118,'bell');
    const rail=this.post.room.show.railway;
    if((item.i===19||item.i===29)&&rail.handmade){
      rail.start();this.post.room.refreshTrain();$('railControls').hidden=false;
      this.post.room.orchestra.whistle(.15,true);
      this.post.notify(rail.cookieRider?'姜饼人搭上你的小火车了！点「跟车镜头」去找它。':'你做的车头开上了树下的轨道！试试「跟车镜头」。')
    }else if(item.i===1)this.post.notify('小企鹅戴上了你织的围巾！去镇上散步，看看它的新衣服。');
    else this.post.notify('「'+list[item.i].title+'」到家啦！轻点它，还能拿起来玩。')
    this.lodge.home();this.lodge.say('「'+list[item.i].title+'」回家啦！'+(rail.cookieRider?'姜饼人也上车了！':''),4)
  }
  railSurprise(){
    const rail=this.post.room.show.railway;if(!rail.bodies?.length)return;
    const items=this.display.map(id=>this.items.find(v=>v.id===id)),train=items.find(a=>a?.i===19),cookie=items.find(a=>a?.i===29);
    const engine=rail.bodies[0];
    if(rail.handmade?.userData.work!==train?.id){
      retire(rail.handmade);rail.handmade=null;
      for(const node of engine.children)if(node!==rail.beam)node.visible=!train;
      if(train){
        rail.handmade=homeEngine(train.data);rail.handmade.userData.work=train.id;engine.add(rail.handmade)
      }
      rail.dirty=true
    }
    const ticket=train&&cookie;
    if(rail.cookieRider?.userData.work!==ticket?.id){
      retire(rail.cookieRider);rail.cookieRider=null;
      if(ticket){
        const guest=product(list[29],ticket.data).root;
        guest.userData.work=ticket.id;guest.scale.setScalar(.197);guest.position.set(.04,.839,0);
        rail.bodies[1].add(guest);rail.cookieRider=guest;
      }
      rail.dirty=true
    }
  }
  knit(){
    const scarf=this.display.map(id=>this.items.find(v=>v.id===id)).find(q=>q?.i===1);
    this.game.land?.pip?.wear(scarf?.data.a.map(i=>palette[i]))
  }
  refreshShelf(fresh=false){
    this.railSurprise();this.knit();
    this.lodge?.set?.knit();this.lodge?.set?.refreshWall?.();
    const rail=this.post.room.show.railway;let slot=0;
    const holder=$('workShelf');holder.replaceChildren();
    for(const [j,id] of this.display.entries()){
      const item=this.items.find(v=>v.id===id);if(!item)continue;
      // A moving engine and its passenger already have places on the railway.
      if(rail.handmade?.userData.work===id||rail.cookieRider?.userData.work===id)continue;
      const [x,y,w]=homes[slot++],b=document.createElement('button');b.className='madeAtHome';b.dataset.place=j;
      b.setAttribute('aria-label','拿起'+list[item.i].title);b.title=list[item.i].title+' · Play';
      b.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+w*100+'%';
      if(item.thumb){const img=new Image();img.src=item.thumb;img.alt='';b.append(img)}else b.textContent=list[item.i].title;
      b.onclick=()=>this.bench.open(list[item.i],item);holder.append(b);
      if(fresh&&!j)b.animate([{translate:'14vw -27vh',opacity:0,rotate:'-20deg'},{translate:'0 -1vh',opacity:1,rotate:'5deg',offset:.8},{translate:'0 0'}],{duration:1300,easing:'ease-out'})
    }
    $('homePack').querySelector('small').textContent=this.items.length||'制作';
    $('yardPack').innerHTML='<span>背包</span><small>'+this.items.length+' 件作品</small>';
  }
  play(site){
    if(!site?.arcade)return;
    const l=this.lodge;this.game.release();
    if(l.active)l.suspend();
    playArcade(site,this.post,()=>{this.game.release();if(l.active)l.resume()})
  }
  travel(site,jump){
    if(!site)return;
    this.lodge.close();
    if(!this.game.active)this.post.yard();
    const target=this.rooms[site.i];
    if(this.game.active&&target)this.game.go(target,jump)
  }
  open(site){
    if(!site||this.bench.live||!this.game.active)return;
    this.post.closeTalk();this.game.cancel();this.game.release();this.game.mode='walk';this.game.sync();
    if(!this.game.manualView){this.game.yaw=site.yaw;this.game.pitch=.32;this.game.range=6.87}
    this.lodge.open(site)
  }
  arrived(site){
    if(site.roomNo==null)return;
    this.pinned=site;this.near=site;
    queueMicrotask(()=>{if(this.game.active&&this.pinned===site&&!this.bench.live)this.open(site)})
  }
  check(){
    const w=this.game;
    this.near=null;
    if(w.ride||w.mode!=='walk'||w.path.length||this.bench.live)return;
    if(this.pinned&&dist(w.x,w.z,...this.pinned.stop)>1.36)this.pinned=null;
    let best=1.98;
    for(const s of this.rooms){
      const door=dist(w.x,w.z,s.anchor[0],s.anchor[2]),d=dist(w.x,w.z,...s.stop);
      const score=Math.min(d+.26,door);
      if(score<best){this.near=s;best=score}
    }
    if(flags[w.near?.id]!=null)this.near=this.rooms[flags[w.near.id]];
    if(this.pinned)this.near=this.pinned;
    if(!w.near&&this.near)w.near=this.near
  }
  showPrompt(){
    const s=this.near,b=$('enterHouse');
    const hide=!s||this.game.mode!=='walk'||!!this.game.ride||!!this.game.path.length;
    if(b.hidden!==hide)b.hidden=hide;
    if(!b.hidden){
      b.classList.toggle('doorOnly',s===this.game.near);
      if(s===this.game.near)$('townAction').hidden=true;
      if(b.dataset.door!==s.id){b.dataset.door=s.id;b.innerHTML=houseSVG+'<span>进'+s.zh+'<small>'+s.title+'　›</small></span>'}
    }
  }
  tap(eye,dir){
    const site=hitHouse(this.rooms,eye,dir);
    if(!site)return false;
    if(this.near===site)this.open(site);else this.travel(site,false);
    return true
  }
  map(x,z){
    let close=null,limit=2.42;
    for(const r of this.rooms){
      const d=dist(x,z,r.cx,r.cz);
      if(d<limit){close=r;limit=d}
    }
    return close
  }
}
