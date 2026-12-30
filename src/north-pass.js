import {mixedTask,choose,scope,topics,courses} from './northern-school.js';
import {prizes,figurine,regalia,stampArt} from './post-toys.js';
import {group,block,star} from './town-kit.js';
const key='north-pass-26',el=id=>document.getElementById(id);
const styles=['红帽小邮差','薄荷星围脖','蓝莓耳机','云朵绒球','驯鹿小队长','星冠领航员'],prices=[0,15,45,95,160,260];
const medals=[
 ['初雪来信','第一次答对',s=>s.answers,1],
 ['圣诞学者','三科都答对过',s=>s.subjects.length,3],
 ['小发明家','完成两件手作',s=>s.made,2],
 ['巡游邮差','完成空投任务',s=>s.air,3],
 ['金铃探险家','发现不同互动',s=>s.spots.length,10],
 ['北极智多星','累计答对',s=>s.answers,30],
 ['火车收藏家','集齐不同玩具',s=>Object.keys(s.stock).length,8],
 ['游戏小达人','完成不同小游戏',s=>s.games.length,4]
];
const initial={points:0,answers:0,air:0,subjects:[],spots:[],games:[],made:0,dress:0,stock:{},medals:[],mail:[],at:{home:[],yard:[]},order:0};
let s=initial;try{s={...initial,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{}
const pick=a=>a[Math.floor(Math.random()*a.length)],btn=(label,key,kind='')=>'<button type="button" data-north="'+key+'" class="'+kind+'">'+label+'</button>';
function boxSvg(big){
 return '<svg width="74" height="65" viewBox="0 0 90 74" aria-hidden="true"><ellipse cx="45" cy="68" rx="36" ry="5" fill="#77371322"/><g stroke="#864426" stroke-width="1.2"><rect x="15" y="26" width="60" height="40" rx="6" fill="'+(big?'#9c2945':'#147571')+'"/><rect x="11" y="19" width="68" height="14" rx="4" fill="'+(big?'#cf4d48':'#36a296')+'"/><path fill="#ffd573" d="M39 20 Q10 16 26 5 Q35 0 45 16 Q54 0 64 6 Q77 16 51 20 V66 H39 Z"/></g><path d="M19 37H71" stroke="#441a1a55" stroke-width="4"/><text x="22" y="56" font-size="15" fill="#fff2be">✦</text></svg>'
}
const names=['han','math','eng'];
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{pass.post?.notify('本机空间不足，本次进度暂时保留在游戏里。')}
 for(const id of ['yardDisplay','cabinPrize']){
  const b=el(id);if(!b)continue;
  b.innerHTML='成长礼物'+(s.mail.length?' · '+s.mail.length:'')+(id==='yardDisplay'?'<small>'+s.points+' 分</small>':'')
 }
}
function parcel(from,big=false){s.mail.push({id:++s.order,from,big})}
function score(n){
 queueMicrotask(()=>pass.post?.routebook?.refresh());
 s.points+=n;
 for(const [title,,test,goal] of medals)if(!s.medals.includes(title)&&test(s)>=goal){
   s.medals.push(title);parcel(title,true)
 }
 save()
}
function wall(holder,side){
 holder.clear();
 s.at[side].forEach((id,i)=>{
   if(id==null)return;
   const toy=figurine(id),large=id>=8;
   if(side==='home'){
     const a=[0,.52,-.52,1.05,-1.05,1.58,-1.58][i];
     toy.position.set(2.246*Math.sin(a),.092,2.246*Math.cos(a));toy.rotation.y=a;
     toy.scale.setScalar(large?.805:.684)
   }else{
     toy.position.set((i%2?1:-1)*(1.79+.9*Math.floor(i/2)),.088,15.92+.26*(i%2));
     toy.scale.setScalar(large?1.4:.99)
   }
   holder.add(toy)
 })
}
const pass={
 state:s,
 bind(post){this.post=post;save()},
 refresh(){
   const w=this.post?.walk,l=w?.doors.lodge;
   if(l?.active&&l.set?.home&&l.set.pile)wall(l.set.pile,'home');
   if(w?.world?.scene){this.yard??=group(w.world.scene);wall(this.yard,'yard')}
 },
 room(set){
   const h=set.pile=group(set.scene);wall(h,'home');
   const letter=group(set.tree,0,2.218,2.262);
   block(letter,0,0,0,.54,.378,.047,0xffebc9);
   for(const d of [-1,1])block(letter,d*.131,.074,.035,.31,.017,.01,0xb57736).rotation.z=d*.53;
   star(letter,0,-.03,.041,.077,0xd72836);
   set.actions.push(()=>{letter.visible=!!set.doors.post.gifts.wish})
 },
 style(p){
   if(p.uniform===s.dress)return;
   p.uniform=s.dress;p.kit?.removeFromParent();
   if(s.dress){p.kit=regalia(s.dress);p.bird.add(p.kit)}
 },
 answer(k,first=true){
   s.answers++;if(names.includes(k)&&!s.subjects.includes(k))s.subjects.push(k);score(first?5:2)
 },
 discover(id){
   if(s.spots.includes(id))return;
   s.spots.push(id);if(s.spots.length%3===1)parcel('街角发现');score(2)
 },
 game(k){
   if(!s.games.includes(k))s.games.push(k);parcel('游乐街');score(8)
 },
 chapter(name){parcel('星光印章 · '+name,true);score(10)},
 make(){s.made++;parcel('手作工坊');score(8)},
 air(){s.air++;parcel('圣诞老人');score(10)},
 collectAtSleigh(open){
   let m=s.mail.find(g=>g.from==='驯鹿快递');
   if(!m){parcel('驯鹿快递');m=s.mail[s.mail.length-1];save()}
   this.open();this.delivery={m,open};this.question(m)
 },
 open(which='mail'){
   const p=this.post,w=p.walk;w.release();w.doors.lodge?.release();p.sound.hush();
   const d=this.d??=document.createElement('dialog');
   if(!d.isConnected){
     d.id='northPass';d.setAttribute('aria-label','北极成长册');document.body.append(d);
     d.onkeydown=e=>e.stopPropagation();d.onclose=()=>{this.delivery=null;w.release();if(this.voice)this.post.sound.hush();this.voice=false;this.refresh()};
     d.onclick=e=>{const b=e.target.closest('[data-north]');if(b&&!b.disabled)this.select(b.dataset.north,b)}
   }
   if(!d.open)d.showModal();this.draw(which)
 },
 frame(body){
   const d=this.d;
   d.innerHTML='<div class="npHead"><div><small>FROSTBELL　 /　 NORTH POLE</small><h2>企鹅成长册</h2></div><b>✦　'+s.points+' 分</b>'+btn('×','exit','exit')+'</div><div class="npNav">'+
   [['mail','来信'+(s.mail.length?' '+s.mail.length:'')],['toys','摆玩具'],['badges','成就'],['coat','换装'],['study','复习范围'],['tree','我的树']].map(([id,n])=>btn(n,id,this.tab===id?'on':'')).join('')+'</div><section>'+body+'</section>';
   d.querySelector('.exit').ariaLabel='关闭';d.scrollTop=0
 },
 draw(tab){
   this.tab=tab;let h='';
   if(tab==='mail')h=s.mail.length?'<p>圣诞老人的邮袋到了。选一封来信，答对就能打开。</p><div class="npGrid">'+s.mail.slice(0,18).map(m=>btn(boxSvg(m.big)+'<strong>'+(m.big?'金边大礼':'神秘来信')+'</strong><small>'+m.from+'</small>','letter/'+m.id,m.big?'rare':'')).join('')+'</div>':'<div class="npMessage">'+boxSvg(true)+'<h3>下一封信，藏在小镇里</h3><p>试着给壁炉添柴、完成手作，或找圣诞老人送的空投。<br>收集成就，还有一份金边大礼。</p>'+btn('看看成就','badges','hot')+'</div>';
   if(tab==='badges')h='<p>已答对 '+s.answers+' 题　 ·　 成就 '+s.medals.length+' / '+medals.length+'　 ·　 每枚奖章都附赠一份大礼</p><div class="npGrid">'+medals.map(([title,line,get,n])=>'<article class="'+(get(s)>=n?'rare':'')+'"><em>'+(get(s)>=n?'★':'☆')+'</em><strong>'+title+'</strong><small>'+line+'　'+Math.min(get(s),n)+' / '+n+'</small><progress value="'+get(s)+'" max="'+n+'"></progress></article>').join('')+'</div>';
   if(tab==='coat')h='<p>第一次答对得 5 分，改对得 2 分。换装不扣分。</p><div class="npGrid">'+styles.map((style,i)=>btn('<i style="--kit:'+['#b43937','#178579','#354698','#75418c','#b24441','#173f50'][i]+'">'+['❄','✦','♫','☁','♧','♛'][i]+'</i><strong>'+style+'</strong><small>'+(s.dress===i?'正在穿':s.points<prices[i]?'还差 '+(prices[i]-s.points)+' 分':'穿上试试')+'</small>','wear/'+i,s.dress===i?'rare':'')).join('')+'</div>';
   if(tab==='toys')h='<p>收藏 '+Object.keys(s.stock).length+' / '+prizes.length+'　 ·　 家中树下和广场南侧各能摆 7 件。</p><div class="npGrid">'+Object.entries(s.stock).map(([id,n])=>{
     const where=s.at.home.includes(+id)?'home':s.at.yard.includes(+id)?'yard':'';
     return '<article class="'+(+id>=8?'rare':'')+'">'+stampArt(+id)+'<strong>'+prizes[id]+' × '+n+'</strong><small>'+({home:'家中树下',yard:'广场南侧'}[where]||'已收藏')+'</small><div>'+(where?btn('收回','place/'+id+'/bag'):btn('树下','place/'+id+'/home')+btn('广场','place/'+id+'/yard'))+'</div></article>'
   }).join('')+'</div>'+(!Object.keys(s.stock).length?'<p>拆开来信后，就能把玩具摆出来啦。</p>':'');
   if(tab==='study')h='<p>二年级上册 · 默认整册复习。点亮要练的主题，三科各保留至少一项。</p>'+names.map((k,i)=>'<div class="npSubject"><strong>'+courses[i]+'</strong>'+topics[k].map((v,j)=>btn(v,'study/'+k+'/'+j,scope(k).includes(j)?'on':'')).join('')+'</div>').join('')+'<p>语文参考统编版，数学参考人教版，英语是杭州生活主题拓展。题库在本机轮换，用完一轮后重新打乱。</p>';
   if(tab==='tree')h='<div class="npMessage"><em>✧</em><h3>星星的圣诞树</h3><p>照片和愿望都留在这台设备上。</p>'+btn('我的照片','album')+btn('写给 2027','wish','hot')+btn('看树上照片','photo')+'</div>';
   this.frame(h)
 },
 question(m){
   if(!m.task){m.task=mixedTask();m.index=[1,2,3].map(i=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);save()}
   const [k,a]=m.task;
   this.current=m;this.tab='mail';
   this.frame('<div class="npMessage"><small>'+m.from+'　 ·　 '+courses[names.indexOf(k)]+'　 /　 北极小考官</small><h3>'+a[0]+'</h3><div class="npChoices">'+m.index.map(i=>btn(a[i],'pick/'+i)).join('')+'</div><p role="status">'+(k==='eng'?'选出这句话的意思。':'选一个答案帮小企鹅拆开礼物。')+'</p>'+(k==='eng'?btn('▷ 听一听','hear'):'')+btn('看提示','hint')+'</div>')
 },
 select(code,b){
   const [action,a,c]=code.split('/'),i=+a,m=this.current,d=this.d,p=this.post;
   if(action==='exit')return d.close();
   if(['album','wish','photo'].includes(action)){
     d.close();if(action==='wish')p.gifts.reveal(11);else if(action==='photo')document.querySelector('#ornaments .ornament')?.click();else el('album').click();return
   }
   if(action==='letter'){const gift=s.mail.find(t=>t.id===i);if(gift)this.question(gift);return}
   if(action==='study'&&a){
     const list=scope(a);if(list.length===1&&list.includes(+c))return;
     choose(a,list.includes(+c)?list.filter(q=>q!==+c):[...list,+c]);this.draw('study');return
   }
   if(action==='wear'){
     if(s.points<prices[i])return;
     s.dress=i;save();p.sound.cue('place');this.draw('coat');return
   }
   if(action==='place'){
     if(c!=='bag'&&s.at[c].filter(x=>x!=null).length>=7){d.querySelector('section p').textContent='这里摆满了，先收回一个吧。';return}
     for(const list of Object.values(s.at)){const j=list.indexOf(i);if(j>=0)list[j]=null}
     if(c!=='bag'){const list=s.at[c],j=list.indexOf(null);list[j<0?list.length:j]=i}
     save();this.refresh();p.sound.cue('place');this.draw('toys');return
   }
   if(action==='hear'){this.voice=true;p.sound.talk(m.task[1][0]);return}
   if(action==='hint'){d.querySelector('section p').textContent=m.task[0]==='eng'?'听听关键词，把物品、颜色和数量分别找出来。':m.task[1][4];return}
   if(action==='pick'){
     if(!m||!s.mail.includes(m))return;
     if(i!==1){
       m.retry=true;save();b.disabled=true;p.sound.cue('turn');d.querySelector('section p').textContent='再想想。'+(m.task[0]==='eng'?'先找出熟悉的单词。':m.task[1][4]);return
     }
     const pool=prizes.map((_,j)=>j).filter(j=>(j>=8)===m.big&&j!==s.last),newToys=pool.filter(j=>!s.stock[j]),id=pick(newToys.length?newToys:pool);
     s.mail.splice(s.mail.indexOf(m),1);s.last=id;s.stock[id]=(s.stock[id]||0)+1;
     if(m.from==='驯鹿快递')s.sleighToy=id;
     this.answer(m.task[0],!m.retry);this.current=null;
     [67,72,76,79,84].forEach((n,j)=>p.sound.voice(n,.132*j,.53,'bell',0,.084));
     if(this.delivery?.m===m){
       const show=this.delivery.open;this.delivery=null;d.close();show(id,prizes[id]);return
     }
     this.frame('<div class="npMessage unwrap"><em>'+stampArt(id)+'</em><small>答对啦　 +'+(m.retry?2:5)+' 分</small><h3>'+prizes[id]+'</h3><p>'+m.task[1][1]+'　 ·　 '+(m.big?'金边典藏':'新玩具')+'</p>'+btn('去摆放','toys','hot')+btn('看看来信','mail')+'</div>');return
   }
   this.draw(action)
 }
};
export {pass};
