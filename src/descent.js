import {ease} from './overture.js?v=carillon';
import {cottageWindow} from './cottage-window.js';

// The aperture belongs to the same wall mesh visited by the player and the pilot.
export function descendThroughWindow(w,h,home,u,world){
  const p=cottageWindow;
  const corners=[[p.left,p.top],[p.right,p.top],[p.right,p.bottom],[p.left,p.bottom]].map(([x,y])=>world.project(x,y,p.z));
  const left=Math.min(...corners.map(q=>q.x)),right=Math.max(...corners.map(q=>q.x));
  const top=Math.min(...corners.map(q=>q.y)),bottom=Math.max(...corners.map(q=>q.y));
  const width=Math.max(2,right-left,(bottom-top)*1672/941)*1.032,height=width*941/1672;
  const near={left:(left+right-width)*.5,top:(top+bottom)*.5-height*.51,width,height};
  const settle=ease(.76,.979,u),room={};
  for(const key of ['left','top','width','height'])room[key]=near[key]+(home[key]-near[key])*settle;
  return {room,corners,world,open:ease(.40,.68,u)};
}
export class VillagePass{
  constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.empty=true}
  resize(w,h,dpr){this.scale=Math.min(dpr,1.42);this.w=w;this.h=h;this.canvas.width=Math.round(w*this.scale);this.canvas.height=Math.round(h*this.scale);this.empty=true}
  paint(path,alpha){
    const c=this.ctx,w=this.w,h=this.h;c.setTransform(this.scale,0,0,this.scale,0,0);
    if(!path.world||alpha<.002){if(!this.empty)c.clearRect(0,0,w,h);this.empty=true;this.canvas.style.opacity=0;return}
    this.empty=false;this.canvas.style.opacity=alpha;c.clearRect(0,0,w,h);
    for(const layer of [path.world.sky,path.world.canvas,path.world.fx])c.drawImage(layer,0,0,w,h);
    if(path.open>0){
      c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=path.open;c.fillStyle='#000';
      c.beginPath();path.corners.forEach((p,i)=>c[i?'lineTo':'moveTo'](p.x,p.y));c.closePath();c.fill();c.restore();
    }
  }
}
