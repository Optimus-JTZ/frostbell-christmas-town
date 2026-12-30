import {group,ball,block,band,tube,tau,rand,star,rod} from './town-kit.js';
import {gold,toffee,white,sugar,red,wine,navy,leaf,ivory,pine,ink,sky,part,drop,beam,disc} from './street-tools.js';
import {tablet} from './snow-distance.js';
const badge=[
 'Mooring','LinenBolt','MoonSickle','PortAnchor','Primrose','CrystalSpire','Truffle','Bloom','Primrose','IvyLamp',
 'Parfait','StarCompass','MoonSickle','Tassel','Lyre','PaperLantern','Lyre','Truffle','ParcelTrolley','BrassWheel',
 'Plume','Waterford','Plume','Cauldron','LinenBolt','Primrose','PortAnchor','Plume','Bloom','Parfait'];
const pair=[-1,1];
function cord(g,x,y,z,w,d,n,c=leaf){
 let prev;
 for(let j=0;j<=n;j++){
   const u=j/n-.5,p=[x+w*u,y-d*(1-4*u*u),z+.044*Math.cos(6*u)];
   if(prev)rod(g,prev,p,.042,c,5);
   drop(g,p[0],p[1],p[2]+.017,.123,.071,.075,j%3?c:pine).rotation.z=u*.9;
   if(j%2===0)drop(g,p[0],p[1]-.062,p[2]+.072,.05,.055,.051,j%4?red:sugar,j%4===0);
   prev=p
 }
}
function snowcap(g,x,y,z,w){
 for(let j=0;j<6;j++)drop(g,x+w*(j/5-.5),y+.025*rand(j),z,w*.162,.087*rand(j+4)+.048,.119,white)
}
function pot(g,x,z,c,i){
 tube(g,x,.265,z,.234,.162,.435,c,10);
 for(const h of [.108,.41])tube(g,x,h,z,h<.2?.185:.248,h<.2?.18:.25,.051,gold,10);
 for(let n=0;n<3;n++){
   const d=.29-n*.053;
   tube(g,x,.61+n*.162,z,.051,d,.477,pine,8);
   tube(g,x,.676+n*.162,z,.025,d*.813,.396,white,8);
   drop(g,x+(n%2?.106:-.079),.568+n*.149,z+d*.68,.041,.044,.039,n===1?red:sugar,n!==1)
 }
 drop(g,x,1.155,z,.068,.077,.07,sugar,true);
}
function applique(g,x,y,z,k,c){
 const shape=badge[k],flat=['MoonSickle','StarCompass','Truffle','Bloom','Primrose','BrassWheel'].includes(shape);
 let r=({'Tassel':.69,'PortAnchor':.388,'Plume':.481,'Lyre':.464,'CrystalSpire':.327,'Truffle':.447,'ParcelTrolley':.388,'Mooring':.574,'Waterford':.631,'Cauldron':.49,'BrassWheel':.61,'PaperLantern':.447})[shape]||(flat?.319:.408);
 part(g,['BrassWheel'].includes(shape)?shape:'Lite'+shape,x,y-(flat?0:r*.716),z,r,0,[c,ivory,gold])
}
export function storefront(g,i,scheme,near){
 const [wall,frame,accent,f]=scheme;
 const spun=[1,4,6,7,10,13,15,17,24,25,29].includes(i);
 const ship=i===3||i===26,work=[0,18,19,21,27].includes(i);
 const x0=i===27?-.829:i===21?.871:i===8?.838:i===0?-.851:0;
 const tip=spun?ivory:gold;
 // Distant shops retain their cornices, individual window divisions and illuminated gables.
 if(!near){
   for(let s of pair){
     block(g,1.952*s,1.293,0,.065,1.09,.096,frame);
     block(g,1.949*s,1.261,0,.071,.083,2.118,frame);
     block(g,1.774*s,1.181,1.636,.157,1.912,.122,frame);
     block(g,1.769*s,2.231,1.713,.222,.324,.204,sugar,true);
     for(let j=0;j<5;j++)drop(g,s*(.15+j*.367),2.079+.015*j*j,1.997,.039,.047,.041,sugar,true)
   }
   block(g,0,2.756,1.843,3.105,.088,.141,tip);
   return
 }
 // Five profiles of shop window, illuminated fanlights, carved pilasters, flower boxes.
 for(const s of pair){
   const x=1.901*s;
   block(g,x,1.198,1.721,.139,2.43,.131,frame);
   for(const y of [.149,.601,1.83,2.143])block(g,x,y,1.746,.177,.086,.182,tip);
   for(let j=0;j<5;j++){
     const p=1.338*s+j*.139*s;
     block(g,p,.279,2.018,.119,.29,.107,j%2?accent:frame);
   }
   const j=group(g,x,1.709,1.553);
   part(j,'LitePorchBracket',0,0,0,.494);
   const wing=group(g,x,1.107,-.038);wing.rotation.y=tau*.25*s;
   for(const u of pair){
     block(wing,u*1.126,.147,.067,.562,1.371,.094,frame);
     block(wing,u*1.126,.148,.137,.433,1.184,.082,0xffba65,true);
     for(let h of [-.17,.266,.578])block(wing,u*1.126,h,.181,.469,.056,.051,frame);
     block(wing,u*1.125,.154,.184,.043,1.185,.045,frame);
   }
   block(wing,0,-.513,.17,3.291,.11,.352,frame);
   snowcap(wing,0,-.439,.304,2.694);
   cord(wing,0,1.033,.393,2.977,.158,12);
   for(let j=0;j<4;j++)drop(wing,j*.655-.99,1.26,.039,.44,.113,.221,white);
   if(s===(i%2?1:-1))applique(wing,0,.282,.424,i,accent);
   else star(wing,0,.354,.39,.137,gold);
   if(s!==(i%2?1:-1)||!x0){
     if(ship)part(g,'LiteMooring',1.689*s,.035,2.195,.653);
     else if(work)part(g,'LiteIvyLamp',1.69*s,.054,2.133,.521);
     else if([5,12,24].includes(i))part(g,'LiteCrystalSpire',1.658*s,.024,2.143,.426);
     else pot(g,1.681*s,2.124,accent,i)
   }
   // An arched, illuminated gable board above each display.
   const f0=group(g,s*1.538,2.816,1.821);
   if(spun)part(f0,'LitePrimrose',0,.018,.161,.165);
   else {
     for(let q of pair)beam(f0,0,.17,.143*q,0,.102,.039,.061,tip);
     disc(f0,0,.006,.153,.092,.06,accent,9);
     disc(f0,0,.006,.203,.049,.045,sugar,9,true)
   }
   for(let j=0;j<3;j++)block(g,s*(1.282+j*.047),2.176+j*.251,2.097,.046,.111,.045,gold);
 }
 for(const t of pair){
   block(g,x0+.523*t,1.089,1.865,.039,1.57,.049,tip);
   for(let j=0;j<5;j++)drop(g,x0+t*.517,.45+j*.31,1.919,.028,.035,.026,sugar,j%2===0)
 }
 for(let j=0;j<7;j++)block(g,x0+.14*(j-3),.137,2.137,.061,.013,.147,j%2?tip:frame);
 // Gilt border and hand-strung evergreen swag above the lettered fascia.

 cord(g,0,2.998,2.044,2.784,.136,17);
 for(let j=-3;j<=3;j++)drop(g,.364*j,2.84+.014*j*j,2.084,.264,.082,.122,white);
 const ornament=group(g,0,2.984,2.167);
 applique(ornament,0,0,0,i,accent);
 ornament.scale.setScalar(.503);
 // Boxing on the back wall for the walk from the perimeter train.
 for(let s of pair){
   block(g,s*1.284,1.191,-1.603,.97,1.351,.145,frame);
   block(g,s*1.284,1.192,-1.697,.81,1.205,.091,sugar,true);
   block(g,s*1.284,1.192,-1.757,.063,1.221,.05,frame);
   block(g,s*1.284,1.327,-1.76,.876,.073,.041,frame);
   block(g,s*1.284,.571,-1.798,1.094,.11,.273,accent);
   block(g,s*1.284,.648,-1.817,1.112,.059,.244,white)
 }
}

export function landmarksAfterDark(home,mill,bell,station,scope){
 for(const s of pair){
   cord(station,1.842*s,2.498,1.936,1.91,.396,12);
   part(station,'LiteIvyLamp',s*2.317,.707,1.988,.637);
   part(station,'LiteParcelTrolley',s*1.169,.096,1.989,.639,-s*.319);
   cord(bell,.772*s,2.096,1.299,1.009,.209,6);
   part(bell,'LiteLyre',s*1.004,1.797,1.34,.322);
   part(bell,'LiteTassel',s*.822,2.673,1.216,.652);
   for(let k=0;k<3;k++)part(mill,'LiteMooring',s*(.666+k*.296),0,1.391,.363);
   part(mill,'LiteIvyLamp',s*.826,.468,1.281,.4);
   cord(mill,.651*s,2.649,1.005,1.313,.235,7);
   part(scope,'LiteCrystalSpire',s*1.103,.17,.964,.433);
   cord(scope,.81*s,1.611,1.191,.881,.241,6);
   pot(home,s*1.569,1.884,wine,1);
   part(home,'LiteBloom',s*1.102,2.432,2.053,.301);
   cord(home,1.348*s,2.832,1.905,1.439,.322,10);
 }
 part(bell,'LiteStarCompass',0,3.918,1.204,.344);
 part(scope,'LiteMoonSickle',-.654,3.634,.861,.454);
}
export function streetLamp(g,x,z,id){
 const q=group(g,x,0,z);
 const trim=id%4===0?navy:id%4===1?wine:id%4===2?pine:0x743151;
 for(const a of [.144,.33]){
   tube(q,0,a,0,.214,.243,.142,trim,8);
   tube(q,0,a+.072,0,.234,.234,.044,gold,8)
 }
 for(let j=0;j<7;j++){
   const a=j*tau/7;
   drop(q,.269*Math.cos(a),.119,.269*Math.sin(a),.183,.131,.165,white)
 }
 q.rotation.y=Math.atan2(-x,-z);
 // Enamel, five-point lamp finials and a stitched swallow-tail pennant.
 const s=id%2?1:-1;
 rod(q,[0,2.259,.024],[.763*s,2.259,.024],.038,gold);
 drop(q,.778*s,2.259,.024,.062,.066,.062,sugar,true);
 block(q,.439*s,1.866,.027,.42,.714,.043,trim);
 for(let a of pair){
   block(q,.439*s+.174*a,1.873,.027,.016,.717,.049,gold);
   block(q,.439*s+.111*a,1.543,.027,.236,.123,.04,trim).rotation.z=-a*.39
 }
 for(let a of pair){
   if(id%4===0)star(q,.439*s,1.876,a*.051+.027,.129,gold);
   else if(id%4===1){
     disc(q,.439*s,1.891,a*.051+.025,.128,.027,ivory,12);
     disc(q,.478*s,1.934,a*.084+.024,.106,.027,trim,12)
   }else if(id%4===2){
     for(let j=0;j<3;j++)block(q,.439*s,1.862,a*.051+.024,.26,.019,.016,ivory,true).rotation.z=j*tau/6
   }else for(let j=0;j<2;j++)block(q,.44*s,1.854+j*.113,a*.049+.024,.135,.135,.011,gold).rotation.z=.785;
 }
}
