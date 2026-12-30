import {group,ball,tube,band,block,rod,star,bake} from './town-kit.js';
import * as T from './three.module.min.js';
const red=0xc8383e,cream=0xffefd2,mint=0x1a9793,gold=0xf6bd51,brown=0x65362b,coal=0x222037;
const models=new Map();
function stamp(id,build){
 if(!models.has(id)){
  const g=new T.Group();build(g);bake(g,false);
  g.traverse(m=>{if(m.geometry)m.geometry.userData.shared=true});models.set(id,g)
 }
 return models.get(id).clone()
}
export const prizes=['莓果小火车','薄荷雪人','糖霜小熊','铃兰雪松','极光火箭','云朵热气球','胡桃小鹿','小小灯塔','雪国城堡','金铃旋转木马','月光管风琴','北极星专列'];
export function figurine(index){
 return stamp(index,g=>{
   const c=[red,mint,0xae5932,0x10543d,0x4772b2,red,0xa56136,red,0x5464c2,0xd04954,0x085969,0x264879][index];
   const big=index>=8;
   tube(g,0,.054,0,.423,.465,.107,c,28);
   band(g,0,.09,0,.419,.024,gold);
   if(index===0||index===11){
     block(g,0,.244,0,.813,.153,.366,c);
     tube(g,-.113,.413,0,.158,.158,.476,c,19).rotation.z=Math.PI/2;
     block(g,.23,.471,0,.276,.357,.34,red);
     block(g,.23,.669,0,.38,.06,.452,gold);
     tube(g,-.245,.603,0,.074,.058,.188,brown);
     ball(g,-.245,.746,0,.056,.062,.065,cream);
     for(const d of [-1,1]){
       block(g,.226,.505,d*.175,.139,.148,.026,cream,true);
       for(let i=-1;i<=1;i++){tube(g,.278*i,.212,d*.193,.112,.112,.052,coal,15).rotation.x=Math.PI/2;ball(g,.278*i,.212,d*.226,.05,.048,.031,gold)}
     }
     star(g,0,.397,.17,.108);if(big)star(g,.24,.825,0,.166)
   }else if([1,2,6].includes(index)){
     const hue=index===1?cream:c;
     ball(g,0,.348,0,.25,.257,.222,hue);ball(g,0,.69,0,.237,.218,.226,hue);
     band(g,0,.527,0,.204,.052,index===1?mint:red);
     for(const s of [-1,1]){
       ball(g,s*.09,.705,.203,.024,.03,.026,coal);
       ball(g,s*.211,.339,.113,.083,.108,.117,hue);
       if(index!==1)ball(g,s*.177,.83,0,.088,.09,.085,hue);
       if(index===6){rod(g,[s*.124,.81,0],[s*.22,1.105,0],.025,brown);rod(g,[s*.18,.96,0],[s*.31,1.02,0],.021,brown)}
     }
     if(index===1){tube(g,0,.948,0,.131,.157,.201,coal);tube(g,0,.861,0,.226,.21,.044,mint)}
     else ball(g,0,.628,.192,.127,.11,.084,cream);
     ball(g,0,.655,.273,.059,.047,.053,index===2?brown:red)
   }else if(index===3){
     for(let j=0;j<4;j++){
       tube(g,0,.365+j*.19,0,.044,.43-.076*j,.408,c,19);
       band(g,0,.19+j*.19,0,.402-.076*j,.032,cream)
     }
     star(g,0,1.182,0,.168)
   }else if(index===5){
     block(g,0,.242,0,.264,.246,.263,brown);
     for(const s of [-1,1])rod(g,[s*.125,.34,0],[s*.255,.78,0],.02,gold);
     ball(g,0,.858,0,.381,.44,.38,red);
     for(let j=0;j<4;j++){const o=group(g);o.rotation.y=j*.79;ball(o,0,.86,0,.395,.451,.075,cream)}
     band(g,0,.822,0,.381,.02,gold)
   }else if(index===9){
     for(let i=0;i<5;i++){
       const h=group(g);h.rotation.y=i*1.257;rod(h,[0,.117,.31],[0,.986,.31],.019,gold);
       ball(h,0,.425,.297,.16,.085,.068,cream);ball(h,.11,.536,.293,.081,.113,.06,cream);
       for(let s of [-1,1])rod(h,[.079*s,.415,.296],[.118*s,.289,.293],.023,brown)
     }
     tube(g,0,1.019,0,.032,.487,.377,c,24);band(g,0,.842,0,.477,.036,gold);star(g,0,1.268,0,.134)
   }else if(index===10){
     block(g,0,.301,0,.796,.392,.425,c);
     for(let i=-3;i<=3;i++){
       const h=.828-Math.abs(i)*.192;
       tube(g,i*.103,.487+h*.5,0,.049,.049,h,gold);
       block(g,i*.104,.353,.248,.092,.067,.181,cream)
     }
   }else{
     for(let j=index===8?-1:0;j<=(index===8?1:0);j++){
       const h=group(g,.274*j,0,0),s=j?.648:1;
       h.scale.setScalar(s);tube(h,0,.508,0,.155,.24,.865,cream);
       tube(h,0,.659,0,.188,.206,.169,c);
       tube(h,0,1.085,0,.008,.24,.335,c);band(h,0,.932,0,.203,.032,gold);
       ball(h,0,.66,.201,.077,.075,.035,0xffc04c,true);
       if(index===4)for(const d of [-1,1])ball(h,.239*d,.242,0,.084,.21,.074,red);
       if(big)star(h,0,1.314,0,.123)
     }
   }
 })
}
export function regalia(which){
 return stamp('kit'+which,g=>{
   if(!which)return;
   const tone=[0,0x129695,0x4358bb,0x934cb7,red,0x144355][which];
   band(g,0,.627,0,.406,.056,tone);
   const pin=group(g,0,.62,.464);star(pin,0,0,.005,.082);
   if(which>=2){
     for(const d of [-1,1]){
       ball(g,d*.43,.922,0,.088,.148,.147,tone);
       ball(g,d*.496,.922,0,.037,.101,.099,gold);
       if(which===3)ball(g,d*.36,1.26,0,.119,.12,.118,cream);
       if(which===4){
         rod(g,[d*.352,1.13,0],[d*.521,1.647,0],.038,brown);
         rod(g,[d*.441,1.404,0],[d*.626,1.527,0],.033,brown);
         ball(g,d*.521,1.647,0,.047,.052,.048,gold)
       }
     }
     star(g,0,1.198,.451,.121)
   }
   if(which===5){
     tube(g,0,1.345,0,.334,.303,.098,gold,24);
     for(let i=0;i<8;i++){
       const o=group(g);o.rotation.y=i*.7854;
       tube(o,0,1.456,.308,.01,.113,.233,gold,6);
       ball(o,0,1.584,.307,.041,.042,.041,i%2?red:mint)
     }
   }
 })
}

// Tiny illustrated inventory stamps, with the same palette and silhouettes as the toys.
export function stampArt(id){
 const red='#bf3636',gold='#efa73f',cream='#fff3cf',blue='#11857e',dark='#283943',brown='#ad6336';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>',
 box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+c+'"/>',
 path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>',
 line=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>';
 let art='',accent=red;
 if(id===0||id===11){
   accent=id===0?red:blue;
   art=box(18,32,34,17,accent)+box(27,26,8,9,dark)+box(25,23,12,5,gold)+box(47,20,23,29,accent)+box(44,16,30,6,gold)+box(52,25,12,11,cream)+box(14,45,58,6,dark);
   for(let x of [25,42,60])art+=dot(x,52,7,dark)+dot(x,52,4,gold)+dot(x,52,1,red);
   art+=dot(27,16,4,cream)+dot(20,9,3,'#fff')
 }else if([1,2,6].includes(id)){
   const skin=id===1?'#fff':brown;
   art=dot(45,45,16,skin)+dot(32,46,6,skin)+dot(58,46,6,skin)+dot(45,26,14,skin);
   if(id===1)art+=box(35,5,20,12,dark)+box(30,15,30,4,red);
   else art+=dot(34,17,6,skin)+dot(56,17,6,skin)+dot(45,31,7,cream);
   if(id===6)art+=line('M34 16L30 3M31 10L25 7M56 16L60 3M59 10L65 7','#744427',3);
   art+=dot(39,25,1.9,dark)+dot(51,25,1.9,dark)+dot(45,30,3.4,id===2?dark:red)+box(31,37,28,6,id===2?blue:red)+box(50,41,6,11,id===2?blue:red)
 }else if(id===3){
   art=box(41,47,8,14,brown);
   for(const j of [2,1,0])art+=path('M45 '+(j*11+8)+' l'+(13+5*j)+' 23 h-'+(26+10*j)+'Z',j%2?blue:'#165c4d')+dot(48-j*5,25+j*13,2.5,gold);
   art+=dot(45,9,5,gold)
 }else if(id===5){
   art=line('M34 37L41 57H49L56 37',brown,2)+dot(45,25,21,red)+'<ellipse cx="45" cy="25" rx="10" ry="21" fill="'+cream+'"/>'+box(36,51,18,12,brown)+box(35,51,20,3,gold)
 }else if(id===9){
   art=line('M29 25V55M45 22V55M61 25V55',gold,3)+box(19,53,52,7,red)+path('M45 6 L74 28 H16 Z',red)+path('M45 6L55 28H35Z',cream)+dot(45,6,4,gold);
   for(const x of [28,58])art+=box(x-7,39,16,7,brown)+dot(x+6,37,4,brown)+line('M'+(x-4)+' 43v6M'+(x+4)+' 43v6',brown,2)
 }else if(id===10){
   for(let i=-3;i<=3;i++)art+=box(42+i*7,9+7*Math.abs(i),6,34-7*Math.abs(i),gold);
   art+=box(16,40,58,21,blue);for(let i=0;i<7;i++)art+=box(21+i*7,44,6,11,cream)
 }else{
   if(id===8)for(let x of [22,68])art+=box(x-7,34,14,24,cream)+path('M'+x+' 16l11 20h-22z',red)+dot(x,40,3,gold);
   if(id===4)art+=path('M45 22L21 56L45 49L69 56Z',red);
   art+=box(34,20,22,38,cream)+path('M45 4L60 23H30Z',id===8?blue:red)+box(34,43,22,8,red)+dot(45,32,7,gold)+dot(45,32,4,blue)
 }
 return '<svg viewBox="0 0 90 74" aria-hidden="true">'+dot(45,34,32,'#edcd9344')+'<ellipse cx="45" cy="64" rx="33" ry="5" fill="#6d2a1b24"/>'+box(15,58,60,7,accent)+box(17,57,56,3,gold)+art+'</svg>'
}
