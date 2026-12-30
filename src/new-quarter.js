import * as T from './three.module.min.js';
import {academy,university} from './school-names.js';
import {registerFacade,relief,frostLight} from './snowfront.js';
import {tablet} from './snow-distance.js';
import {group,block,tube,band,star,rod,tau,v} from './town-kit.js';
import {drop,cut,disc,beam,curve,warp,merge,part,board,gold,white,red,navy,ivory,leaf,pine,sea,ink,wood,toffee,sky,light,pink,plum,blue} from './street-tools.js';
import {workshopFront,distanceRoof} from './story-houses.js';
const glow=0xffbb64;
export function newQuarter(root,lights){
 for(const [i,[x,z,s,yaw]] of university.entries()){
   const parent=group(root,x,0,z),lod=new T.LOD(),near=new T.Group(),far=new T.Group();
   parent.rotation.y=yaw;parent.scale.setScalar(s);parent.add(lod);
   lod.addLevel(near,0);lod.addLevel(far,tablet?15.4:22,.07);
   const motion=workshopFront(near,i,academy[i]);distanceRoof(far,i,academy[i]);
   merge(near,true);merge(far,false);if(tablet)frostLight(far);relief(far,i,true);registerFacade(parent,lod,near,motion,i);
   parent.updateWorldMatrix(true,true);
   for(let d of [-1,1])lights.push([...v(d*1.18,1.38,1.99).applyMatrix4(parent.matrixWorld).toArray(),1.923,0xffaf47])
 }
 const base=group(root,0,0,-21.48);
 for(const [h,r,col] of [[.12,1.92,navy],[.32,1.84,gold],[.451,1.77,sea],[.56,1.591,ivory],[.692,1.403,blue]])tube(base,0,h,0,r,r,.207,col,32);
 const orbit=warp(base,0,2.29,0);
 for(let i=0;i<3;i++){
   const ring=band(orbit,0,0,0,.888+i*.254,.044,gold,true,false,48);ring.rotation.set(.316*i,.789*i,.6);
   drop(orbit,(.888+i*.254)*Math.cos(.789*i),.43,-(.888+i*.254)*Math.sin(.789*i),.161,.161,.161,[ivory,red,sea][i])
 }
 drop(base,0,2.29,0,.696,.696,.696,glow,true);
 tube(base,0,1.223,0,.128,.291,1.122,gold,16);
 for(let j=0;j<12;j++){
  const t=tau*j/12,q=group(base,1.726*Math.sin(t),.632,1.726*Math.cos(t));q.rotation.y=t;
  star(q,0,0,.112,.108,light);drop(q,0,.251,0,.084,.102,.093,gold)
 }
 merge(base,true);
 lights.push([0,1.93,-21.48,3.676,0xffce69]);
 // Static plinth, rotating orbits. Bound the update to the normal facade loop.
 runClock=t=>{orbit.rotation.set(Math.sin(t*.351)*.42,t*.369,.326)}
}
let runClock;
export function squareClock(t){runClock?.(t)}

