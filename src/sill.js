import * as T from './three.module.min.js';
import {group,model,block,tube,ball,band,rod,star,tau,rand,v,halo} from './town-kit.js';
import {put} from './sugarloaf.js';
import {tablet} from './snow-distance.js';
import {drop,curve,cut,disc,beam,warp,merge,part,board,gold,white,sugar,red,wine,navy,ivory,leaf,pine,sea,ink,wood,toffee,sky,light,pink,plum,blue} from './street-tools.js';

const memories=new Map();
// Glass is recessed behind wooden jambs. Keep only a few tiny textures
// for the warm light, shelf shadows and vignettes. Displays are solid models.
function lining(g,i,k,x,y,z,w,h){
  if(!memories.has(k)){
    const cv=document.createElement('canvas');cv.width=256;cv.height=256;
    const c=cv.getContext('2d'),ray=c.createRadialGradient(122,116,0,135,115,179);
    ray.addColorStop(0,'#ffefae');ray.addColorStop(.43,k%2?'#ffcf71':'#ffe28e');ray.addColorStop(.83,'#db6c39');ray.addColorStop(1,'#602131');
    c.fillStyle=ray;c.fillRect(0,0,256,256);
    c.fillStyle='#71342849';c.fillRect(0,157,256,7);
    for(let j=0;j<13;j++){
      const x=j*21,ht=14+rand(j+155)*43;
      c.fillStyle=['#79342055','#ac68227d','#80383271','#c4554561'][j%4];
      c.fillRect(x,156-ht,18,ht);c.fillStyle='#fff2b146';c.fillRect(x+2,164-ht,5,ht*.61)
    }
    c.save();c.rotate(.4);c.fillStyle='#fff9ce38';c.fillRect(66,-244,26,520);c.fillRect(102,-232,14,533);c.restore();
    for(let side of [-1,1]){
      c.save();if(side===1){c.translate(256,0);c.scale(-1,1)}
      for(let j=0;j<4;j++){
        c.fillStyle=['#751d22','#aa2c26','#661628','#e28639'][j];
        c.beginPath();c.moveTo(0,0);c.lineTo(111-j*16,0);c.quadraticCurveTo(71-j*12,84,25-j*7,127);c.lineTo(50-j*13,256);c.lineTo(0,256);c.fill()
      }
      c.fillStyle='#ffdc65';c.fillRect(0,123,33,9);c.restore()
    }
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
    memories.set(k,new T.MeshBasicMaterial({map:tex}))
  }
  model(g,new T.PlaneGeometry(w,h),memories.get(k),x,y,z)
}
export function lights(g,i,c,near,show){
  const [wall,frame,accent,style,k,spacing]=c;
  const glass=i===7||i===25,cream=[1,4,5,7,10,17,24,29].includes(i)?ivory:frame;
  const door=i===27?-.829:i===21?.871:i===8?.838:i===0?-.851:0;
  const sides=door!==0?[door>0?-.794:.794]:[-spacing,spacing];
  block(g,0,1.233,0,3.76,2.467,3.021,wall);
  block(g,0,.213,0,3.88,.406,3.139,frame);
  block(g,0,2.306,0,3.959,.227,3.291,frame);
  for(const s of [-1,1]){
    block(g,s*1.814,1.215,1.557,.137,2.314,.173,cream);
    for(let j of [-1,1]){
      if(!near){block(g,s*1.901,1.245,j*.721,.082,1.172,.953,0xffbc73,true);continue}
      const p=group(g,s*1.944,0,j*.728);p.rotation.y=s*1.571;
      if((i%5===2||i%5===3||i===11)&&j>0){
        disc(p,0,1.348,0,.516,.178,frame);
        disc(p,0,1.348,.101,.417,.063,sugar,22,true);
        band(p,0,1.348,.159,.421,.037,gold,true,false,18)
      }else{
        block(p,0,1.332,0,1.161,1.512,.135,cream);block(p,0,1.333,.079,1.025,1.274,.061,sugar,true);
        block(p,0,1.332,.103,.06,1.341,.081,frame);block(p,0,1.334,.104,1.096,.081,.092,frame);
        block(p,0,.624,.113,1.225,.094,.212,white)
      }
    }
    const aft=group(g,s*.954,0,-1.556);aft.rotation.y=Math.PI;
    block(aft,0,1.296,0,1.257,1.522,.139,frame);block(aft,0,1.264,.093,1.1,1.212,.066,sugar,true);
    if(near){
      block(aft,0,1.301,.154,.067,1.312,.071,frame);block(aft,0,1.411,.155,1.14,.069,.05,frame);
      block(aft,0,.612,.157,1.329,.088,.295,white)
    }
  }
  if(near){
    block(g,0,.108,1.647,3.963,.19,.436,frame);
    block(g,0,.208,1.757,3.931,.061,.217,white);
    for(let j=0;j<12;j++)block(g,0,.407+j*.156,1.515,3.734,.014,.036,frame);
    part(g,'PanelledDoor',door,.048,1.574,1.044,0,[accent,frame,cream]);
    for(let j=0;j<2;j++){
      block(g,door,.058+.082*j,2.007-j*.164,1.345,.124,.388,j?wood:toffee);
      block(g,door,.125+.08*j,2.068-j*.161,1.033,.011,.284,accent)
    }
  }else{block(g,door,1,1.591,.973,1.923,.18,accent);disc(g,door,1.403,1.715,.211,.039,light,9,true)}
  for(const s of sides){
    const w=door===0?.881:1.489;
    if(!near){
      block(g,s,1.195,1.561,1.336*w,1.54,.293,frame);
      block(g,s,1.248,1.762,1.24*w,1.073,.127,0xffbf6d,true);
      block(g,s,1.278,1.841,.065,1.203,.049,frame);block(g,s,1.325,1.836,w*1.31,.06,.061,frame);continue
    }
    part(g,'BowShop',s,.176,1.67,[w,1.028,.931],0,[accent,frame,cream]);
    lining(g,i,k,s,1.301,1.611,1.267*w,1.256);
    const gift=group(g,s,.752,1.861);gift.scale.set(w,.962,.926);
    show(gift,i,s<0?-1:1);
    for(let j=0;j<3;j++)drop(g,s+(j-1)*.421*w,.631,2.017,.221*w,.073,.089,white);
    if(k===2||k===4||k===5){
      const n=door?9:5;
      for(let j=0;j<n;j++){
        const x=s+1.531*w*((j+.5)/n-.5),col=j%2?ivory:accent;
        block(g,x,2.022,1.873,1.54*w/n,.098,.716,col).rotation.x=.413;
        drop(g,x,1.811,2.183,.79*w/n,.143,.068,col);
        drop(g,x,2.144,1.732,.812*w/n,.083,.185,white)
      }
    }else{
      block(g,s,2.019,1.823,1.451*w,.133,.544,frame);block(g,s,2.099,1.846,1.52*w,.075,.582,white)
    }
  }
}
