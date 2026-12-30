import {cast} from './tiny-faces.js';
import {carved} from './carved-board.js';
import {start,options,apply,checked,choose,side,endText} from './board-rules.js';
const symbols='KQRBNP',china='KABRNCP';
const piece=(p,c)=>p==='.'?'':c?(side(p)===1?'帅仕相车马炮兵':'将士象车马炮卒')[china.indexOf(p.toUpperCase())]:'♚♛♜♝♞♟'[symbols.indexOf(p.toUpperCase())];
const coord=(i,s)=>'abcdefghij'[i%s.w]+(s.h-Math.floor(i/s.w));
function river(){
  let lines='';
  for(let y=0;y<10;y++)lines+='M0 '+y+'H8';
  for(let x=0;x<9;x++)lines+='M'+x+' 0V4M'+x+' 5V9';
  for(const y of [0,7])lines+='M3 '+y+'l2 2m-2 0l2 -2';
  for(const y of [2,3,6,7])for(const x of y===2||y===7?[1,7]:[0,2,4,6,8])for(let d of [-1,1])for(let f of [-1,1])
    if(x+d>=0&&x+d<=8)lines+='M'+(x+d*.22)+' '+(y+f*.083)+'h'+(-d*.14)+'v'+(f*.14);
  return '<svg viewBox="-.5 -.5 9 10" preserveAspectRatio="none" aria-hidden="true"><path fill="none" stroke="#875127" stroke-width=".026" d="M0 4V5M8 4V5'+lines+'"/><rect x="-.08" y="-.08" width="8.16" height="9.16" fill="none" stroke="#693510" stroke-width=".043"/><g fill="#864222" text-anchor="middle" style="font-size:.44px;font-weight:bold;letter-spacing:.1px"><text x="1.92" y="4.67">楚 河</text><text x="6.18" y="4.67">汉 界</text></g></svg>'
}
export function match({round,site,main,aside,note,award,tip,onLeave,post}){
 const guest=post.walk.palID??(site.i-34),name=cast[guest][0];
 const c=site.kind==='xiangqi',me=c?'红':'白';
 let s=start(c),legal=options(s),selected=-1,bot=true,timer,stack=[],finished='',promotion=false,problem=false,won=false;
 main.innerHTML='<div class="tiles '+(c?'qi':'chess')+'">'+(c?river():'')+s.a.map((_,i)=>'<button data-pos="'+i+'"></button>').join('')+'</div>';
 const cells=[...main.querySelectorAll('button')];
 aside.innerHTML='<div class="selectPair"><button id="solo">和'+name+'下</button><button id="dual">双人对弈</button></div><div class="moveBadge"></div><div id="promotes"></div><div class="actionPair"><button id="idea">提示一步</button><button id="undo">悔棋</button></div><button id="replay">重新开局</button><details><summary>走法小课堂</summary><p>'+(c?'车走直线，马走日，别被蹩住马腿。相走田，不能塞象眼或过河。炮要隔一个子才能吃子。兵过河后可以横走。帅、仕留在九宫，两个将帅不能照面。':'兵向前走，斜着吃，第一步可以走两格。车走直线，象走斜线，后两种都能走。马走日，王走一格。可王车易位、吃过路兵。兵到底线可选升变。')+' 将死对方就赢了。点提示可以看看建议的走法。</p></details>';
 const board=carved(main,c,cells,piece,onLeave,guest);
 getExtras();
 function getExtras(){
   aside.querySelector('#replay').insertAdjacentHTML('beforebegin','<div class="actionPair"><button id="mate">一步将死</button>'+(board?'<button id="slant">俯视棋盘</button>':'')+'</div>');
   if(board){
     const replay=aside.querySelector('#replay'),pair=document.createElement('div');
     pair.className='actionPair';replay.before(pair);pair.append(replay);
     pair.insertAdjacentHTML('afterbegin','<button id="atTable">看同桌</button>');
     const side=pair.firstChild,slant=aside.querySelector('#slant');
     side.onclick=()=>{side.textContent=board.visit()?'回棋盘':'看同桌';slant.textContent='俯视棋盘';note(64)};
     slant.onclick=()=>{slant.textContent=board.toggle()?'斜看棋盘':'俯视棋盘';side.textContent='看同桌';note(67)}
   }
   aside.querySelector('#mate').onclick=()=>{
     reset(false,true);note(67);render('雪夜残局 · 只走一步，试试让黑方无处可逃！')
   }
 }
 const get=s=>aside.querySelector(s), turn=()=>s.turn===1?me:'黑', auto=()=>bot&&s.turn===-1&&!finished;
 function render(message='',hint=null){
   get('#solo').setAttribute('aria-pressed',bot);get('#dual').setAttribute('aria-pressed',!bot);
   get('#undo').disabled=!stack.length&&!promotion;get('#idea').disabled=!!(auto()||finished||promotion);
   get('.moveBadge').textContent=finished||'第 '+(Math.floor(stack.length/2)+1)+' 回合 · '+turn()+'方'+(checked(s)?'被将军':'走棋');
   tip(message||finished||(auto()?name+'正在想下一步…':selected===-1?'点一枚'+turn()+'棋，再点标出的位置':'点圆点移动，点圆环吃子'));
   cells.forEach((b,i)=>{
     const p=s.a[i],pick=selected===i,go=legal.some(m=>m.i===selected&&m.k===i),light=s.last&&(s.last.i===i||s.last.k===i);
     b.className=[(i+Math.floor(i/s.w))%2?'shade':'',side(p)===1?'own':'',pick?'selected':'',go?(p==='.'?'to':'eat'):'',light?'last':'',hint?.k===i?'hint':''].join(' ');
     b.innerHTML=p==='.'?'':'<span>'+piece(p,c)+'</span>';
     b.setAttribute('aria-label',coord(i,s)+(p==='.'?'空位':(side(p)===1?me:'黑')+(c?piece(p,c):'王后车象马兵'[symbols.indexOf(p.toUpperCase())])))
   });board?.paint(s)
 }
 function initial(puzzle){
   const b=start(c);
   if(puzzle){
     b.a.fill('.');b.rights=0;
     for(const [i,p] of (c?[[4,'k'],[86,'K'],[19,'R'],[16,'R']]:[[6,'k'],[62,'K'],[13,'p'],[14,'p'],[15,'p'],[56,'R']]))b.a[i]=p;
   }
   return b
 }
 function keep(){
   if(finished){round.put();return}
   // Replaying validated moves preserves castling, pawn special moves and undo.
   const moves=stack.map((_,i)=>{
     const m=(stack[i+1]||s).last;return [m.i,m.k,m.promo||'']
   });
   round.put({bot,problem,won,moves})
 }
 function restore(){
   const a=round.saved;
   if(!a||typeof a.bot!=='boolean'||typeof a.problem!=='boolean'||!Array.isArray(a.moves)||a.moves.length>600)return false;
   let b=initial(a.problem),next=options(b);
   const prior=[];
   for(const move of a.moves){
     if(!Array.isArray(move))return false;
     const m=next.find(v=>v.i===move[0]&&v.k===move[1]&&(v.promo||'')===move[2]);
     if(!m)return false;
     prior.push(b);b=apply(b,m);next=options(b)
   }
   if(endText(b,next,prior))return false;
   s=b;legal=next;stack=prior;bot=a.bot;problem=a.problem;won=a.won===true;
   return true
 }
 function reply(){if(auto())timer=setTimeout(()=>finishMove(choose(s,legal)),390)}
 function finishMove(m){
   stack.push(s);s=apply(s,m);selected=-1;legal=options(s);finished=endText(s,legal,stack);
   note(checked(s)?72:52);render();
   if(!won&&finished.includes('获胜')&&(!bot||s.turn===-1)){won=true;award('棋手')}
   keep();reply()
 }
 main.onclick=e=>{
   const b=e.target.closest('button');if(!b||promotion||auto()||finished)return;
   const i=+b.dataset.pos,m=legal.filter(q=>q.i===selected&&q.k===i);
   if(m.length>1){
     promotion=true;render('到底线啦，选择要变成的棋子');
     get('#promotes').innerHTML=m.map((a,i)=>'<button>'+piece(a.promo,false)+' '+'后车象马'[i]+'</button>').join('');
     [...get('#promotes').children].forEach((b,j)=>b.onclick=()=>{promotion=false;get('#promotes').replaceChildren();finishMove(m[j])})
   }else if(m.length)finishMove(m[0]);
   else if(side(s.a[i])===s.turn){selected=selected===i?-1:i;note(64);render(selected!==-1&&!legal.some(m=>m.i===i)?'这枚棋子现在走不了，试试别的':'')}
   else {selected=-1;render('轮到'+turn()+'方了，先点自己的棋子')}
 };
 function reset(mode,puzzle=false){
   bot=mode;problem=puzzle;won=false;clearTimeout(timer);s=initial(puzzle);legal=options(s);selected=-1;finished='';stack=[];promotion=false;get('#promotes').replaceChildren();keep();render()
 }
 get('#idea').onclick=()=>{const m=choose(s,legal);selected=m.i;render('试试把选中的棋子移到蓝色标记处',m)};
 get('#undo').onclick=()=>{
   clearTimeout(timer);
   if(!promotion){s=stack.pop()||s;if(bot&&s.turn===-1)s=stack.pop()||s}
   promotion=false;get('#promotes').replaceChildren();legal=options(s);selected=-1;finished='';keep();render()
 };
 get('#dual').onclick=()=>{if(bot)reset(false)};get('#solo').onclick=()=>{if(!bot)reset(true)};get('#replay').onclick=()=>reset(bot);
 onLeave(()=>clearTimeout(timer));
 const resumed=restore();
 render(!resumed?'':problem&&!stack.length?'雪夜残局 · 只走一步，试试让黑方无处可逃！':stack.length?'棋盘已摆好，接着上次的棋局走吧。':'');reply()
}
