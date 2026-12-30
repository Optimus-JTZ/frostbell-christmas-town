import {university} from './school-names.js';
import {houses,little} from './town-blocks.js';
import {hallTypes} from './alpine-row.js';
import {clamp,dist} from './town-map.js';

import {list as catalog} from './maker-names.js';
export const list=catalog;
const extra=[...little,[-9.26,-5.55,.76,0,[-9,-3]],[3.8,-4.5,.67,0,[3.9,-2.43]],
 [-16.12,28.15,1.19,Math.PI,[-16,24.93]],[-1.45,-6.8,.65,0,[-1.5,-5]]];
export const buildings=[...houses,...extra,...university];
export const sections=[
 ['游乐街',[34,35,36,37,38,39,40,41]],
 ['车站与工坊',[19,29,32,18,14,0,27,30]],
 ['糖果与魔法',[10,17,23,6,12,5,9,33,11]],
 ['森林里的朋友',[4,2,7,8,24,25,28,1]],
 ['艺术与冒险',[3,13,15,16,20,21,22,26,31]]
];
export const flags={rail:32,mill:30,bakery:29,bells:31,stars:33};
export function entrances(paths){
  return buildings.map(([cx,cz,s,yaw,landing],i)=>{
    const sn=Math.sin(yaw),co=Math.cos(yaw);
    const x=cx+sn*s*1.63,z=cz+co*s*1.63;
    let stop=paths.nearest(...(landing||[x+sn*1.31,z+co*1.31]));
    if(!landing){
      let best=Infinity;
      for(const side of [0,.42,-.42,.9,-.9,1.3,-1.3])for(const length of [1.34,1.05,.8,1.72,2.14]){
        const p=paths.nearest(x+sn*length+co*side,z+co*length-sn*side);
        const forward=(p[0]-x)*sn+(p[1]-z)*co;
        const score=dist(...p,x+sn*1.33,z+co*1.33)+(forward<.5?6:0);
        if(score<best){stop=p;best=score}
      }
    }
    return {...list[i],id:'door'+i,roomNo:i,anchor:[x,1.62*s,z],stop,yaw,cx,cz,s,sn,co,do:'进屋',verb:'Come in'}
  })
}
// Compare the first visible wall and the pitched roof, so even a house seen from behind can be entered.
export function hitHouse(rooms,eye,dir){
  let first=Infinity,house=null;
  const intersect=(x,y,z,dx,dy,dz,rx,ry,rz)=>{
    let near=0,far=Infinity;
    for(const [a,b,r] of [[x,dx,rx],[y,dy,ry],[z,dz,rz]]){
      if(Math.abs(b)<.00001){if(Math.abs(a)>r)return Infinity;continue}
      const u=(-r-a)/b,w=(r-a)/b;
      near=Math.max(near,Math.min(u,w));far=Math.min(far,Math.max(u,w));
    }
    return near<=far?near:Infinity
  };
  for(const r of rooms){
    const {s,cx,cz,sn,co}=r,dx=dir.x*co-dir.z*sn,dz=dir.z*co+dir.x*sn;
    const a=eye.x-cx,b=eye.z-cz,x=a*co-b*sn,z=b*co+a*sn;
    const h=(r.i===31?5.36:r.i===33?2.09:2.64*s);
    let d=intersect(x,eye.y-h/2,z,dx,dir.y,dz,(r.i===32?2.1:1.9)*s,h/2,1.49*s);
    for(let j=0;j<4&&r.i!==33;j++)d=Math.min(d,intersect(x,eye.y-h-(j+.5)*.38*s,z,dx,dir.y,dz,(1.94-j*.49)*s,.197*s,1.62*s));
    if(r.arcade)d=Math.min(d,intersect(x,eye.y-2.566*s,z-.591*s,dx,dir.y,dz,2.124*s,2.438*s,1.712*s));
    const style=hallTypes[r.i];
    if(style!=null){
      // Deep bow windows, covered gables and the little clocktower are all tappable.
      d=Math.min(d,intersect(x,eye.y-1.385*s,z-1.662*s,dx,dir.y,dz,1.759*s,.837*s,.264*s));
      const widths=[[2.135,1.454,1.036,.732,.424,.306],[2.21,2.057,1.750,1.29,.813],[2.207,1.921,1.647,1.328,1.028,.633]][style];
      for(let i=0;i<widths.length;i++)d=Math.min(d,intersect(x,eye.y-(2.631+i*.413)*s,z,dx,dir.y,dz,widths[i]*s,.215*s,1.872*s));
      if(style===0)d=Math.min(d,intersect(x,eye.y-5.596*s,z+.29*s,dx,dir.y,dz,.453*s,.84*s,.445*s));
    }
    if(d<first){first=d;house=r}
  }
  if(house){
    const p=eye.clone().addScaledVector(dir,first);
    if(p.y<-.1||p.y>7.31)return null;
    for(const [x,z,r,h] of [[0,12.5,2.4,7.8],[-22.6,9,3.4,5.6],[-22,-13.2,2,8.7],[22.6,9,2.1,3.4],[-5.1,-2.4,3.24,4.12],[2,-17.72,3.21,4.38]]){
      const u=clamp(((x-eye.x)*dir.x+(z-eye.z)*dir.z)/Math.max(.0001,dir.x**2+dir.z**2),0,first);
      if(u<first-.02&&eye.y+dir.y*u<h&&dist(eye.x+dir.x*u,eye.z+dir.z*u,x,z)<r)return null;
    }
  }
  return house
}
