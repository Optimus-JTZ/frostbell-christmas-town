import {group,ball,band,block,rod,tube,star,bake} from './town-kit.js';
const fir=0x0e5755,berry=0xd32329,white=0xfff3dc,brass=0xffbf48,ink=0x2e1931,wood=0x784029;
export function sleigh(g){
 const all=group(g),coach=group(all,-1.93,0,0);
 for(const side of [-1,1]){
   const h=group(coach,0,0,side*.491);
   rod(h,[-1.23,-.412,0],[1.23,-.412,0],.051,brass);
   const arc=band(h,1.187,-.1,0,.31,.049,brass,true);arc.scale.x=.85;
   for(const x of [-.814,.674])rod(h,[x,-.429,0],[x,.04,0],.048,brass);
   ball(h,-.068,.214,0,1.192,.288,.089,berry);
   ball(h,-.829,.429,0,.282,.374,.105,berry);
   rod(h,[-1,.468,0],[.992,.394,0],.046,brass);
   for(let j=-2;j<=2;j++)star(h,j*.354,.203,.076*side,.096)
 }
 block(coach,0,.165,0,2.105,.249,1.056,berry);
 ball(coach,-.72,.824,0,.534,.603,.464,fir);band(coach,-.68,1.355,0,.131,.046,brass);
 for(let j=0;j<3;j++){
   const h=group(coach,-.619+j*.147,1.558-j*.08,.152*(j-1));
   h.rotation.z=.39-j*.54;block(h,0,0,0,.288,.31,.29,[berry,brass,0x42becd][j]);
   block(h,0,0,0,.07,.32,.302,white)
 }
 makeSanta(group(coach,.317,.51,.037),coach);
 const deer=[];
 for(const side of [-1,1]){
   const a=group(all,1.624+.15*side,0,.734*side);deer.push(a);
   ball(a,0,.267,0,.817,.393,.368,0xb46131);ball(a,-.746,.443,0,.153,.081,.09,white);
   rod(a,[.42,.31,0],[.789,.961,0],.236,0xb56133);
   ball(a,.824,1.013,0,.379,.353,.331,0xc4773d);
   ball(a,1.12,.941,0,.298,.209,.241,0xffdda3);ball(a,1.379,.991,0,.125,.12,.134,berry,true);
   const collar=band(a,.62,.675,0,.254,.061,berry);collar.rotation.z=-.43;
   ball(a,.862,.548,0,.105,.102,.105,brass,true);
   for(const d of [-1,1]){
     ball(a,.968,1.094,d*.288,.052,.067,.043,ink);
     ball(a,.563,1.136,d*.306,.162,.084,.1,0xb46131);
     for(let k=0;k<3;k++){
       rod(a,[.722-.106*k,1.2+.197*k,d*(.145+k*.067)],[.616-.106*k,1.397+.197*k,d*(.212+k*.067)],.043,wood);
       if(k)rod(a,[.65-.106*k,1.312+.197*k,d*(.187+k*.067)],[.796-.106*k,1.432+.197*k,d*(.222+k*.067)],.038,wood)
     }
     for(const e of [-1,1]){
       const dx=.183*d;
       rod(a,[.414*e,.162,d*.21],[.674*e+dx,-.174,d*.232],.09,0xa15524);
       rod(a,[.674*e+dx,-.174,d*.232],[.923*e+dx,-.322,d*.241],.067,wood);
       ball(a,.945*e+dx,-.331,d*.24,.111,.079,.09,ink)
     }
   }
   bake(a,false)
 }
 bake(coach,false);all.visible=false;
 return (t,span,live)=>{
   const u=live?(t-5.89)/6.28:((t+2)%42)/19;
   all.visible=u>0&&u<1;if(!all.visible)return;
   const sc=live?Math.min(1.29,span/7.41):1.39;
   all.scale.setScalar(sc);
   all.position.set((u*2-1)*(live?span+3.77:56),live?7.79+1.361*Math.sin(u*4.16)-3.72*Math.max(0,u-.448):12.5+2.54*Math.sin(t*.65),live?15.09+.77*Math.sin(u*5.88):1.8+9.4*Math.sin(4.58*u));
   all.rotation.set(.017,-.14,.084*Math.cos(4*u),'YXZ');
   deer.forEach((a,i)=>{a.position.y=Math.sin(t*6.6+i*2.36)*.104;a.rotation.z=.138*Math.sin(t*6.6+i*2.36)})
 }
}

export function makeSanta(h,coach){

 ball(h,0,.34,0,.55,.586,.461,berry);band(h,0,.193,0,.452,.058,ink);
 ball(h,.035,.959,0,.415,.428,.404,0xffc28e);
 for(const side of [-1,1]){
   ball(h,.259+side*.111,.992,.293-side*.103,.049,.052,.049,ink);
   ball(h,.283+side*.168,.892,.201-side*.148,.081,.062,.071,0xff8373);
   rod(h,[0,.64,side*.28],[.51,.57,side*.496],.129,berry);
   ball(h,.52,.572,side*.49,.139,.137,.14,fir);
   if(coach)rod(coach,[.827,1.11,side*.469],[4.6,.684,.68*side],.015,brass);
   ball(h,.31+side*.106,.807,.312-side*.112,.158,.086,.13,white)
 }
 for(let j=0;j<9;j++){const a=j*2.4;ball(h,.218+.22*Math.cos(a),.691+.12*Math.cos(2*a),.206+.203*Math.sin(a),.183,.23,.168,white)}
 ball(h,.319,.936,.31,.091,.078,.086,0xf69770);
 tube(h,-.062,1.427,0,.032,.456,.641,berry,22).rotation.z=.32;
 band(h,.005,1.192,0,.396,.096,white);
 ball(h,-.269,1.705,0,.145,.143,.14,white);
}
