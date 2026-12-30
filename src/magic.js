import {CrownFire} from './crown-fire.js';

const $=id=>document.getElementById(id);
const TAU=2*Math.PI,slot='north-magic-2026-v1';
const colors=['#8ae8ff','#ffd782','#ffa9cf'];
const melody=[2,2,2, 2,2,2, 2,4,0,1,2], pitches=[74,76,78,79,81];
const maps=[
  ['纸飞机','Paper Plane',[[-.97,.11],[.88,-.56],[.48,.59],[-.12,.21],[-.46,.49],[-.42,.15],[-.97,.11]],[[1,3],[1,5]]],
  ['爱心','Heart',[[0,.66],[-.55,.24],[-.79,-.13],[-.72,-.44],[-.36,-.57],[0,-.31],[.36,-.57],[.72,-.44],[.79,-.13],[.55,.24],[0,.66]],[]],
  ['小松树','Christmas Tree',[[0,-.73],[.50,-.21],[.29,-.21],[.69,.25],[.41,.25],[.82,.65],[-.82,.65],[-.41,.25],[-.69,.25],[-.29,-.21],[-.50,-.21],[0,-.73]],[[1,10],[3,8]]]
];
function gem(c,x,y,h,rgb,alpha,star=false){
  if(alpha<=0||h<=0)return;
  c.save();c.translate(x,y);c.globalAlpha=Math.min(alpha,1);
  const bloom=c.createRadialGradient(0,0,0,0,0,h);
  bloom.addColorStop(0,'#fffde5');bloom.addColorStop(.11,rgb+'ea');bloom.addColorStop(.43,rgb+'43');bloom.addColorStop(1,rgb+'00');
  c.fillStyle=bloom;c.fillRect(-h,-h,h*2,h*2);
  if(star){
    c.beginPath();for(let i=0;i<8;i++){
      const a=i*TAU/8,s=h*(i%2?.076:.74);c.lineTo(Math.cos(a)*s,Math.sin(a)*s);
    }
    c.fillStyle='#fffee8';c.fill();
  }
  c.restore();
}
function bell(i){
  const shade=['#ae262d','#10756d','#ac2428','#155c50','#a02936'][i],id='bell'+i;
  return `<svg viewBox="0 0 110 130" aria-hidden="true">
  <defs><linearGradient id="${id}metal"><stop stop-color="#7b3107"/><stop offset=".12" stop-color="#ffd38b"/><stop offset=".29" stop-color="#fff2af"/><stop offset=".46" stop-color="#edac46"/><stop offset=".72" stop-color="#96380a"/><stop offset=".9" stop-color="#ffc475"/><stop offset="1" stop-color="#713100"/></linearGradient>
    <linearGradient id="${id}silk" x2="0" y2="1"><stop stop-color="${shade}"/><stop offset=".23" stop-color="#fff3cc"/><stop offset=".29" stop-color="${shade}"/><stop offset=".75" stop-color="${shade}"/><stop offset="1" stop-color="#381708"/></linearGradient></defs>
  <g fill="url(#${id}metal)" stroke="#ffe8a9" stroke-width=".85">
    <circle cx="55" cy="19" r="11"/><circle cx="55" cy="19" r="7" fill="#422313"/>
    <path d="M12 96C34 74 10 28 55 27S76 74 98 96Z"/>
    <path d="M8 102C6 91 16 89 23 89Q55 82 87 89Q103 92 102 102Z"/>
    <ellipse cx="55" cy="101" rx="47" ry="9" stroke-width="2.5" fill="#552009"/>
    <ellipse cx="55" cy="102" rx="13" ry="12"/>
    <path d="M21 77Q55 71 89 77L90 80Q55 74 20 80Z" stroke="#ffcf73"/>
    <g fill="url(#${id}silk)" stroke="#ebbd72"><path d="M49 30 32 58l-4-9-11-1L45 24M61 30 78 58l4-9 11-1L65 24"/>
    <path d="M53 25C18-1 16 7 18 31Q20 42 52 29M57 25C92-1 94 7 92 31Q90 42 58 29"/><rect x="47" y="17" width="16" height="18" rx="6"/></g>
  </g><path fill="#fff5bc" d="m55 40 3 9 9 3-9 3-3 10-3-10-9-3 9-3z"/></svg><span lang="en">${['Do','Re','Mi','Fa','Sol'][i]}</span>`;
}
function button(text,fn,box=$('spellControls')){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;box.append(b);return b;
}
export class StarTicket{
  constructor(scene,room,sound,mode,cam){
    Object.assign(this,{scene,room,sound,mode,cam,active:false,index:0,number:0,particles:[],timers:[],color:0});
    this.stage=$('magicStage');this.field=$('spellTargets');this.ink=$('magicInk');this.c=this.ink.getContext('2d');
    this.ice=document.createElement('canvas');this.ice.width=this.ice.height=480;this.ic=this.ice.getContext('2d');
    this.saved={stamps:[false,false,false]};
    try{
      const saved=JSON.parse(localStorage.getItem(slot));
      if(saved?.stamps?.length===3&&Array.isArray(saved.stamps))this.saved=saved;
    }catch{}
    $('magic').onclick=()=>this.book();
    for(const b of document.querySelectorAll('[data-stamp]'))b.onclick=()=>this.play(+b.dataset.stamp);
    $('snowFinale').onclick=()=>this.play(3);
    $('magicBack').onclick=()=>this.book();$('magicExit').onclick=()=>this.exit();
    $('magicHand').onclick=cam;
    $('iceWish').onclick=()=>this.play(2);
    this.refresh();
    this.stage.addEventListener('pointerdown',e=>{
      if(e.target.closest('button'))return;
      this.input=e.pointerId;this.stage.setPointerCapture(e.pointerId);this.draw(null);this.touch(e.clientX,e.clientY,true);
    });
    this.stage.addEventListener('pointermove',e=>{if(this.input===e.pointerId)this.touch(e.clientX,e.clientY)});
    this.stage.addEventListener('lostpointercapture',()=>{this.input=null;this.draw(null)});
    this.stage.addEventListener('pointerup',()=>{this.input=null;this.draw(null)});
    window.addEventListener('resize',()=>{if(this.active)this.resize()});
    document.addEventListener('keydown',e=>{
      if(this.active&&e.key==='Escape'&&!document.querySelector('dialog[open]')){e.preventDefault();this.exit()}
    });
  }
  refresh(){
    const n=this.saved.stamps.filter(Boolean).length;
    $('magic').querySelector('small').textContent=n+'/3';
    $('stampCount').textContent=n===3?'三枚印章都齐了，来放一场专属焰火吧！':'收集三枚印章，点亮你的雪花焰火秀。';
    for(const [i,b] of [...document.querySelectorAll('[data-stamp]')].entries()){
      b.classList.toggle('stamped',!!this.saved.stamps[i]);b.querySelector('i').textContent=this.saved.stamps[i]?'✓':'0'+(i+1);
      b.querySelector('i').setAttribute('aria-label',this.saved.stamps[i]?'已盖章':'未盖章');
    }
    $('snowFinale').disabled=n<3;
    if(this.saved.flake?.startsWith('data:image/png;'))$('iceWish').firstElementChild.src=this.saved.flake;
  }
  book(){
    if(this.active)this.exit(true);
    clearTimeout(this.room.hintTimer);
    this.room.follow(false);clearTimeout(this.room.vaultTimer);
    this.room.clearAim();$('railControls').hidden=true;$('reticle').hidden=true;
    this.sound.cue('paper');$('magicBook').showModal();
  }
  later(f,t){this.timers.push(setTimeout(()=>{if(this.active)f()},t))}
  stop(){
    this.timers.forEach(clearTimeout);this.timers=[];this.particles=[];this.input=null;
    cancelAnimationFrame(this.frame);this.aim=null;this.prev=null;this.demo=false;this.block=0;
  }
  exit(back=false){
    if(!this.active)return;
    this.stop();this.active=false;delete $('stage').dataset.magic;
    this.stage.hidden=true;$('reticle').hidden=true;$('magicFire').hidden=true;
    if(this.scene.target!==(this.returnTo==='galaxy'?1:0))this.mode(this.returnTo);
    this.sound.cue('view');
    if(!back)$('magic').focus({preventScroll:true});
  }
  play(id){
    if(id===3&&$('snowFinale').disabled)return;
    this.last=null;
    if(!this.active)this.returnTo=this.scene.target?'galaxy':'tree';
    this.stop();this.active=true;this.id=id;this.step=0;this.done=false;this.started=performance.now();
    this.room.follow(false);this.room.pan(.5);clearTimeout(this.room.vaultTimer);$('railControls').hidden=true;
    $('magicBook').close();this.stage.hidden=false;$('stage').dataset.magic=['stars','bells','ice','final'][id];
    this.scene.liveGrowth=null;this.mode(id===0?'galaxy':'tree');
    if(this.scene.morph)this.scene.morph.duration=Math.min(1.6,this.scene.morph.duration);
    this.field.replaceChildren();$('spellControls').replaceChildren();
    $('magicFire').hidden=id!==3;
    $('spellTag').textContent=['CONNECT THE STARS','JINGLE BELLS','MAKE A SNOWFLAKE','SNOWFALL EXPRESS'][id];
    if(id===0)this.stars();
    if(id===1)this.bells();
    if(id===2)this.icePad();
    if(id===3)this.finale();
    this.resize();this.loop(performance.now());$('magicBack').focus({preventScroll:true});
  }
  words(name,hint){$('spellTitle').textContent=name;$('spellHint').textContent=hint}
  resize(){
    const w=this.w=this.stage.clientWidth,h=this.h=this.stage.clientHeight,d=this.d=Math.min(1.6,devicePixelRatio||1);
    this.ink.width=Math.round(w*d);this.ink.height=Math.round(h*d);this.c.setTransform(d,0,0,d,0,0);
    this.cx=w*.5;this.cy=h*(h<510?.555:.55);
    this.R=Math.min(w*.428,h*(h<510?.267:.292));
    this.extent=Math.min(w*.425,h*(h<510?.32:.38));
    if(this.id===0){
      this.points=this.map[2].map(([x,y])=>[this.cx+x*this.extent,this.cy+y*this.extent]);
      for(const [i,b] of [...this.field.children].entries()){
        const [x,y]=this.points[i];b.style.left=x+'px';b.style.top=y+'px';
      }
    }else if(this.id===3)this.fire.resize(w,h,d);
  }
  burst(x,y,color='#ffca70',n=25){
    const birth=performance.now();
    for(let k=0;k<n;k++){
      const a=TAU*Math.random(),v=(18+Math.random()*126)*(this.scene.reduced?.38:1);
      this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,color,r:3+Math.random()*9,birth,life:.45+Math.random()*.85});
    }
    if(this.particles.length>270)this.particles.splice(0,this.particles.length-270);
  }
  tone(note,pan=0,vol=.076){
    this.room.orchestra.voice(note,0,1.46,'bell',pan,vol);this.room.orchestra.voice(note-12,.004,1.84,'glass',pan,vol*.72);
  }
  finish(){
    if(this.done)return;
    this.done=true;this.doneAt=performance.now();this.saved.stamps[this.id]=true;
    try{localStorage.setItem(slot,JSON.stringify(this.saved))}catch{}
    this.refresh();this.sound.cue('hang');
    [74,81,86,90].forEach((n,i)=>this.later(()=>this.tone(n,(i-1.5)*.22,.038),180+i*121));
    this.words(['星空里的'+this.map?.[0],'叮叮当，演奏成功！','你的雪花挂上树了'][this.id],
      ['星图印章　✦　You lit up the sky!','音乐印章　✦　Bravo, little musician!','冰晶印章　✦　One of a kind!'][this.id]);
    $('spellControls').replaceChildren();
    button(['再连一张','再奏一遍','重新画'][this.id],()=>{if(this.id===0)this.index=(this.index+1)%maps.length;this.play(this.id)});
    const next=this.saved.stamps.findIndex(x=>!x);
    button(next<0?'放焰火　✦':'下一站　›',()=>this.play(next===-1?3:next)).classList.add('primary');
    if(this.id===2)button('看圣诞树',()=>this.exit());
  }


  guide(){
    for(const [i,b] of [...this.field.children].entries()){
      b.toggleAttribute('data-next',!this.done&&i===(this.id===0?this.step:melody[this.step]));
      if(this.id===0){
        b.classList.toggle('joined',i<this.step);
        b.tabIndex=i===this.step?0:-1;
        b.hidden=i===this.field.children.length-1&&this.step<i;
      }
    }
  }
  stars(){
    this.map=maps[this.index];
    this.words('点亮'+this.map[0]+'星座','跟着金色的星星，点一点或一笔连起来。');
    for(const i of this.map[2].keys()){
      const b=button('',()=>this.light(i),this.field);b.className='star-node';
      b.setAttribute('aria-label','第 '+(i+1)+' 颗星');b.addEventListener('pointerdown',e=>{
        e.preventDefault();this.input=e.pointerId;this.stage.setPointerCapture(e.pointerId);this.light(i);
      });
    }
    button('换一张星图　↻',()=>{this.index=(this.index+1)%maps.length;this.play(0)});
    this.guide();
  }
  light(i){
    if(i!==this.step||this.done)return;
    const [x,y]=this.points[i];this.burst(x,y);this.tone([74,76,78,81,83,86,90,86,83,81,83,86][i],(x/this.w-.5)*1.4);
    this.step++;if(this.step===this.points.length)this.finish();
    this.guide();
    if(!this.done){$('spellHint').textContent='点亮下一颗金星　 ·　'+this.step+' / '+this.points.length;
      if(this.field.contains(document.activeElement))this.field.children[this.step].focus({preventScroll:true});
    }
  }
  starPaint(t){
    const {c,points:ps,step}=this;const line=(a,b,lit)=>{
      c.setLineDash(lit?[]:[1.5,6]);c.strokeStyle=lit?'#fff1c3':'#aed0ea91';
      c.lineWidth=lit?2:1.4;c.shadowBlur=lit?9:0;c.shadowColor='#ffbb68';c.beginPath();c.moveTo(...ps[a]);c.lineTo(...ps[b]);c.stroke();
    };
    c.save();c.lineCap='round';
    for(let i=1;i<ps.length;i++)line(i-1,i,i<step);
    for(const [i,j] of this.map[3])line(i,j,this.done);
    c.shadowBlur=0;c.setLineDash([]);
    for(const [i,[x,y]] of ps.entries()){
      if(i===0&&step>=ps.length-1||i===ps.length-1&&step<i)continue;
      const lit=i<step,now=i===step;
      gem(c,x,y,(now?39:lit?23:15)*(1+.11*Math.sin(i+t*3)),lit||now?'#ffc461':'#89ceff',lit||now?1:.96,true);
      if(now){
        c.strokeStyle='#ffdc8f';c.lineWidth=1.4;c.beginPath();c.arc(x,y,22+3*Math.sin(t*4),0,TAU);c.stroke();
        c.strokeStyle='#fff2af60';c.beginPath();c.arc(x,y,26+5*Math.sin(t*4),0,TAU);c.stroke();
      }
    }
    if(this.done){
      const u=((performance.now()-this.doneAt)*.00037%1)*(ps.length-1);
      for(let i=0;i<36;i++){
        let a=(u-i*.013+ps.length-1)%(ps.length-1),j=Math.floor(a);a-=j;
        gem(c,ps[j][0]*(1-a)+ps[j+1][0]*a,ps[j][1]*(1-a)+ps[j+1][1]*a,(i===0?40:8)*(1-i/40),'#ffbf61',1-i/38,i===0);
      }
    }
    c.restore();
  }
  bells(){
    this.words('跟着亮光敲铃铛','奏一段《铃儿响叮当》　·　0 / 11');
    for(const [i,note] of pitches.entries()){
      const b=button('',()=>this.ring(i),this.field);
      b.className='brass';b.innerHTML=bell(i);
      b.style.setProperty('--lift',Math.abs(i-2)*-5+'%');
      b.setAttribute('aria-label',['哆 Do','来 Re','咪 Mi','发 Fa','嗦 Sol'][i]);
    }
    const listen=button('▷　听示范',()=>{
      if(this.demo)return;this.demo=true;this.step=0;this.guide();listen.disabled=true;
      listen.textContent='仔细听…';
      const rhythm=[0,1,2,4,5,6,8,9,10,11,12];
      rhythm.forEach((beat,j)=>this.later(()=>{this.step=j;this.guide();this.ring(melody[j],true)},beat*340));
      this.later(()=>{this.demo=false;listen.disabled=false;listen.textContent='▷　听示范';this.step=0;this.guide();$('spellHint').textContent='轮到你了　·　0 / 11'},4650);
    });
    button('从头敲　↻',()=>this.play(1));this.guide();
  }
  ring(i,listen=false){
    if(!listen&&this.demo)return;
    const b=this.field.children[i];const r=b.getBoundingClientRect();const ok=melody[this.step]===i;
    this.tone(pitches[i],(i-2)*.24,.105);
    this.burst(r.left+r.width*.5,r.top+r.height*.58,i%2?colors[0]:colors[1],ok?35:9);
    if(!this.scene.reduced){
      const svg=b.querySelector('svg');svg.getAnimations().forEach(a=>a.cancel());
      svg.animate([{rotate:'0deg'},{rotate:'-17deg'},{rotate:'13deg'},{rotate:'-6deg'},{rotate:'4deg'},{rotate:'0deg'}],{duration:560,easing:'ease-out'});
    }
    if(this.done||listen||!ok)return;
    this.step++;
    if(this.step===melody.length)this.finish();
    else $('spellHint').textContent='跟上节拍　·　'+this.step+' / 11';
    this.guide();
  }
  icePad(){
    this.words('画一片自己的雪花','在冰盘里画一笔，看它长出六个角。');
    this.ic.clearRect(0,0,480,480);this.painted=false;
    const chips=button('',()=>{this.color=(this.color+1)%3;swatch()});
    const swatch=()=>{chips.textContent='●　'+['冰蓝','香槟金','桃粉'][this.color];chips.style.color=colors[this.color]};
    swatch();button('擦掉',()=>{this.sound.cue('paper');this.icePadFresh()});
    const hang=button('挂上树　✦',()=>{
      if(!this.painted||this.done)return;
      const mini=document.createElement('canvas');mini.width=mini.height=288;
      mini.getContext('2d').drawImage(this.ice,0,0,288,288);this.saved.flake=mini.toDataURL();
      this.returnTo='tree';this.finish();this.burst(this.cx,this.cy,colors[this.color],70);
    });
    hang.id='hangIce';hang.disabled=true;hang.className='primary';
    this.padKey=button('',()=>this.drawStamp(),this.field);
    this.padKey.className='padKey';this.padKey.setAttribute('aria-label','按回车键绘制冰晶枝条');
  }
  icePadFresh(){
    this.ic.clearRect(0,0,480,480);this.prev=null;this.painted=false;this.padTurns=0;$('hangIce').disabled=true;
  }
  drawStamp(){
    if(this.done)return;
    this.padTurns=(this.padTurns||0)+1;
    const r=.29+.135*(this.padTurns%5),a=this.padTurns*.23;
    this.draw([240+Math.cos(a)*r*228,240+Math.sin(a)*r*228]);this.draw(null);
  }
  draw(p){
    if(!p){this.prev=null;return}
    if(this.done||this.id!==2)return;
    const x=p[0]-240,y=p[1]-240;
    if(Math.hypot(x,y)>225){this.prev=null;return}
    const prev=this.prev,px=prev?prev[0]-240:0,py=prev?prev[1]-240:0;
    if(prev&&Math.hypot(px-x,py-y)<3.3)return;
    const c=this.ic,shade=colors[this.color];c.save();c.translate(240,240);
    c.beginPath();
    // Reflect each stroke across the six principal axes of an ice crystal.
    for(let i=0;i<6;i++){
      c.rotate(TAU/6);
      for(const s of [-1,1]){
        c.moveTo(px,py*s);c.lineTo(x,y*s);
        if(!prev){
          const l=Math.max(Math.hypot(x,y),1);
          c.moveTo(x*.54,y*s*.54);c.lineTo(x*.74-y*29/l,s*(y*.74+x*29/l));
        }
      }
    }
    c.lineJoin=c.lineCap='round';c.strokeStyle=shade;c.lineWidth=5.8;c.shadowBlur=11;c.shadowColor=shade;c.stroke();
    c.shadowBlur=0;c.lineWidth=2.15;c.strokeStyle='#fffcfa';c.stroke();c.restore();
    const n=performance.now();
    if(!this.lastNote||n-this.lastNote>175){this.lastNote=n;this.tone([81,83,86,90,93][Math.min(4,Math.floor(Math.hypot(x,y)/45))],x/320,.027)}
    if(!this.painted){this.painted=true;$('hangIce').disabled=false}
    this.prev=p;
  }
  touch(x,y,tap=false){
    if(this.id===0&&!this.done){
      const [xx,yy]=this.points[this.step];if(Math.hypot(x-xx,y-yy)<Math.min(40,this.extent*.22))this.light(this.step);
    }
    if(this.id===2&&!this.done){
      const u=(x-this.cx)*240/this.R,v=(y-this.cy)*240/this.R;
      if(Math.hypot(u,v)<9&&!this.prev){if(tap)this.drawStamp();return}
      this.draw([240+u,240+v]);
    }
    if(this.id===3&&tap)this.rocket(x,y);
  }

  icePaint(t){
    const {cx:x,cy:y,R:r,c}=this;
    const u=this.done?Math.min(1,(performance.now()-this.doneAt)/1450):0,k=1-(1-u)**3;
    c.save();c.translate(x+(this.scene.g.x+.33*this.scene.g.unit-x)*k,y+(this.scene.g.y+.236*this.scene.g.unit-y)*k);
    c.scale(1-k*.87,1-k*.87);c.rotate(k*TAU/6);
    if(k<1){
      c.globalAlpha=1-k;
      const base=c.createRadialGradient(0,0,0,0,0,r);
      base.addColorStop(0,'#265382bb');base.addColorStop(.64,'#07223da9');base.addColorStop(.91,'#2157887d');base.addColorStop(1,'#8cd7ff5d');
      c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=base;c.fill();c.lineWidth=1;c.strokeStyle='#cffaffbe';c.stroke();
      c.beginPath();c.arc(0,0,r*.963,0,TAU);c.strokeStyle='#98ceec92';c.stroke();
      c.setLineDash([3,8]);c.beginPath();
      for(let i=0;i<6;i++){c.moveTo(0,0);c.lineTo(0,r*.94);c.rotate(TAU/6)}
      c.stroke();c.setLineDash([]);
      for(let i=0;i<12;i++){gem(c,0,-r,i%2?9:21,'#afe5fe',.83+.17*Math.sin(t*2+i),true);c.rotate(Math.PI/6)}
      gem(c,0,0,17,'#91deff',1,true);
    }
    c.globalAlpha=1;
    if(this.painted)c.drawImage(this.ice,-r,-r,2*r,2*r);
    else{
      c.rotate(-Math.PI/2);const a=.36+.23*Math.sin(t*1.5);c.beginPath();
      c.moveTo(0,0);c.lineTo(.31*r,.1*r);c.lineTo(.57*r,.27*r);c.lineTo(.81*r,r*a*.6);
      c.strokeStyle='#e5fdffa0';c.lineWidth=2;c.stroke();gem(c,.81*r,r*a*.6,25,'#87dcff',1,true);
    }
    c.restore();
  }
  finale(){
    this.returnTo='tree';this.fire??=new CrownFire($('magicFire'));
    this.words('这一场雪，为你而下','点一下夜空，绽放你的雪花。');
    this.room.show.play('train');this.room.orchestra.whistle(-.29,true);this.room.refreshTrain();
    this.flakes=[];
    for(let i=0;i<52;i++){
      this.flakes.push({x:Math.random(),v:.051+Math.random()*.084,k:Math.random()*10,r:Math.random()*20+9});
    }
    [0,1,2,3,4,5,6,7,8,9,10].forEach(i=>this.later(()=>{
      this.tone(pitches[melody[i]],Math.sin(i)*.45,.07);
      if([0,3,6,10].includes(i))this.room.orchestra.breath(1.45,.51,Math.sin(i),390);
    },880+[0,1,2,4,5,6,8,9,10,11,12][i]*388));
    for(const [at,x,y] of [[1.9,.22,.41],[2.65,.79,.47],[4.1,.5,.34],[5.8,.17,.57],[6.2,.82,.39],[7.7,.53,.6]])this.later(()=>this.rocket(x*this.w,y*this.h),at*1000);
    button('再看一次　↻',()=>this.play(3));button('回到树下',()=>this.exit()).className='primary';
  }
  rocket(x,y){
    this.burst(x,y,colors[Math.floor(Math.random()*3)],77);
    this.tone([76,78,81,83,86][Math.floor(Math.random()*5)],x/this.w-.5,.071);
    this.room.orchestra.breath(.51,.24,x/this.w-.5,810);
    this.flakes.push({shot:true,x,y,birth:performance.now()});
  }
  snow(t){
    const {c,w,h,scene}=this,g=scene.g;
    this.fire.paint(25.52+Math.max(0,t-.65),{...g,w,h},scene.reduced,()=>[g.x,g.y-g.unit*.69]);
    const img=$('iceWish').firstElementChild;
    if(img.naturalWidth<1)return;
    c.save();c.globalCompositeOperation='lighter';
    this.flakes=this.flakes.filter(f=>!f.shot||performance.now()-f.birth<1930);
    for(const f of this.flakes){
      c.save();
      if(f.shot){
        const k=(performance.now()-f.birth)/1930;
        c.translate(f.x,f.y+k*k*70);c.rotate(.46*k);c.globalAlpha=.96*(1-k*k);
        const r=Math.min(w,h)*(.05+.18*(1-(1-k)**7));c.drawImage(img,-r,-r,r*2,r*2);
      }else{
        const k=(t*f.v+f.k)%1;
        c.translate(f.x*w+Math.sin(f.k+t)*22,k*(h+60)-30);c.rotate(t*.46+f.k);
        c.globalAlpha=.64*Math.min(1,k*5,t*.58);c.drawImage(img,-f.r,-f.r,2*f.r,2*f.r);
      }
      c.restore();
    }
    c.restore();
  }
  loop(now){
    if(!this.active)return;
    const {c,w,h}=this,t=(now-this.started)*.001;
    c.clearRect(0,0,w,h);
    if(this.id===0)this.starPaint(t);
    if(this.id===2)this.icePaint(t);
    if(this.id===3)this.snow(t);
    c.save();c.globalCompositeOperation='lighter';
    this.particles=this.particles.filter(p=>{
      const a=Math.max(0,(now-p.birth)*.001),q=a/p.life;if(q>1)return false;
      const u=1.75*(1-Math.exp(-a*2.15));
      gem(c,p.x+p.vx*u,p.y+p.vy*u+78*a*a,p.r*(1-q*.7),p.color,1-q*q,true);return true;
    });
    if(this.aim){
      const u=Math.min(1,(now-this.aim.at)/this.aim.hold);
      c.strokeStyle='#ffe3a0';c.lineWidth=2.5;c.beginPath();c.arc(this.aim.x,this.aim.y,27,-TAU/4,TAU*(u-.25));c.stroke();
    }
    c.restore();
    this.frame=requestAnimationFrame(t=>this.loop(t));
  }
  point(x,y,kind){
    const on=kind==='point'||kind==='pinch';this.last=on?{x,y}:null;
    if(!on){this.aim=null;this.draw(null);return}
    const btn=document.elementFromPoint(x,y)?.closest('#magicStage button:not([disabled])');
    let target=btn;if(this.id===0&&!this.done&&btn?.classList.contains('star-node')&&!btn.hasAttribute('data-next'))target=null;
    if(!target){
      this.aim=null;if(this.id===0||this.id===2)this.touch(x,y);return;
    }
    this.draw(null);
    const now=performance.now();if(now<this.block)return;
    if(this.aim?.btn!==target){this.aim={btn:target,at:now,hold:target.closest('#spellTargets')?335:920,x,y};return}
    if(now-this.aim.at>this.aim.hold){target.click();this.aim=null;this.block=now+375}
  }
  gesture(kind){
    if(kind==='fist'){this.exit();return}
    if(kind==='pinch'&&performance.now()>this.block){
      if(this.aim){this.aim.btn.click();this.aim=null;this.block=performance.now()+480}
      else if(this.last&&this.id===3)this.rocket(this.last.x,this.last.y);
    }
  }
  place(){
    const b=$('iceWish'),g=this.scene.g;
    if(!this.saved.flake){b.hidden=true;return}
    const visible=!this.active&&this.scene.clock.phase==='live'&&this.scene.mix<.15&&!g.gather;
    b.hidden=!visible;if(!visible)return;
    const u=g.unit;b.style.width=Math.max(35,u*.205)+'px';b.style.left=g.x+.33*u+'px';b.style.top=g.y+.236*u+'px';
  }
}


// A tap casts a comet into the local spiral plane. Three comets call a meteor shower.
export class ShootingPost{
  constructor(scene,room){
    this.scene=scene;this.room=room;this.cv=$('meteorPost');this.c=this.cv.getContext('2d');
    this.notes=[];this.count=0;this.last=-1e4;this.quiet=scene.reduced;
    const canvas=scene.canvas;
    canvas.addEventListener('pointerdown',e=>{this.from=[e.clientX,e.clientY]});
    canvas.addEventListener('pointerup',e=>{
      if(!this.from||Math.hypot(e.clientX-this.from[0],e.clientY-this.from[1])>12)return;
      this.from=null;this.send(e.clientX,e.clientY);
    });
  }
  allowed(){
    return this.scene.clock.phase==='live'&&this.scene.target===1&&this.scene.mix>.79&&
      !$('stage').dataset.magic&&$('stage').dataset.trip==='home'&&!document.querySelector('dialog[open]');
  }
  send(x,y){
    const now=performance.now();if(!this.allowed()||now-this.last<185)return;
    this.last=now;const n=this.count++,g=this.scene.g,pan=(x/g.w-.5)*1.52;
    const train=this.scene.night?.line?.inLens;
    if(train&&Math.hypot(train.x*g.w-x,train.y*g.h-y)<Math.max(38,g.h*.092))this.room.orchestra.whistle(pan);
    this.room.orchestra.voice([74,78,81,83,86,90][n%6],0,2.26,'glass',pan,.098);
    this.room.orchestra.voice([86,90,93][n%3],.19,.97,'bell',pan*.6,.045);
    const seed={at:now,x,y,n,x0:g.x,y0:g.y,light:colors[(n+1)%3]};
    this.notes.push(seed);
    if(n%3===2){
      this.room.orchestra.breath(1.72,.16,-.26,1710);
      [62,69,74,78,81,86,90,93].forEach((note,i)=>this.room.orchestra.voice(note,.12+i*.105,1.96,'glass',Math.sin(i*1.1)*.66,.04));
      const len=Math.min(g.w,g.h);
      for(let i=0;i<(this.quiet?6:31);i++){
        const arc=.42+Math.random()*.25;
        this.notes.push({rain:true,x:g.w*(Math.random()*1.5-.53),y:g.h*(Math.random()*1.26-.54),at:now+175+2200*Math.random(),
          dx:len*arc*(1.9+Math.random()*.6),dy:len*(arc*.89),light:colors[i%3],speed:.49+Math.random()*.87});
      }
    }
    if(!this.frame)this.paint(now);
  }
  paint(now){
    const {c,cv,scene}=this,{g}=scene;
    if(this.w!==g.w||this.h!==g.h){
      this.w=g.w;this.h=g.h;const d=Math.min(devicePixelRatio,1.52);cv.width=g.w*d;cv.height=g.h*d;
      c.setTransform(d,0,0,d,0,0);c.lineCap='round';
    }
    c.clearRect(0,0,g.w,g.h);
    if(!this.allowed())this.notes=[];
    c.globalCompositeOperation='lighter';
    this.notes=this.notes.filter(f=>{
      const t=(now-f.at)*.001;if(t<0)return true;
      if(f.rain){
        const u=t/f.speed;if(u>1)return false;
        const x=f.x+f.dx*u,y=f.y+f.dy*u;
        const a=x-f.dx*.28,b=y-f.dy*.28,flash=Math.sin(Math.PI*u);
        const gradient=c.createLinearGradient(a,b,x,y);
        gradient.addColorStop(0,f.light+'00');gradient.addColorStop(.87,f.light+'8a');gradient.addColorStop(1,'#ffffef');
        c.globalAlpha=flash;c.strokeStyle=gradient;c.lineWidth=1.26;
        c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();gem(c,x,y,12,f.light,flash,true);
        return true;
      }
      if(t>2.2)return false;
      const ratio=this.quiet?.12:1;
      const path=u=>{
        const r=1-u*u*ratio,a=(u*2.44+u*u*2.1)*ratio;
        const dx=f.x-f.x0,dy=((f.y-f.y0)+.18*dx)*1.96;
        const xx=r*(dx*Math.cos(a)-dy*Math.sin(a));
        return [f.x0+xx,f.y0+r*(dx*Math.sin(a)+dy*Math.cos(a))*.51-.18*xx];
      };
      const p=Math.min(1,t/1.84),k=Math.min(1,(2.2-t)*2.8),[x,y]=path(p);
      let last=[x,y];c.strokeStyle=f.light;
      for(let j=1;j<64;j++){
        const q=p-j*.004;if(q<0)break;
        const a=path(q);c.globalAlpha=k*(1-j/64)**1.6;c.lineWidth=.3+2.5*c.globalAlpha;c.beginPath();c.moveTo(...last);c.lineTo(...a);c.stroke();
        const offset=5*Math.sin(t*5-j*.19);
        if(j%2===0)gem(c,a[0]+offset,a[1]-offset*.58,5,f.light,c.globalAlpha*.88);
        last=a;
      }
      gem(c,x,y,45+6*Math.sin(t*8),f.light,k,true);gem(c,f.x,f.y,56,f.light,1-t*1.55,true);
      if(t<.9){
        c.globalAlpha=(1-t/.9)**2;c.lineWidth=1.35;c.beginPath();c.arc(f.x,f.y,14+82*t*ratio,0,TAU);c.stroke();
        for(let j=0;j<20;j++){const a=2.4*j,r=(18+j*6)*(1-Math.exp(-t*3.26));gem(c,f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,9,f.light,c.globalAlpha,true)}
      }
      return true;
    });
    this.frame=this.notes.length?requestAnimationFrame(t=>this.paint(t)):0;
  }
}