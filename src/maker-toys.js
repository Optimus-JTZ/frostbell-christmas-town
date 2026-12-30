import {boilerTrim,coachTrim,sugar,linkage} from './atelier-finish.js';
import {T,group,bead,box,oval,mesh,drum,ring,cord,star,halo,canvasSheet,stamp,mark,paint,tone,css,palette,critter,pine,ribbon,face,teal,wine,wood,coal,cacao,milk,brass,honey,v,tau,rand,bake} from './maker-kit.js';
const chalk=[0xfff6d8,0xf85966,0x4aded3,0xfac04c,0x9954dc];
export const icing=chalk.map(css);
const shade=0x253046;
// A knitted stitch is only several pixels wide. Smooth curved low-poly loops
// are merged into one scarf instead of 336 full-size ellipsoids.
const stitch=new T.SphereGeometry(1,8,5);
stitch.userData.shared=true;
function wheel(g,x,y,z,r){
  const w=group(g,x,y,z);
  drum(w,0,0,0,r,r,.161,coal,'z');drum(w,0,0,.009,r*.842,r*.842,.173,wine,'z');
  for(const k of [-1,1]){
    ring(w,0,0,k*.102,r*.86,.023,honey);
    for(let j=0;j<5;j++)box(w,0,0,k*.105,.028,r*1.61,.029,brass,undefined,false).rotation.z=j*Math.PI/5;
    bead(w,0,0,k*.11,r*.245,honey,'metal');bead(w,.37*r,.1*r,k*.143,.038,milk)
  }
  bake(w,false);return w
}
function railway(g,d,kind,moves,engineOnly=false){
  const stage=d.ready?8:d.p,c=palette[d.c],b=kind==='train',extra=engineOnly?0:b?stage>=5?1:0:kind==='coach'?Math.min(3,stage):0;
  const root=group(g),wheels=[],spin=group(root),loco=group(spin,0,0,0);
  const frame=(q,long,X,r)=>{
    box(q,0,.44,0,long,.189,1.06,wine);box(q,0,.573,0,long-.08,.082,1.01,milk);
    for(const sign of [-1,1]){
      box(q,sign*(long/2-.04),.429,0,.104,.211,1.14,coal);
      for(const end of [-1,1]){
        drum(q,sign*(long/2+.09),.47,end*.36,.081,.081,.19,honey,'x','metal')
      }
    }
    if(!engineOnly&&(!b||stage>=1||q!==loco))for(const s of [-1,1])for(const end of [-1,1]){
      wheels.push(wheel(root,X+s*(long*.5-.472),r,.515*end,r));
    }
  };
  frame(loco,3.32,0,.36);
  // Give just the incoming component a pivot. Once it settles it travels with the train.
  let joint=null;
  const part=(index,parent=loco)=>b&&!engineOnly&&d.p===index?(joint=group(parent)):parent;
  if(!b||stage>=2){
    const shell=part(2);boilerTrim(shell,c);
    drum(shell,-.443,1.088,0,.46,.46,1.982,c,'x');
    drum(shell,-1.391,1.088,0,.468,.468,.415,shade,'x');
    drum(shell,-1.626,1.088,0,.376,.376,.093,honey,'x','metal');
    for(const x of [-1.21,-.825,-.021,.344])drum(shell,x,1.088,0,.482,.482,.052,honey,'x','metal');
    for(const s of [-1,1]){
      box(shell,-.51,.718,s*.477,1.875,.054,.057,brass);star(shell,-.396,1.123,.456*s,.164).rotation.y=s<0?Math.PI:0
    }
    drum(shell,-1.56,1.49,0,.16,.16,.32,brass,'x');bead(shell,-1.734,1.499,0,.111,0xffefba,'lamp');
    halo(shell,-1.771,1.493,0,.98,0xffc062,.86);
    drum(shell,-.245,1.581,0,.147,.17,.283,brass);bead(shell,-.245,1.709,0,.151,honey,'metal')
  }
  if(!b||stage>=3){
    const cab=part(3);coachTrim(cab,c);
    box(cab,1,.918,0,1.174,.67,1.019,c);
    for(const sign of [-1,1]){
      box(cab,1,1.505,sign*.398,1.035,.647,.072,0xffcb69,'lamp');
      for(let j=0;j<3;j++)box(cab,.482+j*.518,1.521,sign*.465,.086,.789,.116,c);
      for(const h of [1.215,1.819])box(cab,1,h,sign*.458,1.102,.058,.152,brass);
      box(cab,1,.919,sign*.513,.708,.276,.019,brass)
    }
    mark(cab,1,.918,.535,.662,.225,'2026','#fff6d5','#812029');
    mark(cab,1,.918,-.535,.662,.225,'2026','#fff6d5','#812029').rotation.y=Math.PI;
    box(cab,1,1.91,0,1.363,.139,1.281,teal);box(cab,1,1.981,0,1.39,.061,1.289,honey);
    box(cab,1,2.039,0,1.245,.115,1.16,teal)
  }
  if(!b||stage>=4){
    const stack=part(4);
    drum(stack,-1.067,1.75,0,.135,.165,.533,coal);drum(stack,-1.067,2.064,0,.254,.133,.238,coal);
    drum(stack,-1.067,2.177,0,.264,.264,.084,honey,'y','metal');
    drum(stack,-1.067,2.227,0,.192,.192,.049,coal);
    if(!engineOnly)for(let i=0;i<8;i++){
      const p=halo(root,0,0,0,.178,0xfff3db);p.material.blending=T.NormalBlending;p.userData.fx=true;
      moves.push((t,run)=>{const u=(t*1.1+i/8)%1;p.visible=run;p.position.set(-1.09+.53*u,2.21+u*.791,.03*Math.sin(t+i));p.scale.setScalar(.342+.412*u);p.material.opacity=.626*(1-u)**1.16})
    }
  }
  for(let j=0;j<extra;j++){
    const x=3.03+j*2.31,car=group(part(5,spin),x,0,0),tint=b?teal:palette[d.a[j]??j];
    frame(car,1.985,x,.306);coachTrim(car,tint,true);
    box(car,0,.868,0,1.92,.506,1.027,tint);box(car,0,1.37,0,1.75,.528,.875,0xffd881,'lamp');
    for(const s of [-1,1]){
      box(car,0,1.09,s*.512,1.945,.072,.036,honey);
      for(let j=0;j<4;j++)box(car,-.868+j*.577,1.36,s*.463,.081,.593,.098,tint)
    }
    box(car,0,1.683,0,2.08,.171,1.18,tint);box(car,0,1.762,0,2.037,.091,1.154,milk);
    mark(car,0,.844,.529,1.347,.204,b?'FROSTBELL':['NORTH','SNOW','HOME'][j]);
    const start=j===0?1.651:x-1.338;box(spin,(start+x-.975)*.5,.433,0,x-.975-start,.091,.148,brass)
  }
  if(joint)bake(joint,false);
  bake(spin,false);
  const hubs=wheels.map(w=>w.position.clone()),crank=!engineOnly&&b&&d.p>0?linkage(root):null;
  moves.push((t,run,u=1)=>{
    const a=t*5.1,f=(1-u)**3,bounce=Math.sin(u*Math.PI*2)*(1-u);
    const side=2.18*f+.126*bounce;
    if(joint){
      joint.position.set(d.p===5?side:d.p===2?-f*.72:d.p===3?f*.509:0,d.p===5?f*.17:f*1.187+bounce*.139,0);
      joint.rotation.z=d.p===5?0:.061*bounce
    }
    wheels.forEach((w,j)=>{
      w.position.copy(hubs[j]);w.rotation.z=run?a:0;
      if(!engineOnly&&b&&d.p===1){w.position.z+=Math.sign(w.position.z)*f*.988;w.rotation.z=f*2.71}
      if(joint&&d.p===5&&j>=4)w.position.add(joint.position)
    });
    crank?.(run?a:d.p===1?f*2.71:0,d.p===1?f*.988:0);
    spin.position.y=run?.019*Math.sin(a*2):0
  })
}
export function gingerShape(){
  const s=new T.Shape();s.moveTo(0,1.358);
  s.bezierCurveTo(.628,1.358,.785,.686,.44,.361);
  s.lineTo(.934,.558);s.bezierCurveTo(1.322,.665,1.461,.158,1.145,-.014);
  s.lineTo(.603,-.266);s.lineTo(.967,-.932);
  s.bezierCurveTo(1.148,-1.354,.568,-1.576,.326,-1.241);
  s.lineTo(0,-.747);s.lineTo(-.326,-1.241);
  s.bezierCurveTo(-.568,-1.576,-1.148,-1.354,-.967,-.932);
  s.lineTo(-.603,-.266);s.lineTo(-1.145,-.014);
  s.bezierCurveTo(-1.461,.158,-1.322,.665,-.934,.558);
  s.lineTo(-.44,.361);s.bezierCurveTo(-.785,.686,-.628,1.358,0,1.358);
  return s
}
function gingerPath(c){
  c.beginPath();gingerShape().getPoints(28).forEach((p,i)=>c[i?'lineTo':'moveTo'](p.x,-p.y));c.closePath()
}
export function redraw(sheet,d,kind){
  const c=sheet.userData.ctx,R=720;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,R,R);
  c.save();c.translate(360,360);c.scale(240,240);c.lineJoin=c.lineCap='round';
  const ginger=kind==='cookie',flake=kind==='flake',wing=kind==='wing';
  if(ginger){
    gingerPath(c);c.clip();
    for(const [w,shade] of [[.169,'#60220d26'],[.091,'#55210f40'],[.044,'#54210e61']]){
      gingerPath(c);c.lineWidth=w;c.strokeStyle=shade;c.stroke()
    }
    for(let i=0;i<1788;i++){c.fillStyle=i%2?'#66320e79':'#fae2ae77';c.beginPath();c.arc(rand(i)*3-1.5,rand(3*i+4)*3-1.5,rand(i+4)*.011,0,tau);c.fill()}
    if(d.p>=4||d.ready){
      const line=(pts,w,color)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.stroke()};
      const white='#fff3d7';
      for(const s of [-1,1]){
        const x=s*.219;
        c.fillStyle='#54261e';c.beginPath();c.arc(x,-.872,.079,0,tau);c.fill();
        c.fillStyle=white;c.beginPath();c.arc(x-.018,-.892,.022,0,tau);c.fill();
        c.fillStyle='#f98d80';c.beginPath();c.ellipse(s*.382,-.693,.087,.052,0,0,tau);c.fill();
        for(const [x0,y0,len,theta] of [[.973,-.206,.57,.47],[.606,1.024,.64,-1.08]]){
          const arr=[];for(let i=0;i<=25;i++){const x=.061*Math.sin(i*.593),y=(i/25-.5)*len;arr.push([s*(x0+x*Math.cos(theta)-y*Math.sin(theta)),y0+x*Math.sin(theta)+y*Math.cos(theta)])}line(arr,.054,white)
        }
      }
      c.strokeStyle=white;c.lineWidth=.051;c.beginPath();c.arc(0,-.768,.213,.15*Math.PI,.85*Math.PI);c.stroke();
      for(let j=0;j<3;j++){
        c.fillStyle=[css(palette[d.c]),'#ffbe35','#209768'][j];c.beginPath();c.arc(0,-.067+j*.282,.103,0,tau);c.fill();
        c.fillStyle='#ffffffdf';c.beginPath();c.arc(-.028,-.089+j*.282,.024,0,tau);c.fill()
      }
    }
  }else if(flake){
    c.beginPath();c.arc(0,0,1.27,0,tau);c.clip();
    c.strokeStyle='#a5e8fb8f';c.lineWidth=.019;
    for(let j=0;j<6;j++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-1.25);c.stroke()}
  }else if(wing){
    c.beginPath();
    for(const s of [-1,1])for(const k of [1,-1]){
      c.moveTo(s*.629,k*.502);
      c.ellipse(s*(k<0?.716:.574),k*.413,k<0?.622:.521,k<0?.513:.484,-s*.52,0,tau)
    }
    c.clip()
  }
  for(const path of d.ink){
    for(let n=0;n<(flake?6:wing?2:1);n++){
      c.save();if(flake)c.rotate(tau*n/6);if(wing&&n)c.scale(-1,1);
      const color=icing[path[0]],p=path[1];c.lineWidth=flake?.044:.061;
      c.shadowColor='#491c1963';c.shadowOffsetY=3;c.shadowBlur=3;c.strokeStyle=c.fillStyle=color;
      c.beginPath();if(p.length<6){
        c.arc(p[0],p[1],flake?.048:.089,0,tau);c.fill();c.fillStyle='#fff8d5a6';c.beginPath();c.arc(p[0]-.021,p[1]-.027,.02,0,tau);c.fill()
      }else{for(let j=0;j<p.length;j+=2)c[j===0?'moveTo':'lineTo'](p[j],p[j+1]);c.stroke()}
      c.restore()
    }
  }
  c.restore();sheet.material.map.needsUpdate=true
}
function bakery(g,d,moves){
  if(d.p===0&&!d.ready){
    drum(g,0,.636,0,1.34,.74,1.204,palette[d.c]);ring(g,0,1.228,0,1.345,.078,milk,true,'wood');
    drum(g,0,.111,0,.76,.72,.14,honey);ring(g,0,.314,0,.879,.046,honey,true);
    star(g,0,.74,1.028,.236);
    for(let j=0;j<d.a.length;j++){
      const what=d.a[j],n=[0xfff6db,0xffcf4d,0xb8783d][what],a=j/3*tau;
      oval(g,Math.cos(a)*.38,1.242,Math.sin(a)*.379,.6,.24,.65,n)
    }
    const spoon=group(g,.21,1.336,0);drum(spoon,0,.47,0,.062,.051,1.33,wood);oval(spoon,0,-.047,0,.169,.252,.081,wood);
    moves.push(t=>{spoon.rotation.z=-.56+.117*Math.cos(t*4);spoon.position.x=.227*Math.sin(t*4)});
  }else if(d.p===1&&!d.ready){
    oval(g,0,.346,0,1.528+d.a.length*.132,.638-d.a.length*.117,1.011+d.a.length*.124,0xdd9947);
    const roller=group(g,0,1.165-.166*d.a.length,0);
    drum(roller,0,0,0,.258,.258,2.93,0xffce86,'x');drum(roller,0,0,0,.12,.12,3.91,wine,'x');
    for(const s of [-1,1])drum(roller,s*1.39,0,0,.274,.274,.081,brass,'x');
    moves.push(t=>{roller.position.z=.61*Math.sin(t*3.08);roller.rotation.x=t*2.4})
  }else if(d.p===2&&!d.ready){
    oval(g,0,1.39,0,1.65,1.61,.159,0xe8ab55);
    cord(g,gingerShape().getPoints(12).map(p=>[p.x,p.y+1.39,.194]),.046,0xffe2a7,true,105);
  }else{
    const body=new T.ExtrudeGeometry(gingerShape(),{depth:.164,bevelThickness:.066,bevelSize:.058,bevelSegments:5,curveSegments:28});
    mesh(g,body,d.p===3&&!d.ready?0xf5bf69:0xbf672a,0,1.456,0);
    if(d.p>=4||d.ready){sugar(g,palette[d.c]);ribbon(g,0,1.677,.272,.337,palette[d.c])}
  }
}
function house(g,d,c,edible){
  const n=d.ready?4:d.p;
  box(g,0,.118,0,2.9,.235,1.88,wood);
  if(n>0){
    box(g,0,.862,0,2.35,1.383,1.456,edible?0xc16b2e:c);
    for(const s of [-1,1]){
      box(g,.733*s,.96,.752,.466,.679,.084,milk);
      box(g,.733*s,.96,.806,.349,.573,.047,0xffbf56,'lamp');
      box(g,.733*s,.96,.835,.045,.576,.041,milk);box(g,.733*s,.96,.837,.388,.054,.041,milk)
    }
    box(g,0,.697,.752,.519,1.01,.132,edible?c:wood);bead(g,.161,.63,.83,.055,honey);
    if(edible)for(let j=0;j<9;j++)bead(g,Math.cos(Math.PI*j/8)*.279,1.126+Math.sin(Math.PI*j/8)*.29,.841,.066,milk);
  }
  if(n>1){
    stamp(g,[[-1.16,1.49],[0,2.45],[1.16,1.49]],-.7,1.403,edible?0xc16b2e:c);
    ring(g,0,1.784,.75,.18,.059,teal);bead(g,0,1.921,.811,.077,wine)
  }
  if(n>2||edible){
    for(const s of [-1,1]){
      const r=group(g,.684*s,1.949,0);r.rotation.z=-s*.716;
      box(r,0,0,0,1.914,.195,1.835,edible?c:wine);
      box(r,0,.12,0,1.934,.124,1.822,milk);
      for(let j=0;j<8;j++){
        bead(r,j*.223-.781,.11,.921,.133,milk);
        if(j<d.a.length*2)bead(r,j*.223-.781,.23,.901,.107,palette[d.a[Math.floor(j/2)]??d.c])
      }
    }
    box(g,.74,2.222,-.241,.362,.812,.41,wood);box(g,.74,2.627,-.241,.457,.141,.49,milk);
    star(g,0,2.561,.896,.184)
  }
}
function ornament(g,room,d,moves){
  const k=room.kind,c=palette[d.c],b=palette[(d.c+1)%6],n=d.ready?9:d.p;
  const turn=(q,rate=2.4,axis='z')=>moves.push((t,play)=>q.rotation[axis]=t*(play?rate:.446));
  if(k==='train'||k==='coach'||k==='tram')railway(g,d,k,moves);
  else if(k==='cookie')bakery(g,d,moves);
  else if(k==='house'||k==='cottage')house(g,d,c,k==='cottage');
  else if(['fox','cat','bear','bird'].includes(k)){
    const q=critter(g,k,0,0,0,1.33,c);
    for(let i=0;i<(k==='bear'?Math.min(3,n):0);i++)bead(q,0,.286+.137*i,.445,.054,palette[i]);
    if(k==='cat'){
      oval(g,0,.111,0,1.305,.226,.793,c);
      for(let j=0;j<3;j++)star(g,.915+j*.235,1.66+j*.345,0,.179-j*.023)
    }
    moves.push((t,play)=>{q.rotation.z=.072*Math.sin(t*2);q.position.y=(k==='cat'?.087:0)+(play?.187:.018)*Math.abs(Math.sin(t*3.2))})
  }else if(k==='scarf'){
    const p=group(g);p.rotation.z=.273;
    const colors=d.a.length?d.a:[d.c];
    for(let i=0;i<42;i++){
      const row=Math.floor(i/7),base=palette[colors[row]]||0x5e615f;
      for(let j=0;j<8;j++){
        const x=(j-3.5)*.129,y=1.36-i*.063;
        const knot=mesh(p,stitch,i%2?tone(base,.81):base,x,y,.075*Math.sin(y*2));
        knot.scale.set(.079,.063,.133);knot.rotation.z=j%2?.411:-.411
      }
    }
    for(const s of [-1,1])for(let j=0;j<7;j++)box(p,.146*(j-3),1.49*s,0,.086,.344,.106,c).rotation.z=(j-3)*.033;
    bake(p,false)
  }else if(k==='boat'){
    stamp(g,[[-1.78,.644],[-1.242,0],[1.21,0],[1.772,.644]],-.49,.98,c,.047);
    box(g,0,.634,0,3.66,.154,1.051,milk);for(let j=-2;j<=2;j++)ring(g,.48*j,.283,.548,.106,.037,honey);
    if(n>0)drum(g,0,1.677,0,.057,.064,2.066,wood);
    if(n>1)stamp(g,[[-.116,.888],[-1.36,.882],[-.116,2.445]],-.034,.059,milk);
    if(n>2){stamp(g,[[.116,.863],[1.471,.866],[.117,2.198]],-.031,.046,b);star(g,.525,1.326,.074,.19)}
    if(n>3)stamp(g,[[0,2.77],[.72,2.608],[0,2.459]],-.041,.061,wine);
    moves.push((t,p)=>{g.rotation.z=(p?.17:.043)*Math.sin(t*2)})
  }else if(k==='flake'||k==='chart'||k==='card'){
    if(k==='flake'){
      drum(g,0,1.35,0,1.35,1.35,.139,0x326684,'z');ring(g,0,1.35,.021,1.36,.081,honey);
      ring(g,0,2.87,0,.148,.046,honey);bead(g,0,1.35,.114,.1,0xb4faff,'lamp')
    }else{
      box(g,0,1.03,0,3.38,2.15,.191,brass);
      box(g,0,1.03,.117,3.274,2.052,.087,k==='chart'?0x193557:milk);
      if(k==='chart'){
        const pts=[[-1.251,1.65],[-.808,1.605],[-.48,1.196],[-.10,1.08],[.451,.486],[1.03,.68],[.804,1.303],[-.10,1.08]];
        for(let j=0;j<pts.length;j++){
          const [x,y]=pts[j];star(g,x,y,.226,j===0?.155:.109);
          if(j>0&&j<=n)cord(g,[[...pts[j-1],.184],[x,y,.184]],.022,milk,false,5)
        }
      }else{
        mark(g,-.297,1.621,.19,2.375,.307,'Merry Christmas','#af4331');
        for(let j=0;j<d.a.length;j++){
          const i=d.a[j];if(i===1)pine(g,j*.689-1.05,.375,.269,.714,teal);
          else if(i===0)star(g,j*.69-1.049,.8,.269,.323,c);
          else if(i===2)ribbon(g,j*.691-1.05,.793,.335,.33,wine);
          else critter(g,'pip',j*.691-1.05,.34,.308,.449,c)
        }
        box(g,1.278,1.551,.205,.386,.474,.026,c);star(g,1.278,1.552,.247,.127)
      }
    }
  }else if(k==='cane'){
    const pts=[];for(let j=0;j<29;j++){const a=Math.PI*j/28;pts.push([-.663*Math.cos(a),2.116+.674*Math.sin(a),0])}
    pts.unshift([-.663,0,0],[-.663,1.676,0]);pts.push([.665,1.852,0]);
    const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p)));
    mesh(g,new T.TubeGeometry(curve,96,.192,23,false),milk);
    for(let j=0;j<19;j++){
      const t=(j+.5)/19,pt=curve.getPointAt(t);
      const stripe=drum(g,...pt.toArray(),.194,.194,.117,c);
      stripe.quaternion.setFromUnitVectors(v(0,1,0),curve.getTangentAt(t));stripe.rotateZ(.137)
    }
    ribbon(g,-.624,1.637,.164,.735,teal);g.rotation.z=-.173
  }else if(k==='fir'){
    drum(g,0,.302,0,.622,.414,.61,c);ring(g,0,.542,0,.605,.078,honey,true);
    star(g,0,.31,.529,.193);pine(g,0,.57,0,.117+Math.min(4,n)*.448,teal)
  }else if(k==='lamp'||k==='beacon'){
    const tall=k==='beacon';
    if(tall){
      for(let j=0;j<6;j++)drum(g,0,.164+j*.3,0,.67-(j+1)*.06,.67-j*.06,.311,j%2?c:milk);
      for(let j=0;j<2;j++)bead(g,0,.421+j*.81,.563-j*.16,.099,coal)
    }
    const p=group(g,0,tall?1.83:0,0);p.scale.setScalar(tall?.672:1);
    for(const h of [.111,1.71])drum(p,0,h,0,.929,.929,.172,c,'y','wood',8);
    for(let j=0;j<6;j++)drum(p,Math.sin(j*tau/6)*.752,.873,Math.cos(j*tau/6)*.752,.047,.047,1.65,brass);
    drum(p,0,2.049,0,.177,1.032,.577,c,'y','wood',8);ring(p,0,2.564,0,.228,.048,brass);
    drum(p,0,.538,0,.266,.277,.76,milk);oval(p,0,1.124,0,.132,.26,.149,0xffc048,'lamp');
    const glow=halo(p,0,1.156,.041,2.578,0xffbc45);moves.push(t=>glow.material.opacity=.74+.207*Math.sin(t*7.4));
    star(p,0,1.885,.762,.162)
  }else if(k==='cone'){
    drum(g,0,.722,0,.655,.078,1.374,0xe6a348);
    for(let j=0;j<6;j++)ring(g,0,.382+.188*j,0,.227+.081*j,.024,0xf3c079,true,'wood');
    for(const [i,q] of d.a.entries())oval(g,(i===1?.14:0),1.44+i*.452,0,.709-i*.076,.546,.623,palette[q]);
    if(n>=3){bead(g,0,2.924,0,.164,wine);cord(g,[[0,2.932,0],[.016,3.113,0],[.149,3.206,0]],.032,teal)}
  }else if(k==='globe'){
    drum(g,0,.206,0,1.041,1.177,.385,c);ring(g,0,.324,0,1.092,.061,honey,true);mark(g,0,.185,1.157,1.059,.191,'SNOWFALL');
    oval(g,0,.556,0,.951,.294,.873,milk);
    bead(g,0,1.412,0,1.391,0xd1f2ff,'glass');pine(g,-.438,.671,-.12,1.292);
    critter(g,'pip',.31,.763,0,.662,c);
    for(let j=0;j<45;j++){
      const s=bead(g,rand(j)*1.76-.88,1+rand(j+2),rand(j+9)*1.32-.65,.023+rand(j+7)*.029,milk,'lamp');
      moves.push((t,play)=>s.position.y=.737+((rand(j*3)+t*(play?.74:.21))%1)*1.533)
    }
  }else if(k==='parcel'){
    box(g,0,.918,0,2.254,1.759,1.964,n?c:wood);
    box(g,0,1.743,0,2.307,.356,2.028,n?b:cacao);
    if(n>1){box(g,0,.977,0,.277,1.953,2.072,milk);box(g,0,.979,0,2.356,1.968,.283,milk)}
    if(n>2)ribbon(g,0,2.192,.1,1.023,honey)
  }else if(k==='pony'){
    const p=group(g,0,.05,0);for(const s of [-1,1]){
      cord(p,[[-1.54,.228,s*.366],[-.845,.088,s*.366],[0,0,s*.366],[.845,.088,s*.366],[1.54,.228,s*.366]],.106,c);
      for(const end of [-1,1])box(p,end*.702,.596,.284*s,.201,1.03,.212,wood).rotation.z=end*.277
    }
    oval(p,0,1.039,0,1.077,.49,.493,0xda9055);oval(p,.713,1.632,0,.349,.83,.39,0xd78b4e).rotation.z=-.39;
    oval(p,1.144,2.048,0,.6,.38,.355,0xe29a58);box(p,0,1.425,0,.91,.169,.981,c);
    for(const s of [-1,1]){bead(p,1.076,2.11,s*.336,.071,coal);oval(p,.927,2.418,.162*s,.109,.21,.109,wood)}
    for(let j=0;j<6;j++)bead(p,.562-j*.087,2.19-j*.114,0,.191,cacao);
    oval(p,-1.184,.892,0,.216,.603,.229,cacao).rotation.z=-.782;
    moves.push((t,play)=>p.rotation.z=(play?.246:.073)*Math.sin(t*3.676))
  }else if(k==='kite'||k==='plane'){
    if(k==='kite'){
      const pts=[[0,2.994],[1.092,2.221],[0,.472],[-1.092,2.221]];
      for(let j=0;j<4;j++)stamp(g,[[0,2.22],pts[j],pts[(j+1)%4]],0,.048,[c,honey,b,milk][j]);
      cord(g,[[0,.481,0],[.18,.114,0],[.54,.03,0],[.664,-.171,0]],.039,cacao);
      for(let j=0;j<3;j++)ribbon(g,.155+j*.26,.189-j*.153,.12,.209,j%2?c:honey)
    }else{
      for(const s of [-1,1]){
        const p=group(g);p.rotation.y=s*.438;stamp(p,[[0,2.998],[1.384*s,.173],[0,.621]],-.02,.037,s>0?milk:c);
        stamp(p,[[0,2.998],[.34*s,.081],[.582*s,.401]],.019,.032,s<0?milk:b);
        star(p,s*.727,.906,.144,.155,honey)
      }
      g.rotation.z=-.89
    }
  }else if(k==='dance'){
    drum(g,0,.32,0,1.246,1.289,.613,c);
    for(const y of [.05,.613])ring(g,0,y,0,1.254,.057,honey,true);
    for(let j=0;j<12;j++)star(g,Math.sin(j*tau/12)*1.255,.347,Math.cos(j*tau/12)*1.255,.133).rotation.y=j*tau/12;
    const q=group(g,0,.667,0);critter(q,'pip',0,0,0,.971,b);drum(q,0,.576,0,.334,.658,.344,c);turn(q,3.2,'y')
  }else if(k==='vase'||k==='mug'){
    const r=d.form??.791;
    if(k==='vase'){
      const pts=[[.03,.03],[.59,.03],[.64,.186],[r,.776],[r*.82,1.24],[.367,1.701],[.489,1.986],[.386,1.983],[.281,1.71],[.014,1.405]].map(p=>new T.Vector2(...p));
      mesh(g,new T.LatheGeometry(pts,56),c);ring(g,0,1.991,0,.439,.065,honey,true);
      for(let j=0;j<11;j++)bead(g,Math.sin(tau*j/11)*r,.787,Math.cos(tau*j/11)*r,.087,milk)
    }else{
      drum(g,0,.859,0,1.06,.891,1.64,c);ring(g,0,1.699,0,1.047,.074,milk,true);
      ring(g,1.08,.921,0,.51,.149,c,false,'wood');drum(g,0,1.679,0,.998,.998,.073,n>1?cacao:milk);
      face(g,0,.881,.941,.398);
      for(let j=0;j<(n>2?9:0);j++){const a=tau*j/9;box(g,.613*Math.sin(a),1.806,.643*Math.cos(a),.296,.239,.315,milk).rotation.y=j}
      if(n>3)drum(g,-.599,1.966,-.268,.087,.087,1.386,0xb55e32).rotation.z=.389
    }
  }else if(k==='book'){
    box(g,0,.126,0,3.369,.245,1.81,c);for(const s of [-1,1])box(g,s*.783,.269,0,1.532,.219,1.691,milk);
    if(n>0)pine(g,-.993,.378,-.291,1.57);
    if(n>1)critter(g,'pip',.246,.421,0,.746,wine);
    if(n>2)star(g,.87,1.605,-.213,.401);
    mark(g,0,.132,.931,1.919,.195,'Once upon a time')
  }else if(k==='snow'){
    for(let j=0;j<=Math.min(n,2);j++)bead(g,0,[.58,1.422,2.16][j],0,[.694,.536,.449][j],0xf4f5fb);
    if(n>=1){ring(g,0,1.783,0,.461,.08,c,true);box(g,.164,1.539,.491,.164,.549,.114,c)}
    if(n>=2){face(g,0,2.171,.406,.263);drum(g,0,2.116,.59,.014,.087,.387,0xfc8528,'z')}
    if(n>=3){drum(g,0,2.523,0,.532,.532,.098,coal);drum(g,0,2.789,0,.342,.296,.457,c)}
  }else if(k==='wing'){
    for(const s of [-1,1])for(const j of [0,1])oval(g,s*(j?.574:.716),1.35+(j?-.413:.413),0,j?.541:.656,j?.508:.548,.113,j?b:c).rotation.z=s*.36;
    oval(g,0,1.35,.165,.117,.677,.132,cacao);for(const s of [-1,1])cord(g,[[0,1.824,0],[.146*s,2.179,0],[.291*s,2.261,0]],.024,coal)
  }else if(k==='mill'){
    drum(g,0,1,0,.449,.699,1.998,c,'y','wood',13);
    drum(g,0,2.096,0,.045,.758,.63,wood);
    box(g,0,.43,.612,.457,.691,.076,honey);
    const p=group(g,0,1.785,.789);turn(p);
    for(let j=0;j<4;j++){const a=group(p);a.rotation.z=j*Math.PI/2;
      box(a,0,.737,0,.07,1.614,.068,honey);box(a,.151,1.069,0,.266,1.068,.089,milk)}
    bead(p,0,0,.143,.198,wine)
  }else if(k==='bell'){
    const a=group(g,0,2.116,0);drum(a,0,-.766,0,.531,1.04,1.533,brass,'y','metal');
    bead(a,0,-.313,0,.627,honey,'metal');ring(a,0,-1.529,0,1.072,.105,honey,true);
    bead(a,0,-1.656,0,.206,cacao);ribbon(a,0,.252,.19,1.197,c);
    moves.push((t,p)=>a.rotation.z=Math.sin(6.2*t)*(p?.372:.059))
  }else if(k==='scope'){
    const q=group(g,0,1.926,0);q.rotation.z=.418;
    drum(q,0,0,0,.298,.39,2.376,c,'x');
    for(const x of [-1.17,-.81,.637,1.14])drum(q,x,0,0,.39,.39,.107,honey,'x','metal');
    drum(q,-1.457,0,0,.138,.138,.41,coal,'x');
    drum(q,1.205,0,0,.33,.33,.053,0x668dbf,'x');
    for(let i=0;i<3;i++){const h=group(g);h.rotation.y=i*tau/3;box(h,0,.93,.43,.09,2.038,.107,wood).rotation.x=-.456}
  }
}
export function product(room,d){
  const root=group(new T.Group()),raw=group(root),moves=[];
  ornament(raw,room,d,moves);
  let sheet=null;
  const ink=room.kind==='cookie'&&(d.p>=4||d.ready)||['wing','flake'].includes(room.kind);
  if(ink){
    const biscuit=room.kind==='cookie';
    sheet=canvasSheet(raw,0,biscuit?1.456:1.35,biscuit?.244:.123,3,3,null,720,720,true);sheet.renderOrder=4;
    redraw(sheet,d,room.kind)
  }
  raw.updateWorldMatrix(true,true);
  const bounds=new T.Box3().makeEmpty();
  raw.traverse(o=>{
    if(!o.isMesh||o.userData.fx||o===sheet)return;
    const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
    bounds.union(geo.boundingBox.clone().applyMatrix4(o.matrixWorld))
  });
  const dimensions=bounds.getSize(v()),centre=bounds.getCenter(v());
  const scale=Math.min(5.14/Math.max(dimensions.x,.2),2.698/Math.max(.2,dimensions.y),3.04/Math.max(.25,dimensions.z),1.43);
  const mid=group(root);mid.scale.setScalar(scale);mid.add(raw);
  raw.position.set(-centre.x,-bounds.min.y,-centre.z);
  const height=dimensions.y*scale;
  return {root,raw,moves,sheet,height,tick(t,run,u=1){for(const f of moves)f(t,run,u)}}
}

export function homeEngine(data){
  const locomotive=new T.Group();
  railway(locomotive,data,'train',[],true);
  locomotive.scale.set(.327,.344,.341);locomotive.rotation.y=Math.PI;locomotive.position.y=.091;
  locomotive.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true}});
  return locomotive
}
