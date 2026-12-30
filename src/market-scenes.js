import * as T from './three.module.min.js';
import {group,rand,tau,halo,band,block,rod,tube,star,ball} from './town-kit.js';
import {line,joint,placard} from './boutique.js';
// A separate pair of bounce colours for the practical lamps and the moon.
const colours=[
 'ffbb65 86cfff','ff9e98 91d4ff','ffbf6e 808fff','72e7ff 40bfff','ffb68c 6fdad2','a1eeff 5c83ff',
 'ff8a80 53d7d7','ffdf84 57edd2','ffb566 87d58c','ffd559 34e7bc','ff96b6 80e9ff','ffbc75 7c89ff',
 '7ae1fd 859eff','ff9181 6bdac8','ffce66 90a9ff','ff9757 53cdeb','ffbf73 c37afb','ffa552 9fc3ff',
 'fbb455 64d6e1','','fdb67d 50c3fb','ff9044 51c6da','ffc05d 848bff','ffb471 81b6ff','72e4fc 869fff',
 'ffb7af 59ecd0','ffce6a 42ccff','ffab57 4ac1cf','ff9b4f 72b8ff','','ffb65c 76dadc','ffe099 7287ff',
 'ffbd68 5aa7ec','9bcaff b57fff'];
export function dressMarket(b){
 const {i,s}=b;if(!colours[i])return;
 const u=s.uni,[key,sky]=colours[i].split(' ').map(x=>parseInt(x,16));
 u.stageKey.value.copy(b.effects[0].at);u.stageKey.value.y+=.45;u.stageKey.value.z+=1.14;
 u.wash.value.setHex(key);u.twilight.value.setHex(sky);
 u.pool.value.copy(s.bench.position);u.pool.value.y=3.285;u.pool.value.z+=.973;
 u.motif.value=[3,26,30].includes(i)?1:[7,8,25,28].includes(i)?2:[2,5,9,11,12,20,33].includes(i)?3:0;
 b.time.push(t=>{u.cue.value=Math.max(b.effects[0].on(t),b.effects[1].on(t))});
 compose(b,key,sky)
}


function compose(b,key,sky){
 const {i,s,back,left,right,front}=b,base=b.zone(),twin=[-1,1],gilt=0xedaf55,bronze=0xac622d,velvet=0xb9193c,ink=0x12394b,
    butter=0xffecbb,bark=0x602f25,lemon=0xffd383,pine=0x16604e,blue=0x4077b2,rose=0xe2667b,porcelain=0xffeddb,
    ginger=0xb84c23,leaf=0x218258,skyglass=0x81e7fc;
 const pick=(k,x,y,z,r=1,a=0,col=b.paint,g=base)=>{
   const radius={PortAnchor:.61,CrystalSpire:.522,Mooring:.264,ParcelTrolley:.649,LinenBolt:.229}[k];
   if(g===base&&radius&&y<.27)s.circles.push([x,z,.334+radius*(Array.isArray(r)?r[0]:r)]);
   return b.part(g,k,x,y,z,r,a,col)
 };
 const fx=(t,j=0,d=5)=>b.effects[j].on(t,d);
 const glow=(x,y,z,r=2,c=key,p=.4,g=base)=>halo(g,x,y,z,r,c,p);
 const hang=(x,y,z,k,r,off=.98,col,delay=x,loop=0,g=base)=>{
   const f=joint(g,x,6.88,z);
   const d=y-6.88;rod(f,[0,0,0],[0,d+off*r,0],.018,gilt);
   pick(k,0,d,0,r,-.06*x,col,f);
   if(k==='PaperLantern'||k==='IvyLamp')glow(0,d+r*.718,0,r*2.93,0xffae45,.34,f);
   b.time.push(t=>{f.rotation.z=Math.sin(t*1.28+delay)*(.025+fx(t,loop)*.068);f.rotation.y=.162*Math.cos(.55*t+delay)});
   return f
 };
 function chain(g,x,y,z,w,sag,c=lemon,r=.05,n=26){
   const path=[];
   for(let j=0;j<=n;j++){
     const u=j/n-.5;
     const p=[x+w*u,y-sag*(1-4*u*u),z];path.push(p);
     ball(g,...p,r,r*1.19,r,j%2?c:gilt,j%3!==0)
   }
   line(g,path,.021,bronze,5)
 }
 function arch(g,x,y,z,r,span=1.55,h=1,c=gilt){
   const path=[];
   for(let j=0;j<=40;j++){
     const a=(j/20-1)*span,p=[x+Math.sin(a)*r,y+Math.cos(a)*r*h,z];path.push(p);
     if(!(j%2))ball(g,p[0],p[1],z+.077,.056,.064,.056,butter,true);
   }
   line(g,path,.066,c,7)
 }
 function column(g,x,z,h,c=ink){
   if(g===base)s.circles.push([x,z,.589]);
   tube(g,x,h/2,z,.156,.199,h,c,12);
   for(const y of [.21,.581,h-.161,h-.597]){
     tube(g,x,y,z,.241,.249,.184,bronze,14);
     tube(g,x,y+.082,z,.258,.258,.046,gilt,14)
   }
   for(const sign of twin)rod(g,[x+.118*sign,.545,z+.16],[x+.101*sign,h-.5,z+.124],.022,gilt)
 }
 function shelf(g,x,y,z,w=2.63,c=pine){
   block(g,x,y-.101,z,w,.197,.839,c);
   block(g,x,y-.037,z+.388,w+.057,.057,.099,gilt);
   for(const a of twin)block(g,x+w*.389*a,y-.391,z,.14,.716,.155,bark).rotation.x=.73
 }
 function drape(c=velvet,width=6.52,h=5.85,count=3,z=-5.48){
   const w=width*2/count;
   for(let j=0;j<count;j++){
     let x=(j+.5)*w-width;
     for(let n=-12;n<=12;n++){
       const q=n/12,d=.444+.816*(1-q*q);
       tube(base,x+q*w*.5,h+1.05-.5*d,z+.121*Math.cos(n*3.14),w*.024,w*.033,d+.51,c,8)
     }
     chain(base,x,h+.393,z+.148,w,1.087,lemon,.057,22)
   }
   for(let j=0;j<=count;j++)pick('Tassel',-width+w*j,h-1.13,z+.284,.859)
 }
 const paired=(fn)=>{for(const side of twin)fn(side)};
 function plant(g,x,y,z,r,c=pine,blossom=false){
   if(g===base&&y<.1)s.circles.push([x,z,.358+r*.461]);
   const p=group(g,x,y,z);p.scale.setScalar(r);
   pick('Waterford',0,0,0,1,0,[c],p);
   for(let j=0;j<7;j++){
     const a=tau*j/7,h=.26+.331*(j%3);
     const q=ball(p,.349*Math.cos(a),.955+h*.42,.329*Math.sin(a),.173,.567,.144,j%2?pine:leaf);
     q.rotation.set(.725*Math.sin(a),0,-.81*Math.cos(a))
   }
   if(blossom)pick(blossom===2?'Primrose':'Bloom',0,1.285,.25,.514,0,b.paint,p);
 }
 function bunch(x,y,z,n=4,col=rose,k='Bloom',g=base){
   for(let j=0;j<n;j++){
     const u=j-(n-1)*.5,p=x+u*.609,h=y+.134*Math.cos(j*5);
     pick(k,p,h,z+.055*(j%2),.42+.12*(j%2),-.137*u,[col],g).rotation.z=u*.521
   }
 }
 function branches(x,y,z,reach,c=leaf,g=base){
   const path=[];
   for(let j=0;j<=24;j++){
     const u=j/24,k=x+reach*u,m=y-.651*Math.sin(u*Math.PI)+.192*Math.sin(13*u);
     path.push([k,m,z]);ball(g,k,m+.119*(j%2?1:-1),z+.09,.119,.26,.071,j%3?c:pine).rotation.z=j%2?-.73:.56;
     if(!(j%3))ball(g,k,m-.124,z+.149,.069,.074,.072,gilt,true)
   }
   line(g,path,.036,bark)
 }
 function orbit(x,y,z,r,j=0,k=sky){
   const a=joint(base,x,y,z);
   band(a,0,0,0,r,.034,gilt,true,false,54);
   for(let n=0;n<18;n++){
     const q=tau*n/18,large=n%6===0,size=large?.106:.037;
     ball(a,r*Math.sin(q),r*Math.cos(q),0,size,size,size,large?k:lemon,!large)
   }
   b.time.push(t=>a.rotation.z=(j?1:-1)*t*.086+.6*fx(t,j)*Math.sin(t*2));return a
 }
 const backPosts=(x,z,c,h=5.576)=>paired(a=>{column(base,x*a,z,h,c);pick('IvyLamp',x*a,h,z,.64)});
 function steps(x,z,w=2.32,h=.53,c=ink,g=base){
   if(g===base)s.solids.push([x,z,w*.5+.352,.808]);
   block(g,x,h*.52,z,w,h,.893,c);
   for(const y of [.051,h-.04,h+.018])block(g,x,y,z,w+.121,.066,.991,y<h?gilt:bark);
   for(let j=-2;j<=2;j++)ball(g,x+j*w*.172,h*.52,z+.461,.045,.045,.045,lemon,true)
 }
 function wheel(x,y,z,r,spin,j=0){
   const g=joint(base,x,y,z);
   for(const rr of [.4,.91])band(g,0,0,0,r*rr,r*.054,bronze,true,false,32);
   for(let k=0;k<20;k++){
     let d=k*tau/20;
     block(g,Math.sin(d)*r,Math.cos(d)*r,0,r*.139,r*.211,.165,gilt).rotation.z=-d;
     if(k%5===0)rod(g,[0,0,0],[Math.sin(d)*r,Math.cos(d)*r,0],r*.067,gilt)
   }
   ball(g,0,0,0,r*.176,r*.176,.169,gilt);
   let u=x;
   b.time.push((t,c,dt)=>{u+=dt*spin*(.171+fx(t,j)*1.46);g.rotation.z=u})
 }
 function books(x,y,z,n,c=0,g=base){
   for(let k=0;k<n;k++){
     const w=.153+rand(k+z)*.056,h=.462+rand(k+11.3)*.451,p=x+(k-n*.5)*.222;
     block(g,p,y+h*.5,z,w,h,.512,[pine,ink,ginger,velvet,bark,blue][(c+k)%6]);
     for(const m of [.137,.722,.861])block(g,p,y+h*m,z+.259,w,.027,.018,gilt)
   }
 }
 const stools=(x,z,c)=>{steps(x,z,1.794,.365,c);pick('ParcelTrolley',x,.41,z,.863)};
 const fringe=(w,y,z,c=velvet)=>{
   chain(base,0,y,z,w,.667,c,.058,34);
   for(let j=-4;j<=4;j++)pick('Tassel',j*w/9,y-1.414+.666*(j/4.5)**2,z,.642);
 };
 const rails=(x,y,z,n,dx,r=.756)=>{
   for(let j=0;j<=n;j++){
     const a=x+dx*j;
     pick('Mooring',a,y,z,r);
     if(j)chain(base,a-dx*.5,y+r*.764,z,dx,.211,0xffdfa2,.034,9)
   }
 };
 const confit=(x,y,z,h,r,c=rose)=>{
   s.circles.push([x,z,.498]);
   const g=group(base,x,y,z);
   rod(g,[0,0,0],[0,h,0],.052,porcelain);
   for(let j=0;j<12;j++){
     const a=tau*j/12;
     ball(g,r*.762*Math.sin(a),h+r*.762*Math.cos(a),0,.255*r,.329*r,.241*r,j%2?c:butter).rotation.z=-a
   }
   ball(g,0,h,0,r*.6,r*.6,r*.351,c);star(g,0,h,r*.357,r*.416)
 };
 const atlas=(g,x,y,z,h,theme=0)=>{
   const a=group(g,x,y,z);a.scale.setScalar(h);
   for(let j=0;j<14;j++){
     let l=j*2.499,m=.468+.144*j;
     let k=.061+rand(i+j)*.144;
     star(a,Math.cos(l)*m,Math.sin(l)*m,0,k,j%2?lemon:skyglass).rotation.z=j;
   }
 };
 // The shell and all cutaway walls share their local transforms with the trim.
 const flanks=[left,right];
 const cloth=[1,4,13,24].includes(i),food=[6,10,17,23].includes(i),metal=[0,16,18,30,31,32].includes(i);
 for(const [j,g] of flanks.entries()){
   const sign=j?1:-1;
   const x=sign*5.774;
   shelf(g,x,1.578,.465,2.371,b.paint[1]);
   if(cloth)for(let u=-2;u<=2;u++)pick('LinenBolt',x+.426*u,1.582,.504,.79+.083*(u%3),0,[[key,blue,velvet,pine,rose][u+2]],g);
   else if(food)for(let u=-1;u<=1;u++)pick(i===23?'Cauldron':'Parfait',x+.709*u,1.605,.507,.524,0,b.paint,g);
   else if(metal){pick('IvyLamp',x,1.58,.512,.771,0,b.paint,g);for(let k of twin)pick('Mooring',x+k*.801,1.598,.464,.531,0,b.paint,g)}
   else{plant(g,x,1.59,.463,.842,b.paint[0],i%2?1:2);pick('IvyLamp',x+.846*sign,1.59,.51,.54,0,b.paint,g)}
   if(i!==5&&i!==7&&i!==33)chain(g,0,5.988,.639,9.48,.64,key,.063,33)
 }
 switch(i){

 case 0:{ // the miniature joinery sits under a working gantry
   for(const x of [-5.78,.557])column(base,x,-3.271,5.055,bark);
   for(const h of [4.997,5.36])block(base,-2.612,h,-3.27,6.95,.201,.469,h===4.997?bronze:bark);
   chain(base,-2.61,5.166,-2.985,6.46,.567,butter,.064,21);
   for(let j=0;j<3;j++)wheel(2.038+j*1.524,4.04+j%2,-5.361,[1.116,.631,.935][j],j===1?-1:1,1);
   steps(6.124,-4.234,2.28,.719);books(5.341,.792,-4.149,6);pick('IvyLamp',6.812,.772,-4.14,.71);
   break}
 case 1:{
   for(const a of twin)for(let j=0;j<6;j++){
     const x=5.155+j*.404;
     steps(a*x,-4.643,.39,.963,pine);
     pick('LinenBolt',x*a,1.02,-4.64,[.93,1.13+j*.183,.93],0,[[gilt,rose,blue,velvet,leaf,skyglass][j]]);
   }
   fringe(13,6.235,-3.25,rose);
   for(let j=0;j<5;j++)line(base,Array.from({length:17},(_,q)=>[-5+q*.607,5.58-.086*j-1.28*Math.sin(q/15*Math.PI),-5.174]),.058,[rose,gilt,butter,leaf,blue][j]);
   break}
 case 2:{
   hang(-4.12,4.552,-2.951,'MoonSickle',.921);atlas(base,-4.13,4.689,-3.413,1.12);
   drape(0x3c285e,3.92,5.42,2,-4.723);
   stools(6.217,-3.608,ink);pick('IvyLamp',6.121,1.48,-3.61,.55);
   paired(a=>{plant(base,a*6.789,0,-1.827,1.08,ink,true)});
   break}
 case 3:{
   rails(-6.25,.024,-4.02,7,1.78,1.067);
   pick('PortAnchor',-5.72,1.996,-4.163,1.216,.234);
   pick('StarCompass',4.95,3.279,-4.92,1.63,-.272);
   backPosts(6.449,-3.871,ink,4.357);
   for(const a of twin)chain(base,3.24*a,5.144,-3.898,6.427,.986,butter,.057,23);
   band(base,-5.898,1.16,-3.364,.687,.171,porcelain,true);
   for(let j=0;j<4;j++){let a=j*tau*.25;ball(base,-5.898+.687*Math.sin(a),1.16+.687*Math.cos(a),-3.364,.236,.182,.175,velvet).rotation.z=-a}
   break}
 case 4:{
   drape(0x418977,6.439,5.895,4,-4.988);
   for(let k of twin){plant(base,k*6.603,0,-2.25,1.35,porcelain,2);pick('Primrose',k*5.117,4.241,-4.921,.719)}
   steps(6.599,-3.944,2.18,1.386,pine);pick('Waterford',6.23,1.45,-3.925,.773,0,[porcelain]);
   for(const v of [0,1])block(base,6.21,1.797,-3.595,v?.225:.077,v?.073:.249,.029,velvet);
   break}
 case 5:{
   for(const a of twin){
    for(let j=0;j<4;j++)pick('CrystalSpire',a*(2.47+j*1.25),0,-5.31,[1.202,.623+.376*j,1],a*(j*.621));
    for(let j=0;j<5;j++)pick('CrystalSpire',a*(1.218+j*1.383),6.621,-4.43,[.609,.44+.221*Math.sin(j*4.48),.609]).rotation.z=Math.PI;
    glow(a*3.861,1.224,-4.715,3.92,skyglass,.62)
   }
   orbit(.79,2.703,-3.432,2.267);
   arch(base,.79,2.684,-3.456,2.549,1.9,1,skyglass);
   break}
 case 6:{
   paired(a=>{for(let j=0;j<3;j++)confit(a*(5.16+.82*j),0,-4.84+j*.495,2.82+(j%2)*1.369,.76+j*.071,[leaf,rose,lemon][j])});
   for(let j=-4;j<=4;j++)hang(j*1.428,4.957+.311*Math.cos(j*2.64),-4.88,'Truffle',.749,.309,[[blue,rose,leaf,velvet][(j+4)%4]],j,1);
   break}
 case 7:{
   for(const h of [.52,1.482])arch(base,0,h,-5.659,6.261,1.51,.711,leaf);
   paired(a=>{
     branches(0,6.112,-4.85,a*6.736);branches(-6.583*a,5.356,-3.942,a*4.166);
     for(let j=0;j<5;j++)plant(base,a*(2.189+1.17*j),0,-5.105,.85+Math.sin(j)*.388,[pine,ginger][j%2],j%2+1);
     bunch(a*4.52,4.741,-4.371,3,rose,'Primrose')
   });
   break}
 case 8:{
   for(let j=-4;j<=4;j++)pick('LinenBolt',j*1.464,-.262,-5.542,[.354,2.139+1.081*rand(j),.354],0,[bark]);
   for(let a of twin){
     branches(-6.851,4.817+1.197*(a>0),-4.421+.09*a,13.697);
     plant(base,a*6.863,.01,-2,1.422,bark,2);
     hang(5.937*a,3.739,-3.151,'PaperLantern',.752,1.318)
   }
   rails(-6.18,0,-4.23,9,1.373,.672);break}
 case 9:{
   for(let j=-4;j<=4;j++){
     const x=j*1.36;
     hang(x,3.33+Math.cos(j*2.512)*1.194,-4.3+.36*Math.sin(j),'PaperLantern',.742+.224*Math.cos(j*1.7),1.32,undefined,j,1)
   }
   branches(-6.125,5.98,-3.313,12.25);
   for(let j=-3;j<=3;j++){const a=j*1.536;steps(a,-5.033,1.251,.538);pick('IvyLamp',a,.617,-4.899,.449+.253*(j%2!==0))}
   break}
 case 10:{
   for(let j=0;j<6;j++)pick('Parfait',-5.308+j*.937,1.287,-4.876,.54+.165*(j%2));
   shelf(back,-2.946,1.282,1.69,5.887,rose);
   for(let j=0;j<4;j++)hang(2.44+j*1.267,4.17+.748*Math.sin(j),-4.01,'Truffle',.691,.31,[[leaf,lemon,rose,blue][j]]);
   for(let j=0;j<3;j++)confit(5.32+j*.787,0,-4.846,1.098+1.131*j,.638,[rose,leaf,gilt][j]);
   bunch(-2.899,4.537,-3.239,6,rose,'Primrose');break}
 case 11:{
   arch(base,-.91,2.729,-4.82,4.826,1.956,.706);
   arch(base,-.91,2.726,-4.821,5.029,1.907,.721,bronze);
   pick('StarCompass',-5.914,3.624,-4.14,1.366,.283);hang(5.37,4.4,-3.967,'MoonSickle',.91);
   atlas(base,-.895,3.101,-5.17,1.676);
   for(let j=0;j<3;j++){
     steps(-2.195+j*1.65,-5.49,1.654,.48,ink);
     books(-2.79+j*1.65,.533,-5.412,7,j)
   }break}
 case 12:{
   paired(a=>{for(let j=0;j<3;j++)pick('CrystalSpire',a*(3.95+j*1.314),0,-5.871,1.168+.43*Math.sin(j*2.8),a*j);
     hang(a*5.13,4.42,-4.958,'PaperLantern',.724,1.311)});
   for(let j=-2;j<=2;j++)arch(base,j*2.61,4.813,-5.96,1.307,1.58,1,bronze);
   for(let j=-3;j<=3;j++)star(base,j*1.411,4.391+.325*Math.cos(j*3.12),-4.939,.212,skyglass);
   break}
 case 13:{
   for(let k=0;k<2;k++){
     const y=2.437+k*1.385;
     shelf(back,4.931,y,.73,4.397,velvet);
     for(let j=0;j<4;j++)pick('LinenBolt',3.26+1.111*j,y+.456,-5.893,[1.778,.483,1.773],0,[[rose,leaf,gilt,blue][(j+k)%4]]).rotation.z=.31
   }
   fringe(12.14,5.865,-4.071,rose);
   for(let j=0;j<3;j++)pick('SatinBow',-4.719+j*2.208,4.443+.576*(j%2),-4.336,.791);
   break}
 case 14:{
   drape(velvet,6.811,5.977,5);
   backPosts(6.323,-4.64,pine);
   arch(base,3.948,1.84,-4.781,2.36,1.61,1.046);
   pick('Lyre',4.161,2.231,-4.603,.949);
   for(const a of twin){plant(base,a*6.518,0,-2.257,1.334,pine,true);pick('Bloom',a*6.31,3.744,-4.385,.776)}
   break}
 case 15:{
   for(let j=0;j<6;j++)hang(-5.592+2.23*j,4.17+.573*Math.sin(j*5.18),-4.72,'PaperLantern',.742,1.32,undefined,j,1);
   for(let j=0;j<3;j++)line(base,Array.from({length:30},(_,n)=>[-6.81+n*.47,3.406+.151*j+1.371*Math.sin(.201*n+j*.723),-5.319]),.045,[rose,gilt,skyglass][j]);
   paired(a=>plant(base,a*6.811,.01,-3.836,1.376,pine,2));
   break}
 case 16:{
   drape(0x88133b,6.83,5.91,3,-4.392);paired(a=>{pick('Lyre',a*5.799,3.279,-4.121,1.037);hang(a*6.678,2.98,-3.641,'Tassel',1.593)});
   for(let j=0;j<3;j++)wheel(4.506+j*.854,1.171+(j%2)*.97,-4.866,.693,j===1?-1:1);
   arch(base,1.473,2.188,-3.762,2.611,1.688,1.066);break}

 case 17:{
   for(const a of twin){
     for(let j=0;j<3;j++)confit(a*(4.88+j*.846),0,-4.213+j*.183,2.472+j*.91,.628+j*.077,[rose,pine,gilt][j]);
     hang(a*5.473,4.782,-3.64,'Truffle',.882,.35,[rose]);
     for(let j=0;j<4;j++)pick('Bloom',a*(j*1.27+1.142),5.996-.384*j,-4.811,.42)
   }break}
 case 18:{
   backPosts(5.728,-4.251,ink,5.276);
   for(const y of [4.851,5.456])block(base,0,y,-4.247,11.563,.123,.206,bronze);
   for(let j=-7;j<=7;j++)block(base,j*.746,5.128,-4.25,.133,.913,.196,ink).rotation.z=j%2?.88:-.88;
   for(const a of twin){
     arch(base,a*2.868,2.317,-4.151,2.861,1.67,.862);
     wheel(a*5.661,3.012,-3.997,.666,a,1);
     hang(3.784*a,3.31,-4.117,'IvyLamp',.593,1.55)
   }
   stools(-6.517,-1.071,ink);break}
 case 20:{
   for(const a of twin){
     for(let j=0;j<3;j++)hang(a*(2.62+j*1.688),4.337+.677*Math.cos(j*4),-3.214,'Plume',.729+.233*rand(j+5));
     pick('StarCompass',5.928*a,2.758,-5.409,1.453,-a*.359);
     stools(a*6.531,-3.761,ink)
   }
   for(let j=0;j<8;j++)for(let a of twin)block(base,1.73*a,.018,3.791-j*1.124,.054,.015,.493,gilt);
   break}
 case 21:{
   for(const a of twin)for(let j=0;j<3;j++){
     let x=a*(5.13+j*.939);
     steps(x,-4.917,.92,.55+j*.431,bark);pick(j===2?'Cauldron':'Waterford',x,.617+j*.428,-4.912,[.817,.91+j*.18,.807],0,[[leaf,skyglass,ginger][j]])
   }
   for(let j=0;j<3;j++)hang(1.53+j*1.973,4.94-.236*(j%2),-3.847,'PaperLantern',.763,1.33);
   arch(base,3.354,2.615,-4.931,2.779,1.76,1.04,bronze);
   break}
 case 22:{
   for(const a of twin){
     column(base,a*2.848,-4.85,5.756,bark);
     for(let j=0;j<3;j++){shelf(back,4.844*a,2.378+j*1.158,1.332,3.265,bark);books(4.844*a-1.322,2.38+j*1.158,-5.226,14,j+1)}
     pick('Plume',a*2.872,3.716,-4.607,.849).rotation.z=-a*.43;
     hang(a*3.481,3.612,-2.4,'IvyLamp',.851,1.556)
   }
   arch(base,0,3.31,-4.784,2.827);chain(base,0,5.971,-3.633,6.924,.941);
   break}
 case 23:{
   for(let j=0;j<2;j++){
     const y=2.136+j*1.219;shelf(back,4.904,y,1.192,4.81,bark);
     for(let m=0;m<5;m++)pick(m%2?'Cauldron':'Parfait',3.042+.925*m,y,-5.415,.655+.083*rand(j+m))
   }
   plant(base,6.78,.01,-1.238,1.442,pine,true);
   for(let j=0;j<4;j++)hang(-4.31+2.897*j,4.013+.518*(j%2),-2.806,'IvyLamp',.727,1.59);
   bunch(-3.673,4.946,-4.724,3);
   for(let j=0;j<3;j++)pick('Parfait',-5.046+j*.85,1.331,-2.431,.58);
   break}
 case 24:{
   drape(pine,6.592,5.913,4,-5.503);
   for(let j=0;j<5;j++){
     pick('LinenBolt',2.095+j*.974,.055,-4.071,[1.77,1.034+.356*Math.sin(j),1.77],0,[[blue,leaf,rose,ink,gilt][j]]);
     pick('Tassel',2.1+j*.972,3.311+.46*Math.sin(j*2.72),-4.239,.949)
   }
   for(const a of twin)pick('CrystalSpire',a*6.625,0,-2.723,1.217);
   break}
 case 25:{
   for(const a of twin){
     for(let j=0;j<4;j++)plant(base,a*(3.609+1.03*j),0,-4.214+Math.cos(j*2.19),1.025+rand(j+6)*.391,ginger,1+j%2);
     branches(a*6.72,5.677,-3.334,-a*6.682);
     bunch(a*4.196,4.917,-3.331,4,rose,a>0?'Bloom':'Primrose')
   }
   for(let j=0;j<3;j++)arch(base,2.71+j*1.64,4.316,-5.18,.819,1.62,1.169);
   break}
 case 26:{
   paired(a=>{
     rails(a>0?2.4:-6.48,.018,-3.575,3,1.36);
     hang(6.303*a,3.648,-3.541,'IvyLamp',.87,1.55);
     chain(base,a*3.253,5.881,-4.963,6.5,1.326)
   });
   pick('PortAnchor',6.174,.139,-2.894,1.485,-.39);pick('StarCompass',1.941,3.233,-4.113,1.41);
   pick('ParcelTrolley',-6.144,.067,-2.469,1.156,.379);
   break}
 case 27:{
   for(let j=0;j<4;j++)wheel(-5.68+1.501*j,3.139+1.366*(j%2),-4.976,j%2?.767:1.287,j%2?-1:1);
   for(const a of twin)hang(4.813*a,3.617,-3.414,'Plume',1.557,1.067);
   chain(base,.18,5.419,-4.738,12.1,.869,rose);
   stools(6.419,-1.923,velvet);stools(-5.813,-2.988,pine);
   break}
 case 28:{
   for(const a of twin){
     for(let j=0;j<4;j++){
       const x=a*(3.627+1.133*j);
       const h=4.94+1.124*rand(92+j);
       tube(base,x,h*.5,-5.781,.11,.253,h,bark,9);
       for(let k=1;k<=4;k++){
        tube(base,x,h*k/4,-5.778,0,2.3-.417*k,2.23,pine,9);
        tube(base,x,h*k/4+.159,-5.775,0,1.91-.354*k,1.958,porcelain,9)
       }
     }
     branches(a*6.016,5.915,-3.653,-6.261*a);
     hang(a*4.55,3.469,-2.972,'IvyLamp',.956,1.57)
   }
   hang(1.377,4.562,-4.131,'MoonSickle',.882);break}
 case 30:{
   for(let j=0;j<4;j++)wheel(1.375+1.512*j,3.846+.973*(j%2),-4.713,j%2?.711:1.053,j%2?1:-1);
   backPosts(6.269,-3.762,bark);
   for(let a of twin){
     rails(a>0?3.357:-6.236,.032,-3.977,3,.963);
     plant(base,a*6.492,.024,-1.704,1.282,bark,2)
   }
   chain(base,-2.573,5.537,-3.86,6.79,.647);
   break}
 case 31:{
   for(let a of twin){
     pick('Lyre',a*5.459,2.149,-4.737,1.432);
     for(let j=0;j<3;j++)wheel(a*(2.41+1.421*j),4.944-.9*(j%2),-5.716,j%2?.677:1.094,a*(j%2?-1:1),a<0?0:2);
     for(let j=0;j<4;j++)hang(a*(1.501+1.687*j),4.037+.772*(j%2),-3.177,'Tassel',1.122,1,undefined,j,a<0?0:2)
   }
   arch(base,0,3.322,-3.839,2.691);break}
 case 32:{
   for(let a of twin){
     column(base,6.539*a,-2.487,5.866,pine);
     stools(6.245*a,-2.102,ink);
     pick('ParcelTrolley',5.491*a,.044,-1.136,.867,a*.556);
     chain(base,a*3.198,5.573,-2.944,6.299,.686);
     hang(a*4.523,3.528,-2.187,'IvyLamp',.814,1.57,undefined,a,1)
   }
   arch(base,0,1.139,-5.372,5.997,1.63,.812,bronze);break}
 case 33:{
   orbit(3.741,3.172,-4.436,2.396,1).rotation.x=.173;
   orbit(3.741,3.172,-4.436,2.14,1,lemon).rotation.x=-.59;
   for(let j=0;j<3;j++)arch(base,0,.246,-5.171+j*1.364,6.881-j*.07,1.46,.889+.046*j,j===1?ink:gilt);
   pick('StarCompass',-4.578,3.062,-4.858,1.261,.128);
   hang(-.236,4.455,-3.445,'MoonSickle',.97);
   atlas(base,0,3.476,-5.12,2.093);
   for(let a of twin){pick('CrystalSpire',a*6.011,.08,-4.45,1.272);glow(6*a,.957,-3.99,2.766,skyglass,.537)}
   break}
 }
}
