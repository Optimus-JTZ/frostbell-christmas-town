import * as T from './three.module.min.js';
import {group,block,rod,star,ball,model,band,tube,tau,v,rand} from './town-kit.js';
import {drop,disc,beam,cut,gold,ivory,navy,pine,wood,white,red,wine,leaf,merge} from './street-tools.js';
import {tablet} from './snow-distance.js';

const duo=[-1,1],ginger=0xc67835,milk=0xffe187,blue=0x21486b;
function piping(g,z,path,r,c,lit=false,n=4){
 const curve=new T.CatmullRomCurve3(path.map(([x,y])=>v(x,y,z)));
 return model(g,new T.TubeGeometry(curve,path.length*2,r,n,false),c,0,0,0,lit)
}
function knot(g,x,y,z,f){
 const o=group(g,x,y,z);o.scale.setScalar(f);
 for(let s of duo){
   const a=group(o);a.rotation.z=s*.34;
   drop(a,s*.182,.013,.049,.214,.152,.11,red);
   drop(a,s*.194,.018,.137,.136,.087,.036,0x8c1234);
   cut(o,[[0,-.063],[s*.097,.012],[s*.286,-.361],[s*.141,-.323],[s*.064,-.461]],.036,.091,red,0);
   beam(o,s*.046,-.031,s*.176,-.303,.086,.013,.032,gold)
 }
 drop(o,0,0,.134,.118,.114,.088,red);
 drop(o,0,0,.209,.075,.071,.06,gold)
}
// Two nested tracery arches. The high centre frames the tree and leaves
// the lower half clear for the penguin and the train to pass.
export function gate(g,lights,style){
 const primary=[0x0f5047,0x273e71,0x7f1940,0x146471][style],a=2.641;
 const glow=(x,y,z,r,c=0xffb43d)=>lights.push([...g.localToWorld(v(x,y,z)).toArray(),r,c]);
 const h=x=>3.191+1.521*Math.sqrt(Math.max(0,1-(x/a)**2));
 const curve=Array.from({length:19},(_,j)=>{const x=Math.cos(j*Math.PI/18)*a;return [x,h(x)]});
 piping(g,0,curve,.153,primary,false,8);
 for(const dz of [-.114,.114]){
   piping(g,dz,curve.map(([x,y])=>[x,y-.057]),.033,gold);
   piping(g,dz,curve.map(([x,y])=>[x,y+.078]),.032,ginger)
 }
 piping(g,-.024,curve.map(([x,y])=>[x*1.009,y+.146]),.088,white);
 for(let s of duo){
   const u=s*a;
   tube(g,u,1.796,0,.117,.161,3.544,primary,10);
   for(const [y,b,r] of [[.177,.316,.342],[.423,.159,.265],[.572,.12,.185],[2.341,.116,.196],[3.182,.21,.217],[3.624,.139,.21]]){
     tube(g,u,y,0,r,r*1.23,b,primary,8);
     tube(g,u,y+b*.51,0,r*1.12,r*1.11,.06,gold,8)
   }
   for(let j=0;j<4;j++){
     const x=u+.144*Math.cos(j*tau/4),z=.144*Math.sin(j*tau/4);
     block(g,x,1.454,z,.034,1.701,.036,gold)
   }
   tube(g,u,3.951,0,.236,.171,.502,0xffdf8f,8,true);
   tube(g,u,4.328,0,.072,.357,.279,primary,8);
   tube(g,u,4.414,0,.033,.25,.216,white,8);
   tube(g,u,4.252,0,.32,.338,.055,gold,8);
   for(let k=0;k<5;k++){
     const b=tau*k/5;
     rod(g,[u+.179*Math.sin(b),3.706,.179*Math.cos(b)],[u+.237*Math.sin(b),4.211,.237*Math.cos(b)],.021,wood,4)
   }
   star(g,u,4.612,0,.164,milk);glow(u,4,.263,2.54);glow(u,4.613,.088,1.03);
   const swirl=[[0,2.561],[.163,3.033],[.643,3.294],[.96,3.638],[.925,3.878],[.701,3.857],[.704,3.692],[.849,3.665]];
   piping(g,.044,swirl.map(([x,y])=>[u-s*x,y]),.046,gold);
   piping(g,0,[[u,2.372],[u-s*.283,3.021],[u-s*1.037,3.537],[u-s*1.791,4.562]],.068,primary);
   band(g,u,2.721,.138,.359,.097,pine,true,false,18);
   for(let k=0;k<11;k++){
     const b=tau*k/11;
     drop(g,u+.358*Math.cos(b),2.721+.358*Math.sin(b),.218,.068,.058,.069,k%2?gold:red)
   }
   knot(g,u,2.392,.279,1.01);
   drop(g,u,.107,0,.481,.166,.443,white);
   for(let j=0;j<4;j++){
     const x=u-s*(.776+.393*j),y=h(x)-.133,hang=[.285,.449,.296,.198][j];
     rod(g,[x,y,0],[x,y-hang,0],.012,gold,4);
     if(!(j%2))star(g,x,y-hang,0,.125,milk);
     else{drop(g,x,y-hang,0,.099,.147,.103,red);tube(g,x,y-hang,0,.106,.105,.038,gold,8)}
     glow(x,y-hang,.053,.811);
   }
 }
 for(let j=1;j<26;j++){
   const x=a*Math.cos(j*Math.PI/26),y=h(x);
   drop(g,x,y,.157,.062,.061,.062,j%3?milk:ivory,true);
   glow(x,y,.211,j%3?.527:.755)
 }
 const height=4.635;
 band(g,0,height,.093,.404,.069,gold,true,false,18);
 band(g,0,height,.099,.343,.024,milk,true,true,16);
 star(g,0,height,.159,.339,0xffd468);star(g,0,height,.222,.239,ivory);
 knot(g,0,5.001,.214,.96);
 glow(0,height,.258,2.522);
}
export function frostChain(g,x,z,xx,zz,i,lights){
 const distance=Math.hypot(xx-x,zz-z);
 if(distance<3.38)return;
 const cx=(x+xx)/2,cz=(z+zz)/2,q=group(g,cx,0,cz);
 q.rotation.y=Math.atan2(z-zz,xx-x);
 const arc=j=>2.546+2.295*(j-.5)**2;
 const n=distance>6.42?5:3;
 for(let j=1;j<=n;j++){
   const u=j/(n+1),k=(u-.5)*distance,y=arc(u),b=j===(n+1)/2?.251:.14;
   rod(q,[k,y+.013,0],[k,y-b,0],.013,gold,4);
   if((j+i)%2===1)star(q,k,y-b,0,b*.624,milk);
   else{
     tube(q,k,y-b,0,.083,.061,.166,0xffc66d,6,true);tube(q,k,y-b+.128,0,.019,.103,.101,wine,6);
     tube(q,k,y-b-.102,0,.079,.021,.067,gold,6)
   }
   lights.push([x+(xx-x)*u,y-b,z+(zz-z)*u,1.328,0xffb647])
 }
}

// Handmade brass-inlaid stone medallions at the intersections. Draw once
// in the street material so that lamp pools, shadow and snow stay continuous.
export function plaza(c){
 function ring(r,width,color){
   c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 c.save();c.translate(0,12.5);
 for(const r of [2.81,4.48]){
   ring(r,.223,'#354563');ring(r-.075,.049,'#ffe399');ring(r+.078,.054,'#e7d096');
   for(let j=0;j<89;j++){
     c.save();c.rotate(tau*j/89);c.fillStyle=j%3?'#df9e64':'#fff7bd';
     c.beginPath();c.arc(r,0,j%3?.042:.079,0,tau);c.fill();c.restore()
   }
 }
 c.restore();
 for(const [x,z,r,n,k] of [[0,18.381,1.573,8,0],[-14.46,15.116,1.507,6,1],[12,.48,1.376,8,1],[-13.64,-8.936,1.398,6,1],[.074,-.137,1.25,8,0],[12.79,10.215,1.361,8,0],[-5.75,9.771,1.191,6,0],[-20.23,.48,1.379,8,1],[16.938,-5.095,1.141,6,1],[4.639,15.9,1.021,6,0],[-6.081,-14,1.284,6,0]]){
   c.save();c.translate(x,z);c.scale(r,r);
   ring(.55,1.026,'#465a7f');ring(.974,.127,'#2c465b');ring(1.031,.04,'#dae4fb');ring(.913,.044,'#ffd787');
   const shades=k?['#588789','#76b3ad','#92c6c8']:['#716998','#9285ad','#7f81a4'];
   for(let i=0;i<n*4;i++){
     c.rotate(tau/(n*4));c.fillStyle=shades[i%3];c.beginPath();c.arc(0,0,.893,.024,tau/(4*n)-.012);c.arc(0,0,.729,tau/(4*n)-.012,.024,true);c.fill();
     if(i%2){c.fillStyle='#ffdf9e';c.fillRect(.778,.062,.05,.05)}
   }
   ring(.693,.036,'#ffdc87');
   for(let j=0;j<n;j++){
     c.rotate(tau/n);const r1=j%2?.626:.813;
     for(const s of duo){
       c.fillStyle=s>0?'#d1924c':'#fff2ba';c.beginPath();c.moveTo(0,0);c.lineTo(.273,s*.106);c.lineTo(r1,0);c.fill();
       c.beginPath();c.moveTo(.349,0);c.lineTo(.494,s*.176);c.strokeStyle='#f9dfb4';c.lineWidth=.042;c.stroke()
     }
   }
   ring(.145,.075,'#956043');ring(.083,.163,'#fff0bb');c.restore()
 }
}
// Curved frosted verge paired with the stone path, open at intersections.
export function edge(c,path,index,spread=1){
 c.save();
 const n=Math.ceil(path.getLength()/.339);
 for(let side of duo){
   const f=(s,d)=>{const p=path.getPointAt(s),t=path.getTangentAt(s);return [p.x-side*d*t.z*spread,p.z+side*d*t.x*spread]};
   for(const [d,color,w] of [[1.224,'#414363ab',.173],[1.238,'#fce5a0',.047],[1.383,'#89abc7',.17],[1.487,'#fafaff',.087]]){
     c.strokeStyle=color;c.lineWidth=w;c.beginPath();
     for(let j=0;j<=n;j++)c.lineTo(...f(j/n,d));c.stroke()
   }
   for(let j=0;j<n;j++){
     const p=f(j/n,1.362),q=f((j+.954)/n,1.362),t=f((j+.48)/n,1.413);
     c.lineWidth=.162;c.strokeStyle=['#b56b66','#f4d9bb','#485872','#cdd4e6'][j%4];
     c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke();
     if((j+index)%3===1){
       c.fillStyle='#f6f5fb';c.beginPath();c.ellipse(...t,.082,.084,0,0,tau);c.fill()
     }
   }
 }
 c.restore()
}
