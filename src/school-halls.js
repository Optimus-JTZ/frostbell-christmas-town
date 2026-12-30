import {group,block,tube,band,star,rod,tau} from './town-kit.js';
import {drop,cut,disc,beam,curve,gold,white,red,navy,ivory,leaf,pine,sea,ink,wood,toffee,sky,light,pink,plum,blue} from './street-tools.js';
import {joint,placard} from './boutique.js';
import {mascot,royal} from './music-boxes.js';
const presets=[
 [0x82332a,0x0b5545,'copper','jade','lodge',-.234,-.74,'摆好九宫','敲响开局鼓','Cross the river','Beat the drum'],
 [0x203658,0xa33752,'dark','slate','dome',0,-1.96,'白车出城','给王加冕','Move the rook','Crown the king'],
 [0x38235c,0x046762,'aurora','stars','stage',-.841,-.988,'跳舞的音符','森林管风琴','Dancing notes','Play the organ'],
 [0x902f4c,0x274872,'snow','mint','fabric',1.12,-1.429,'转动万花筒','拼出彩虹','Turn the wheel','Make a rainbow'],
 [0x883044,0x9e2922,'copper','deck','house',0,-.508,'放飞花灯','小兔看月亮','Light the lanterns','Moon rabbit'],
 [0x1b564a,0x9c4830,'snow','jade','loft',-1.12,-1.83,'翻开大书','笔尖起舞','Open the book','Flying brushes'],
 [0x183f60,0xce5a2e,'dark','ice','dome',.729,-.537,'拨动算珠','转动行星','Move the beads','Spin the planets'],
 [0x305449,0xa42d29,'snow','deck','lodge',-.391,-1.38,'飞出信封','小熊送信','Send a letter','Post bear']
];
const color=[red,gold,sea,leaf,plum,ivory],dark=0x271b2c,cream=0xffeed3;
function showcase(b,g,i){
 if(i<2){
   const s=i?.245:.212;
   block(g,0,1.428,0,s*8+.21,.09,s*8+.06,gold);
   if(i){
    for(let j=0;j<64;j++)block(g,(j%8-3.5)*s,1.481,((j>>3)-3.5)*s,s,.023,s,(j+(j>>3))%2?navy:ivory);
    for(let d of [-1,1])for(let k=-3;k<=3;k++)royal(g,(k+.5)*s,1.501,d*(k%2?2.5:3.5)*s,.294,d<0?dark:cream,k===0?0:k%2?2:1)
   }else{
    for(let j=-4;j<=4;j++){block(g,s*j,1.489,0,.016,.01,s*8,wood);block(g,0,1.489,s*j,s*8,.01,.016,wood)}
    for(let d of [-1,1])for(let k=-4;k<=4;k++){
      const x=k*s,z=s*(k%2?3:4)*d;tube(g,x,1.52,z,.099,.099,.061,cream,14);tube(g,x,1.567,z,.064,.064,.031,d<0?navy:red,12)
    }
   }
 }else if(i===2){
   block(g,0,1.646,-.312,3.67,.518,1.056,dark);block(g,0,1.942,-.366,3.784,.097,1.184,gold);
   for(let j=0;j<20;j++){
     const x=(j-9.5)*.174;block(g,x,1.479,.488,.168,.123,.739,cream);
     if(![2,6].includes(j%7))block(g,x+.081,1.566,.332,.102,.092,.438,ink)
   }
   const music=group(g,0,2,.021);music.rotation.x=-.236;
   for(let d of [-1,1]){
    block(music,d*.36,.367,0,.71,.841,.068,cream);
    for(let k=0;k<8;k++)block(music,d*.362,.136+.071*k,.045,.607,.012,.017,wood)
   }
 }
}

const sides=[-1,1],scarlet=0x9f182d,walnut=0x54252b,brass=0xd99742,deep=0x162943;
function desk(b,x,z,yaw,w,d,h=1.8){
 const q=b.zone(x,z,yaw,w,d),s=b.s;q.userData.keep=true;s.bench=q;
 s.spot('bench',s.site.title,s.site.en,[x,h,z],[x+Math.sin(yaw)*(d/2+1.24),z+Math.cos(yaw)*(d/2+1.24)],1.5,[q]);
 return q
}
function prop(b,x,z,name,en,tip,width,depth,h,rot=0,notes=[60,64,67,72]){
 const q=b.zone(x,z,rot,width,depth),u=depth/2+1.16;
 const a=b.act(q,name,en,[x,h,z],[x+u*Math.sin(rot),z+u*Math.cos(rot)],tip,notes);
 return [q,a]
}
function spindle(g,x,z,h,r,c){
 tube(g,x,h*.5,z,r*.64,r*.812,h,c,12);
 for(let y of [.08,.209,h-.214,h-.126])tube(g,x,y,z,r,r,.084,gold,12)
}
function lamp(g,x,y,z,r=.45){
 rod(g,[x,y,z],[x,7.19,z],.022,brass);
 ballLantern(g,x,y,z,r)
}
function ballLantern(g,x,y,z,r){
 const q=group(g,x,y,z);q.scale.setScalar(r);
 drop(q,0,0,0,.912,1.128,.913,0xf74722);
 for(let i of sides)tube(q,0,i*.956,0,.592,.592,.135,gold);
 for(let i=-2;i<=2;i++)curve(q,[[i*.224,-.96,.333],[i*.397,0,.957-.195*Math.abs(i)],[i*.224,.96,.333]],.031,light,8,true);
 tube(q,0,-1.415,0,.069,.175,.824,gold)
}
function panel(g,x,y,z,w,h,c){
 block(g,x,y,z,w+.177,h+.165,.131,walnut);block(g,x,y,z+.09,w+.078,h+.094,.062,gold);block(g,x,y,z+.145,w,h,.054,c)
}
function lacquer(b){
 b.frame(b.back,-1.84,.701,.417,5.364,5.474,'snow','circle',gold);
 const alcove=b.zone(3.52,-5.094,0,5.3,1.1);
 for(let k=0;k<3;k++){
   const p=group(alcove,(k-1)*1.69,0,0);p.rotation.y=.18*Math.cos(Math.PI*k);
   panel(p,0,2.856,.136,1.55,4.799,ivory);
   for(let j=0;j<6;j++)block(p,(j-2.5)*.239,2.86,.328,.026,4.762,.046,brass);
   for(let j=0;j<9;j++)block(p,0,.754+j*.529,.332,1.53,.026,.047,wood)
 }
 // Lacquer gate above a moonlit window, with a real hanging lantern chain.
 const gate=b.zone(-1.835,-4.734,0,0,0,false);
 for(let d of sides){
   spineGate(gate,d*3.128);
   for(let j=0;j<4;j++)block(gate,d*3.083,5.083+.177*j,0,.41+.249*j,.131,.781, j%2?gold:pine);
   for(let j=0;j<3;j++)lamp(gate,d*(2.833-.437*j),4.436+j*.369,.525,.258)
 }
 block(gate,0,5.849,0,7.468,.321,.722,scarlet);block(gate,0,6.143,0,7.673,.169,.853,pine);
 b.rug(-1.59,-.567,5.97,4.493,.183);
 const q=desk(b,-1.618,-.679,.198,3.11,2.391,1.71);
 for(let x of sides)for(let z of sides)spindle(q,x*1.092,z*.837,.766,.169,scarlet);
 for(let [h,c] of [[.624,wood],[.736,gold],[.843,scarlet]])block(q,0,h,0,2.92,.117,2.337,c);
 const set=group(q,0,-.493,0);showcase(b,set,0);
 for(let d of sides)drop(q,d*1.869,.16,0,.427,.196,.591,d>0?scarlet:pine);
 const [pot,pour]=prop(b,3.18,.967,'倒一杯桂花茶','Tea for two','茶壶向前倾，茶杯慢慢满起来。',2.313,1.557,1.883,-.683);
 b.part(pot,'Stand',0,0,0,.954);
 const jug=joint(pot,-.264,1.461,.016);drop(jug,0,0,0,.521,.422,.492,sea);
 band(jug,-.5,.069,0,.27,.059,gold,true);
 tube(jug,0,.381,0,.246,.353,.104,ivory);drop(jug,0,.493,0,.1,.104,.1,gold);
 curve(jug,[[.32,.039,0],[.648,.149,0],[.75,.351,0]],.102,sea);
 b.part(pot,'Cup',.718,1.208,.036,.85);
 const tea=joint(pot,.69,1.471,0);tube(tea,0,.36,0,.018,.041,.721,0xffba44,8,true);
 b.time.push(t=>{let f=pour.on(t,3);jug.rotation.z=-.686*f;jug.position.y=1.667+.525*f;tea.scale.y=f;tea.visible=f>.38});
 const [tree,plumAct]=prop(b,4.294,-2.677,'唤醒梅花','Wake the blossoms','冬梅一朵一朵开了。',1.468,1.54,3.32,-.45);
 b.part(tree,'Urn',0,0,0,1.192);const flowers=[];
 curve(tree,[[0,.598,0],[-.16,1.874,0],[.271,2.857,0],[.029,4.837,.041]],.128,wood);
 for(let j=0;j<10;j++){
  const x=(j%2?1:-1)*(1.29+.462*Math.cos(j)),y=2.361+j*.252;
  curve(tree,[[0,y-.81,0],[x*.63,y-.627,0],[x,y,.12]],.057,wood);
  for(let k=0;k<4;k++){
   const f=joint(tree,x*(.678+k*.127),y-.465+k*.188,.184);flowers.push(f);
   for(let l=0;l<5;l++)drop(f,.103*Math.cos(1.257*l),.098*Math.sin(1.257*l),0,.087,.077,.062,j%2?pink:red);
   drop(f,0,0,.063,.049,.049,.049,gold)
  }
 }
 b.time.push(t=>flowers.forEach((f,j)=>f.scale.setScalar(.48+.664*plumAct.on(t-j*.057,4))));
 const [drum,a]=prop(b,-5.75,1.29,'敲响战鼓','Roll the drum','鼓槌轮流敲，咚咚咚！',1.843,1.622,2.126,1.04,[48,60,48,60,55,48]);
 tube(drum,0,.604,0,.388,.74,1.076,walnut);tube(drum,0,1.261,0,.832,.859,.977,scarlet);
 for(let y of [.773,1.73])tube(drum,0,y,0,.882,.882,.087,gold);
 tube(drum,0,1.807,0,.769,.769,.081,ivory);
 for(let d of sides){const m=joint(drum,d*.391,1.77,.607);rod(m,[0,0,0],[0,.607,-.546],.049,wood);drop(m,0,.68,-.606,.135,.135,.135,red);b.time.push(t=>m.rotation.x=-.796*a.on(t,2.515)*(.5+.5*Math.sin(15*t+d)))}
}
function spineGate(g,x){tube(g,x,2.866,0,.163,.23,5.726,scarlet);for(const y of [.3,.5,4.726])tube(g,x,y,0,.249,.244,.163,brass)}
function citadel(b){
 const floor=b.zone();for(let k=0;k<8;k++)for(let j=0;j<8;j++)block(floor,(k-3.5)*1.361,.042,(j-3.5)*1.357-.21,1.355,.068,1.352,(k+j)%2?deep:0xcfc4b4);
 const gate=b.zone(.096,-5.097,0,3.117,1.15);
 for(let d of sides){
   const t=b.zone(d*4.399,-4.929,0,2.51,1.55);
   tube(t,0,2.357,0,1.036,1.241,4.782,0x646d94,12);
   for(let y of [.299,1.633,4.395,4.596])tube(t,0,y,0,1.262,1.266,.144,gold,12);
   for(let k=0;k<10;k++)block(t,1.122*Math.cos(k*.628),4.968,1.122*Math.sin(k*.628),.403,.577,.418,0x9398b1);
   cut(t,[[-.59,4.422],[.59,4.422],[.59,2.894],[0,2.361],[-.59,2.894]],1.23,.079,scarlet);
   star(t,0,3.397,1.289,.424,gold);
   for(let z of [-.55,3.29]){
     const row=b.zone(d*5.78,z,0,1.59,1.572);royal(row,0,0,0,z<0?1.77:1.16,d<0?ivory:navy,z<0?1:2)
   }
 }
 b.frame(b.back,0,.893,.54,4.058,5.492,'dark','arch',gold);
 for(let k=0;k<4;k++)block(gate,0,.167+k*.314,-.337+k*.068,3.01-.312*k,.323,1.849-.31*k,scarlet);
 royal(gate,0,1.255,-.062,2.184,ivory);
 const q=desk(b,2.104,.746,-.512,2.879,2.379);
 tube(q,0,.662,0,.62,1.172,1.256,navy,8);tube(q,0,1.16,0,1.192,.617,.387,gold,8);block(q,0,1.347,0,2.495,.16,2.369,walnut);showcase(b,q,1);
 const [army,a]=prop(b,-2.387,-1.375,'小兵列队','March together','六个小兵排着队向前走。',3.347,2.35,1.377,.603);
 const ranks=[];for(let j=0;j<6;j++){
  const k=joint(army,(j%3-1)*.974,0,Math.floor(j/3)-.526);
  royal(k,0,0,0,.989,j<3?navy:ivory,2);ranks.push(k)
 }
 b.time.push(t=>ranks.forEach((k,j)=>{const f=a.on(t-j*.098);k.position.y=.063+f*.291*Math.abs(Math.sin(6*t-j));k.position.z=Math.floor(j/3)-.526+f*.914}));
 const [rook,move]=prop(b,-2.874,2.243,'白车出城','Ride the rook','车沿直线走，冲过两格！',1.489,1.557,1.977,.5);
 const piece=joint(rook);royal(piece,0,.072,0,1.426,ivory,1);b.time.push(t=>piece.position.x=move.on(t)*2.142);
 const [crown,c]=prop(b,2.579,-2.49,'给王加冕','Crown the king','金冠飞上了国王的头顶。',1.227,1.19,1.783,-.614);
 tube(crown,0,.552,0,.44,.693,1.151,0x3c445e,8);
 const circlet=joint(crown,0,1.414,0);band(circlet,0,0,0,.689,.142,gold);
 for(let j=0;j<9;j++)star(circlet,.683*Math.cos(j*tau/9),.113,.683*Math.sin(j*tau/9),.204,gold);
 b.time.push(t=>{let f=c.on(t,5);circlet.position.set(-.518*f,1.411+f*3.345+Math.sin(f*3.14),-3.56*f);circlet.rotation.y=.317*t})
}

function concert(b){
 const back=b.zone(.227,-4.956,0,11.825,1.56);
 for(let j=0;j<3;j++){tube(back,0,.088+j*.207,1.149,4.231-j*.421,4.278-j*.398,.198,j===1?gold:scarlet,32).scale.z=.484}
 const pipes=[];
 for(let j=-13;j<=13;j++){
   const h=3.97+1.359*Math.cos(j*.517)+.986*Math.sin(.27*j)**2;
   const q=joint(back,j*.37,.39,.12+Math.abs(j)*.058);pipes.push(q);
   tube(q,0,h/2,0,.161,.165,h,j%4?brass:ivory);
   tube(q,0,h,0,.238,.154,.316,gold);tube(q,0,h+.146,0,.197,.197,.045,wood);
   block(q,0,h-.447,.156,.103,.25,.024,ink);
   for(let y of [.64,h-.828])tube(q,0,y,0,.177,.178,.079,walnut)
 }
 for(let d of sides){
  const q=b.zone(5.998*d,-3.684);
  for(let j=0;j<7;j++)drop(q,j*.186*d-.443*d,3.824,0,.26,3.714,.26,j%2?0x811136:0xb52342);
  block(q,0,3.12,.222,1.42,.242,.251,gold)
 }
 for(let i=0;i<15;i++){const f=b.zone();const x=(i-7)*.694;
  block(f,x,.042,2.628,.675,.039,1.416,cream);if(![2,6].includes(i%7))block(f,x+.348,.073,2.286,.391,.055,.757,ink)}
 const q=desk(b,-.762,-1.521,.243,3.816,2.52,2.032);
 for(let i of [-1,1]){spindle(q,i*1.48,.49,1.372,.16,ink);spindle(q,i*.99,-.644,1.361,.159,ink)}
 block(q,0,1.281,0,3.766,.287,1.962,dark);block(q,0,1.269,0,3.82,.072,1.993,brass);
 showcase(b,q,2);const lid=group(q,0,2.362,-.66);lid.rotation.x=.479;
 block(lid,0,0,0,3.794,.116,1.672,ink);block(lid,0,-.07,0,3.72,.042,1.616,gold);
 rod(q,[-1.651,1.786,.055],[-1.651,2.585,-1.082],.05,gold);
 const [box,beat]=prop(b,3.393,-1.422,'拉响管风琴','Play the organ','跟着金管听一段《铃儿响叮当》。',1.564,1.68,2.029,-.495,[64,64,64,64,64,64,64,67,60,62,64]);
 b.part(box,'Stand');const key=joint(box,0,2.006,0);mascot(key,2,joint);
 b.time.push(t=>{const f=beat.on(t,3.2);pipes.forEach((p,i)=>p.scale.y=1+.118*f*Math.cos(8*t-i*.57));key.rotation.z=f*.23*Math.sin(t*7)});
 const [bell,a]=prop(b,-5.171,1.299,'摇一摇风铃','Ring the chimes','听！从低音到高音。',2.26,1.382,2.69,1.067,[60,62,64,65,67,69,71,72]);
 for(let d of sides)spindle(bell,d*1.07,0,3.604,.121,wood);
 block(bell,0,3.584,0,2.409,.125,.182,gold);
 for(let k=0;k<8;k++){let h=2.384-k*.176;
  const ch=joint(bell,(k-3.5)*.24,3.511,0);
  tube(ch,0,-h/2,0,.079,.101,h,k%2?gold:ivory);
  drop(ch,0,-h-.12,0,.098,.146,.096,red);b.time.push(t=>ch.rotation.x=a.on(t-.137*k)*.522*Math.sin(9*t-k))
 }
 const [bear,c]=prop(b,5.073,1.331,'请指挥上台','Meet the maestro','跟着小熊的指挥棒数拍子。',1.817,1.43,2.101,-.91);
 tube(bear,0,.258,0,.933,.985,.513,scarlet,24);const conductor=joint(bear,0,.532,0);b.part(conductor,'Bear',0,0,0,1.663);
 const baton=joint(conductor,.61,1.082,.272);rod(baton,[0,0,0],[.451,.756,.004],.039,ivory);star(baton,.451,.756,.004,.115,light);
 b.time.push(t=>{let f=c.on(t);baton.rotation.z=f*Math.sin(t*7);conductor.rotation.y=f*.43*Math.sin(t*3.511)})
}
function studio(b){
 b.frame(b.back,3.982,1.293,.406,4.57,4.223,'snow','grid');
 const wall=b.zone(-2.563,-5.389,0,6.618,1.042);
 const tiles=[],paint=[0xd44532,0xffb429,0xffe1a5,0x20a49c,0x275b9b,0x97417e];
 panel(wall,0,3.389,.211,6.818,5.339,navy);
 for(let j=0;j<9;j++)for(let k=0;k<7;k++){
   const p=joint(wall,(j-4)*.739,1.162+.746*k,.464);tiles.push(p);
   block(p,0,0,0,.69,.704,.14,paint[(j+2*k)%6]);
   const xx=Math.cos(k*j*.451);if(xx>.5)star(p,0,0,.09,.194,light);else disc(p,0,0,.102,.19,.041,paint[(k+1)%6],10)
 }
 const q=desk(b,1.52,.021,-.565,2.824,1.813,2.365);
 for(let d of sides){rod(q,[d*1.252,0,.739],[d*.471,3.491,0],.087,wood);rod(q,[d*.868,0,-.787],[d*.456,3.156,.09],.091,wood)}
 block(q,0,.93,.385,2.966,.15,.536,wood);const frame=group(q,0,1.946,.334);frame.rotation.x=-.126;
 panel(frame,0,0,0,2.513,1.752,ivory);const logo=group(frame,0,0,.215);const run=mascot(logo,3,joint);b.time.push(t=>run(t));
 const [easel,flip]=prop(b,-3.662,-2.522,'翻转彩砖','Flip the tiles','墙上的彩砖像多米诺一样翻面。',1.94,1.19,1.479,.374);
 b.part(easel,'Chest',0,0,0,.874);for(let i=-2;i<=2;i++)block(easel,.291*i,1.001,.146,.268,.867,.346,paint[i+2]);
 b.time.push(t=>{tiles.forEach((p,i)=>p.rotation.y=tau*Math.min(1,Math.max(0,(flip.age(t)-i*.035)*1.08)))});
 const [wheel,a]=prop(b,4.713,-2.943,'万花筒','Kaleidoscope','转一转，看看哪种颜色最先到顶？',2.956,1.172,2.738,-.671);
 spindle(wheel,0,0,2.336,.276,navy);const dial=joint(wheel,0,2.383,.25);
 for(let j=0;j<16;j++){
   let p=group(dial);p.rotation.z=tau*j/16;
   cut(p,[[0,0],[.241,1.114],[0,1.672],[-.241,1.114]],0,.122,paint[j%6]);star(p,0,1.153,.092,.146,light)
 }
 disc(dial,0,0,.149,.34,.14,navy);band(wheel,0,2.383,.226,1.724,.082,gold,true);
 b.time.push(t=>dial.rotation.z=.119*t+Math.min(Math.max(a.age(t),0),4)*2.49);
 const [pens,p]=prop(b,-4.477,2.082,'彩铅跳跳舞','Jumping pencils','你还记得彩虹的颜色吗？',2.235,1.359,1.737,1.039);
 for(let i=0;i<6;i++){let h=1.35+.157*i;
   const m=joint(pens,.346*(i-2.5),0,0);tube(m,0,h/2,0,.159,.159,h,paint[i],6);tube(m,0,h+.147,0,0,.155,.316,ivory,6);tube(m,0,h+.269,0,0,.072,.133,ink,6);
   b.time.push(t=>m.position.y=.677*p.on(t-i*.131)*Math.abs(Math.sin(5*t-i)))
 }
}
function lanternGarden(b){
 const l=[];b.frame(b.back,1.084,1.486,.294,4.347,4.45,'dark','circle');
 const skyWall=b.zone(1.051,-5.063,0,0,0,false);
 disc(skyWall,0,3.741,.617,1.889,.152,0xffe7a6,48,true);band(skyWall,0,3.741,.697,1.931,.069,gold,true);
 for(let j=0;j<3;j++)drop(skyWall,-1.757+.77*j,2.397,.944,.915,.307+.284*Math.sin(j*2.74),.23,cream);
 const float=b.zone();for(let k=0;k<19;k++){
  const x=5.764*Math.cos(k*.802),z=-3.968+k*.406,y=3.847+1.894*Math.sin(1.221*k)**2;
  let q=joint(float,x,y,z);ballLantern(q,0,0,0,.24+.265*Math.sin(k*3.88)**2);l.push([q,y])
 }
 const q=desk(b,1.134,-2.553,-.229,3.318,2.12,2.261);
 for(let [h,r,c] of [[.177,1.87,pine],[.321,1.69,gold],[.501,1.641,scarlet]])tube(q,0,h,0,r,r,.155,c,32);
 const rabbit=group(q,0,1.923,0);rabbit.scale.setScalar(1.456);const nod=mascot(rabbit,4,joint);b.time.push(t=>nod(t));
 for(let k=0;k<10;k++){
   let x=1.144+1.21*Math.cos(k*.935),z=-1.24+k*.647;
   tube(float,x,.056,z,.45,.451,.047,k%2?gold:ivory,16)
 }
 const [raft,fly]=prop(b,-2.68,.872,'放飞心愿灯','Fly a wish','灯笼沿着小路飞起来了。',1.514,1.58,1.757,.399);
 b.part(raft,'Urn',0,0,0,.965);const up=joint(raft,0,1.461,0);ballLantern(up,0,0,0,.656);
 b.time.push(t=>{up.position.y=1.75+fly.on(t,5)*2.842;l.forEach(([q,y],k)=>q.position.y=y+.094*Math.sin(t*.67+k)+.676*fly.on(t-.086*k))});
 const [tea,a]=prop(b,4.829,.988,'月饼叠叠高','Mooncakes','月饼跳起来排成了一摞！',2.193,1.714,1.728,-.921);
 b.part(tea,'Stand',0,0,0,1.111);
 for(let k=0;k<5;k++){
  let q=joint(tea);tube(q,0,0,0,.429,.424,.191,toffee,16);
  for(let j=0;j<10;j++)tube(q,.373*Math.cos(j*.628),0,.373*Math.sin(j*.628),.094,.097,.192,0xe59739,8);
  star(q,0,.109,0,.271,gold).rotation.x=-1.571;
  b.time.push(t=>{let f=a.on(t-.21*k);q.position.set(Math.sin(k*1.257)*.658*(1-f),1.537+k*.223*f+Math.sin(f*3.14),Math.cos(k*1.257)*.655*(1-f))})
 }
 const [foliage,r]=prop(b,-4.611,-3.647,'竹林里的好朋友','Bamboo friends','捉迷藏的小鹿探出了头。',2.687,2.121,2.594,.658);
 for(let i=0;i<7;i++){
  const q=group(foliage,(i-3)*.351,0,-.61+.409*Math.sin(i));q.rotation.z=(3-i)*.092;
  for(let j=0;j<6;j++){tube(q,0,j*.83+.411,0,.103,.116,.78,leaf,8);tube(q,0,j*.833,0,.136,.14,.069,gold,8);
  if(j>1)drop(q,.227*(i%2?1:-1),j*.844,.219,.087,.522,.093,sea).rotation.z=i%2?-1.083:1.083}
 }
 const fawn=joint(foliage);b.part(fawn,'Fawn',0,0,0,1.113);
 b.time.push(t=>{fawn.position.z=-.388+1.494*r.on(t);fawn.rotation.y=Math.sin(t*2)*.59*r.on(t)})
}

function bookNook(b){
 const shelf=(x,z,yaw,count)=>{
  const g=b.zone(x,z,yaw,count*1.228,1.026);
  for(let j=0;j<6;j++)block(g,0,.347+.933*j,0,count*1.247,.146,.99,wood);
  for(let m=0;m<=count;m++)block(g,(m-count/2)*1.235,2.677,0,.09,5.239,.931,walnut);
  for(let k=0;k<5;k++)for(let j=0;j<count*5;j++){
    const x=(j-count*2.5+.5)*.2467,y=.419+.933*k,h=.687+.091*Math.sin(k*21+j*.65);
    block(g,x,y+h*.5,0,.211,h,.808,color[(j+k*3)%6]);block(g,x,y+.116,.422,.181,.044,.042,gold)
  }
  return g
 };
 shelf(-2.838,-5.214,0,6);shelf(-6.517,-.881,1.57,5);
 const ladder=b.zone(-3.964,-3.621,0,1.303,1.101);ladder.rotation.x=-.245;
 for(let d of sides)block(ladder,d*.601,2.741,0,.12,5.479,.136,gold);
 for(let k=0;k<10;k++)block(ladder,0,.341+k*.511,0,1.231,.093,.138,wood);
 b.frame(b.back,4.189,.93,.367,4.31,4.932,'snow','arch');
 b.rug(-1.821,1.581,4.733,3.231,.36);
 const q=desk(b,-1.736,.893,.649,3.553,1.824,1.861);
 b.part(q,'OakBench');b.part(q,'DeskLamp',-1.284,1.402,-.288,1.111);b.part(q,'BookStack',1.31,1.412,0,.703);
 const book=group(q,0,1.888,0);book.rotation.x=-.586;book.scale.setScalar(.839);const tick=mascot(book,5,joint);b.time.push(t=>tick(t));
 const [pages,read]=prop(b,2.063,-3.328,'书页飞起来','A flying story','纸页离开书，像小鸟一样在房间里飞。',2.143,1.329,2.047,-.393);
 b.part(pages,'BookStack',0,0,0,1.729);
 for(let k=0;k<8;k++){
  const leaf=joint(pages);block(leaf,0,0,0,.444,.677,.032,cream);for(let j=0;j<5;j++)block(leaf,0,.126-j*.071,.031,.312,.017,.014,wood);
  b.time.push(t=>{let r=read.on(t-k*.169,4.762);leaf.position.set(Math.sin(t*1.613+k)*2.45*r,1.311+r*(1.722+k*.321),.292+r*(2.643+1.946*Math.cos(t*1.613+k)));leaf.rotation.set((1-r)*1.571,.54*r*Math.sin(t+k),t*r)})
 }
 const [chair,c]=prop(b,4.891,-.688,'叫醒小猫','Wake the kitten','小猫伸伸懒腰，又趴在了沙发上。',3.128,1.929,1.83,-1.088);
 b.part(chair,'Couch');const cat=joint(chair);b.part(cat,'Purr',0,0,0,.744);
 b.time.push(t=>{cat.position.set(.181,.909+c.on(t)*.446,.137);cat.rotation.y=.624*Math.sin(3*t)*c.on(t)});
 const [pen,p]=prop(b,3.516,2.307,'毛笔写字','Brush strokes','小毛笔向你点头。',1.241,1.256,2.622,-.71);
 b.part(pen,'Urn',0,0,0,1.097);
 for(let i=-2;i<=2;i++){
  const q=joint(pen,.097*i,.59,0);tube(q,0,.93,0,.069,.085,1.848,i%2?red:wood);
  tube(q,0,1.836,0,.115,.12,.236,gold);tube(q,0,2.184,0,.014,.134,.517,i%2?ink:cream);
  b.time.push(t=>q.rotation.z=-.19*i+p.on(t)*.453*Math.sin(4*t+i))
 }
}
function planetarium(b){
 const orbit=b.zone(0,-2.322,0,3.204,2.466);
 tube(orbit,0,.292,0,1.845,1.97,.568,deep,24);tube(orbit,0,.599,0,1.784,1.794,.102,gold,24);
 spindle(orbit,0,0,3.311,.414,deep);drop(orbit,0,3.621,0,1.041,1.041,1.041,0xffc761,true);
 const solar=b.act(orbit,'行星加速','Spin the planets',[0,3.448,-2.32],[0,-.199],'加速公转，看看谁最先绕太阳一圈！',[60,67,72,79,84]);
 for(let j=0;j<4;j++){
  const r=1.451+j*.645,k=group(orbit,0,3.657,0);
  k.rotation.z=(j%2?-1:1)*(.294+j*.077);k.rotation.x=.211*Math.sin(j*3);
  band(k,0,0,0,r,.035,gold);const v=joint(k),t=.182+j*.082;
  drop(v,r,0,0,t,t,t,[leaf,red,blue,ivory][j]);if(j===3)band(v,r,0,0,t*1.612,.064,gold).rotation.x=1;
  let angle=j*1.32,prev=0;b.time.push(u=>{angle+=Math.min(.09,u-prev)*(.654+solar.on(u)*4.67)/(1+.559*j);prev=u;v.rotation.y=angle})
 }
 for(let k=0;k<86;k++)star(orbit,6.14*Math.sin(2.1*k),1.217+5.533*(k/86),-3.112,.037+.043*(k%4),k%2?light:sky);
 const q=desk(b,3.687,.282,-.62,3.151,1.727,1.991);
 b.part(q,'Plinth',0,0,0,1);const beads=group(q,0,2.161,0);beads.scale.setScalar(1.142);let tick=mascot(beads,6,joint);b.time.push(t=>tick(t));
 const [tubeMount,tel]=prop(b,-4.552,-1.393,'望远镜追星','Track a star','看看那颗最亮的星星。',2.436,1.697,3.181,.577);
 for(let j=0;j<3;j++)rod(tubeMount,[0,2.341,0],[1.121*Math.sin(j*2.094),.016,1.083*Math.cos(j*2.094)],.096,wood);
 const scope=joint(tubeMount,0,2.448,0);tube(scope,0,0,0,.531,.255,3.306,sea,20);
 for(let h of [-1.578,-.444,1.352,1.593])tube(scope,0,h,0,.469+h*.08,.464+h*.08,.133,gold,20);
 tube(scope,0,1.712,0,.517,.51,.092,midnightBlue,20);
 b.time.push(t=>{scope.rotation.z=-.796+.331*Math.cos(t*1.53)*tel.on(t);scope.rotation.y=.454+tel.on(t)*.938*Math.sin(t)});
 const [gear,g]=prop(b,-2.89,2.416,'拨动时钟','Tick tock','大齿轮慢慢转，旁边的小齿轮转得更快。',2.545,1.172,1.771,.659);
 for(let j=0;j<3;j++){
  const q=joint(gear,j*.801-.698,.863+(j%2)*1.08,0);b.part(q,'BrassGear',0,0,0,j===1?.793:.569);
  b.time.push(t=>q.rotation.z=(j===1?1:-1.45)*Math.min(4,g.age(t))*.99)
 }
}
const midnightBlue=0x1b3249;
function post(b){
 const slots=b.zone(4.11,-5.183,0,5.643,1.02),letters=[];
 for(let j=0;j<6;j++)for(let k=0;k<5;k++){
   const x=(j-2.5)*.908,y=.687+k*1.067;
   panel(slots,x,y,0,.747,.904,(k+j)%2?pine:scarlet);block(slots,x,y+.157,.188,.547,.092,.033,ink);disc(slots,x,y-.164,.209,.077,.052,gold);
   if((k+j)%4===0){
     const q=joint(slots,x,y+.189,.289);envelope(q,.478);letters.push(q)
   }
 }
 b.frame(b.back,-2.616,1.116,.351,4.906,4.688,'snow','grid');b.flags(b.back,-6.922,6.204,.737,13.38,1.069,[leaf,cream,red],true);
 const q=desk(b,-2.198,-.853,.322,4.712,2.128,2.226);
 for(let x of [-1,0,1]){
   block(q,x*1.527,.758,0,1.547,1.51,1.601,pine);
   panel(q,x*1.533,.758,.796,1.299,1.131,scarlet)
 }
 block(q,0,1.557,0,4.788,.227,1.984,wood);block(q,0,1.434,0,4.81,.08,1.935,gold);
 b.part(q,'DeskLamp',1.894,1.696,-.324,1);b.part(q,'Bear',-.973,1.667,-.165,1.593);
 const mail=group(q,.71,2.001,.475);envelope(mail,1.129);
 b.part(q,'ParcelA',-1.921,1.706,.119,.694);
 const [belt,buzz]=prop(b,3.877,-1.549,'包裹出发','Send a parcel','从分拣台一路送到邮车旁。',1.884,4.671,1.394,-.576);
 block(belt,0,.644,0,1.494,.581,4.493,wood);
 for(let k=-7;k<=7;k++)tube(belt,0,.964,k*.31,.141,.141,1.322,k%2?brass:ivory,10).rotation.z=1.571;
 for(let j=0;j<3;j++){const p=joint(belt);b.part(p,j===1?'ParcelB':'ParcelA',0,0,0,.671);
 b.time.push(t=>p.position.set(0,1.123,(j-1)*1.359+1.144*buzz.on(t,3.95)))}
 const [post,send]=prop(b,2.511,2.272,'寄出圣诞信','Mail a letter','小熊收到了你的来信。',1.719,1.672,2.578,-.584);
 tube(post,0,1.29,0,.714,.754,2.58,scarlet,22);drop(post,0,2.633,0,.787,.361,.787,scarlet);
 for(let y of [.174,2.523])tube(post,0,y,0,.811,.818,.169,gold,22);
 panel(post,0,1.822,.706,.921,.172,ink);placard(post,0,1.18,.772,.97,.45,'POST',pine);
 const flight=joint(post);envelope(flight,1);
 b.time.push(t=>{const f=send.on(t,3.22);flight.position.set(-1.189*(1-f),1.873+Math.sin(f*3.141)*1.41,2.196-f*1.42);flight.rotation.x=-1.33*f;letters.forEach((q,j)=>q.position.z=.283+.463*send.on(t-.137*j)*Math.abs(Math.sin(t*3+j)))});
 const [sleigh,ride]=prop(b,-4.778,2.843,'邮车鸣铃','Ring the sleigh bell','叮铃铃！下一站，白塔棋社。',2.434,1.28,1.732,.901,[76,76,76,76,76,76,76,79,72,74,76]);
 const car=joint(sleigh);block(car,0,.936,0,2.123,.747,1.16,red);b.part(car,'ParcelB',.61,1.339,0,.832);
 for(let d of sides)for(let e of sides)disc(car,d*.739,.483,e*.583,.402,.135,deep,16);
 b.part(car,'Bear',-.433,1.299,0,.931);b.time.push(t=>car.position.x=ride.on(t)*Math.sin(t*2)*.644)
}
function envelope(g,w){
 block(g,0,0,0,w,.621*w,.079,ivory);
 for(let d of sides)beam(g,d*w*.498,w*.306,0,-w*.086,.052,.027,.044,brass);
 disc(g,0,-w*.087,.074,w*.107,.05,red)
}
const plans=[lacquer,citadel,concert,studio,lanternGarden,bookNook,planetarium,post];
export function classroom(b){
 const i=b.i-34,[wall,accent,skybox,floor,style]=presets[i];b.shell(wall,accent,wall,skybox,floor,style);
 plans[i](b);
 const {uni:u,bench}=b.s;
 u.stageKey.value.copy(b.effects[0].at);u.stageKey.value.z+=.758;
 u.pool.value.copy(bench.position);u.pool.value.y=3.219;u.pool.value.z+=1.063;
 u.wash.value.setHex([0xffbd73,0xffdb85,0xff8b55,0xffcba2,0xff8d6a,0xffdfa3,0xffba50,0xffb076][i]);
 u.twilight.value.setHex([0x78dad4,0x92c8ff,0xb390ff,0xffbf93,0xffc198,0x88e2d0,0x6cbafa,0x7ae5cd][i]);
 u.motif.value=[0,3,3,2,3,2,1,0][i];b.time.push(t=>u.cue.value=Math.max(...b.effects.map(a=>a.on(t))));
 b.fire([bench.position.x-1,2.044,bench.position.z-1.923],0xff9241,3.6,2.9)
}
