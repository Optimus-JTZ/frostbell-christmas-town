import {pass} from './north-pass.js';
import {GiftTheatre} from './gift-theatre.js';
import {giftWords} from './winter-words.js';
const $=id=>document.getElementById(id);
const catalog={11:['寄给明年的你','挂到树上 · Hang it','写下愿望，封好信，让它挂在圣诞树上。',[74,78,81,86]]};
const file=(folder,id)=>'./'+folder+'/'+String(id+1).padStart(2,'0')+'.webp';
function stored(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function persist(key,v){try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}}

export class ChristmasGifts{
  constructor(concert,notice){
    this.concert=concert;this.notice=notice;this.id=-1;this.enabled=false;this.pending=null;
    
    const saved=stored('galaxy-2026-letter','');this.wish=typeof saved==='string'?saved:'';
    const envelope=new Image();envelope.src=file('keepsakes',11);this.images=[];this.images[11]=envelope;
    this.theatre=new GiftTheatre($('giftFX'),this.images);
    this.buttons=[];
    this.update();
    $('giftBook').onclick=()=>pass.open();
    $('giftAction').onclick=() => this.activate();
    $('treasureObject').onclick=() => this.activate();
    $('backToTree').onclick=$('putAway').onclick=()=>$('treasureDlg').close();
    $('wishForm').onsubmit=e=>{e.preventDefault();this.activate()};
    $('treasureDlg').addEventListener('pointermove',e=>this.point(e.clientX,e.clientY));
    $('treasureDlg').addEventListener('close',()=>{
      this.theatre.stop();this.silence();this.id=-1;$('stage').classList.remove('discovering');
    });
  }
  update(){}
  setEnabled(on){
    this.enabled=on;$('giftField').inert=!on;
    if(!on){clearTimeout(this.pending);this.pending=null;this.buttons.forEach(b=>b.classList.remove('lifting'));this.clearAim()}
  }
  unbox(){pass.open()}
  reveal(i,origin){
    if(i!==11)return pass.open();
    if(!this.enabled)return;
    const dlg=$('treasureDlg');this.id=i;dlg.dataset.gift=String(i+1);
    $('giftEnglish').textContent=giftWords[i][0]+' · '+giftWords[i][1];
    $('displayGift').hidden=i>=11;
    $('giftMonth').textContent='一封信　·　2027';
    $('treasureTitle').textContent=catalog[i][0];$('treasureStory').textContent=catalog[i][2];
    $('giftAction').textContent=catalog[i][1];$('treasureObject').hidden=i===12;
    if(i<12){$('treasureImg').src=this.images[i].src;$('treasureObject').setAttribute('aria-label',catalog[i][1])}
    $('wishForm').hidden=i!==11;$('wishText').value=this.wish;
    if(i===11&&this.wish)$('treasureStory').textContent='这就是树上的那封信。你可以再读一遍，或写下一个新愿望。';
    if(!dlg.open)dlg.showModal();$('stage').classList.add('discovering');this.clearAim();
    if(i<12&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const hero=$('treasureObject'),r=hero.getBoundingClientRect(),b=origin?.getBoundingClientRect();
      const dx=b?b.x+b.width/2-r.x-r.width/2:0,dy=b?b.y+b.height/2-r.y-r.height/2:75;
      hero.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(.14) rotate(-9deg)',opacity:0},{transform:'none',opacity:1}],
        {duration:730,easing:'cubic-bezier(.18,.76,.19,1)'});
    }
    this.perform(false);
  }
  activate(){
    const i=this.id;if(i<0)return;
    if(i===11){
      const text=$('wishText').value.trim();
      if(!text){$('wishText').focus();$('treasureStory').textContent='先写一句愿望，再把它挂上树。 Write a wish first.';return}
      const saved=persist('galaxy-2026-letter',text);this.wish=text;
      this.perform(true);$('treasureDlg').close();this.onWish?.(text,saved);return;
    }
    this.perform(true);
  }
  perform(byHand){
    const i=this.id;this.concert.accentFor(1400);this.theatre.play(i);this.chime(catalog[i][3],i===5||i===10||i===12);this.onFoley?.(i);
    const hero=$('treasureObject');if(i<12&&byHand&&!this.theatre.reduced){
      const poses=i===0?['rotate(-11deg)','rotate(10deg)','rotate(-5deg)','none']:
        i===5||i===8?['perspective(650px) rotateY(0deg)','perspective(650px) rotateY(33deg)','none']:['scale(.94)','scale(1.055)','none'];
      hero.animate(poses.map(transform=>({transform})),{duration:i===0?650:920,easing:'ease-in-out'});
    }
  }
  silence(){
    if(this.voices){this.voices.gain.cancelScheduledValues(this.concert.ctx.currentTime);this.voices.gain.setTargetAtTime(0,this.concert.ctx.currentTime,.018);
      const old=this.voices;setTimeout(()=>old.disconnect(),130);this.voices=null}
  }
  chime(notes,melody){
    const audio=this.concert.ctx;if(!audio||!this.concert.effectsOn||!this.concert.effectsGain)return;this.silence();
    const bus=audio.createGain();bus.gain.value=.12;bus.connect(this.concert.effectsGain);this.voices=bus;
    const start=audio.currentTime+.015;
    notes.forEach((note,i)=>{
      const t=start+i*(melody?.23:.105);
      for(const harmonic of [1,2.002]){
        const o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.value=440*2**((note-69)/12)*harmonic;
        v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(harmonic===1?.53:.13,t+.013);v.gain.exponentialRampToValueAtTime(.0001,t+1.0/harmonic);
        o.connect(v);v.connect(bus);o.start(t);o.stop(t+1.05);o.onended=()=>{o.disconnect();v.disconnect()};
      }
    });
  }
  point(x,y){this.theatre.pointer={x:x/innerWidth,y:y/innerHeight}}
  clearAim(){this.buttons.forEach(b=>b.classList.remove('aimed'));this.aimed=null}
  hit(x,y){
    this.clearAim();if(!this.enabled)return null;
    let best=Infinity;
    this.buttons.forEach((b,i)=>{
      if(!b.getClientRects().length)return;
      const r=b.getBoundingClientRect(),dx=x-r.x-r.width/2,dy=y-r.y-r.height/2;
      if(Math.abs(dx)<=r.width*.62 && Math.abs(dy)<=r.height*.62 && Math.hypot(dx,dy)<best){best=Math.hypot(dx,dy);this.aimed=i}
    });
    if(this.aimed!==null)this.buttons[this.aimed].classList.add('aimed');return this.aimed;
  }
}
