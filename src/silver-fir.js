import * as T from './three.module.min.js';
import {group,ball,block,tube,band,rod,bake,star,tau} from './town-kit.js';
import {pocket} from './pocket-stage.js';
let sample,cedar;
export function firNeedles(){return cedar??=foliage()}
// Sprays are built once, in room metres. Both the opening and the walkable
// living room read these exact vertices. Each little stem carries two ranks
// of tapered needles, with an occasional white tuft at the tip.
function foliage(){
  const ranks=pocket?21:24,branches=pocket?22:27,spines=pocket?6:8,pairs=pocket?6:9;
  const cap=ranks*branches*spines*(pairs*2+5)*3;
  const xyz=new Float32Array(cap*3),color=new Uint8Array(cap*3),normal=new Int8Array(cap*3);
  let seed=25670,j=0;
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  function pt(x,y,z,nx,ny,nz,r,g,b){
    xyz[j]=x;normal[j]=nx*127;color[j++]=Math.min(255,r);
    xyz[j]=y;normal[j]=ny*127;color[j++]=Math.min(255,g);
    xyz[j]=z;normal[j]=nz*127;color[j++]=Math.min(255,b)
  }
  function shoot(x,y,z,a,length,rise,w,glaze,snow=false){
    const co=Math.cos(a),si=Math.sin(a),u=co*.715,v=si*.715;
    const r=snow?147:glaze*3.65,g=snow?201:glaze*42,b=snow?217:glaze*24;
    pt(x-si*w,y,z+co*w,u,.697,v,r*.56,g*.63,b*.61);
    pt(x+si*w,y,z-co*w,u,.697,v,r*.72,g*.72,b*.68);
    pt(x+co*length,y+rise,z+si*length,u,.697,v,r*1.32,g*1.24,b*1.44)
  }
  for(let l=0;l<ranks;l++){
    const h=l/(ranks-1),count=Math.ceil(branches*(1-.73*h));
    for(let i=0;i<count;i++){
      const a=tau*(i+.12*rand())/count+l*2.396;
      const y=.746+h*5.328+.14*(rand()-.4),rad=.212+2.68*Math.pow(1-h,.84);
      const tilt=.21+.14*rand(),gloss=.62+.68*rand(),reach=rad*(.857+.128*rand());
      for(let p=0;p<spines;p++){
        const t=(p+.45)/spines,start=reach*(.358+.561*t);
        const aa=a+.119*Math.sin(t*3.3+l),len=(.226+.485*(1-h))*(1-.39*t);
        const side=p%2?1:-1,head=aa+side*(.73-.52*t),sx=Math.cos(aa)*start,sz=Math.sin(aa)*start;
        const sy=y+tilt*(1-t)+.09*Math.sin(5*t+i);
        shoot(sx,sy,sz,head,len,.02,len*.196,.46*gloss);
        for(let k=0;k<pairs;k++){
          const f=k/pairs,x=sx+Math.cos(head)*f*len,b=sz+Math.sin(head)*f*len;
          for(let s of [-1,1]){
            const green=gloss*(.42+.52*t+.54*rand());
            const size=len*(.28+.37*rand())*(1-.54*f);
            shoot(x,sy+.02*f,b,head+s*(.95-.45*f+.34*rand()),size,size*(rand()*.95-.285)+.046*f,(pocket?.037:.022)*(.64+.45*rand()),green);
          }
        }
        if(t>.6&&rand()<.23)shoot(sx+.67*len*Math.cos(head),sy+.046,sz+.67*len*Math.sin(head),head,len*.39,.038,.025,1,true)
      }
    }
  }
  const g=new T.BufferGeometry();
  for(const [key,a] of Object.entries({position:xyz,color,normal}))g.setAttribute(key,new T.BufferAttribute(a.slice(0,j),3,key!=='position'));
  const idx=j/3>65535?new Uint32Array(j/3):new Uint16Array(j/3);
  for(let i=0;i<idx.length;i+=3){idx[i]=i+1;idx[i+1]=i;idx[i+2]=i+2}
  g.setIndex(new T.BufferAttribute(idx,1));g.computeBoundingSphere();g.userData.shared=true;return g
}
export function firModel(){
  if(sample)return sample;
  const base=new T.Group(),g=group(base);
  const brass=0xe7aa55,oak=0x613122,cream=0xffeac3,red=0xa32836;
  // Woven velvet skirt, broad embossed rim, solid turned stem.
  tube(g,0,.02,0,2.182,2.238,.06,0x65172b,72);
  tube(g,0,.061,0,1.021,2.193,.051,red,72);
  for(const [r,y,w,col] of [[2.18,.061,.04,brass],[2.057,.071,.018,cream],[1.761,.079,.024,brass],[1.411,.104,.019,brass],[.894,.236,.054,brass]])band(g,0,y,0,r,w,col,false,false,81);
  tube(g,0,.152,0,.839,1.135,.177,oak,48);tube(g,0,.423,0,.606,.803,.427,0x13544c,42);
  tube(g,0,3.228,0,.035,.277,5.933,oak,22);
  for(let k=0;k<32;k++){
    const o=group(g);o.rotation.y=k*tau/32;
    block(o,0,.097,1.91,.12,.02,.139,k%2?cream:brass).rotation.y=Math.PI*.25;
    block(o,0,.425,.727,.034,.383,.039,brass).rotation.x=-.42;
    if(k%4===0)star(o,0,.379,.799,.101)
  }
  for(let i=0;i<30;i++){
    const o=group(g);o.rotation.y=i*2.39996;
    const h=.82+5.21*(i/30),r=.18+2.62*Math.pow((6.22-h)/5.61,.88);
    rod(o,[0,h+.21,0],[0,h,r*.944],.041,0x205839,6)
  }
  for(let j=0;j<20;j++){
    const t=j/20,rad=.16+2.285*Math.pow(1-t,.88),h=.699+5.51*t;
    
    tube(g,0,h+.278,0,rad*.55,rad*.876,.56,0x08382e,29).rotation.y=j*.29;
  }
  bake(g,false);
  const green=new T.Mesh(firNeedles(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  base.add(green);
  base.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true});return sample=base
}
