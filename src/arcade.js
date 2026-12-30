import {pass} from './north-pass.js';
import {lamps,partner} from './tiny-faces.js';
const scenery=['./room/back34.webp','./room/back35.webp','./room/back36.webp','./room/back37.webp','./room/back38.webp','./room/back39.webp','./room/back40.webp','./room/back41.webp'];
import {match} from './chess-table.js';
import {lesson,shuffle} from './little-lessons.js';
const bell='33303330351230004444433332232100',songs=[
 ['小星星','115566504433221055443320554433201155665044332210'],
 ['铃儿响叮当',bell],
 ['欢乐颂','33455432112332203345543211232110'],['自由弹奏','']
];
// Non-WebAudio fallback for embedded browsers. Generate each note only on first use.
function hammer(tone){
 const hz=22050,n=hz,wav=new ArrayBuffer(44+n*2),v=new DataView(wav);
 const text=(i,t)=>{for(const c of t)v.setUint8(i++,c.charCodeAt(0))};
 const u16=(i,j)=>v.setUint16(i,j,true),u32=(i,j)=>v.setUint32(i,j,true);
 text(0,'RIFF');u32(4,36+n*2);text(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);u32(24,hz);u32(28,2*hz);u16(32,2);u16(34,16);text(36,'data');u32(40,n*2);
 for(let i=0;i<n;i++){
   const t=i/hz,a=t*2*Math.PI*261.625565*2**(tone/12);
   const y=Math.sin(a)+.36*Math.sin(2.001*a)*Math.exp(-7*t)+.138*Math.sin(3.004*a)*Math.exp(-10*t);
   v.setInt16(44+i*2,Math.round(7200*Math.min(1,t*150)*Math.exp(-6*t)*y),true)
 }
 return URL.createObjectURL(new Blob([wav],{type:'audio/wav'}))
}
function piano({round,main,aside,note,award,onLeave,tip,post}){
 const music=post.sound.music,alpha='CDEFGABC',tones=[0,2,4,5,7,9,11,12],held=new Map(),samples=new Map();
 let song=0,step=0,autoplay=false,tm,ac,practice=0;
 music.playingKeys=true;music.mixMusic();
 function finish(){
   clearTimeout(tm);autoplay=false;held.clear();
   for(const a of samples.values()){a.pause();URL.revokeObjectURL(a.src)}
   if(ac)ac.close().catch(()=>{});
   music.playingKeys=false;music.mixMusic()
 }
 onLeave(finish);
 let recording=false,tape=[],recAt=0,echoing=false,playTimer;
 onLeave(()=>clearTimeout(playTimer));
 function keep(){
   if(!autoplay)round.put({song,step,tape:tape.map(([n,t])=>[n,t])})
 }
 const songKeys=()=>songs[song][1].replaceAll('0','');
 aside.innerHTML='<div class="songList">'+songs.map(([n],i)=>'<button data-music="'+i+'">'+n+'</button>').join('')+'</div><div class="actionPair"><button id="perform">听示范</button><button id="startOver">从头弹</button></div><div class="actionPair"><button id="tape">录一段</button><button id="relisten" disabled>听录音</button></div>';
 main.innerHTML='<div class="pianoCase"><div class="melody"></div><div class="keys">'+tones.map((v,j)=>'<button data-key="'+v+'" aria-label="'+alpha[j]+(j===7?'5':'4')+'"><span>'+(j+1)+'</span><b>'+alpha[j]+'</b></button>').join('')+[0,1,3,4,5].map(i=>'<button class="sharp" aria-label="'+alpha[i]+'升半音" data-key="'+(tones[i]+1)+'" style="left:'+(i+1)*12.5+'%"></button>').join('')+'</div></div>';
 const get=q=>aside.querySelector(q),keys=main.querySelector('.keys'),mel=main.querySelector('.melody');
 function draw(){
   const seq=songKeys(),n=Math.min(Math.max(0,step-2),Math.max(0,seq.length-9));
   get('#perform').textContent=autoplay?'停止':'听示范';get('#perform').disabled=!seq;
   [...get('.songList').children].forEach((el,i)=>el.setAttribute('aria-pressed',i===song));
   mel.innerHTML=seq?seq.slice(n,n+9).split('').map((x,j)=>'<b class="'+(n+j===step?'lead':n+j<step?'played':'')+'">'+x+'</b>').join('')+'<small>'+step+' / '+seq.length+'</small>':'随手滑过黑键和白键，弹自己的旋律';
   [...keys.children].forEach(el=>el.classList.toggle('nextKey',+el.dataset.key===tones[+seq[step]-1]))
 }
 function strike(tone,advance=true){
   const key=keys.querySelector('[data-key="'+tone+'"]');
   const taped=recording&&advance&&!autoplay;
   if(taped){
     if(!tape.length)recAt=performance.now();tape.push([tone,performance.now()-recAt]);if(tape.length>=120)record(false)
   }
   const mark=document.createElement('i');mark.className='skyNote';mark.textContent=tone%2?'♫':'♪';mark.style.left=(key.offsetLeft+(key.classList.contains('sharp')?0:key.offsetWidth*.5))+'px';keys.append(mark);mark.onanimationend=()=>mark.remove();
   key.classList.add('hitKey');clearTimeout(key.off);key.off=setTimeout(()=>key.classList.remove('hitKey'),220);
   if(advance&&songKeys()&&tones[+songKeys()[step]-1]===tone){
     step++;draw();if(step===songKeys().length&&!autoplay)award('小琴师')
   }
   if(!autoplay&&advance&&(taped||songKeys()))keep();
   if(!music.effectsOn){tip('音效已关闭。轻点上方「音效关」可开启声音。');return}
   const Device=window.AudioContext||window.webkitAudioContext;
   try{if(!music.ctx&&!ac&&Device)ac=new Device()}catch{}
   const ctx=music.ctx||ac;
   if(!ctx){
     if(!samples.has(tone))samples.set(tone,new Audio(hammer(tone)));
     const sample=samples.get(tone);try{sample.currentTime=0}catch{}
     sample.play()?.catch(()=>tip('这个浏览器无法发声，仍可跟着琴键练习。'));return
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   const time=ctx.currentTime;
   for(const [p,amp,len] of [[1,.145,1.6],[2.001,.057,.82],[3.004,.025,.55],[4.012,.011,.26]]){
     const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=261.625565*2**(tone/12)*p;
     g.gain.setValueAtTime(.001,time);g.gain.exponentialRampToValueAtTime(amp,time+.009);g.gain.exponentialRampToValueAtTime(.0001,time+len);
     o.connect(g).connect(music.effectsGain||ctx.destination);o.start(time);o.stop(time+len);o.onended=()=>{g.disconnect();o.disconnect()}
   }

 }
 function glide(e){
   const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-key]');
   if(!el||!held.has(e.pointerId))return;
   const t=+el.dataset.key,last=held.get(e.pointerId);
   if(t===last)return;
   if(tones.includes(last)&&tones.includes(t)){
     const d=Math.sign(t-last);for(let k=last+d;k!==t;k+=d)if(tones.includes(k))strike(k)
   }
   held.set(e.pointerId,t);strike(t)
 }
 keys.onpointerdown=e=>{e.preventDefault();if(autoplay)stop();held.set(e.pointerId,-1);keys.setPointerCapture(e.pointerId);glide(e)};
 keys.onpointermove=glide;keys.onpointercancel=keys.onpointerup=e=>held.delete(e.pointerId);
 keys.onclick=e=>{if(e.detail===0&&e.target.matches('button'))strike(+e.target.dataset.key)};
 function record(on){
   recording=on;if(on){tape=[];tip('开始弹吧！只记下琴键，最多 120 个音。')}else if(tape.length)tip('录下了 '+tape.length+' 个音。点「听录音」欣赏自己的作品。');
   get('#relisten').disabled=on||!tape.length;get('#tape').setAttribute('aria-pressed',on);get('#tape').textContent=on?'结束录制':'录一段'
 }
 function quiet(){clearTimeout(playTimer);echoing=false;get('#relisten').textContent='听录音'}
 get('#tape').onclick=()=>{if(autoplay)stop();quiet();record(!recording)};
 get('#relisten').onclick=()=>{
   if(echoing)return quiet();if(autoplay)stop();echoing=true;get('#relisten').textContent='停止播放';let n=0;
   function playBack(){
     strike(tape[n][0],false);n++;if(n===tape.length)return quiet();
     playTimer=setTimeout(playBack,Math.min(3500,tape[n][1]-tape[n-1][1]))
   }playBack()
 };
 function stop(restart=false){
   quiet();if(recording)record(false);
   if(autoplay)step=practice;
   autoplay=false;clearTimeout(tm);
   if(restart){step=0;keep()}
   draw();tip('沿着金色琴键弹，手指左右滑动试试。')
 }
 get('#perform').onclick=()=>{
   if(autoplay)return stop();quiet();if(recording)record(false);practice=step;step=0;autoplay=true;draw();let n=0;
   function play(){
     if(n>=songs[song][1].length){stop();return}
     const key=+songs[song][1][n++];if(key)strike(tones[key-1]);tm=setTimeout(play,382)
   }play()
 };
 get('#startOver').onclick=()=>stop(true);
 get('.songList').onclick=e=>{if(e.target.dataset.music==null)return;song=+e.target.dataset.music;stop(true)};
 const s=round.saved;
 if(s&&Number.isInteger(s.song)&&songs[s.song]&&Number.isInteger(s.step)&&s.step>=0&&
   s.step<=songs[s.song][1].replaceAll('0','').length&&Array.isArray(s.tape)&&s.tape.length<=120&&
   s.tape.every(t=>Array.isArray(t)&&Number.isInteger(t[0])&&t[0]>=0&&t[0]<=12&&Number.isFinite(t[1])&&t[1]>=0)){
   ({song,step,tape}=s);stop();record(false);
   if(step||tape.length)tip(step&&step===songKeys().length?'这首曲子已经弹完，点「从头弹」再来一次。':'已接上上次的琴谱。点「从头弹」重新练习。')
 }else stop()
}
function puzzle({round,main,aside,award,tip,note}){
 const art=[['肉桂面包店', './room/puzzle29.webp'], ['玩具工坊', './room/puzzle19.webp'], ['月兔灯会', './room/puzzle38.webp'], ['极光琴房', './room/puzzle36.webp'],['松风棋院', './room/puzzle34.webp'],['星珠算坊', './room/puzzle40.webp']];
 let n=3,scene=0,a=[],first=-1,steps=0,done=false,down=null,preview=false;
 main.innerHTML='<div class="mosaic"></div>';
 const grid=main.firstChild;
 aside.innerHTML='<div class="littlePrint"></div><div class="sizes">'+[3,4,5].map(i=>'<button>'+i+' × '+i+'</button>').join('')+'</div><div class="readout"></div><div class="actionPair"><button id="peek">看原图</button><button id="pairHint">找一对</button></div><div class="actionPair"><button id="picture">换一张</button><button id="mix">再拼一次</button></div>';
 const get=q=>aside.querySelector(q);
 function draw(){
   grid.style.setProperty('--dim',n);grid.style.setProperty('--art','url("'+art[scene][1]+'")');
   get('#peek').textContent=preview?'回到拼图':'看原图';
   get('.littlePrint').style.backgroundImage='url("'+art[scene][1]+'")';
   get('.readout').textContent=art[scene][0]+' · '+steps+' 步';
   [...get('.sizes').children].forEach((b,i)=>b.setAttribute('aria-pressed',n===i+3));
   grid.classList.toggle('framed',done||preview);
   grid.innerHTML=a.map((id,i)=>{
     const v=preview?i:id;
     return '<button data-tile="'+i+'" aria-label="图块 '+(i+1)+'" class="'+(first===i?'picked':'')+'" style="background-position:'+100*(v%n)/(n-1)+'% '+100*Math.floor(v/n)/(n-1)+'%"></button>'
   }).join('')
 }
 function restart(){
   down=null;done=preview=false;steps=0;first=-1;a=shuffle(Array.from({length:n*n},(_,j)=>j));
   if(a.every((v,i)=>v===i))a.reverse();keep();tip('拖动两块图片交换，也可以依次点两块。');draw()
 }
 function keep(){round.put(done?null:{n,scene,a:a.slice(),steps})}
 function swap(i,j){
   if(preview||done)return;
   if(i===j){if(first<0){first=i;draw();note(59);return}i=first}
   if(i!==j){[a[i],a[j]]=[a[j],a[i]];steps++;note(a[i]===i||a[j]===j?76:64)}
   first=-1;done=a.every((v,l)=>v===l);keep();draw();if(done)award('拼图家')
 }
 const at=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-tile]');
 grid.onpointerdown=e=>{
   if(down||!at(e)||preview||done)return;
   e.preventDefault();const el=at(e);down={id:e.pointerId,el,x:e.clientX,y:e.clientY};
   grid.setPointerCapture(e.pointerId);el.classList.add('lifted')
 };
 grid.onpointermove=e=>{if(down?.id===e.pointerId)down.el.style.transform='translate('+(e.clientX-down.x)+'px,'+(e.clientY-down.y)+'px)'};
 grid.onpointerup=e=>{if(down?.id!==e.pointerId)return;const {el}=down;down=null;el.classList.remove('lifted');el.style.transform='';const target=at(e);if(target)swap(+el.dataset.tile,+target.dataset.tile)};
 grid.onpointercancel=()=>{down=null;draw()};
 grid.onclick=e=>{if(!e.detail&&e.target.matches('[data-tile]'))swap(+e.target.dataset.tile,+e.target.dataset.tile)};
 get('#pairHint').onclick=()=>{
   if(done)return;
   const i=a.findIndex((v,j)=>v!==j);
   preview=false;first=i;draw();grid.children[a[i]].classList.add('pair');note(71);tip('把金框里的图块放进薄荷色框里。')
 };
 get('#peek').onclick=()=>{preview=!preview;draw()};get('#mix').onclick=restart;
 get('#picture').onclick=()=>{scene=(scene+1)%art.length;restart()};
 [...get('.sizes').children].forEach((b,i)=>b.onclick=()=>{n=i+3;restart()});
 const saved=round.saved;
 if(saved&&[3,4,5].includes(saved.n)&&Number.isInteger(saved.scene)&&art[saved.scene]&&
   Number.isSafeInteger(saved.steps)&&saved.steps>=0&&Array.isArray(saved.a)&&saved.a.length===saved.n**2&&
   new Set(saved.a).size===saved.a.length&&saved.a.every(x=>Number.isInteger(x)&&x>=0&&x<saved.a.length)&&
   saved.a.some((v,i)=>v!==i)){
    ({n,scene,a,steps}=saved);draw();tip(steps?'拼图留在上次的位置。继续拼，或点「再拼一次」。':'拖动两块图片交换，也可以依次点两块。')
 }else restart()
}
// Save only small pieces of game state, never canvas pixels, audio or DOM.
const sessionRounds=new Map();
function checkpoint(kind){
 const key='frostbell-round-v1-'+kind;
 let saved;
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 if(sessionRounds.has(key))saved=sessionRounds.get(key);
 return {saved,put(state=null){
   sessionRounds.set(key,state);
   try{
     if(state)localStorage.setItem(key,JSON.stringify(state));
     else localStorage.removeItem(key);
     sessionRounds.delete(key)
   }catch{} // Private windows with storage disabled still keep this session.
 }}
}
const badgeKey='frostbell-school-awards';
export function awards(){try{return JSON.parse(localStorage.getItem(badgeKey))||{}}catch{return {}}}
export function playArcade(site,post,resume){
 const d=document.createElement('dialog'),leave=[],stars=awards(),snd=post.sound;
 d.id='schoolPlay';d.className='school '+site.kind;d.setAttribute('aria-label',site.title);
 d.style.setProperty('--gem','#'+site.wall.toString(16).padStart(6,'0'));
 d.style.setProperty('--winter','url("'+scenery[site.i-34]+'")');
 d.innerHTML=lamps()+'<div class="schoolTop"><div><small>'+site.zh+'　·　'+(site.subject.startsWith('二')?site.subject:site.en)+'</small><h2>'+site.title+'</h2></div><span class="won"></span><button id="classSound"></button><button id="endClass" autofocus>返回　×</button></div><div class="schoolBody"><div class="mainGame"></div><div class="gameAside"></div></div><p class="classTip" role="status"></p>';
 document.body.append(d);
 const pick=q=>d.querySelector(q),note=(v,delay=0)=>{if(snd.music.effectsOn&&snd.music.ctx)snd.voice(v,delay,.35,'wood',0,.095)};
 const tip=t=>pick('.classTip').textContent=t;
 const paint=()=>{pick('.won').textContent=stars[site.kind]?'★ '+stars[site.kind]:'奖章　'+Object.keys(stars).length+' / 8';pick('#classSound').textContent='音效'+(snd.music.effectsOn?'开':'关')};
 const award=name=>{pass.game(site.kind);
   const medal=document.createElement('strong');medal.className='prize';medal.textContent='★　'+name+'　★';d.append(medal);medal.onanimationend=()=>medal.remove();stars[site.kind]=name;try{localStorage.setItem(badgeKey,JSON.stringify(stars))}catch{}paint();tip('拿到「'+name+'」奖章！　已收集 '+Object.keys(stars).length+' / 8');[60,64,67,72,79].forEach((v,i)=>note(v,i*.1))};
 pick('#endClass').onclick=()=>d.close();
 pick('#classSound').onclick=()=>{document.getElementById('effects').click();paint()};
 d.addEventListener('close',()=>{for(const fn of leave)fn();d.remove();resume()},{once:true});
 d.addEventListener('keydown',e=>e.stopPropagation());
 d.showModal();paint();
 const run={chess:match,xiangqi:match,puzzle,keys:piano}[site.kind]||lesson;
 run({round:checkpoint(site.kind),main:pick('.mainGame'),aside:pick('.gameAside'),site,post,tip,note,award,onLeave:fn=>leave.push(fn)});
 pick('.gameAside').insertAdjacentHTML('beforebegin',partner(post.walk.palID??(site.i-34),site.i-34));
 const panel=document.createElement('section');panel.className='gameCabinet';pick('.schoolBody').append(panel);
 panel.append(pick('.palCard'),pick('.gameAside'))
}
