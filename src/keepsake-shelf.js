import {giftWords} from './winter-words.js';
const $=id=>document.getElementById(id);
const key='winter-post-displays-v1';
export const places={
  home:[
    ['壁炉台左端','Mantel',[.095,.353,6.0]],['松木积木旁','Toy corner',[.110,.840,7.0]],
    ['树下红毯','Tree skirt',[.530,.866,6.7]],['窗边矮柜','Window shelf',[.755,.496,5.4]],
    ['餐桌前沿','Dining table',[.888,.617,5.7]],['桌边地板','Oak floor',[.908,.862,7.5]]
  ],
  yard:[
    ['邮局门边','Post step',[-7.75,.03,3.63]],['小屋石阶','Cottage step',[-4.25,.02,.64]],
    ['冰塘雪岸','Pond bank',[.16,.04,6.45]],['灯桥桥头','Bridge end',[8.48,.04,.41]],
    ['钟楼台阶','Tower step',[3.23,.04,-3.09]],['观星台旁','Star deck',[-2.73,.04,-6.06]]
  ]
};
export const outdoorSlots=places.yard.map(p=>({point:p[2]}));
export function readLocal(name,fallback){try{return JSON.parse(localStorage.getItem(name))??fallback}catch{return fallback}}
export function writeLocal(name,value){try{localStorage.setItem(name,JSON.stringify(value));return true}catch{return false}}
function button(label,run){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=run;return b}
export class KeepsakeShelf{
  constructor(gifts,scene,sound,notify,visit){
    this.gifts=gifts;this.scene=scene;this.sound=sound;this.notify=notify;this.visit=visit;this.slots={};
    this.markWish(gifts.wish,false);
    $('wishOrnament').onclick=()=>gifts.reveal(11);
    gifts.onWish=(text,saved)=>{
      scene.letterLanding=true;this.markWish(text,true);this.sound.cue('hang');
      this.notify(saved?'愿望已挂上树。在「照片与心愿」里可以再读。 Your wish is on the tree.':'愿望已挂上树，本次打开期间可以再读。');
    };
  }
  markWish(text,animate){
    this.wish=text;this.incoming=animate;const b=$('wishOrnament');b.hidden=!text;
    if(text)b.title='2027 · '+text;
  }
  positionWish(){
    const button=$('wishOrnament'),scene=this.scene;if(!this.wish||!scene.g)return;
    const ok=scene.stage.dataset.show==='live'&&scene.stage.dataset.here==='home'&&scene.g.plant>.65&&scene.mix<.20;
    button.hidden=!ok;if(!ok)return;
    const [x,y,z]=scene.project(...scene.letterBranch);
    const scale=Math.max(.66,Math.min(1.55,scene.g.unit/290));button.style.left=x+'px';button.style.top=y+'px';
    button.style.setProperty('--letter-scale',scale);button.style.setProperty('--string-turn',Math.sin(scene.angle*2.1)*4+'deg');
    button.style.opacity=z<-.1?'.84':'1';
    if(this.incoming){
      this.incoming=false;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)button.animate(
        [{translate:'95px -105px',opacity:.12,rotate:'-17deg'},{offset:.74,translate:'-3px 4px',rotate:'5deg',opacity:1},{translate:'0 0',rotate:'0deg'}],{duration:1100,easing:'cubic-bezier(.2,.66,.28,1)'});
      this.sound.cue('hang');
    }
  }
  yardItems(){return []}
}
