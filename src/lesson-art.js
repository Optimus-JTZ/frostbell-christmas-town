import {portrait} from './tiny-faces.js';

export function margin(k){
 if(k==='eng')return '<div class="postage">'+portrait(7)+'</div><div class="postMark">NORTH POLE<br>25 DEC</div>';
 if(k==='han')return '<svg class="blossoms" viewBox="0 0 165 125" aria-hidden="true"><path d="M0 92L35 57L68 44L105 10M42 54L54 12M65 46L96 50L150 30M19 72L18 42" stroke="#693534" fill="none" stroke-width="4" stroke-linecap="round"/>'+[[19,42],[56,20],[99,16],[34,61],[65,45],[108,47],[141,35],[85,30]].map(([x,y],j)=>'<g transform="translate('+x+' '+y+') scale('+(j%2?.86:.61)+')">'+Array.from({length:5},(_,i)=>'<circle transform="rotate('+i*72+')" cx="0" cy="-9" r="7" fill="'+(j%3?'#db4b49':'#ec948c')+'"/>').join('')+'<circle r="4" fill="#f5c67d"/></g>').join('')+'</svg><i class="inkSeal">冬<br>雪</i>';
 if(k==='math')return '<svg class="planets" viewBox="0 0 440 65" aria-hidden="true"><g transform="translate(40 31) rotate(-22)"><circle r="24" fill="#e89b36"/><path d="M-23 -7 Q-55 -3 -35 4 Q1 13 37 3 Q52 -3 22 -6" stroke="#ffe4a4" fill="none" stroke-width="5"/><circle cx="-5" cy="-13" r="4" fill="#ffcd72"/></g><g transform="translate(342 5)"><path d="M9 29L32 42L49 7L67 28L89 14" fill="none" stroke="#f4d389" stroke-width="1.3"/>'+[[9,29],[32,42],[49,7],[67,28],[89,14]].map(([x,y])=>'<circle r="4" cx="'+x+'" cy="'+y+'" fill="#ffdb87"/>').join('')+'</g></svg>';
 return '<div class="festoon"><i></i><i></i><i></i><i></i></div>'
}
// Counters, erasable writing slate, a second listening exercise and lit lanterns.
export function extra(k,aside,note,tip,answer,line,speak){
 const add=html=>aside.insertAdjacentHTML('beforeend',html);
 if(k==='riddle'){
   add('<div class="wick">'+Array.from({length:6},(_,j)=>'<i class="'+(j<[...aside.querySelectorAll(".dots .ok,.dots .redo")].length?'on':'')+'"></i>').join('')+'</div>');
   return()=>aside.querySelector('.wick i:not(.on)')?.classList.add('on')
 }
 if(k==='math'){
   let a=0,b=0;add('<div class="reckon"><span>拨算珠</span><strong>0</strong><button>清零</button>'+['十','个'].map((x,j)=>'<button data-rod="'+j+'" aria-label="拨动'+x+'位"><span>'+x+'</span><div>'+'<i></i>'.repeat(9)+'</div></button>').join('')+'</div>');
   const [zero,tens,units]=aside.querySelectorAll('.reckon button');
   function draw(){
    aside.querySelector('.reckon strong').textContent=a*10+b;
    for(const [row,n] of [[tens,a],[units,b]])[...row.querySelectorAll('i')].forEach((el,j)=>el.classList.toggle('counted',j<n));
    tip('十位 '+a+'，个位 '+b+'，合起来是 '+(a*10+b)+'。')
   }
   zero.onclick=()=>{a=b=0;draw()};tens.onclick=()=>{a=(a+1)%10;note(60+a);draw()};units.onclick=()=>{b=(b+1)%10;note(70+b);draw()};return
 }
 if(k==='han'){
   add('<div class="tracePad"><canvas aria-label="手写练习格" width="340" height="340"></canvas><span>用手指<br>写一写<button>擦掉</button></span></div>');
   const canvas=aside.querySelector('canvas'),ctx=canvas.getContext('2d');let id=null;
   function loc(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*340/r.width,(e.clientY-r.top)*340/r.height]}
   function reset(text=''){ctx.clearRect(0,0,340,340);ctx.font='bold 280px KaiTi,STKaiti,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#cd966891';ctx.fillText(text,170,186)}
   let stencil='';
   canvas.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;canvas.setPointerCapture(id);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#112d36';ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(...loc(e));ctx.lineTo(...loc(e));ctx.stroke()};
   canvas.onpointermove=e=>{if(e.pointerId===id){ctx.lineTo(...loc(e));ctx.stroke()}};
   canvas.onlostpointercapture=()=>{id=null};aside.querySelector('.tracePad button').onclick=()=>reset(stencil);
   return()=>{stencil=answer.match(/[一-龥]/)?.[0]||'';reset(stencil)}
 }
 if(k==='eng'){
   add('<button class="sentence" disabled>答对后听例句</button>');
   const btn=aside.querySelector('.sentence');btn.onclick=()=>{speak(line);tip(line)};
   return()=>{btn.disabled=false;btn.textContent='▷　听例句'}
 }
}
