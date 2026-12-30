// Carved wooden emblems. The same moving mechanism sits above each door
// and on the stage inside it. All dimensions are in workshop units.
import {group,block,tube,band,star,rod,tau} from './town-kit.js';
import {drop,cut,disc,beam,curve,gold,white,red,navy,ivory,leaf,pine,sea,ink,wood,toffee,sky,light,pink,plum,blue} from './street-tools.js';
const brass=0xca7322,amber=0xffae49,cream=0xfff2d5,night=0x202139;
export function royal(g,x,y,z,s,c,kind=0){
 const q=group(g,x,y,z);q.scale.setScalar(s);
 for(const [yy,rt,rb,h,col] of [[.09,.36,.37,.16,c],[.191,.29,.355,.07,gold],[.26,.234,.309,.084,c],[.409,.131,.216,.258,c],[.635,.15,.13,.214,c],[.765,.239,.171,.09,c],[.846,.228,.238,.047,gold],[.91,.175,.219,.115,c]])tube(q,0,yy,0,rt,rb,h,col,18);
 if(kind===0){
  tube(q,0,1.058,0,.284,.168,.28,c,16);tube(q,0,1.195,0,.281,.281,.052,gold,18);
  drop(q,0,1.244,0,.165,.146,.165,c);block(q,0,1.484,0,.106,.417,.115,gold);block(q,0,1.513,0,.304,.103,.115,gold)
 }else if(kind===1){
  tube(q,0,1.053,0,.288,.186,.25,c,12);
  for(let i=0;i<6;i++){const t=tau*i/6;block(q,.217*Math.sin(t),1.205,.217*Math.cos(t),.144,.125,.104,c).rotation.y=t}
 }else drop(q,0,1.05,0,.232,.226,.232,c);
 return q
}
export function mascot(parent,i,pivot){
 const g=group(parent),moving=pivot(g),acts=[],extra=(cb)=>acts.push(cb);
 if(i===0){
   for(const [r,z,d,c] of [[.822,0,.28,wood],[.781,.158,.092,gold],[.735,.214,.064,0xf7c984],[.66,.26,.043,red],[.638,.284,.029,ivory]])disc(moving,0,0,z,r,d,c,40);
   // Inset lacquer strokes of 帅, the red general in Xiangqi.
   const stroke=(x,y,u,v,w=.069)=>beam(moving,x,y,u,v,.334,w,.074,0x9b1e1c);
   stroke(-.362,.271,-.362,-.088);
   stroke(-.214,.366,-.216,-.057,.083);stroke(-.216,-.055,-.246,-.196,.084);
   stroke(-.239,-.179,-.361,-.342,.081);
   stroke(.148,.404,.148,-.427,.085);
   stroke(-.058,.196,.378,.196,.077);stroke(-.058,.229,-.058,-.246,.074);
   stroke(.36,.196,.36,-.233,.076);stroke(.36,-.231,.261,-.196,.068);
   for(const d of [-1,1]){
    const post=group(g,d*.87,-.21,.27);
    tube(post,0,0,0,.18,.191,.48,red,12);
    for(const y of [-.24,0,.24])tube(post,0,y,0,.213,.213,.05,gold,12);
    for(let j=0;j<5;j++){let a=j*1.257;rod(post,[.149*Math.cos(a),-.23,.149*Math.sin(a)],[.173*Math.cos(a),-.48,.173*Math.sin(a)],.015,red)}
   }
   extra(t=>moving.rotation.y=Math.sin(t)*.34)
 }else if(i===1){
   royal(moving,0,-.79,.082,1.096,cream);
   for(let d of [-1,1])royal(g,.625*d,-.79,.05,.674,0x385a90,1);
   extra(t=>moving.rotation.y=t*.7)
 }else if(i===2){
   cut(g,[[-1,-.46],[1,-.46],[1,.49],[.81,.486],[.59,.434],[.23,.24],[-.233,.168],[-.588,.355],[-1,.36]],.06,.36,night,.049);
   for(let j=0;j<9;j++){
    const x=(j-4)*.213,flap=pivot(g,x,-.273,.242);
    block(flap,0,0,0,.201,.53,.157,cream);
    if(![2,6,8].includes(j))block(g,x+.108,-.165,.376,.123,.338,.127,ink);
    extra(t=>flap.position.z=.231+.104*Math.max(0,Math.sin(3*t-j*.91)))
   }
   for(const [x,y] of [[-.669,.507],[.418,.4],[.854,.53]]){
    drop(moving,x,y,.21,.167,.113,.089,gold).rotation.z=.316;
    block(moving,x+.129,y+.177,.203,.055,.386,.078,gold)
   }
   beam(moving,.554,.741,.982,.874,.211,.108,.065,gold);extra(t=>moving.position.y=.069*Math.cos(3*t))
 }else if(i===3){
   const shape=[[-.374,-.375],[.375,-.375],[.375,-.12],[.32,-.12],[.238,-.168],[.137,-.08],[.137,.08],[.238,.168],[.32,.12],[.375,.12],[.375,.375],[.124,.375],[.159,.477],[.123,.571],[0,.621],[-.123,.571],[-.159,.477],[-.124,.375],[-.374,.375]];
   for(let j=0;j<4;j++){
    const pad=pivot(g);const q=group(pad,-.392,-.392);pad.rotation.z=j*Math.PI*.5;
    cut(q,shape,.06,.225,[0xef4c3e,sea,gold,0x57aa74][j],.024);
    extra(t=>pad.position.z=.093*Math.sin(t*2+j*1.661))
   }
   g.rotation.z=.199
 }else if(i===4||i===7){
   const rabbit=i===4,c=rabbit?cream:0xc6793b;
   drop(moving,0,.198,.033,.623,.524,.406,c);
   for(let d of [-1,1]){
    for(let n=0;n<2;n++)drop(moving,d*(rabbit?.262:.476),rabbit?.799:.554,n*.108,rabbit?.139-n*.052:.204-n*.071,rabbit?.44-n*.077:.204-n*.063,.126,n?pink:c).rotation.z=-d*(rabbit?.247:.451);
    drop(moving,d*.243,.251,.431,.05,.083,.05,ink);drop(moving,d*.251,.28,.483,.016,.022,.013,white,true);
    drop(moving,d*.36,.124,.385,.076,.045,.026,pink)
   }
   drop(moving,0,.085,.432,.192,.119,.072,ivory);drop(moving,0,.13,.512,.072,.048,.028,wood);
   if(rabbit){
     drop(g,0,-.463,.14,.577,.486,.434,0xff612e,true);
     for(const y of [-.86,-.076])tube(g,0,y,.14,.32,.32,.098,gold,18);
     for(const d of [-1,0,1])curve(g,[[d*.193,-.097,.338],[d*.344,-.477,.58-Math.abs(d)*.074],[d*.185,-.836,.356]],.018,gold);
     star(g,0,-.478,.62,.221,light)
   }else{
     block(g,0,-.451,.168,1.498,.806,.228,cream);for(const d of [-1,1])beam(g,.736*d,-.062,0,-.572,.304,.044,.058,red);
     disc(g,0,-.527,.353,.15,.081,red);star(g,0,-.527,.403,.093,gold)
   }
   for(let d of [-1,1])drop(g,.528*d,-.198,.473,.14,.188,.126,c).rotation.z=.38*d;
   extra(t=>moving.rotation.z=.104*Math.sin(t*1.731))
 }else if(i===5){
   for(const d of [-1,1]){
    const q=group(g);q.scale.x=d;
    for(let j=0;j<5;j++){
      const y=.029*j;
      cut(q,[[.024,-.692],[.304,-.603+y],[.636,-.542+y],[1-j*.031,-.518+y],[1-j*.031,.56+y],[.661,.51+y],[.306,.443+y],[.024,.309]],j*.067,.052,j===0?pine:j%2?gold:cream)
    }
    for(let j=0;j<4;j++)beam(q,.161,.265-j*.17,.716,.392-j*.17,.321,.025,.025,brass)
   }
   const pen=group(moving,.6,.61,.402);pen.rotation.z=-.504;tube(pen,0,0,0,.066,.056,.829,red);
   tube(pen,0,-.468,0,.093,.094,.152,gold);tube(pen,0,-.651,0,.109,.004,.223,ink);
   extra(t=>moving.position.x=.198*Math.sin(t*2))
 }else{
   for(let d of [-1,1])block(g,d*.944,0,0,.128,1.478,.226,wood);
   for(let y of [-.69,.261,.69])block(g,0,y,0,2,.1,.216,brass);
   for(let j=0;j<6;j++){
     const x=(j-2.5)*.272;rod(g,[x,-.663,0],[x,.635,0],.034,gold);
     drop(g,x,.46,0,.125,.098,.127,j%2?red:gold);
     let beads=pivot(g,x,-.52,0);
     for(let k=0;k<3;k++)drop(beads,0,k*.193,0,.128,.093,.129,[0x26ac99,red,cream][j%3]);
     extra(t=>beads.position.y=-.52+.222*Math.max(0,Math.sin(2*t-.89*j)))
   }
 }
 return (t,amp=0)=>{for(const fn of acts)fn(t);g.position.y=amp*.246*Math.abs(Math.sin(t*4));g.rotation.y=amp*.323*Math.sin(t*3)}
}
