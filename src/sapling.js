import {ease} from './overture.js?v=carillon';

const tau=Math.PI*2,clamp=n=>Math.min(1,Math.max(0,n));
export function floorProjection(g,x,y,z,perspective){
  const k=g.unit*(1+z*.055*perspective);
  return [g.x+x*k,g.y+y*k,z,1];
}
function gleam(c,x,y,r,alpha){
  if(r<.1||alpha<=0)return;
  c.save();c.globalAlpha=clamp(alpha);const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fffce7');g.addColorStop(.10,'#ffe8a9');g.addColorStop(.32,'#ffc56ca0');g.addColorStop(1,'#ffd88000');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
export class FloorLight{
  constructor(canvas){this.cv=canvas;this.c=canvas.getContext('2d');this.empty=true}
  resize(w,h,dpr){this.dpr=Math.min(1.5,dpr);this.cv.width=Math.round(w*this.dpr);this.cv.height=Math.round(h*this.dpr);this.empty=true}
  paint(g,age,first,quiet){
    const c=this.c,root=g.y+.90*g.vertical*g.unit;
    const lit=first&&age>34&&age<53.7;
    if(!lit){if(!this.empty)c.clearRect(0,0,g.w,g.h);this.empty=true;return}
    c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,g.w,g.h);this.empty=false;
    const settle=ease(35.8,41.8,age),rise=g.houseProgress;
    const x=g.x+(quiet?0:Math.sin((1-settle)*4.1)*g.unit*.089),y=root-(1-settle)*g.unit*1.60;
    const alpha=ease(35.8,39.6,age)*(1-ease(42,45.3,age));
    gleam(c,x,y,Math.max(2,g.unit*.070),alpha);gleam(c,x,y,Math.max(1,g.unit*.015),alpha);
    if(rise>0&&rise<1){
      c.save();c.translate(g.x,root);c.scale(1,.16);
      gleam(c,0,0,g.unit*(.10+.57*rise),Math.sin(rise*Math.PI)*.77);c.restore();
    }
  }
}
