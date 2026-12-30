import {palette,css} from './maker-kit.js';
import {icing} from './maker-toys.js';
export const fresh=()=>({p:0,c:0,a:[],ink:[],ready:false});
const colors=['苹果红','松针绿','蜂蜜黄','晴空蓝','樱花粉','葡萄紫'];
const paintNames=['白巧克力','草莓','薄荷','柠檬','蓝莓'];
export const inkable=b=>['lace','mirror'].includes(b.room.game)||b.room.game==='bake'&&b.d.p===4;
export function playName(k){
  return ({train:'鸣笛试车',coach:'发车',tram:'开电车',dance:'上发条',mug:'吹一吹',bell:'摇铃',bird:'唱歌',globe:'摇一摇',plane:'试飞',lamp:'点亮',beacon:'点亮',scope:'找星星',pony:'摇一摇',cookie:'撒糖粉',mill:'吹风',cat:'做个梦',fox:'打招呼',bear:'抱一抱',fir:'飘雪',boat:'乘风',kite:'试飞'})[k]||'施魔法'
}
export function swatches(b,ink=false){
  return '<div class="craftColors">'+(ink?icing:palette.map(css)).map((c,i)=>'<button style="--pig:'+c+'" aria-label="'+(ink?paintNames:colors)[i]+'" title="'+(ink?paintNames:colors)[i]+'" aria-pressed="'+(i===(ink?b.pen:b.d.c))+'" data-'+(ink?'pen':'tint')+'="'+i+'"><i></i></button>').join('')+'</div>'
}
const list={
 train:[['车轮','Wheels'],['锅炉','Boiler'],['驾驶室','Cab'],['烟囱','Chimney'],['车厢','Coach']],
 build:[['桅杆','Mast'],['主帆','Mainsail'],['前帆','Jib'],['小旗','Flag']],
 garden:[['种子','Seed'],['浇水','Water'],['阳光','Sun'],['挂星星','Star']],
 drink:[['牛奶','Milk'],['可可粉','Cocoa'],['棉花糖','Marshmallows'],['肉桂棒','Cinnamon']],
 story:[['天黑出发','Set out'],['穿过树林','Through the woods'],['看见灯火','A warm light'],['回到家','Home at last']],
 couple:[['红车厢','Red'],['绿车厢','Green'],['金车厢','Gold']],
 frost:[['草莓糖','Berry'],['薄荷叶','Mint'],['蜂蜜糖','Honey'],['蓝莓糖','Blueberry']],
 scoop:[['草莓','Berry'],['薄荷','Mint'],['香草','Vanilla'],['蓝莓','Blueberry'],['蜜桃','Peach'],['葡萄','Grape']],
 stamp:[['星星','Star'],['松树','Pine'],['蝴蝶结','Bow'],['企鹅','Pip']]
};
const paths=[
 '<g fill="#a93425"><circle cx="20" cy="23" r="13"/><circle cx="50" cy="23" r="13"/></g><path d="M20 23H50" stroke="#fbd58a" stroke-width="4"/><circle cx="20" cy="23" r="4"/><circle cx="50" cy="23" r="4"/>',
 '<rect x="7" y="8" width="56" height="29" rx="10" fill="#13635f"/><rect x="8" y="8" width="12" height="29" rx="6"/><path stroke="#ffcd69" stroke-width="4" d="M23 8V37M52 8V37"/>',
 '<path d="M16 7H56V38H16Z" fill="#bf392b"/><path fill="#ffc558" d="M20 11h12v13H20Zm19 0h12v13H39Z"/><rect x="10" y="2" width="52" height="6" rx="3"/>',
 '<path d="M19 7H51L43 16V31L48 38H22L27 31V16Z"/><rect fill="#df9633" x="16" y="3" width="38" height="7" rx="2"/>',
 '<rect x="4" y="8" width="62" height="23" rx="4" fill="#188376"/><path stroke="#ffcd69" stroke-width="9" d="M15 13V23M28 13V23M41 13V23M54 13V23"/><path stroke="#842926" stroke-width="5" d="M1 6H69"/><circle cx="17" cy="34" r="6"/><circle cx="53" cy="34" r="6"/>'
];
const puzzleSymbols=['●','✦','▲','◆','♥','☾'];
const routes=[1,3,0,2,1,0,3,1,1];
const flavors=['#ce483f','#29816b','#d69837','#487abb','#c36480','#7161ab'];
const piece=(j,title,en='',inside='',other='')=>'<button class="craftPiece" data-choice="'+j+'" '+other+'>'+inside+'<span>'+title+(en?'<small>'+en+'</small>':'')+'</span></button>';
const icon=(i)=>'<svg aria-hidden="true" viewBox="0 0 70 42" fill="#273446">'+paths[i]+'</svg>';
const chip=(i)=>'<i class="bitPig" style="background:'+flavors[i]+'"></i>';
function mix(a,n){return [...a].sort((i,j)=>Math.sin((i+7)*19+n)-Math.sin((j+7)*19+n))}
export function instructions(b){
  const {room:r,d,run:runs}=b,k=r.game,i=d.p;
  let tip=r.tip,sub=r.english,tools='',step='',free=false;
  if(d.ready||b.viewOnly)return {tip:b.viewOnly?r.title:'做好啦！'+r.title,sub:b.viewOnly?r.en:'Made by you',step:'',tools:'',free:true};
  if(inkable(b)){
    const ck=k==='bake';
    tip=ck?'拖动画糖霜，轻点加糖珠':r.tip;sub=ck?'Draw icing · Tap for sprinkles':sub;
    tools=swatches(b,true)+piece('undo','撤一笔','Undo')+piece('done','画好了','Done','','class="primary"');
    return {tip,sub,step:ck?'5 / 5':'',tools,free:false}
  }
  if(list[k]){
    const seq=list[k],need=k==='couple'?[1,2,0][i]:i,any=['frost','stamp','scoop'].includes(k),len=k==='scoop'?3:seq.length;
    step=(i+1)+' / '+len;
    if(!any){
      tip=({train:'装上',build:'装上',drink:'加入',garden:'下一步 · ',story:'下一幕 · ',couple:'接上'})[k]+seq[need][0];
      sub=seq[need][1]+'  ·  '+(k==='train'?'Tap or drag':'Choose a piece')
    }
    let order=any?seq.map((_,j)=>j):mix(seq.map((_,j)=>j),r.i+3);
    if(k==='train')order=[4,2,0,3,1];
    for(const j of order){
      const taken=!any&&(k==='couple'?d.a.includes(j):j<i);
      const art=k==='train'?icon(j):['scoop','frost','couple'].includes(k)?chip(j):'';
      tools+=piece(j,...seq[j],art,taken?'disabled':'')
    }
    if(k==='couple')sub='Green  →  Gold  →  Red';
    if(['train','build','couple'].includes(k))tools+='<span class="pieceHint">轻点或拖到桌上</span>';
  }else if(k==='bake'){
    step=(i+1)+' / 5';
    if(!i){
      tip='把三种材料放进碗里';sub='Fill the bowl';
      tools=[['面粉','Flour'],['鸡蛋','Egg'],['肉桂粉','Cinnamon']].map(([a,en],j)=>piece(j,a,en,'<i class="bitPig" style="background:'+['#fff4ce','#f5b233','#9f552a'][j]+'"></i>',d.a.includes(j)?'disabled':'')).join('')
    }else if(i===1){
      tip='来回拖擀面杖，擀平面团';sub='Roll the dough';tools=piece('roll','擀一下　'+d.a.length+'/3','Roll')
    }else if(i===2){tip='压出一个小人';sub='Cut the dough';tools=piece('cut','压下模具','Cut')}
    else{tip=runs.baking?'闻到肉桂香了吗？':'把姜饼送进烤箱';sub='Bake until golden';tools=piece('bake',runs.baking?'烘烤中…':'开始烘烤','Bake','',runs.baking?'disabled':'')}
  }else if(k==='stack'){
    const opts=r.kind==='snow'?['大雪球','小雪球','礼帽']:['木墙','阁楼','屋顶'];
    tip='把'+opts[i]+'放上去';sub='Stack it up';step=(i+1)+' / 3';
    for(const j of [1,2,0])tools+=piece(j,opts[j],['Base','Middle','Top'][j],'<i class="blockChip" style="width:'+(52-j*14)+'px"></i>',i>j?'disabled':'')
  }else if(k==='weave'){
    step=(i+1)+' / 6';tools=colors.map((v,j)=>piece(j,v,'',chip(j))).join('')
  }else if(k==='clay'){
    if(i===0){tip='左右拖动瓶身，捏出喜欢的形状';sub='Slide to shape';tools=piece('thin','收窄','Narrow')+piece('wide','变圆','Round')+piece('next','定型','Set')}
    else{tip='选好釉色，放进窑里';sub='Glaze and fire';tools=swatches(b)+piece('done','烧制','Fire')}
  }else if(k==='night'){
    tools='<div class="nightRow">'+[0,1,2,3,4].map(j=>piece(j,String(j+1),'','<i class="tinyWindow '+(lamp(d,j)?'lit':'')+'"></i>')).join('')+'</div>';
    tip='关掉五扇窗的灯，邻居也会跟着变';sub='Switch off every window'
  }else if(k==='match'){
    tools=[0,1,2,3,4,5].map(j=>piece(j,d.a.includes(j)||runs.face===j?puzzleSymbols[[1,0,2,1,2,0][j]]:'?','','',d.a.includes(j)?'disabled':'')).join('');
    step=i+' / 3'
  }else if(k==='echo'||k==='lights'){
    const seq=sequence(r);
    step=i+' / '+seq.length;
    tip=d.p?('再来一个音　'+seq.map((x,j)=>j<i?'✓':'·').join(' ')):r.tip;
    sub=r.kind==='bell'?'Ring the bells':'Play it back';
    tools=piece('hear','再听一遍','Listen')+[0,1,2,3].map(j=>piece(j,['哆','咪','嗦','高音哆'][j],['Do','Mi','Sol','Do′'][j],chip(j))).join('');
  }else if(k==='route'){
    const w=(routes).map((a,j)=>(a+(d.a[j]||0))%4);
    tools='<div class="switchPuzzle">'+w.map((a,j)=>'<button data-choice="'+j+'" aria-label="转轨 '+(j+1)+'"><svg viewBox="0 0 50 50" style="transform:rotate('+(90*a)+'deg)"><path d="'+([0,4,8].includes(j)?'M0 25H50':'M0 25Q25 25 25 50')+'"/></svg></button>').join('')+'</div>';
    tip='转一转，把断开的轨道接起来';sub='Join the golden tracks'
  }else if(k==='wind'){
    tip=r.tip;step=i+' / 5';tools=piece('wind',r.kind==='mill'?'拨水轮':r.kind==='cane'?'拧一下':'上发条','Turn')+'<div class="windTurns">'+Array.from({length:5},(_,j)=>j<i?'★':'☆').join(' ')+'</div>'
  }else if(k==='rock'||k==='wrap'){
    tip=k==='rock'?'小马到金色区域时，点一下！':'指针走到金色区域时，按下按钮';step=i+' / 3';
    tools='<div class="beatLine"><i></i></div>'+piece('beat',k==='rock'?'驾！':['裁纸','绕带','打结'][i],'Go!')
  }else if(k==='trace'||k==='seek'||k==='tracks'){
    const trace=k==='trace',total=trace?7:3;
    step=i+' / '+total;
    tip=trace?'把星星从 1 连到 7':r.tip;
    tools='<div class="tracePad">'+(trace?[[7,29],[19,23],[35,47],[48,55],[65,79],[87,60],[79,22]]:Array.from({length:8},(_,j)=>[10+25*(j%4),27+44*Math.floor(j/4)])).map(([x,y],j)=>{
      const target=j===[1,7,4][i],text=trace?j+1:k==='tracks'?target?'🐾':'♠':target?'✦':'·';
      return '<button style="left:'+x+'%;top:'+y+'%" data-choice="'+j+'" '+(trace&&j<i?'disabled':'')+' aria-label="'+(trace?'星星 '+(j+1):target?'找到了':'再看看')+'">'+text+'</button>'
    }).join('')+'</div>'
  }else if(k==='glide'||k==='catch'||k==='beacon'){
    tip=k==='catch'?'移动小篮子接雪花':k==='beacon'?'拖动光束，照亮小船':'拖动小飞机，让它穿过光圈';
    if(r.kind==='kite')tip='带风筝穿过金色光圈';
    step=i+' / 3';tools='<div class="swoop"><i></i><b>'+(k==='catch'?'❄':k==='beacon'?'⛵':'◎')+'</b><em>'+(k==='catch'?'∪':k==='beacon'?'✦':'➤')+'</em></div>';
    sub='Drag or tap to move'
  }
  return {tip,sub,tools,step,free}
}
const lamp=(d,j)=>[true,true,false,true,true][j]!==!!d.a[j];
const sequence=r=>r.kind==='bird'?[0,1,2,1]:r.kind==='lamp'?[2,1,0,3]:[1,1,1,2,3];
const flashNote=(b,j)=>{
  b.sound([60,64,67,72][j],.59,'bell');
  const button=b.tools.querySelector('[data-choice="'+j+'"]');if(button)button.animate([{background:'#ffbd44',transform:'translateY(-8px)'},{background:'#f5e0b3',transform:'none'}],{duration:467})
};
export function demo(b){
  const q=sequence(b.room);
  const token=++b.tune;
  q.forEach((j,n)=>b.later(()=>{if(token===b.tune)flashNote(b,j)},(n+.1)*592))
}
const horizontal=[0,4,8];
function connected(a){
  // One continuous path, from the west inlet of the top row to the east end of the bottom row.
  let j=0,entry=2;
  for(let k=0;k<12;k++){
    const n=(routes[j]+(a[j]||0))%4,ex=[(2+n)%4,((horizontal.includes(j)?0:1)+n)%4];
    if(!ex.includes(entry))return false;
    const exit=ex[0]===entry?ex[1]:ex[0];
    if(j===8&&exit===0)return true;
    if(exit===0&&j%3===2||exit===2&&j%3===0||exit===3&&j<3||exit===1&&j>5)return false;
    j+=[1,3,-1,-3][exit];entry=(exit+2)%4
  }
  return false
}
export function choose(b,value){
  const {room:r,d,run:u}=b,k=r.game;
  if(u.baking||u.wait||d.ready)return;
  const a=d.a,j=Number(value),n=d.p;
  const inc=(len,add=true)=>{if(add)a.push(j);d.p++;if(d.p>=len)b.win();else b.changed()};
  const fail=(msg='再试一次吧　Try again')=>{b.say(msg);b.sound(47,.18,'wood')};
  if(value==='undo'){d.ink.pop();b.repaint();return}
  if(value==='done'){
    if(inkable(b)&&!d.ink.length){fail('先在作品上画一笔吧');return}
    b.win();return
  }
  if(list[k]){
    if(['scoop','stamp','frost'].includes(k)){inc(k==='scoop'?3:4);return}
    if(j!==(k==='couple'?[1,2,0][n]:n)){fail('找找「'+list[k][k==='couple'?[1,2,0][n]:n][0]+'」');return}
    inc(list[k].length);return
  }
  if(k==='bake'){
    if(!n){if(a.includes(j))return;a.push(j);if(a.length===3){d.a=[];d.p=1}b.changed()}
    else if(n===1){
      a.push(1);if(a.length===3){d.a=[];d.p=2}b.changed()
    }else if(n===2){d.p=3;b.changed()}
    else if(n===3){
      u.baking=true;u.inAt=performance.now();b.panel();b.sound(55,.47,'wood');b.shell.classList.add('ovenHot');
      b.later(()=>{u.baking=false;d.p=4;b.shell.classList.remove('ovenHot');b.changed();b.sound(84,.88,'bell');b.say('叮！姜饼烤好啦　Fresh from the oven')},1830)
    }
  }else if(k==='weave')inc(6);
  else if(k==='stack'){if(j!==n)return fail('先找大一点的那块吧');inc(3)}
  else if(k==='night'){
    for(let t=j-1;t<=j+1;t++)if(t>=0&&t<5)a[t]=a[t]?0:1;
    if(![0,1,2,3,4].some(t=>lamp(d,t)))b.win();else{b.panel();b.sound(64)}
  }else if(k==='match'){
    if(u.face===j)return;
    if(u.face==null){u.face=j;b.panel();b.sound(76);return}
    if(Math.abs(u.face-j)===3){a.push(u.face,j);u.face=null;inc(3,false)}
    else{
      u.wait=true;const hit=b.tools.querySelector('[data-choice="'+j+'"] span');hit.textContent=puzzleSymbols[[1,0,2,1,2,0][j]];
      b.later(()=>{u.wait=false;u.face=null;b.panel()},690)
    }
  }else if(k==='echo'||k==='lights'){
    if(value==='hear'){demo(b);return}
    b.tune++;const seq=sequence(r);
    if(j===seq[n]){inc(seq.length);flashNote(b,j)}
    else{fail('听一听，再跟着亮光弹');demo(b)}
  }else if(k==='route'){
    a[j]=(a[j]||0)+1;
    if(connected(a))b.win();else{b.panel();b.sound(62,.16,'wood')}
  }else if(k==='clay'){
    if(value==='next'){d.p=1;b.changed()}
    else{d.form=Math.min(1.176,Math.max(.442,(d.form??.79)+(value==='thin'?-.092:.092)));b.changed()}
  }else if(k==='wind'){b.kick+=Math.PI*.51;inc(5,false)}
  else if(k==='rock'||k==='wrap'){if(Math.abs((u.beat??.5)-.5)>.225)return fail('等指针进到金色区域　Wait for gold');inc(3,false)}
  else if(k==='trace'||k==='seek'||k==='tracks'){
    if(j!==(k==='trace'?n:[1,7,4][n]))return fail(k==='trace'?'下一颗是 '+(n+1):'找找发光的那一个');
    inc(k==='trace'?7:3)
  }
}
export function motion(b,t){
  const k=b.room.game,u=b.run,d=b.d;
  if(d.ready||b.viewOnly)return;
  if(k==='rock'||k==='wrap'){
    u.beat=.5+.454*Math.sin(t*2.78);b.tools.querySelector('.beatLine i').style.left=100*u.beat+'%'
  }
  if(k==='catch'||k==='glide'||k==='beacon'){
    const zone=b.tools.querySelector('.swoop');if(!zone)return;
    const x=[.23,.718,.428][d.p],p=u.slide??.5,now=(t*.421)%1;
    zone.querySelector('b').style.cssText='left:'+x*100+'%;top:'+(13+now*64)+'%';
    zone.querySelector('em').style.left=100*p+'%';zone.querySelector('i').style.left=100*x+'%';
    if(u.touch&&Math.abs(p-x)<.132&&(k==='beacon'||now>.72)){
      u.touch=false;d.a.push(x);d.p++;if(d.p===3)b.win();else b.changed()
    }
  }
}
