import {cast,portrait} from './tiny-faces.js';
const mixed=a=>{for(let j=a.length-1;j>0;j--){let p=Math.floor(Math.random()*(j+1));[a[j],a[p]]=[a[p],a[j]]}return a};
// A paper-cut winter stage, with a model for each instrument and glove.
function instrument(bell,j){
 const colors=['#bb4037','#15887d','#504588','#2a6695'];
 const metal='<circle cx="50" cy="78" r="12" fill="#ae6226"/><circle cx="50" cy="18" r="10" fill="none" stroke="#eca03a" stroke-width="6"/><path d="M12 71 Q26 61 26 42C26 9 74 9 74 42Q74 61 88 71L88 76Q50 85 12 76Z" fill="#fcb934" stroke="#9d5223" stroke-width="2"/><path d="M38 30Q31 38 32 50" fill="none" stroke="#ffed98" stroke-width="7" stroke-linecap="round"/><path d="M15 68Q50 76 85 68" stroke="#ca6921" stroke-width="5" fill="none"/><path d="M51 23Q15 2 20 31Q22 44 51 23Q84 46 82 22Q80 4 51 23" fill="'+colors[j]+'"/><circle cx="50" cy="22" r="7" fill="#ffd395"/>';
 const mitten='<g transform="'+(j?'translate(100 0) scale(-1 1)':'')+'"><path d="M25 77 C15 24 26 14 43 14C60 13 68 22 65 47C83 27 100 51 70 71L63 79Z" fill="'+colors[j]+'"/><path d="M37 20 Q25 28 30 38" fill="none" stroke="#fff6da88" stroke-width="6" stroke-linecap="round"/><rect x="21" y="71" width="49" height="18" rx="7" fill="#fff7dc" stroke="#daab76" stroke-width="2"/><path d="M46 30V63 M30 47H62 M34 35L58 59 M58 35L34 59" stroke="#fff2c1" stroke-width="3.5" stroke-linecap="round"/></g>';
 return '<svg viewBox="0 0 100 100" class="instrument" aria-hidden="true">'+(bell?metal:mitten)+'</svg>'
}
export function friendChallenge(i,stage,note,signal,back,award){
 const [name,,,,,,title]=cast[i];
 stage.innerHTML='<div class="gameHost">'+portrait(i)+'</div><small>'+name+'　·　'+cast[i][1]+'</small><h2>'+title+'</h2><p role="status"></p><div class="tinyGame mini'+i+'"></div><button class="mint" id="palBack">回到伙伴身边</button>';
 const g=stage.querySelector('.tinyGame'),tip=t=>stage.querySelector('p').textContent=t;
 stage.querySelector('#palBack').onclick=back;
 const later=(fn,n)=>{const id=setTimeout(()=>{if(!signal.aborted)fn()},n);signal.addEventListener('abort',()=>clearTimeout(id),{once:true})};
 let won=false,busy=false;
 const win=text=>{
  if(won)return;won=busy=true;award();
  tip(text+'　♥ 收到了'+name+'的友谊章！');
  later(()=>{g.className='tinyGame together';g.innerHTML=portrait(i)+'<strong>♥　Well done!</strong><button class="hot">再玩一次</button>';
    g.querySelector('button').onclick=()=>friendChallenge(i,stage,note,signal,back,award)
  },630)
 };
 const buttons=(labels,fn)=>labels.map((v,j)=>{
   const b=document.createElement('button');b.type='button';b.dataset.index=j;b.innerHTML=v;b.onclick=()=>{if(!busy)fn(b,j)};g.append(b);return b
 });
 if(i===0){
   g.innerHTML='<svg class="snowDunes" viewBox="0 0 540 224" preserveAspectRatio="none" aria-hidden="true"><path d="M0 156 Q120 141 273 172T540 143V224H0" fill="#849cca"/>'+[14,69,102,379,428,487,532].map((x,k)=>'<g transform="translate('+x+' 198) scale('+(k%3===0?1.49:.91)+')"><path d="M0 -106L-23 -54H-14L-33 -21H-23L-40 0H41L23 -21H33L14 -54H23Z" fill="#1c4952"/><path d="M0 -110L-18 -70L-6 -76L-1 -69L7 -79L19 -70Z" fill="#eef4ff"/></g>').join('')+'<path d="M0 193 Q120 169 260 188T540 176V224H0" fill="#dae7fb"/></svg>';
   let score=0,prev=1;
   tip('点住滚下来的雪球，接住 5 个吧！');
   const ball=buttons(['❄'],()=>{
    note(67+score*2);if(++score===5){ball.remove();return win('全接住啦！')}
    tip('接到了 '+score+' / 5　再来一颗！');roll()
   })[0];
   ball.setAttribute('aria-label','接雪球');
   function roll(){
    prev=(prev+1+Math.floor(3*Math.random()))%4;
    ball.style.left=(12.5+25*prev)+'%';ball.style.animation='none';void ball.offsetWidth;
    ball.style.animation='palRoll '+(3.4-score*.25)+'s ease-in-out infinite alternate'
   }
   roll()
 }else if(i===1||i===2){
   const bell=i===2,labels=bell?['Do','Re','Mi','Sol']:['左手','右手'];
   const ns=bell?[60,62,64,67]:[65,73],seq=Array.from({length:bell?4:5},()=>Math.floor(Math.random()*labels.length));
   let index=0;
   function light(j){
     note(ns[j]);btn[j].classList.add('alight');later(()=>btn[j].classList.remove('alight'),310)
   }
   function demo(){
    busy=true;index=0;tip(bell?'听一听，记住亮起来的铃铛。':'看清左手和右手拍出的顺序。');
    seq.forEach((j,k)=>later(()=>light(j),430+k*670));later(()=>{tip('轮到你了！　0 / '+seq.length);busy=false},seq.length*670+330)
   }
   const btn=buttons(labels,(b,j)=>{
    light(j);
    if(seq[index]!==j){
     tip('差一点，跟着我再来一次！');busy=true;later(demo,900);return
    }
    if(++index===seq.length)win('配合得真好！');else tip('轮到你了！　'+index+' / '+seq.length)
   });
   btn.forEach((b,j)=>b.insertAdjacentHTML('afterbegin',instrument(bell,j)));
   buttons(['再看一次'],demo)[0].className='again';demo()
 }else if(i===3){
   const spot=mixed([0,1,2]);const answer=spot[0];
   const cups=buttons(['','',''],(b,j)=>{
     if(j===answer){b.classList.add('reveal');win('找到铃铛啦！');return}
     b.disabled=true;b.classList.add('empty');note(50);tip('这里是空的，再试试。')
   });
   tip('看清小铃铛躲在哪只杯子里。');
   cups[answer].classList.add('reveal');busy=true;
   for(let j=0;j<3;j++){cups[j].style.left=(17+j*33)+'%';cups[j].setAttribute('aria-label','杯子 '+(j+1))}
   const order=[0,1,2];
   later(()=>cups[answer].classList.remove('reveal'),1400);
   for(let k=0;k<3;k++)later(()=>{
     const [a,b]=mixed([0,1,2]);[order[a],order[b]]=[order[b],order[a]];note(62+2*k);
     order.forEach((j,h)=>{cups[j].style.left=(17+h*33)+'%';cups[j].setAttribute('aria-label','第 '+(h+1)+' 只杯子')})
   },1900+940*k);
   later(()=>{busy=false;tip('猜猜在哪里？点一只杯子。')},4830)
 }else if(i===4){
   let n=1;tip('从 1 到 8，按顺序点亮红灯笼。');
   buttons(mixed(['1','2','3','4','5','6','7','8']),b=>{
    if(+b.textContent!==n){tip('下一盏是 '+n+'，仔细找找！');note(50);return}
    b.classList.add('alight');b.disabled=true;note([60,62,64,65,67,69,71,72][n-1]);if(n++===8)win('灯笼全亮了！');else tip('接着点亮 '+n+' 号灯。')
   })
 }else if(i===5){
   const deck=mixed([1,1,4,4,7,7]);let prev=null,n=0;
   tip('翻开两张牌，找出相同的伙伴。');
   buttons(deck.map(j=>portrait(j)),(b,j)=>{
    if(b===prev||b.disabled)return;b.classList.add('show');note(61+deck[j]);
    if(!prev){prev=b;return}
    const other=prev;prev=null;
    if(deck[+other.dataset.index]===deck[j]){
      other.disabled=b.disabled=true;note(76,.09);if(++n===3)win('三对朋友都找到了！');else tip('找到了 '+n+' 对！')
    }else{
      busy=true;later(()=>{b.classList.remove('show');other.classList.remove('show');busy=false},820)
    }
   })
 }else if(i===6){
   const places=[[10,32],[24,26],[38,42],[52,50],[61,77],[84,70],[89,30]],order=[0,1,2,3,4,5,6,3];
   g.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline fill="none" stroke="#ffce69" stroke-width="1" /></svg>';
   let n=0;tip('从勺柄开始，点亮星星 1。');
   const line=g.querySelector('polyline');
   buttons(places.map((_,j)=>String(j+1)),(b,j)=>{
     if(j!==order[n]){note(54);tip('试试点第 '+(order[n]+1)+' 颗星星。');return}
     note(60+n*2);b.classList.add('alight');n++;line.setAttribute('points',order.slice(0,n).map(m=>places[m].join(',')).join(' '));
     if(n===order.length)win('夜空中出现了一把大勺子！');else tip(n===7?'回到 4 号星，连好最后一条边。':'找到星星 '+(order[n]+1)+'。')
   }).forEach((b,j)=>{b.style.left=places[j][0]+'%';b.style.top=places[j][1]+'%'})
 }else{
   const letters=mixed([[4,'给爱点灯的团团送一盏灯笼。'],[2,'把小提琴送给爱音乐的小调。'],[0,'把新棋盘送到松果家。']]);let n=0;
   tip(letters[0][1]);const order=mixed([0,2,4]);
   buttons(order.map(k=>portrait(k)+cast[k][0]),(b,j)=>{
    if(order[j]!==letters[n][0]){note(54);tip('看看收件人。'+letters[n][1]);return}
    b.disabled=true;b.classList.add('sent');note(72+n*3);if(++n===3)win('三份礼物都送到了！');else tip(letters[n][1])
   })
 }
}
