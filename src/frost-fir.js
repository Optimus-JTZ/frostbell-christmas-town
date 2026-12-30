import {firNeedles} from './silver-fir.js';
import {theatre,tablet} from './snow-distance.js';
import * as T from './three.module.min.js';
import {tau,v,rand,group,ball,block,tube,rod,band,star,model,bake,halo} from './town-kit.js';
import {snowBoughs} from './winter-landscape.js';
import {bow,soft,lump} from './alpine-row.js';
const silk=0xc41c2c,teal=0x126152,gold=0xffb745,wine=0x992231,milk=0xffe3aa;
const radius=y=>2.29*Math.pow(Math.max(.012,1-(y-.78)/6.61),.907);
function skirts(tree){
  const xyz=[],col=[],idx=[],uv=[];
  for(let layer=0;layer<21;layer++){
    const base=.678+layer*.31,r=radius(base),count=8+Math.floor(r*6.52);
    for(let k=0;k<count;k++){
      const id=k+layer*61,theta=2.398*layer+tau*(k+rand(id)*.22)/count;
      const length=r*(.97+rand(id+16)*.13),width=(r*.142+.136)*(1.08+.18*rand(id));
      const atlas=rand(id+148)>.48?1+(id%3):id%4;
      const start=xyz.length/3;
      for(let j=0;j<=6;j++){
        const t=j/6,ring=length*(.235+.765*t),a=theta+(rand(id+692)-.5)*t*.23;
        for(let b=-1;b<=1;b++){
          const dy=(1-t)*(.33+r*.272)-.178*Math.sin(2.74*t)+.083*Math.cos(t*5)+rand(id+112)*.143;
          const side=width*b*(1.112-.184*t),y=base+dy-Math.abs(b)*width*(.32-.106*t);
          xyz.push(ring*Math.sin(a)+side*Math.cos(a),y,ring*Math.cos(a)-side*Math.sin(a));
          const light=(.39+rand(id+787)*.607)*(.46+.765*t)*(b?.89:1.03);
          col.push(light*1.11,light,light*.884);uv.push((atlas+.5+.488*b)/4,1-t);
          const n=xyz.length/3-1;
          if(b>-1&&j>0)idx.push(n-4,n-1,n-3,n-3,n-1,n)
        }
      }
    }
  }
  const geo=new T.BufferGeometry();geo.setIndex(idx);
  for(const [key,arr,stride] of [['position',xyz,3],['color',col,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,stride));
  geo.computeVertexNormals();
  const pine=new T.Mesh(geo,snowBoughs(true));pine.castShadow=pine.receiveShadow=true;tree.add(pine)
}
// A woven ribbon with a rolled centre and two contrasting selvedges.
function foil(g){
  const pos=[],tints=[],idx=[];
  for(let j=0;j<=618;j++){
    const t=j/618,a=t*tau*4.27+.16,y=1.076+t*5.908+(.19-.09*t)*Math.cos(a*5.0+.21);
    for(let k=0;k<6;k++){
      const dy=([-.52,-.394,-.281,.185,.388,.509][k])*(.161-.046*t);
      const r=radius(y+dy)+.094+.033*Math.sin(k*.628);
      pos.push(r*Math.sin(a),y+dy,r*Math.cos(a));
      const n=pos.length/3-1,c=new T.Color([0xb34018,0xffec9f,0xb7172b,0xbd0e28,0xffdc8b,0xf8a437][k]);
      c.multiplyScalar(.73+.27*Math.sin(a*19.)).toArray(tints,n*3);
      if(j&&k)idx.push(n-7,n-1,n-6,n-6,n-1,n)
    }
  }
  const geo=new T.BufferGeometry();geo.setIndex(idx);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));geo.computeVertexNormals();
  const o=model(g,geo,new T.MeshPhongMaterial({vertexColors:true,specular:0xffdd99,shininess:19,side:T.DoubleSide}));
  o.receiveShadow=true
}
function finial(tree){
  const tip=group(tree,0,7.483,0),starPoints=[];
  for(let i=0;i<10;i++){
    const a=i*tau/10,r=i%2?.439:1;
    starPoints.push([Math.sin(a)*r,Math.cos(a)*r,.071])
  }
  for(let k=0;k<10;k++){
    const A=starPoints[k],B=starPoints[(k+1)%10];
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...A,0,0,.497,...B],3));
    g.computeVertexNormals();
    model(tip,g,new T.MeshBasicMaterial({color:[0xffeca7,0xffab39,0xffe686,0xfffdf6,0xffd26f,0xffdf79,0xffa932,0xfff8d7,0xfffeec,0xffdb68][k],side:T.DoubleSide}));
    rod(tip,A,B,.027,0xffdc7c)
  }
  star(tip,0,0,.473,.209,0xfffdf6);
  bake(tip,false);return tip
}
function packageBox(g,i,s){
  const a=i*2.4,r=i<9?1.636:2.266;
  const gift=group(g,Math.sin(a)*r,0,Math.cos(a)*r);
  gift.rotation.y=a+.578*rand(i);
  const color=[silk,teal,wine,0x295870,0xe8a457][i%5],bandColor=i%3?gold:milk;
  const h=s*(.78+.63*rand(i+31));
  if(tablet&&i%3!==2){
    block(gift,0,h/2,0,s,h,s,color);block(gift,0,h-.032,0,s*1.07,h*.193,s*1.076,color);
    block(gift,0,h*.5,0,s*1.085,h*1.098,.156*s,bandColor);block(gift,0,h*.5,0,.151*s,h*1.102,s*1.091,bandColor);
    for(let side of [-1,1])band(gift,side*.104*s,h+.109*s,0,.107*s,s*.037,bandColor,true,false,9);
    return
  }
  if(i%5===0){
    tube(gift,0,h*.5,0,s*.52,s*.52,h,color,24);tube(gift,0,h,0,.556*s,.556*s,.151*h,bandColor,24);
    for(let k=0;k<7;k++){const a=k*tau/7;star(gift,s*.525*Math.sin(a),h*.544,s*.525*Math.cos(a),.072*s,milk).rotation.y=a}
  }else{
    soft(gift,0,h/2,0,s,h,s,color);soft(gift,0,h-.039,0,s*1.055,h*.211,s*1.055,color);
    soft(gift,0,h*.5,0,s*1.074,h*1.099,.131*s,bandColor);soft(gift,0,h*.5,0,.139*s,h*1.102,s*1.084,bandColor);
    for(const sign of [-1,1])for(let j=0;j<3;j++){
      const x=s*(.274+.053*Math.sin(j+sign))*sign;
      lump(gift,x,(.177+.228*j)*h,.503*s,.036*s,.036*s,.012*s,bandColor)
    }
  }
  const knot=bow(gift,0,h*1.127,.02,s*.32,i%2?gold:silk);knot.rotation.x=-.785;
  soft(gift,.19*s,h*.768,.55*s,.12*s,.19*s,.031*s,milk).rotation.z=.392
}
export function squareFir(parent,lights){
  const tree=group(parent,0,0,12.5),g=group(tree);
  tube(g,0,.43,0,.31,.414,.864,0x753718,24);
  tube(g,0,3.859,0,.047,1.719,6.41,0x0b352e,25);
  skirts(tree);foil(tree);
  // Share the parlour's individual fir needles. Keep one shell of snow beneath them.
  const spray=new T.Mesh(firNeedles(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,color:0xcfeacf}));
  spray.scale.set(.886,1.173,.886);spray.position.y=-.048;
  const close=new T.LOD();close.addLevel(spray,0);close.addLevel(new T.Group(),tablet?21:33,.11);tree.add(close);
  tube(g,0,.118,0,2.32,2.46,.18,0x8e2027,58);band(g,0,.18,0,2.37,.033,gold,false,false,64);
  const orbs=[0xfac05a,0xb5132c,0x098278,0xe33f42,0xffdc9f,0xbc193d,0xffbf47];
  for(let i=0;i<96;i++){
    const a=i*2.3981,t=(i+.5)/96,y=.928+t*5.855+.143*Math.sin(i+3.51),r=radius(y)+.164;
    const q=group(g,Math.sin(a)*r,y,Math.cos(a)*r);
    q.rotation.y=a;const size=(.107+.096*rand(i+187))*(1-t*.42);
    const c=orbs[(i+3)%orbs.length];
    if(i%7===3){bow(q,0,0,.042,size*1.55,silk);continue}
    const h=size*(i%4?1:1.47);
    if(tablet&&i%2===0){ball(q,0,0,0,size,h,size,c);ball(q,-size*.32,h*.41,size*.86,size*.211,h*.145,size*.072,0xfff8c9,true);continue}
    ball(q,0,0,0,size,h,size,c);
    tube(q,0,h,0,.306*size,.389*size,.312*size,gold,8);
    if(i%6===0)band(q,0,-h*.085,0,size,.013,gold,false,false,14);
    if(i%5===1)star(q,0,0,size,.41*size,0xffdf8d);
    ball(q,-.324*size,.427*h,.849*size,.228*size,.143*h,.073*size,0xffe2ba,true);
    lump(q,.172*size,-.571*h,.802*size,.169*size,.067*h,.079*size,milk)
  }
  let prev;
  for(let i=0;i<=231;i++){
    const u=i/231,a=u*tau*7.03,r=radius(.75+6.395*u)+.187;
    const y=.75+6.395*u+.137*Math.sin(4*a+.371),x=r*Math.sin(a),z=r*Math.cos(a);
    if(prev)rod(g,prev,[x,y,z],.0098,0x94612b,4);prev=[x,y,z];
    const c=i%8===0?0xff7754:i%3?0xffdc86:0xfff2ca;
    ball(g,x,y,z,.039,.044,.041,c,true);lights.push([x,y,z+12.5,.382+rand(i)*.424,c])
  }
  for(let i=0;i<20;i++)packageBox(g,i,i<9?.533+.215*rand(11+i):.247+.292*rand(177*i));
  bake(g,true);
  theatre(g,19.8,far=>{
    tube(far,0,3.859,0,.047,1.719,6.41,0x0b352e,17);
    for(let i=0;i<29;i++){
      const a=i*2.3981,y=1.06+i*.192,r=radius(y)+.107;
      ball(far,r*Math.sin(a),y,r*Math.cos(a),.154,.154,.151,orbs[i%7])
    }
    for(let i=0;i<20;i++){
      const a=i*2.4,r=i<9?1.636:2.266,s=i<9?.533+.215*rand(11+i):.247+.292*rand(177*i);
      const gift=group(far,Math.sin(a)*r,0,Math.cos(a)*r);gift.rotation.y=a+.578*rand(i);
      const h=s*(.78+.63*rand(i+31)),color=[silk,teal,wine,0x295870,0xe8a457][i%5],bandColor=i%3?gold:milk;
      block(gift,0,h/2,0,s,h,s,color);block(gift,0,h-.032,0,s*1.07,h*.193,s*1.076,color);
      block(gift,0,h*.5,0,s*1.085,h*1.098,.156*s,bandColor);block(gift,0,h*.5,0,.151*s,h*1.102,s*1.095,bandColor);
      for(const k of [-1,1])ball(gift,k*s*.182,h+.045,0,.16*s,s*.109,s*.107,bandColor).rotation.z=k*.54
    }
  });
  const tip=finial(tree),light=halo(tree,0,7.476,.047,2.909,0xffb440,.817);
  return {tree,tip,light}
}
