import {all} from './town-map.js';
import {cast,portrait} from './tiny-faces.js';
import {list} from './maker-names.js';
import {pass} from './north-pass.js';
const $=id=>document.getElementById(id);
const home=[['fire','添一把柴'],['bear','抱抱小熊'],['horse','骑木马'],['gram','听留声机'],['soldier','敲小鼓'],['cocoa','煮可可'],['window','让雪落下'],['clock','叫醒布谷鸟'],['train','给火车鸣笛'],['chest','打开百宝箱'],['couch','坐一坐'],['tree','看看照片与心愿'],['plane','放飞纸飞机']];
const visits=['robin','ducks','trio','snow','cocoa','carol','rail','tune','balloon','pond','lamps','mail','mill','stars','bakery','bells','ever','deer'];
const phrases={rail:'坐小火车，按一下鸣笛',balloon:'飞上天空，再点放烟花',tune:'在音乐厅弹一个音',snow:'连滚三个雪球堆成雪人',deer:'答对一道题，接住礼物',ever:'点亮广场的夜空'};
const postOffices=[19,2,5,10,13,17];
const signs=['家','雪','友','玩','学','造','邮'],places=['暖炉边的约定','跟着铃声逛小镇','八位新朋友','游乐街大挑战','雪地小学堂','手作小工匠','圣诞老人来信'];
const pocket='frostbell-star-route';
function seen(){try{return JSON.parse(localStorage.getItem(pocket)||'{}')||{}}catch{return {}}}
const mark='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 28L9 45l9-4 4 5 5-15m7-3 6 17-9-4-4 5-5-15" fill="#cf3c31"/><circle cx="24" cy="19" r="17" fill="#faca6b" stroke="#fff0ab" stroke-width="2"/><circle cx="24" cy="19" r="13" fill="#24766b" stroke="#b9743b"/><path d="m24 6 3 9 10 4-10 3-3 10-3-10-10-3 10-4Z" fill="#fff2b0"/></svg>';
export class StarRoute{
 constructor(post){
   this.p=post;const w=this.w=post.walk,l=this.l=w.doors.lodge;
   const data=this.data=seen();data.books??=[];data.crafts??=[];
   this.s=pass.state;this.book=Number.isInteger(data.tab)?data.tab:0;
   this.buttons=[$('airDock'),l.shell.querySelector('.cabinShort')].map((p,i)=>{
    const b=document.createElement('button');b.className='trailButton';b.id=i?'roomRoute':'streetRoute';
    b.onclick=()=>this.open();p.prepend(b);return b
   });
   const d=this.d=document.createElement('dialog');d.id='starRoute';d.setAttribute('aria-label','小企鹅的星光任务卡');
   d.innerHTML='<header>'+mark+'<div><small>POLAR EXPRESS　 /　2026</small><h2>小企鹅的星光任务卡</h2></div><button aria-label="收起任务卡" data-close>×</button></header><nav aria-label="选择任务章节"></nav><div class="trailPage"><div class="trailHero"></div><div class="trailRows"></div></div><footer></footer>';
   document.body.append(d);
   d.onclick=e=>{
     const b=e.target.closest('button');if(!b)return;
     if(b.hasAttribute('data-close'))return d.close();
     if(b.dataset.chapter!=null){this.select(+b.dataset.chapter);this.draw();return}
     const row=this.active[+b.dataset.job];if(!row)return;
     d.close();this.begin(row,b.hasAttribute('data-quick'))
   };
   this.p.routebook=this;this.w.routebook=this;this.l.routebook=this;
   this.refresh()
 }
 persist(){try{localStorage.setItem(pocket,JSON.stringify(this.data))}catch{}}
 select(n){this.data.tab=this.book=n;this.persist()}
 mark(k){if(!this.data[k]){this.data[k]=true;this.persist();this.refresh()}}
 made(i){if(!this.data.crafts.includes(i)){this.data.crafts.push(i);this.persist()}this.refresh()}
 jobs(){
   const s=this.s,w=this.w,l=this.l,history=this.data;
   const room=i=>{
     const a=list[i],secrets=l.guide,got=secrets.got(i),every=secrets.done(i);
     const completed=a.arcade?s.games.includes(a.kind):history.crafts.includes(i)||w.doors.items.some(v=>v.i===i);
     const hint=!every?'找齐屋里的彩蛋'+(got.length?' · 已找到 '+got.length+' 个':''):completed?'这一站的任务完成啦':a.arcade?'在桌边完成「'+a.title+'」':'在工作台做出「'+a.title+'」，记得带回家';
     return {room:i,name:a.zh,note:(!every?a.title+'　·　':'')+hint,done:completed&&every,completed}
   };
   const list1=home.map(([id,name])=>({home:id,name,note:id==='plane'?'坐上纸飞机，听圣诞老人介绍小镇':'点带路，企鹅会走到它旁边',done:s.spots.includes('home-'+id)||!!history['home-'+id]}));
   const list2=visits.map(id=>{
    const place=all.find(a=>a.id===id),special=['balloon','tune','rail','snow'].includes(id);
    return {site:place,name:place.zh,note:phrases[id]||place.do+'　·　'+place.en,done:id==='deer'?s.sleighToy!=null:special?!!history[id]:s.spots.includes('town-'+id)}
   });
   const pals=cast.map(([name,,,,,,game],i)=>({friend:i,name:name+' · '+game,note:'和'+name+'一起完成挑战',done:!!w.friends?.starred.has(i)||!!history['pal'+i]}));
   const air=[1,2,3].map(n=>({parcel:n,name:['接住第一份礼物','再找一份空投','最后一份惊喜'][n-1],note:'跟着航班找礼物，完成包裹里的挑战',done:s.air>=n}));
   const cards=postOffices.map(i=>({letter:i,name:'贺卡 · '+list[i].zh,note:'走到门前，把贺卡投进邮箱',done:!!history['letter'+i]||!!w.postRoute?.sent.includes(i)}));
   return [list1,list2,pals,[34,35,36,37,38].map(room),[39,40,41].map(room),[19,29,...Array.from({length:34},(_,i)=>i).filter(i=>i!==19&&i!==29)].map(room),air.concat(cards)]
 }
 refresh(){
   if(!this.buttons)return;
   const groups=this.jobs(),rows=groups.flat(),n=rows.filter(x=>x.done).length;
   for(const [i,g] of groups.entries())if(g.every(j=>j.done)&&!this.data.books.includes(i)){
    this.data.books.push(i);this.persist();pass.chapter(places[i])
   }
   const text='任务路线　'+n+'/'+rows.length;
   if(this.count!==n){this.count=n;for(const b of this.buttons)b.innerHTML=mark+'<span>'+text+'</span>'}
   if(this.d.open)this.draw()
 }
 open(){
   this.w.release();this.l.release();this.refresh();
   if(this.l.active)this.select(!this.l.site?0:this.l.site.i<34?5:this.l.site.i<39?3:4);
   else if(!this.data.visited){
     this.data.visited=true;this.select(1)
   }
   if(!this.d.open)this.d.showModal();this.draw()
 }
 draw(){
   const groups=this.jobs(),d=this.d,k=this.book,rows=this.active=groups[k];
   const current=this.l.active?this.l.site?.i:null;
   let next=rows.findIndex(a=>!a.done&&a.room!=null&&a.room===current);
   if(next<0)next=rows.findIndex(a=>!a.done);
   const job=rows[next];
   d.querySelector('nav').innerHTML=groups.map((g,i)=>'<button data-chapter="'+i+'" aria-pressed="'+(i===k)+'"><b>'+signs[i]+'</b><span>'+places[i]+'<small>'+g.filter(a=>a.done).length+' / '+g.length+'</small></span></button>').join('');
   d.querySelector('.trailHero').innerHTML='<div><small>第 '+(k+1)+' 章　·　已获 '+this.data.books.length+' 枚大印章</small><h3>'+places[k]+'</h3><p>'+(job?'下一站　'+job.name+'　·　'+job.note:'集齐了！到成长礼物里看看你的大礼。')+'</p></div>'+portrait([6,0,4,2,1,3,7][k]);
   const grid=d.querySelector('.trailRows');
   grid.innerHTML=rows.map((a,i)=>'<button data-job="'+i+'" class="'+(a.done?'stamped':i===next?'next':'')+'"><b>'+(a.done?'✓':String(i+1).padStart(2,'0'))+'</b><span>'+a.name+'<small>'+a.note+'</small></span><i>›</i></button>').join('');
   grid.scrollTop=Math.max(0,(grid.children[next]?.offsetTop||0)-6);
   const chapter=groups.findIndex(g=>g.some(a=>!a.done));
   d.querySelector('footer').innerHTML=job?'<small>点任一站也能带路，进度自动保存</small>'+(job.site||job.letter!=null||job.room!=null&&job.room!==current?'<button data-quick data-job="'+next+'">闪现到达</button>':'')+'<button class="goldRoute" data-job="'+next+'">带我去　›</button>':chapter>=0?'<button class="goldRoute" data-chapter="'+chapter+'">继续下一章　›</button>':'<button data-close>全部完成啦！</button>'
 }
 begin(a,fast){
   const l=this.l,w=this.w;
   this.stop=null;this.pending=null;
   if(a.home){
     if(!l.active||l.site){this.pending='home';this.nextHome=a.home;l.home()}
     else l.go(l.set.hits.find(x=>x.id===a.home));return
   }
   if(a.room!=null&&l.active&&l.site?.i===a.room){this.advance(a.room);return}
   if(l.active)l.leave();
   if(!w.active)this.p.yard();
   if(!w.active)return;
   if(a.room!=null){this.pending=a.room;w.go(w.doors.rooms[a.room],fast);return}
   this.pending=null;
   if(a.site){this.stop=a.site;w.go(a.site,fast);return}
   if(a.friend!=null){const f=w.friends;f.open(f.all[a.friend],true);return}
   if(a.letter!=null){
    const job=w.postRoute.jobs.find(j=>j.house===a.letter);
    if(w.postRoute.sent.includes(job.house)){w.go(job,fast);return}
    this.stop=job;w.go(job,fast);w.postRoute.job=job;return
   }
   if(a.parcel){
    const n=w.night,p=n.data;
    if(!p.ready||p.won.length===3){n.start(true);return}
    n.rideTo([0,1,2].find(i=>!p.won.includes(i)))
   }
 }
 arrived(site){
   if(!site||site!==this.stop)return;
   this.stop=null;
   queueMicrotask(()=>{if(this.w.active&&!this.l.active&&!this.w.dest&&!this.w.ride){
    if(site.house!=null)this.w.postRoute.deliver();else this.w.act(site)
   }})
 }
 inside(){
   const l=this.l,room=l.site?.i??'home';this.refresh();
   const pending=this.pending;this.pending=null;if(pending!==room)return;
   const set=l.set,home=this.nextHome;
   const start=()=>{
     if(!l.active||l.suspended||l.set!==set||l.path.length||l.keys.size||l.padId!=null||l.airTour)return;
     if(l.shell.dataset.arrival){requestAnimationFrame(start);return}
     if(room==='home')l.go(set.hits.find(x=>x.id===home));else this.advance(room)
   };
   requestAnimationFrame(start)
 }
 advance(i){
   const l=this.l,a=l.set.shop.effects.find(x=>!l.guide.got(i).includes(x.id))||l.set.hits.find(x=>x.id==='bench');
   if(a){l.say('下一步　'+a.zh);l.go(a)}
 }
}
