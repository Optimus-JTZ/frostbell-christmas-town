// Architecture in metres. Profiled spires, glazed bays, ridge caps and dormers
// are modelled independently of the four relief facades used across the street.
import * as T from './three.module.min.js';
import {group,block,tube,ball,band,rod,star,tau,rand} from './town-kit.js';
import {drop,beam,disc,cut,curve,gold,wood,white,ivory,navy,blue,red,wine,pine} from './street-tools.js';
const duo=[-1,1],glow=0xffd47a,cream=0xfff0b0,enamel=0x193d58,copper=0xb86233;
const forms=[
 'forge','spire','keep','port','lantern','crystal','peppermint','gazebo','nest','high',
 'sundae','dome','crystal','spire','circus','port','spire','peppermint','forge','forge',
 'port','lantern','keep','dome','spire','gazebo','port','keep','nest','sundae'];
const tints=[0xc62d40,0x197483,0x3a5894,0x247460,0xb14147,0x4b689f,0xab446b,0x228088];
function palette(i){return [tints[(i*7+2)%8],tints[(i+3)%8]]}
const spark=(g,x,y,z,r,c=glow)=>drop(g,x,y,z,r,.98*r,r,c,true);
function spire(g,x,y,z,r,h,col,style,lite){
 const group0=group(g,x,y,z);group0.scale.set(r,h,r);
 const n=lite?8:12;
 const ring=(a,b,ra,rb,c,lit=false)=>tube(group0,0,(a+b)/2,0,rb,ra,b-a,c,n,lit);
 ring(-.39,.24,.678,.678,style===1?navy:col);
 ring(.222,.293,.76,.812,gold);ring(.293,.66,.685,.685,0xffbc56,true);
 ring(.333,.386,.714,.714,enamel);
 for(let j=0;j<8;j++){
  const a=j*Math.PI*.25;
  block(group0,.688*Math.sin(a),.475,.688*Math.cos(a),.114,.421,.084,enamel).rotation.y=a;
 }
 ring(.624,.705,.739,.865,col);ring(.693,.742,.967,.967,gold);
 const steps=style===0?[[.737,1.127],[.896,.914],[1.477,.42],[1.908,.144],[2.11,.021]]:
 style===1?[[.74,1.063],[.891,.829],[1.067,.961],[1.332,.934],[1.628,.694],[1.896,.194],[2.066,.025]]:
 [[.74,1.153],[.906,.87],[1.027,.494],[1.079,.683],[1.27,.404],[1.54,.124],[1.809,.022]];
 for(let j=1;j<steps.length;j++){
   const [a,u]=steps[j-1],[b,v]=steps[j];
   ring(a,b,u,v,j===1?white:j===3&&style!==1?gold:col);
 }
 const cap=steps.at(-1)[0];
 ring(cap-.24,cap+.239,.055,.038,gold);
 drop(group0,0,cap-.064,0,.155,.09,.155,gold);
 if(style===1||style===0){
   star(group0,0,cap+.242,0,.254,cream).scale.y*=r/h;
   if(!lite)star(group0,0,cap+.242,0,.218,glow).rotation.y=Math.PI/2
 }else{
   cut(group0,[[0,cap+.196],[.68,cap+.145],[.441,cap+.066],[.64,cap-.013],[0,cap+.02]],0,.032,red,0)
 }
 if(!lite){
   for(let j=0;j<6;j++){
     const a=j*tau/6,u=Math.sin(a),v=Math.cos(a);
     const line=steps.map(([m,w])=>[u*w*1.018,m,v*w*1.018]);
     for(let k=1;k<line.length;k++)rod(group0,line[k-1],line[k],.023,gold,4);
     spark(group0,.989*u,.724,.989*v,.063)
   }
 }
 return group0
}
function dormer(parent,x,y,z,w,paint,lite){
 const g=group(parent,x,y,z);g.scale.setScalar(w);
 cut(g,[[-.512,-.327],[.512,-.327],[.512,.53],[0,1.072],[-.512,.53]],-.439,1.017,paint,0);
 block(g,0,.272,.096,.723,.598,.048,0xffca77,true);
 block(g,0,.33,.136,.059,.694,.045,wood);
 block(g,0,.33,.136,.781,.059,.045,wood);
 block(g,0,-.047,.129,1.103,.117,.227,white);
 for(const s of duo){
   beam(g,s*.675,.397,0,1.099,-.406,.16,1.277,wood);
   beam(g,s*.696,.522,0,1.214,-.406,.151,1.349,white);
   if(!lite){beam(g,s*.611,.444,0,1.06,.247,.046,.041,gold);spark(g,s*.492,.509,.266,.052)}
 }
 if(!lite)disc(g,0,.781,.156,.081,.05,glow,9,true)
}
function roofAt(pts,x){
 let y=0;
 for(let j=1;j<pts.length;j++){
   const [u,a]=pts[j-1],[v,b]=pts[j];if((x-u)*(x-v)>0)continue;
   const f=(x-u)/(v-u||1);y=Math.max(y,a+(b-a)*f)
 }
 return y
}
export function crownShop(g,i,scheme,pts,lite=false){
 const [wall,frame,accent]=scheme,[a,b]=palette(i),style=forms[i];
 const side=[0,1,4,6,8,14,16,20,22,24,26,28].includes(i)?1:-1;
 const high=Math.max(...pts.map(p=>p[1])),spireX=side*1.387;
 const perch=roofAt(pts,spireX);
 // Offset lantern rooms on the back corner leave the original moving shop
 // emblem clear, including the cupcake, the fox, and the rocking pony.
 if(['keep','spire','high','nest','circus'].includes(style)){
   const long=style==='high'||style==='keep';
   spire(g,spireX,perch-.37,-.086,long?.674:.543,long?1.21:1.036,style==='circus'?red:a,style==='nest'?2:style==='keep'?0:1,lite);
   if(style==='keep'||style==='circus')spire(g,-spireX,roofAt(pts,-spireX)-.27,.683,.382,.789,b,0,lite);
   else dormer(g,-1.153*side,roofAt(pts,-1.153*side)-.196,.881,.788,frame,lite)
 }else if(style==='port'||style==='crystal'){
   if(i!==26)spire(g,0,high-.292,-.529,.627,style==='port'?.94:.786,style==='port'?navy:0x5fa4bd,2,lite);
   for(const s of duo)dormer(g,1.401*s,roofAt(pts,1.401*s)-.109,.783,.866,frame,lite)
 }else if(style==='gazebo'||style==='dome'||style==='lantern'){
   spire(g,.37*side,high-.409,-.258,.81,1.052,style==='gazebo'?pine:a,1,lite);
   for(let s of duo)dormer(g,1.381*s,roofAt(pts,1.381*s)-.201,1.016,.684,accent,lite)
 }else if(style==='forge'){
   const x=1.42*side;
   for(let j=0;j<2;j++){
     const u=x-j*.584*side,h=roofAt(pts,u),d=h+1.329-.336*j;
     tube(g,u,h+.051,-.062,.203,.28,1.991,0x95432b,8);
     for(const k of [0,.34,.745])tube(g,u,d-k-.276,-.062,.239,.249,.117,k?gold:enamel,10);
     tube(g,u,d-.183,-.062,.068,.303,.154,white,10)
   }
   dormer(g,-side*.939,roofAt(pts,-side*.939)-.261,.851,1.124,accent,lite)
 }else{
   for(const s of duo){
     const x=s*1.427,y=roofAt(pts,x);
     if(i===6||i===17||i===10){
       spire(g,x,y-.481,.298,.479,1.026,s===1?red:0x228476,1,lite)
     }else dormer(g,x,y-.172,.78,.899,accent,lite)
   }
   if(i===29)spire(g,.332,high-.417,-.572,.577,.859,wine,2,lite)
 }
 // A second slope broken by a thick cornice of piped snow.
 for(const s of duo){
   const x=s*1.99,y=roofAt(pts,x);
   block(g,x,y+.159,-.07,.351,.172,3.49,white);
   block(g,x,y-.047,-.07,.231,.159,3.476,frame);
   if(!lite)for(let j=0;j<11;j++){
     const z=-1.731+j*.35;
     drop(g,x,y+.133,z,.225,.17+rand(i*73+j)*.157,.276,white);
     if(j%2)drop(g,x+s*.154,y-.157,z,.043,.069,.043,glow,true)
   }
 }
}
export function joinery(g,i,scheme,pts){
 const [wall,frame,accent]=scheme;
 const c=[4,7,10,15,17,25].includes(i)?ivory:frame;
 const arch=group(g,0,0,1.593);
 for(let s of duo){
   const x=1.12*s;
   // Broad turned corner posts and cherrywood braces.
   tube(arch,1.842*s,1.338,.204,.094,.124,2.522,c,10);
   for(let y of [.261,.601,1.89,2.197,2.534])tube(arch,1.842*s,y,.204,.145,.156,.083,gold,10);
   beam(arch,1.815*s,2.272,1.228*s,2.939,.117,.109,.127,c);
   const x0=1.34*s,h=roofAt(pts,x0);
   if(h>3.48){
     const u=1.276*s;
     disc(arch,u,3.144,.046,.346,.12,frame,12);
     disc(arch,u,3.144,.119,.294,.067,glow,16,true);
     for(let j=0;j<3;j++){
       const a=tau*j/6;
       beam(arch,u+.307*Math.sin(a),3.144+.307*Math.cos(a),u-.307*Math.sin(a),3.144-.307*Math.cos(a),.178,.034,.057,wood)
     }
     band(arch,u,3.144,.181,.319,.029,gold,true,false,20)
   }
   for(let j=0;j<5;j++){
     const u=s*(.398+j*.269),y=roofAt(pts,u);
     if(y<3.15)continue;
     block(arch,u,(y+2.624)/2,-.013,.033,y-2.624,.117,c)
   }
   const face=group(g,0,0,-1.617);face.rotation.y=Math.PI;
   for(let j=0;j<6;j++)block(face,(j+.5)*s*.305,1.158,-.005,.292,2.15,.033,wall);
   for(let y of [.316,2.062,2.268])block(face,.92*s,y,.136,1.889,.098,.109,frame);
   beam(face,1.785*s,2.242,.344*s,3.17,.105,.116,.126,c);
   block(face,1.816*s,1.363,.111,.143,2.573,.097,c);
   for(let j=0;j<4;j++)drop(face,s*(.921+.265*j),.38,.307,.204,.146,.162,pine);
   const side=group(g,1.962*s,0,0);side.rotation.y=s*Math.PI*.5;
   for(const k of duo){
     beam(side,1.449*k,2.522,.616*k,1.766,.229,.079,.097,c);
     block(side,1.426*k,1.332,.179,.098,2.31,.132,c)
   }
   for(let j=0;j<4;j++){
     const u=s*(.25+.445*j);
     tube(face,u,2.364,.256,.075,.015,.218+.28*rand(i+22*j),0xdaebff,6)
   }
 }
 const rear=group(g,0,0,-1.769);rear.rotation.y=Math.PI;
 block(rear,0,1.144,.052,1.238,1.921,.111,frame);
 block(rear,0,1.071,.148,.953,1.653,.082,accent);
 disc(rear,0,1.363,.213,.341,.08,gold,16);disc(rear,0,1.363,.257,.299,.062,glow,16,true);
 for(let j=0;j<2;j++)block(rear,0,1.363,.299,.603,.046,.059,frame).rotation.z=j*Math.PI*.5;
 block(rear,0,2.138,.162,1.652,.179,.71,wood);
 block(rear,0,2.237,.162,1.761,.131,.731,white);
 for(let s of duo){
   const q=1.253*s;
   for(let j=0;j<4;j++){
     const x=q+.164*(j-1.5);
     block(rear,x,1.116,.026,.028,1.066,.052,c)
   }
 }
 const cap=Math.max(...pts.map(p=>p[1]));
 if(cap>3.36)dormer(rear,0,2.685,.281,.958,c,false);
 for(let j=0;j<pts.length-1;j++){
   const [x,y]=pts[j],[u,h]=pts[j+1];
   beam(g,x,y-.061,u,h-.061,-1.886,.077,.076,gold);
   if(y<3)continue;
   const d=Math.max(1,Math.round(Math.hypot(x-u,y-h)/.254));
   for(let p=0;p<d;p++)spark(g,x+(u-x)*p/d,y+(h-y)*p/d-.138,-1.89,.045,cream)
 }
}

// These five landmarks have custom foundations, pivots and entrances.
export function landmarksInSnow(home,mill,bell,station,scope){
 const green=0x195c52,cream=0xffefc3;
 for(let s of duo){
   // A pair of watch towers is visible from the other bank and the train.
   const x=s*2.411;
   spire(station,x,2.861,1.008,.569,1.095,green,0,true);
   tube(station,x,2.638,1.008,.36,.362,.897,green,10);
   tube(station,x,2.807,1.008,.424,.421,.172,gold,10);
   tube(station,x,3.032,1.008,.481,.454,.109,white,10);
   // Riveted ironwork below the eaves, a timber gable for the clock.
   block(station,x,1.413,1.912,.179,2.631,.197,green);
   for(let y of [.298,1.06,2.243,2.71]){
     block(station,x,y,1.917,.219,.086,.251,gold);
   }
   beam(station,x,1.939,x-.801*s,2.712,1.907,.066,.132,green);
   beam(station,2.865*s,2.951,0,3.947,2.159,.238,.235,0x963b38);
   beam(station,2.881*s,3.029,0,4.081,2.152,.14,.293,white);
   for(let j=0;j<9;j++){
     const k=(j+.68)*.29;
     block(station,k*s,3.337-k*.164,2.111,.215,.919-k*.292,.071,j%2?0x1e6862:0x1f5759);
     spark(station,k*s,3.827-k*.341,2.301,.052,cream)
   }
   block(station,1.596*s,2.827,2.202,2.586,.117,.123,green);
   block(station,1.596*s,2.881,2.275,2.59,.036,.048,gold);
   beam(station,.898*s,2.871,1.207*s,3.42,2.215,.067,.078,gold);
   block(station,1.523*s,3.783,.378,.221,.284,.25,green);
   // Mill joinery and the snowy dormer over the flour sacks.
   beam(mill,1.445*s,2.297,0,3.627,1.151,.146,.171,wood);
   beam(mill,1.505*s,2.379,0,3.73,1.158,.158,.2,white);
   block(mill,1.138*s,1.287,.944,.128,2.165,.133,wood);
   beam(mill,1.138*s,1.437,.544*s,2.148,.975,.082,.087,gold);
   // Bell pavilion, with two pierced lanterns above the setback.
   spire(bell,s*.723,2.24,-.19,.447,.882,s===1?green:wine,1,true);
   block(bell,s*.714,1.223,.577,.134,2.19,.18,wine);
   for(let j of [0,1,2,3])block(bell,s*.714,.405+j*.501,.577,.148,.057,.201,gold);
   // A gallery around the big brass telescope.
   tube(scope,1.168*s,1.236,.644,.097,.144,2.051,navy,8);
   tube(scope,1.168*s,2.321,.644,.117,.199,.151,gold,8);
   drop(scope,1.168*s,2.51,.644,.152,.213,.151,0xffd078,true);
   beam(scope,1.183*s,1.193,.694*s,1.763,.825,.054,.057,gold);
   // Small lights on the snow-covered ridge and the sides facing the mill.
   for(let j=0;j<12;j++){
     const z=(j-5.5)*.289,h=3.784-.844*Math.abs(z);
     spark(home,s*3.173,h,z,.048,cream)
   }
   const side=group(home,3.018*s,0,0);side.rotation.y=s*Math.PI/2;
   for(let j of duo){
     beam(side,j*1.87,2.17,0,3.791,.022,.124,.144,wood);
     beam(side,j*1.83,2.039,0,3.65,.047,.055,.086,gold);
     block(side,j*.491,1.239,.069,.181,.834,.127,green);
     for(let k=0;k<5;k++)block(side,j*.491,.961+.157*k,.123,.198,.068,.071,0x4f8a78)
   }
   block(side,0,.742,.109,1.312,.165,.246,wine);
   for(let j=-3;j<=3;j++){
     drop(side,j*.194,.872,.144,.146,.127,.132,pine);
     spark(side,j*.177,.892,.277,.042,j%2?gold:red)
   }
   for(let j=0;j<8;j++){
     const x=s*(.522+j*.335);
     block(home,x,3.85,0,.214,.217,.277,white);
     spark(home,x,3.901,.147,.046,cream)
   }
 }
 // Filigree rings around the observatory, with five tiny satellites.
 for(let j of [-1,1]){
   const hoop=band(scope,0,3.396,.379,1.243,.032,gold,true,false,28);
   hoop.rotation.set(.154,j*.91,j*.647);
   star(scope,j*1.044,3.547+j*.608,.649,.129,cream)
 }
 tube(scope,0,2.113,.043,1.243,1.329,.128,navy,16);
 tube(scope,0,2.192,.043,1.201,1.229,.043,gold,16);
 dormer(mill,0,2.599,1.167,.852,green,false);
 spire(mill,-.773,2.629,-.419,.424,.721,green,2,true);
 spire(home,-2.267,3.601,-.292,.586,.962,wine,1,false);
 block(home,-2.267,3.484,-.292,.809,.719,.761,wood);
 block(home,-2.267,3.747,-.292,.875,.101,.839,white);
 for(let j=-2;j<=2;j++){
   const z=j*.6;
   block(home,0,2.336,-1.822,.048,1.096,.052,green).position.x=z*2.1
 }
}

// Twelve individually curved silk gores. The brocade, stitched borders and
// snow stars are painted once and follow the same seams at every distance.
export function airLantern(parent){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512;
 const c=cv.getContext('2d'),panel=cv.width/12;
 const silk=['#d23a42','#fff1c3','#1b6b78','#fff1c3'];
 for(let j=0;j<12;j++){
   const x=j*panel;
   c.fillStyle=silk[j%4];c.fillRect(x,0,panel+1,512);
   const gloss=c.createLinearGradient(x,0,x+panel,0);
   for(let [t,v] of [[0,'#60214198'],[.11,'#70344833'],[.32,'#fff5cb2a'],[.7,'#8a496008'],[1,'#5f133b95']])gloss.addColorStop(t,v);
   c.fillStyle=gloss;c.fillRect(x,0,panel+1,512);
   c.fillStyle='#edb74e';c.fillRect(x,0,1.8,512);
   c.beginPath();c.moveTo(x,137);c.quadraticCurveTo(x+panel/2,209,x+panel,137);
   c.lineTo(x+panel,0);c.lineTo(x,0);c.closePath();c.fillStyle=j%2?'#8f283c':'#b0273b';c.fill();c.lineWidth=6;c.strokeStyle='#ffc467';c.stroke();
   c.beginPath();c.moveTo(x,360);c.quadraticCurveTo(x+panel/2,429,x+panel,360);
   c.lineTo(x+panel,512);c.lineTo(x,512);c.closePath();c.fillStyle=j%2?'#164960':'#286376';c.fill();c.stroke();
   for(let k of [-1,0,1]){
     const qx=x+panel*.5,qy=277+k*65,r=k?8:29;
     c.beginPath();
     for(let i=0;i<10;i++){
       const a=i*tau/10,s=i%2?r*.417:r;
       c.lineTo(qx+s*Math.sin(a),qy-1.667*s*Math.cos(a))
     }
     c.closePath();c.fillStyle=j%2?'#ad353e':'#ffdc78';c.fill();
   }
 }
 for(let y of [101,416])for(let k of [-1,1]){c.fillStyle='#ffc468';c.fillRect(0,y+k*4,1024,3)}
 const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
 const geom=new T.BufferGeometry(),pos=[],uv=[],idx=[],cols=[],n=72;
 const profile=[[.581,1.487],[.66,1.767],[.898,2.257],[1.372,2.951],[1.827,3.583],[2.137,4.095],[2.355,4.627],[2.415,5.162],[2.373,5.604],[2.185,6.083],[1.83,6.45],[1.442,6.749],[.98,6.927],[.552,7.047],[.019,7.065]];
 for(let j=0;j<profile.length;j++){
   const [rad,h]=profile[j];
   for(let i=0;i<=n;i++){
     const a=tau*i/n,b=Math.abs(Math.sin(Math.PI*i*12/n)),s=rad*(1+.039*b),k=j*(n+1)+i;
     pos.push(s*Math.sin(a),h,s*Math.cos(a));uv.push(i/n,(h-1.487)/5.578);
     const w=.701+b*.337;cols.push(w,.98*w,.96*w);
     if(j&&i)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
   }
 }
 for(const [key,data,n] of [['position',pos,3],['color',cols,3],['uv',uv,2]])geom.setAttribute(key,new T.Float32BufferAttribute(data,n));
 geom.setIndex(idx);geom.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({map:texture,vertexColors:true,side:T.DoubleSide,emissive:0x5d240c,emissiveMap:texture});
 const balloon=new T.Mesh(geom,mat);parent.add(balloon);balloon.position.y=1.53;
 tube(parent,0,8.593,0,.307,.587,.148,gold,12);tube(parent,0,8.812,0,.038,.041,.397,wood,6);
 star(parent,0,9.109,0,.24,cream);star(parent,0,9.109,0,.236,cream).rotation.y=Math.PI/2;
 tube(parent,0,3.199,0,.709,.622,.189,gold,12)
}
