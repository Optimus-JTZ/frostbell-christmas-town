import {nextTask,scope} from './northern-school.js';
import {pass} from './north-pass.js';
import {margin,extra} from './lesson-art.js';
// Each card has one unambiguous answer, two distractors and a clue.
const rows=t=>t.trim().split('\n').map(s=>s.split('|'));
const riddle=rows(`
白色小花天上栽，一到手心就化开。|雪花|棉花|白云|冷冷的冬天，它从云里落下来。
身穿绿衣裳，肚里水汪汪。生的黑籽儿，住在红瓤里。|西瓜|黄瓜|苹果|夏天常切成三角块来吃。
方方正正一扇门，里面住着许多人。翻开一页看一眼，故事讲给你听。|书本|铅笔|文具盒|故事在它的一页页里。
一弯小船两头尖，星星陪它挂天边。|月牙|帆船|彩虹|它在夜空中，形状还会变。
一排白栅栏，红门把它关。吃饭它出力，天天要刷干净。|牙齿|手指|梳子|嘴里的小帮手。
红红小灯笼，挂在树枝头。果肉一瓣瓣，剥皮香满手。|橘子|西红柿|樱桃|每一瓣都像小月牙。
屋里有个小太阳，天越黑来它越亮。开关轻轻按一下，房里立刻大变样。|电灯|萤火虫|镜子|要用电才能照亮房间。
两只小船一般高，载着十位客人跑。白天出门到处走，晚上靠在床边睡。|鞋子|袜筒里的糖|手套|客人是十根脚趾。
有面没有口，有脚不会走。每天滴答响，催人快起床。|闹钟|桌子|日历|长针短针追着跑。
小小房间没有门，轻轻一敲出来个黄圆圆。|鸡蛋|核桃|气球|早餐时，可以把它煮熟。
头戴红帽爱早起，天刚亮来喔喔啼。|公鸡|鹦鹉|啄木鸟|农场里的报时员。
生来会吐一根线，织张网来当饭碗。|蜘蛛|蜜蜂|蜻蜓|它有八条腿。
有条尾巴没有腿，有风能飞手中牵。|风筝|飞机|金鱼|要握好手里的线轴。
天上架座七彩桥，雨后出门看得着。|彩虹|晚霞|天桥|阳光遇到小水滴。
外面刺扎手，里面金黄肉。顶着绿头发，酸甜味儿有。|菠萝|香蕉|草莓|眼睛长满一身的水果。
大耳朵，长鼻子，四条腿像大柱子。鼻子一卷喝水去。|大象|河马|犀牛|陆地上很大的动物。
两把小扇子，飞过花丛里。小时是毛虫，长大穿花衣。|蝴蝶|小鸟|蜗牛|从蛹里钻出来。
上面一个小，下面一个大，两个圆圆滚雪球，胡萝卜当鼻子。|雪人|冰山|白熊|春天一暖就不见了。
千条线，万条线，落进河里看不见。|雨丝|头发|毛线|出门要带伞啦。
没有颜色没有味，看不见也摸不着。捏紧鼻子闭上嘴，才知一刻少不了。|空气|牛奶|阳光|深呼吸就用到它。
十个朋友分两班，高矮不同各五个。写字吃饭都靠它。|手指|筷子|脚趾|两只手上找一找。
高高树上住医生，尖嘴敲敲找小虫。|啄木鸟|燕子|孔雀|它的嘴像一把小凿子。
天冷它能暖脖子，长长软软绕一圈。|围巾|毛衣|袜子|两端常有流苏。
白天跟我走，晚上灯下有。遇到一片黑，就和我分手。|影子|小猫|太阳|有光被挡住就会出现。
`);
const rnd=n=>Math.floor(Math.random()*n);
export function shuffle(items){
  const v=items.slice();for(let i=v.length-1;i>0;i--){const j=rnd(i+1);[v[i],v[j]]=[v[j],v[i]]}return v
}
export function lesson({round,site,main,aside,note,tip,award,onLeave,post}){
 const k=site.kind,english=k==='eng',r=k==='riddle',pool=r?riddle:null,sizes=k==='math'?10:6;
 const range=r?'riddle':scope(k).slice().sort().join();
 let review,deck,i,score,missed,active,retry,seen=0,order,wrong;
 function keep(index=i){
   if(index>=deck.length){round.put();return}
   const same=index===i;
   round.put({range,review,deck:deck.slice(),i:index,score,
     missed:missed.map(t=>deck.indexOf(t)),order:same?order.slice():[],wrong:same?wrong.slice():[]})
 }
 function resume(){
   const a=round.saved;
   if(!a||a.range!==range||typeof a.review!=='boolean'||!Array.isArray(a.deck)||!a.deck.length||
      a.deck.length>sizes||(!a.review&&a.deck.length!==sizes)||!Number.isInteger(a.i)||a.i<0||a.i>=a.deck.length||
      !Number.isInteger(a.score)||a.score<0||a.score>a.i)return false;
   const valid=t=>Array.isArray(t)&&t.length===5&&t.every(x=>typeof x==='string'&&x.length<400&&!/[<>&]/.test(x))&&new Set(t.slice(1,4)).size===3;
   if(!a.deck.every((t,j)=>valid(t)||(!a.review&&!r&&t===null&&j>=a.i)))return false;
   if(!Array.isArray(a.order)||(!a.order.length?a.deck[a.i]===undefined:a.order.length!==3||a.order.slice().sort().join()!=='1,2,3'||!a.order.every(Number.isInteger)))return false;
   if(!Array.isArray(a.wrong)||!a.wrong.every(v=>v===2||v===3)||a.wrong.length&&!a.order.length)return false;
   if(!Array.isArray(a.missed)||new Set(a.missed).size!==a.missed.length||
      !a.missed.every(v=>Number.isInteger(v)&&v>=0&&v<=a.i)||
      a.missed.includes(a.i)!==!!a.wrong.length||a.missed.filter(j=>j<a.i).length!==a.i-a.score)return false;
   ({deck,review,i,score}=a);missed=a.missed.map(j=>deck[j]);
   card(a);tip('接着上次的第 '+(i+1)+' 题。'+(retry?'再想想，试试别的答案。':'想换一组可以点「换题」。'));return true
 }
 try{seen=Number(localStorage.getItem('small-books-'+k))||0}catch{}
 function read(words=deck[i][0]){
   if(english&&post.sound.music.effectsOn)post.sound.talk(words)
 }
 onLeave(()=>{if(english)post.sound.hush()});
 function reset(again=false){
   const blocks=again?[]:r?shuffle(Array.from({length:sizes},(_,j)=>riddle[(seen+j)%riddle.length])):Array(sizes).fill(null);
   review=again;
   if(!again&&pool){seen=(seen+sizes)%pool.length;try{localStorage.setItem('small-books-'+k,seen)}catch{}}
   deck=again?missed:blocks;i=score=0;missed=[];card()
 }
 function card(saved=null){
   active=true;wrong=saved?.wrong.slice()||[];retry=!!wrong.length;
   const row=deck[i]??=nextTask(k),[q,answer,,,clue]=row;
   order=saved?.order.length?saved.order.slice():shuffle([1,2,3]);keep();
   aside.innerHTML='<div class="bookcount">第 '+(i+1)+' 题　/　'+deck.length+'</div><div class="dots">'+deck.map((a,j)=>'<i class="'+(j===i?'now':j>i?'':missed.includes(a)?'redo':'ok')+'"></i>').join('')+'</div><div class="readout">一次答对　'+score+' 题</div><div class="actionPair"><button id="clue">提示</button><button id="fresh">换题</button></div><p id="why">想好后，点一下你的答案。</p>';
   main.innerHTML='<div class="paperCard">'+margin(k)+'<div class="paperTag">'+({eng:'听一听，选出中文意思',riddle:'猜一猜，它是什么？',han:'读一读，选一选',math:'动动脑，算一算'})[k]+'</div><h3 class="'+(english?'sayIt':'')+'">'+q+'</h3>'+(english?'<button id="listen">▷　听英语</button>':'')+'<div class="answers">'+order.map((n,j)=>'<button><i>'+'ABC'[j]+'</i><span>'+row[n]+'</span></button>').join('')+'</div><button class="advance" hidden>'+(i+1===deck.length?'看看成绩':'下一题　→')+'</button></div>';
   const reward=extra(k,aside,note,tip,answer,clue,read);
   const why=aside.querySelector('#why'),next=main.querySelector('.advance'),explain=()=>{why.textContent=clue;tip(clue)};
   tip(r?'读谜面，想象它的模样。':'选一项作答，答错了也能再试。');
   if(main.querySelector('#listen'))main.querySelector('#listen').onclick=()=>{if(post.sound.music.effectsOn)read();else tip('请先打开游戏音效。')};
   aside.querySelector('#clue').onclick=explain;
   const fresh=aside.querySelector('#fresh');
   let confirmUntil=0;
   fresh.onclick=()=>{
     if(performance.now()<confirmUntil)return reset();
     confirmUntil=performance.now()+5000;fresh.textContent='确定换';tip('要放下这组题吗？再点一次换新题，得分会保留。');
     setTimeout(()=>{if(performance.now()>=confirmUntil)fresh.textContent='换题'},5020)
   };
   for(const [j,btn] of main.querySelectorAll('.answers button').entries()){
     const n=order[j];
     if(wrong.includes(n)){btn.classList.add('oops');btn.disabled=true;why.textContent=clue}
     btn.onclick=()=>{
     if(!active||btn.disabled)return;
     if(n!==1){
       if(!retry)missed.push(deck[i]);retry=true;wrong.push(n);keep();
       btn.classList.add('oops');btn.disabled=true;note(50);explain();tip('再试试。'+clue);return
     }
     active=false;reward?.();if(!review)pass.answer(k,!retry);if(!retry)score++;
     keep(i+1);
     btn.classList.add('right');next.hidden=false;note(76);why.textContent=clue;tip((retry?'这次答对啦！':'答对啦！ ')+clue);
     aside.querySelector('.readout').textContent='一次答对　'+score+' 题';
     aside.querySelector('.now').className=retry?'redo':'ok';
     if(i+1===deck.length&&!review)award({han:'小诗人',math:'算术家',eng:'小翻译',riddle:'猜谜家'}[k])
     }
   }
   next.onclick=()=>{
     if(active||next.disabled)return;next.disabled=true;
     if(++i<deck.length)return card();
     main.innerHTML='<div class="paperCard scorecard"><div class="seal">★</div><h3>完成 '+deck.length+' 题</h3><p>一次答对 '+score+' 题 '+(missed.length?' · 再试后答对 '+missed.length+' 题':' · 全部一次答对！')+'</p>'+(missed.length?'<button id="again">再练错题</button>':'')+'<button class="advance">换一组题</button></div>';
     aside.querySelector('.reckon,.tracePad,.sentence')?.remove();if(missed.length)main.querySelector('#again').onclick=()=>reset(true);
     main.querySelector('.advance').onclick=()=>reset();aside.querySelector('.actionPair').hidden=true;why.textContent='读一遍会做的题，也可以休息一下。'
   }
 }
 if(!resume())reset()
}
