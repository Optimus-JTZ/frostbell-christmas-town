import {pass} from './north-pass.js';
import {nextTask} from './northern-school.js';
const names=['接通雪夜列车','小鹿的镜子','钟楼回声','松林识字','雪橇算术','麋鹿口信'],english=['NIGHT RAIL','MIRROR LIGHTS','BELL TOWER','WINTER WORDS','SNOW MATH','REINDEER RADIO'],paint=['莓果红','薄荷绿','极光蓝','葡萄紫'];
const colours=['#bc3c35','#0c907c','#335ac7','#913278'];
const pick=n=>Math.floor(Math.random()*n),ids=n=>Array.from({length:n},(_,i)=>i);
const railIcon='<svg viewBox="0 0 80 65"><path d="M4 51h71L62 62H15Z" fill="#326076"/><path d="M35 24h25v22H35zM52 8h12l-2 17H55z" fill="#ac3432" stroke="#76292c" stroke-width="3"/><path d="M10 9h26v37H10z" fill="#217366"/><path fill="#ffd880" d="M5 5h36v7H5zm10 12h14v13H15zM6 39h61v6H6z"/><rect x="60" y="24" width="9" height="18" rx="3" fill="#ffc773"/><g fill="#f9ca78" stroke="#492633" stroke-width="5"><circle cx="19" cy="49" r="11"/><circle cx="40" cy="50" r="9"/><circle cx="60" cy="51" r="8"/></g></svg>';
const star='<svg viewBox="0 0 60 60"><path fill="currentColor" d="M30 2 39 20 59 24 44 38 47 58 30 48 12 58 16 38 1 24 21 20Z"/><path fill="#fff" opacity=".37" d="M30 2v29L1 24 21 20zM30 31l17 27-17-10z"/></svg>';
const bell='<svg viewBox="0 0 72 78"><ellipse cx="36" cy="63" rx="10" ry="11" fill="#e7973f"/><circle cx="36" cy="15" r="9" fill="none" stroke="#f6c074" stroke-width="5"/><path d="M7 61C24 50 6 14 36 14s13 36 29 47Z" fill="#f6c065"/><path d="M36 14c30 0 13 36 29 47H43Z" fill="#c9702e"/><path d="M23 39Q22 22 34 21" fill="none" stroke="#fff1c8" stroke-width="5" stroke-linecap="round"/><path d="M7 61h58" stroke="#ffda8d" stroke-width="10" stroke-linecap="round"/></svg>';
const icon=[railIcon,star,bell,...['字','×','A'].map(x=>'<svg viewBox="0 0 86 74"><circle cx="43" cy="37" r="34" fill="#1a6c65"/><text x="43" y="50" text-anchor="middle" font-size="37" fill="#fff2af">'+x+'</text></svg>')];
const plane='<svg viewBox="0 0 90 70"><path fill="currentColor" d="M3 38l3-19 8 2 5 11 15-1L25 3l11-1 23 27c25-2 28 4 28 7s-6 9-27 6L36 69l-11-3 10-24-15-1-8 11H4z"/><path d="M57 29h13l4 6-18 1" fill="#ffe6a6"/></svg>';
const dirs=[-4,1,4,-1],which=(a,b)=>dirs.indexOf(b-a);
const paths=[
 [8,9,5,6,2,3],[4,5,9,10,6,7],[12,8,4,5,6,10,11],[0,4,8,9,13,14,10,6,7],
 [4,0,1,5,9,10,14,15],[8,12,13,9,5,1,2,6,7],[0,1,5,4,8,12,13,14,10,11],
 [12,13,9,8,4,5,1,2,3,7,11]
];
function track(d){
  return '<svg viewBox="0 0 100 100"><g fill="none"><path d="'+d+'" stroke="#552d21" stroke-width="52" stroke-dasharray="8 9"/><path d="'+d+'" stroke="#372237" stroke-width="35"/><path d="'+d+'" stroke="currentColor" stroke-width="30"/><path d="'+d+'" stroke="#633c30" stroke-width="19"/><path d="'+d+'" stroke="#916143" stroke-width="19" stroke-dasharray="7 10"/></g></svg>'
}
const rails=[track('M50 -1V101'),track('M50 -1Q50 50 101 50')];
export class ParcelGames{
  constructor(flight){
    this.f=flight;this.w=flight.w;this.turn=0;
    const d=this.d=document.createElement('dialog');
    d.id='nightGames';d.setAttribute('aria-label','北极夜航邮局');document.body.append(d);
    d.onclose=()=>{if(!d.open){this.turn++;this.w.release()}};
    d.onclick=e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      const k=b.dataset;
      if(k.close!=null)return d.close();
      if(k.game!=null){if(this.f.data.won.includes(+k.game))return;d.close();return this.f.rideTo(+k.game)}
      if(k.paint!=null){this.f.data.paint=+k.paint;this.f.update();this.open();return}
      if(k.action==='show'){d.close();return this.f.start(true)}
      if(k.action==='menu')return this.open();
      if(k.action==='read')return this.listen?.();
      if(this.solved)return;
      if(k.action==='hint')this.hint?.();
      if(k.cell!=null)this.move(+k.cell)
    }
  }
  later(t,fn){const n=this.turn;setTimeout(()=>{if(n===this.turn&&this.d.open)fn()},t)}
  sound(n){this.w.motif([n],.05,'glass')}
  say(s){this.d.querySelector('.postLine').textContent=s}
  title(i){return names[this.f.data.tasks[i]]}
  open(i){
    if(!this.f.data.ready||this.f.live||this.f.data.won.includes(i))return;
    const type=this.type=this.f.data.tasks[i];
    this.step=this.f.data.steps[i];
    this.w.release();this.w.cancel();this.turn++;
    const d=this.d;
    this.game=i;this.solved=false;this.hint=null;
    const all=i==null;
    d.innerHTML='<div class="mailHeading"><div><small>✦　'+(all?'POLAR AIR MAIL':english[type])+'　✦</small><h2>'+(all?'北极夜航邮局':names[type])+'</h2></div><button aria-label="关闭" data-close>×</button></div><div class="postLine" aria-live="polite"></div><div class="postStage"></div><div class="nightTools"></div>';
    this.board=d.querySelector('.postStage');this.tools=d.querySelector('.nightTools');
    if(!d.open)d.showModal();
    if(all)return this.hub();
    this.tools.innerHTML='<button data-action="menu">全部包裹</button><button data-action="hint">'+['帮修一格','找一盏灯','再听一遍','给点提示','给点提示','给点提示'][type]+'</button>';
    if(type>=3)this.postcard(type-3);else [()=>this.railway(),()=>this.reflect(),()=>this.echo()][type]();
    d.scrollTop=0
  }
  hub(){
    const data=this.f.data;
    this.say(data.won.length===3?'邮件全部送到！可以呼叫下一趟航班啦。':'本趟已完成 '+data.won.length+' / 3　·　选一站，企鹅会带你走过去。');
    this.board.innerHTML='<div class="tasks">'+data.tasks.map((n,i)=>'<button data-game="'+i+'">'+icon[n]+'<span>'+names[n]+'<small>'+(data.won.includes(i)?'已完成':(data.stops[i][0]<0?'西':'东')+(data.stops[i][1]<-8?'北':'南')+' · '+Math.round(Math.hypot(this.w.x-data.stops[i][0],this.w.z-data.stops[i][1]))+' 米')+'</small></span><strong>'+(data.won.includes(i)?'✓':'›')+'</strong></button>').join('')+'</div><div class="paints">'+paint.map((s,i)=>'<button data-paint="'+i+'" aria-pressed="'+(i===data.paint)+'" style="color:'+colours[i]+'" '+(i&&!data.ribbons.includes(i)?'disabled':'')+'>'+plane+'<span>'+s+'</span></button>').join('')+'</div>';
    this.tools.innerHTML='<button data-close>回街道</button>'+(data.won.length===3?'<button data-action="show">✈　下一趟空投</button>':'<button disabled>完成三站后再起飞</button>')
  }
  postcard(subject){
    const topic=['han','math','eng'][subject],progress=this.step;
    progress.n??=0;
    const card=progress.card??=nextTask(topic);
    const order=progress.order??=[1,2,3].map(i=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
    this.f.update();
    this.say('圣诞老人的密码　'+(progress.n+1)+' / 2　·　'+(subject===2?'选出这句话的意思。':'请帮我找出正确答案。'));
    this.board.innerHTML='<div class="airQuiz"><h3>'+card[0]+'</h3><div>'+order.map(i=>'<button data-cell="'+i+'">'+card[i]+'</button>').join('')+'</div></div>';
    if(subject===2){
      this.listen=()=>this.w.post.sound.talk(card[0]);
      if(!this.tools.querySelector('[data-action="read"]'))this.tools.insertAdjacentHTML('beforeend','<button data-action="read">▷ 听一听</button>')
    }
    this.hint=()=>this.say(subject===2?'找一找你认识的关键词。':card[4]);
    this.move=i=>{
      if(i!==1){progress.retry=true;this.sound(52);this.hint();this.f.update();return}
      pass.answer(topic,!progress.retry);this.sound(79);progress.n++;
      delete progress.order;delete progress.card;delete progress.retry;
      if(progress.n>=2)this.win();else this.postcard(subject)
    }
  }
  win(){
    if(this.solved)return;
    this.solved=true;
    const i=this.game,{data}=this.f,fresh=!data.ribbons.includes(i+1);
    if(fresh)data.ribbons.push(i+1);
    if(!data.won.includes(i)){data.won.push(i);pass.air()}
    data.paint=i+1;this.f.update();this.w.motif([67,72,76,79,84],.115,'bell');
    this.say(['全线通车！','两边一样啦！','旋律完全正确！','口令正确！','算对啦！','Well done!'][this.type]+'　+10 分 · 新来信已放进成长礼物。');
    const next=ids(3).find(k=>!data.won.includes(k));
    this.tools.innerHTML='<button data-action="menu">夜航邮局</button>'+(next==null?'<button data-action="show">起飞！</button>':'<button data-game="'+next+'">去下一站</button>')
  }
  railway(){
    const route=this.step.route??paths[pick(paths.length)].slice();
    if(!this.step.route&&Math.random()>.5)route.forEach((n,i)=>route[i]=12-4*Math.floor(n/4)+n%4);
    const start=route[0],end=route[route.length-1],tiles=this.step.tiles??ids(16).map(()=>({bend:pick(2),rotation:pick(4)}));
    this.route=route;this.tiles=tiles;
    if(!this.step.tiles)route.forEach((n,i)=>{
      const a=i?which(n,route[i-1]):3,b=n===end?1:which(n,route[i+1]),bend=(a+b)%2;
      const goal=bend?((a+1)%4===b?a:b):a%2;
      tiles[n]={bend,goal,rotation:goal+(i===1||i===3?1:pick(bend?4:2))}
    });
    this.say('点木块转轨道，把小火车送到右边的车站。');
    const board=this.board;
    board.innerHTML='<div class="railBoard">'+tiles.map((o,j)=>'<button data-cell="'+j+'" aria-label="第'+(Math.floor(j/4)+1)+'行第'+(j%4+1)+'列">'+rails[o.bend]+'</button>').join('')+'<div class="miniEngine">'+railIcon+'</div><div class="station" style="top:'+(12.5+Math.floor(end/4)*25)+'%">⚑</div></div>';
    const btn=[...board.querySelectorAll('button')],train=board.querySelector('.miniEngine');
    const ends=n=>{const o=tiles[n];return [o.rotation%4,(o.rotation+2-o.bend)%4]};
    this.step.route=route;this.step.tiles=tiles;
    const draw=()=>{
      this.f.update();
      const path=[];let i=start,entry=3;
      for(let step=0;step<16;step++){
        if(path.includes(i)||i<0||i>=16)break;
        const ab=ends(i);if(!ab.includes(entry))break;
        const exit=ab[1-ab.indexOf(entry)];path.push(i);
        if(i===end&&exit===1){this.win();break}
        if(exit===3&&i%4===0||exit===1&&i%4===3)break;
        entry=(exit+2)%4;i+=dirs[exit]
      }
      for(const [j,b] of btn.entries()){
        b.firstChild.style.transform='rotate('+tiles[j].rotation*90+'deg)';
        b.classList.toggle('linked',path.includes(j))
      }
      const y=12.5+25*Math.floor(start/4);
      train.style.top=y+'%';
      if(this.solved){
        const frames=[{left:'-10%',top:y+'%'},...path.map(n=>({left:(12.5+25*(n%4))+'%',top:(12.5+25*Math.floor(n/4))+'%'})),{left:'108%',top:(12.5+25*Math.floor(end/4))+'%'}];
        train.animate(frames,{duration:frames.length*225,fill:'forwards',easing:'ease-in-out'});
        this.w.post.room.orchestra.whistle(.13)
      }
    };
    this.move=i=>{tiles[i].rotation++;this.sound(60+tiles[i].rotation%4*3);draw()};
    this.hint=()=>{
      const j=route.find(n=>tiles[n].rotation%(tiles[n].bend?4:2)!==tiles[n].goal);
      if(j==null)return;
      const t=tiles[j];while(t.rotation%(t.bend?4:2)!==t.goal)t.rotation++;
      btn[j].animate([{filter:'brightness(2)'},{filter:'none'}],700);draw()
    };
    draw()
  }

  reflect(){
    const shape=this.step.shape??ids(12).map(()=>pick(2));
    if(!this.step.shape){
    for(let i=0;i<12;i+=3)shape[i+pick(3)]=1;
    shape[0]=+!shape[2];this.step.shape=shape}
    const target=this.target=ids(12).map(i=>shape[i+2-2*(i%3)]),right=this.lit=this.step.lit??=target.map(()=>0);this.f.update();
    this.say('把右边的灯点亮，照出左边的镜像。再点可熄灭。');
    this.board.innerHTML='<div class="mirrored"><div>'+shape.map(on=>'<div class="'+(on?'shine':'')+'">'+star+'</div>').join('')+'</div><div>'+ids(12).map(n=>'<button data-cell="'+n+'" aria-label="点亮第'+(n+1)+'盏灯" aria-pressed="false">'+star+'</button>').join('')+'</div></div>';
    const lights=this.board.querySelectorAll('button');
    this.move=i=>{
      right[i]=1-right[i];this.f.update();lights[i].classList.toggle('shine',!!right[i]);lights[i].setAttribute('aria-pressed',!!right[i]);
      this.sound(60+i);
      if(right.every((a,j)=>target[j]===a))this.win()
    };
    lights.forEach((b,i)=>{b.classList.toggle('shine',!!right[i]);b.setAttribute('aria-pressed',!!right[i])});
    this.hint=()=>{
      const i=right.findIndex((v,j)=>target[j]!==v);
      if(i<0)return;
      const other=this.board.querySelector('.mirrored>div').children[i+2-2*(i%3)];
      for(const b of [lights[i],other])b.animate([{boxShadow:'inset 0 0 0 3px #ffd989'},{boxShadow:'none'}],{duration:610,iterations:3})
    }
  }
  echo(){
    this.board.innerHTML='<div class="echoMeter"></div><div class="bells">'+['哆','来','咪','唆','啦'].map((s,i)=>'<button aria-label="'+s+'" data-cell="'+i+'">'+bell+'<b>'+s+'</b><small>'+[1,2,3,5,6][i]+'</small></button>').join('')+'</div>';
    const lamps=this.board.querySelectorAll('.bells button'),meter=this.board.querySelector('.echoMeter'),line=this.tune=this.step.line??=[pick(5),pick(5),pick(5)];this.f.update();
    const ring=i=>{
      this.sound([72,74,76,79,81][i]);
      lamps[i].animate([{transform:'translateY(-8px) rotate(-6deg)',filter:'brightness(1.7)',background:'#ffb039'},{transform:'rotate(4deg)'},{transform:'none'}],{duration:443})
    };
    let progress=this.step.progress||0;
    const update=()=>meter.innerHTML=line.map((n,j)=>'<i class="'+(j<progress?'correct':'')+'"></i>').join('');
    const play=this.hint=()=>{
      this.turn++;update();this.listening=true;
      this.say('第 '+(line.length-2)+' / 3 轮　先听一听，看哪几只钟亮起来。');
      line.forEach((n,j)=>this.later(330+j*635,()=>ring(n)));
      this.later(290+line.length*635,()=>{this.listening=false;this.say(progress?'接着敲第 '+(progress+1)+' 个音。':'轮到你啦！按刚才的顺序敲钟。')})
    };
    this.move=i=>{
      if(this.listening)return;
      ring(i);
      if(line[progress]!==i){
        this.listening=true;progress=this.step.progress=0;this.f.update();this.say('差一点点，一起再听一遍。');this.later(1170,play);return
      }
      progress++;this.step.progress=progress;update();
      if(progress===line.length){
        if(line.length===5)return this.win();
        this.listening=true;this.say('答对了！这次再加一个音。');line.push(pick(5));progress=this.step.progress=0;this.f.update();this.later(1130,play)
      }else this.f.update()
    };
    play()
  }
}
