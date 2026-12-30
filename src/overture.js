import {ribbonPoint} from './fir.js';
export const GROUND = 12, CROWN = 26, END = 56;
export const saturate = v => Math.min(1,Math.max(0,v));
export function ease(from,to,value){
  const n=saturate((value-from)/(to-from));return n*n*(3-2*n);
}

const TAU=Math.PI*2;
function random(i){const v=Math.sin(i*43.374+17.311)*17256.987;return v-Math.floor(v)}
function lightSprite(rgb){
  const c=document.createElement('canvas');c.width=c.height=96;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [p,a] of [[0,1],[.055,.98],[.14,.64],[.3,.25],[.64,.055],[1,0]])g.addColorStop(p,'rgba('+rgb+','+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return c;
}
export class LakeLight {
  constructor(){
    this.gold=lightSprite('255,188,88');this.ivory=lightSprite('255,239,194');this.ice=lightSprite('147,198,255');
    this.blue=lightSprite('108,175,255');this.pearl=lightSprite('225,244,255');
    this.dust=Array.from({length:350},(_,i)=>({a:random(i+1)*TAU,r:random(i+403),v:random(i+821),z:random(i+1231)}));
    this.snow=this.dust.slice(0,90);
    this.mirror=document.createElement('canvas');this.mirror.width=360;this.mirror.height=144;
  }
  bloom(ctx,x,y,r,sprite,alpha=1){
    if(r<.25||alpha<=0)return;ctx.globalAlpha=Math.min(alpha,1);ctx.drawImage(sprite,x-r,y-r,r*2,r*2);
  }
  flare(ctx,x,y,r,level=1){
    this.bloom(ctx,x,y,r*1.8,this.gold,.62*level);this.bloom(ctx,x,y,r*.65,this.ivory,level);
    ctx.save();ctx.translate(x,y);ctx.scale(1,.020);
    this.bloom(ctx,0,0,r*3.8,this.ivory,.86*level);ctx.restore();
    for(let i=0;i<4;i++){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI*i/4+.16);
      ctx.scale(.024,1);this.bloom(ctx,0,0,r*(i%2?.63:1.05),this.ivory,.86*level);ctx.restore();
    }
  }
  polarStar(ctx,x,y,r,power){
    ctx.save();ctx.globalCompositeOperation='lighter';
    this.bloom(ctx,x,y,r*2.2,this.blue,.54*power);
    ctx.save();ctx.translate(x,y);ctx.scale(1,.028);
    this.bloom(ctx,0,0,r*4.4,this.blue,.93*power);
    this.bloom(ctx,0,0,r*1.95,this.pearl,power);ctx.restore();
    for(let k=0;k<6;k++){
      ctx.save();ctx.translate(x,y);ctx.rotate(k*Math.PI/6+.12);
      ctx.scale(.022,1);this.bloom(ctx,0,0,r*(k%2?.85:1.25),this.pearl,power);ctx.restore();
    }
    this.bloom(ctx,x,y,r*.27,this.ivory,power);ctx.restore();
  }
  ribbon(ctx,scene,growth,motion,mix){
    const unit=scene.g.unit*Math.max(.025,scene.g.plant**.82),fade=1-mix;
    if(growth<=0||fade<.015)return;
    ctx.save();ctx.lineCap='round';
    let prev=null;
    for(let j=0;j<=260;j++){
      const f=j/260,[x,y,z]=ribbonPoint(f),visible=ease(0,.067,growth*1.08-(1-f))*fade*scene.grown(y);
      if(visible<=.005){prev=null;continue}
      const p=scene.project(x,y,z);
      const twist=Math.sin(f*TAU*4.7+.7);
      const width=(.007+.019*f)*(1+.53*twist);
      const q=scene.project(x*(1+.017*twist),y+width,z*(1+.017*twist));
      const front=saturate(.48+p[2]*1.15),pearl=(.50+.50*Math.sin(f*TAU*3.3+motion*.82))**4;
      const warmth=(scene.g.hearth||0)*(.76+.18*twist);
      const hue=(175+.55*(1+twist)*45)*(1-warmth)+39*warmth;
      if(prev){
        ctx.globalAlpha=visible*(.08+.36*front);
        ctx.fillStyle='hsl('+hue+' 67% '+(53+23*pearl)+'%)';
        ctx.beginPath();ctx.moveTo(prev.p[0],prev.p[1]);ctx.lineTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(prev.q[0],prev.q[1]);ctx.closePath();ctx.fill();
        ctx.globalAlpha=visible*(.19+.69*front);
        ctx.lineWidth=Math.max(.5,unit*(.0019+.0038*pearl));ctx.strokeStyle=pearl>.48?'#ffedd1':warmth>.45?'#f6dba1':'#c5f7ff';
        ctx.beginPath();ctx.moveTo(prev.p[0],prev.p[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();
        ctx.globalAlpha=visible*(.13+front*.38);ctx.lineWidth=Math.max(.4,unit*.0019);
        ctx.strokeStyle='#f8d9a1';ctx.beginPath();ctx.moveTo(prev.q[0],prev.q[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
      }
      if(j%2===0){
        const s=(1.0+.8*front+.9*pearl)*unit/265;
        this.bloom(ctx,p[0],p[1],(4+pearl*4)*s,pearl>.65?this.ivory:warmth>.45?this.gold:this.ice,visible*(.22+.64*front));
        ctx.globalAlpha=visible*(.45+.52*front);ctx.fillStyle='#f0ffff';
        ctx.beginPath();ctx.arc(p[0],p[1],Math.max(.5,s*.56),0,TAU);ctx.fill();
      }
      prev={p,q};
    }
    ctx.restore();
  }
  atmosphere(ctx,g,age,motion){
    const {w,h}=g;
    ctx.save();ctx.globalCompositeOperation='screen';
    for(const p of this.snow){
      const yy=((p.r+motion*(.009+p.z*.017))%1)*h;
      const xx=(p.v*w+Math.sin(motion*.18+p.a)*11+motion*(1.5+p.z*1.5))%w;
      if(p.z>.94)this.bloom(ctx,xx,yy,2.3+p.z*1.8,this.ice,age<0?.27:.44);
      else{ctx.globalAlpha=.08+.3*p.z;ctx.fillStyle='#e1edf6';ctx.fillRect(xx,yy,.6+1.1*p.z,.7+1.3*p.z)}
    }
    ctx.restore();
  }
  leadingLight(ctx,g,progress,t){
    const head=saturate(progress*1.29-.113);
    const [rx,ry,rz]=ribbonPoint(1-head);
    const z=rz*Math.cos(g.angle)-rx*Math.sin(g.angle),k=g.unit*(1+z*.055);
    const x=g.x+(rx*Math.cos(g.angle)+rz*Math.sin(g.angle))*k;
    const y=g.y+(ry*g.vertical-z*g.pitch)*k;
    const power=ease(.026,.167,progress)*(1-ease(.79,.986,progress));
    if(power<.005)return;
    ctx.save();ctx.globalCompositeOperation='lighter';
    this.flare(ctx,x,y,g.unit*.089,power);
    for(const p of this.dust){
      const u=(t*(.51+p.z*.51)+p.r)%1,spread=g.unit*(.009+.097*u);
      this.bloom(ctx,x+Math.cos(p.a)*spread,y+u*g.unit*(.056+p.r*.17)+Math.sin(p.a)*spread*.57,
        g.unit*(.002+.006*p.z),p.z>.50?this.gold:this.ivory,(1-u)*power*.91);
    }
    ctx.restore();
  }
  reflection(ctx,g,pine,lights,strength,t){
    if(strength<.01)return;
    const {x,y,unit,dpr}=g,base=y+.90*unit,width=unit*1.73,height=unit*1.99;
    if(base<0||base>=g.h)return;
    const mini=this.mirror,mirror=mini.getContext('2d');
    mirror.clearRect(0,0,mini.width,mini.height);
    for(const src of [pine,lights])mirror.drawImage(src,(x-width/2)*dpr,(base-height)*dpr,width*dpr,height*dpr,0,0,mini.width,mini.height);
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<53;i++){
      const p=i/53,depth=p*unit*.37,sourceY=mini.height-1-p*(mini.height-2);
      const ripple=(Math.sin(i*2.7+t*.8)+Math.cos(i*1.31-t*1.1))*unit*.008*(.2+p);
      ctx.globalAlpha=strength*(1-p)**1.35*(.34+.39*Math.sin(i*7.36)**2);
      ctx.drawImage(mini,0,sourceY,mini.width,2,x-width*.5+ripple,base+depth,width,Math.max(.75,unit*.0057));
    }
    ctx.restore();
  }
}
