import * as T from './three.module.min.js';
import {group,block,tube,ball,bake,palette} from './town-kit.js';

export const tablet=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>1&&/Mobile|Android|Macintosh|iPad|iPhone/.test(navigator.userAgent);
const {snow,leaf,cream,gold,red,wood}=palette;
// The detailed, coloured Blender batches keep their exact pivot. The simplified
// silhouettes are used by the town's distant view and the lake's reflected view.
export function theatre(detail,distance,paint){
  const root=detail.parent,lod=new T.LOD(),far=group(root);
  lod.position.copy(detail.position);lod.rotation.copy(detail.rotation);lod.scale.copy(detail.scale);
  root.add(lod);detail.position.set(0,0,0);detail.rotation.set(0,0,0);detail.scale.setScalar(1);
  paint(far);bake(far,true);lod.addLevel(detail,0);lod.addLevel(far,tablet?distance:distance*1.6,.097);
  return lod
}
export function station(g){
  block(g,0,.19,1.62,8.06,.428,2.84,wood);
  block(g,0,1.58,0,5,2.78,2.18,red);
  for(const s of [-1,1]){
    block(g,0,3.49,s*1,6,.299,2.25,snow).rotation.x=s*.41;
    block(g,s*2.74,1.713,2.36,.136,2.92,.135,leaf);
    block(g,s*1.43,1.53,1.108,1.16,1.17,.147,0xffbe6e,true);
    block(g,s*2.5,1.41,0,.13,1.04,.86,0xffc870,true);
    block(g,0,1.32,s*1.102,1,2.46,.082,leaf);
    ball(g,0,3.166,s*2.07,.403,.403,.086,0xffdc87,true);
  }
  block(g,0,2.462,2.385,3.227,.49,.08,leaf);
  block(g,0,3.937,0,5.92,.15,.27,leaf);
  for(const s of [-1,1]){
    block(g,0,3.07,1.972*s,6.03,.21,.17,leaf);
    block(g,0,3.169,1.984*s,6.075,.079,.18,snow);
    block(g,0,.612,1.132*s,5.04,.112,.129,wood);
    for(const j of [-1,1]){
      const x=j*1.43;
      block(g,x,1.53,1.185*s,1.215,.074,.081,leaf);
      block(g,x,1.53,1.185*s,.076,1.215,.088,leaf);
      block(g,x,.91,1.208*s,1.51,.146,.394,snow);
      block(g,j*2.412,1.46,1.115*s,.165,2.96,.182,leaf);
      block(g,s*2.48,3.052,j*.793,.191,.239,1.88,leaf).rotation.x=j*.41;
      block(g,s*2.53,1.429,j*.511,.132,1.137,.117,cream);
      block(g,s*2.563,1.45,0,.073,.069,1.1,leaf)
    }
    tube(g,s*2.74,.597,2.36,.159,.224,.76,leaf,9);
    tube(g,s*2.74,.999,2.36,.184,.186,.102,gold,9);
    ball(g,s*2.74,2.674,2.412,.109,.153,.104,0xffd480,true)
  }
}
export function chimneyRoof(g){
  tube(g,0,3.804,0,3.409,3.344,.53,red,24);
  tube(g,0,4.701,0,.24,3.473,1.48,cream,24);
  tube(g,0,4.113,0,3.437,3.47,.155,snow,24);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,part=group(g);part.rotation.y=a;
    const line=new T.CylinderGeometry(.248,3.487,1.485,2,1,true,-Math.PI/24,Math.PI/12);
    part.add(new T.Mesh(line,new T.MeshLambertMaterial({color:red})));part.children[0].position.y=4.709;
    ball(part,0,3.66,3.35,.073,.082,.078,gold,true)
  }
  ball(g,0,5.83,0,.228,.347,.224,0xffd172,true)
}
export function airship(g){
  for(const [a,b,y,h,c] of [[1.91,.61,2.546,1.831,red],[2.493,1.91,3.974,1.025,cream],[2.414,2.493,5.01,1.066,leaf],[1.5,2.416,6.068,1.087,red],[.127,1.5,6.827,.442,cream]])
    tube(g,0,y,0,a,b,h,c,18);
}
export function pipesAtNight(g){
  for(let j=0;j<8;j++){
    const h=3.36-.24*j,x=(j-3.5)*.719;
    tube(g,x,.701+h*.5,-.38,.26,.251,h,gold,8);
    tube(g,x,.679+h,-.38,.377,.24,.394,cream,10);
  }
  for(const s of [-1,1])tube(g,s*3.24,2.42,.5,.129,.188,4.799,leaf,8)
}
