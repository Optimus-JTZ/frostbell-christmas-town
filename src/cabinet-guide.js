import {readLocal,writeLocal} from './keepsake-shelf.js';

const key='frostbell-secrets-v1',lookup=id=>document.getElementById(id);
export const card=`<div class="cabinSecrets" hidden>
<button id="secretKey" aria-expanded="false" aria-controls="secretList"></button>
<div id="secretList" hidden><div>点一个，让企鹅带路</div><nav aria-label="小屋彩蛋"></nav></div>
</div>`;

export class Secrets {
  constructor(walk){
    this.walk=walk;this.key=lookup('secretKey');this.nav=lookup('secretList');this.root=this.key.parentElement;
    const seed=readLocal(key,{});this.stamps=seed&&typeof seed==='object'&&!Array.isArray(seed)?seed:{};
    this.key.onclick=()=>this.menu(this.nav.hidden);
    walk.shell.addEventListener('pointerdown',e=>{if(!e.target.closest('.cabinSecrets'))this.menu(false)},true);
    this.nav.querySelector('nav').onclick=e=>{
      const btn=e.target.closest('button');if(!btn)return;
      this.menu(false);walk.go(walk.set.shop.effects[+btn.dataset.effect])
    }
  }
  get total(){return Object.keys(this.stamps).filter(k=>!k.startsWith('n')&&this.done(k)).length}
  got(i){return Array.isArray(this.stamps[i])?this.stamps[i]:[]}
  done(i){return this.got(i).length>=2&&this.got(i).length===this.stamps['n'+i]}
  menu(open){this.nav.hidden=!open;this.key.setAttribute('aria-expanded',String(open))}
  refresh(){
    const w=this.walk;this.root.hidden=!w.site;this.menu(false);if(!w.site)return;
    const i=w.site.i,all=w.set.shop.effects,have=this.got(i);
    this.key.innerHTML='<i>'+(this.done(i)?'★':'✦')+'</i> 彩蛋　'+have.length+' / '+all.length;
    this.nav.querySelector('nav').innerHTML=all.map((a,j)=>{
      const yes=have.includes(a.id);
      const pin=w.flags.find(u=>u.a===a);
      if(pin)pin.button.querySelector('i').textContent=yes?'✓':'✦';
      return '<button data-effect="'+j+'"><i>'+(yes?'✓':'✧')+'</i><span>'+a.zh+'<small>'+a.en+'</small></span></button>'
    }).join('')
  }
  stamp(a){
    const w=this.walk,i=w.site.i,list=this.got(i);
    if(list.includes(a.id))return false;
    this.stamps[i]=list.concat(a.id);this.stamps['n'+i]=w.set.shop.effects.length;
    writeLocal(key,this.stamps);this.refresh();
    if(this.done(i)){

      return true
    }
    return false
  }
}
