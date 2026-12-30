import {tablet as pocket} from './snow-distance.js';
const key='frostbell-picture-v2';
const defaults=[
  [false,false,false,false,false,false],
  [true,true,true,false,true,true],
  [true,true,true,true,true,true],
  [true,true,true,true,true,true]
];
const names=['流畅','自动','高清','电影'], rows=[
  ['snow','飘雪','近景与远景的雪花'],
  ['shadow','阳光投影','屋檐与雪地的光影'],
  ['reflect','冰面倒影','湖面实时映出小镇'],
  ['distance','远景细节','更远处也看见店铺装饰'],
  ['bloom','镜头柔光','灯火泛光与接触阴影'],['craft','街景精雕','立体路沿、木纹与旋转橱窗']
];
function initial(){
  try{
    const cfg=JSON.parse(localStorage.getItem(key)||'null');
    if(cfg&&Number.isInteger(cfg.level)&&defaults[cfg.level])return cfg;
    if(localStorage.getItem('frostbell-sharp-v1')==='true')return {level:2};
    if(localStorage.getItem('frostbell-smooth-v1')==='true')return {level:0}
  }catch{}return {level:1}
}
const data=initial();
export const picture={
  level:data.level,
  preset(i,custom={}){
    this.level=i;
    rows.forEach(([id],j)=>this[id]=typeof custom[id]==='boolean'?custom[id]:defaults[i][j]);
    if(pocket)this.bloom=false
  },
  save(){
    try{localStorage.setItem(key,JSON.stringify(this,["level",...rows.map(r=>r[0])]))}catch{}
    this.walk?.renderChoice(this.level===0,true,this.level>=2,this.level===3,true);
    const lodge=this.walk?.doors?.lodge;
    if(lodge?.active){lodge.performanceScale=this.level===0?.82:1;lodge.resize()}
    this.draw()
  },
  open(){
    document.exitPointerLock?.();this.draw();document.getElementById('picturePanel').showModal()
  },
  init(){
    const panel=document.createElement('dialog');
    panel.className='panel';panel.id='picturePanel';panel.setAttribute('aria-label','画面设置');
    panel.innerHTML='<button class="dismiss" aria-label="关闭">×</button><small>FROSTBELL　 /　 PICTURE</small><h2>画面与特效</h2><div class="levels">'+names.map((n,i)=>'<button data-grade="'+i+'">'+n+'</button>').join('')+'</div><p></p><div class="layers">'+rows.filter(([id])=>id!=='bloom'||!pocket).map(([id,name,desc])=>'<button role="switch" data-layer="'+id+'"><b>'+name+'</b><small>'+desc+'</small><i></i></button>').join('')+'</div><footer><button class="restore">还原本档</button><button class="done">完成</button></footer>';
    document.body.append(panel);
    this.draw=()=>{
      for(const b of panel.querySelectorAll('[data-grade]'))b.setAttribute('aria-pressed',+b.dataset.grade===this.level);
      for(const b of panel.querySelectorAll('[data-layer]'))b.setAttribute('aria-checked',this[b.dataset.layer]);
      panel.querySelector('p').textContent=(pocket?['减少绘制，适合较早的 iPad。','忙碌时自动降低分辨率，停下后恢复。','更清晰的街景。若卡顿，请选自动。','加密雪花与店铺细节，保留平板显存上限。']:['降低分辨率，优先保证走动流畅。','兼顾清晰度与速度，适合日常漫游。','更清晰的纹理与投影，显示远处的门廊。','最高采样分辨率、更远的精细建筑与更密的雪。'])[this.level]
    };
    panel.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.layer)this[b.dataset.layer]=!this[b.dataset.layer];
      else if(b.dataset.grade||b.classList.contains('restore'))this.preset(+(b.dataset.grade??this.level));
      else return panel.close();
      this.save()
    };
    document.getElementById('visuals').onclick=()=>this.open()
  }
};
picture.preset(data.level,data);
