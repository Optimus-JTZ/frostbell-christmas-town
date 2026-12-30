import {T,group,box,drum,bead,oval,ring,rod,cord,star,halo,canvasSheet,teal,wood,milk,brass,honey,cacao,wine,coal,tau,tone,rand,css} from './maker-kit.js';

export function drapes(g,side,width,color){
  const pos=[],uv=[],triangles=[],col=[],rows=25,cols=42;
  const track=(u,v)=>{
    const r=Math.sin(Math.PI*Math.min(1,v/.751)*.5);
    const pull=Math.pow(r,1.55)-Math.pow(Math.max(0,v-.751)*4,1.36)*.39;
    const w=1.348-.951*pull,tauV=6.28318;
    const phase=u*4.7*tauV+v*.81+.15*Math.sin(tauV*u+v);
    const flounce=v>.78?(v-.78)*4:0;
    return [side*(width*.5+.296-w*(1-u)+.075*pull),
      2.127-v*4.101+flounce*.041*Math.cos(phase)*v+.024*Math.cos(u*3.14),
      .519+(.102-.061*pull+.032*flounce)*Math.cos(phase)+.082*Math.cos(6.11*v)-.113*pull+.064*Math.sin(3.14*u)]
  };
  for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const u=k/cols,v=j/rows;
    pos.push(...track(u,v));uv.push(u,v);
    const m=pos.length/3-1;
    const brightness=.975+.205*Math.cos(u*4.7*tau+v*.81)-.156*v;
    const shade=new T.Color(k===1||j===rows-1?0xe3a549:color).multiplyScalar(brightness);
    col.push(shade.r,shade.g,shade.b);
    if(k*j)triangles.push(m-cols-2,m-1,m-cols-1,m-cols-1,m-1,m)
  }
  const geo=new T.BufferGeometry();geo.setIndex(triangles);
  for(const [key,arr,stride] of [['position',pos,3],['color',col,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,stride));
  geo.computeVertexNormals();
  const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:6,specular:0x2e181c});
  m.userData.local=true;g.add(new T.Mesh(geo,m));
  cord(g,Array.from({length:21},(_,j)=>track(.032,j/20)),.021,honey);
  cord(g,Array.from({length:17},(_,j)=>track(j/16,.987)),.016,honey);
  const x=side*(width*.5+.167);
  for(let i=0;i<3;i++)oval(g,x,-.921+i*.05,.336,.358,.058,.238,i===1?brass:honey);
  cord(g,[[x,-.89,.522],[x-.144*side,-1.07,.684],[x-.236*side,-1.353,.66]],.03,brass);
  bead(g,x-.236*side,-1.341,.66,.076,honey);
  drum(g,x-.244*side,-1.475,.652,.048,.119,.227,brass)
}
export function dial(g,x,y,z,r){
  canvasSheet(g,x,y,z+.184,1.87*r,1.87*r,(c,n)=>{
    c.translate(n/2,n/2);c.scale(n/512,n/512);
    const pat=c.createRadialGradient(0,0,20,0,0,254);
    pat.addColorStop(0,'#ffeac0');pat.addColorStop(.7,'#f8dfad');pat.addColorStop(1,'#bf834f');
    c.fillStyle=pat;c.beginPath();c.arc(0,0,256,0,tau);c.fill();
    for(const r of [11,105,117,212,244]){
      c.strokeStyle='#9a612f';c.lineWidth=r===244?6:2;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    for(let i=0;i<60;i++){
      c.rotate(tau/60);c.fillStyle='#573327';c.fillRect(i%5?-1:-3,-236,i%5?2:6,i%5?12:19)
    }
    c.textBaseline='middle';c.textAlign='center';c.font='bold 51px Georgia';
    for(let i=0;i<12;i++)c.fillText(String(i||12),166*Math.sin(i*tau/12),-166*Math.cos(i*tau/12));
    c.font='bold 19px Georgia';c.fillStyle='#86552f';c.fillText('FROSTBELL',0,51);
    c.font='19px Georgia';c.fillText('2026',0,78)
  },512,512)
}
export function lampDetails(p){
  for(let n=0;n<14;n++){
    const a=n*tau/14;rod(p,[Math.cos(a)*.21,.24,Math.sin(a)*.21],[Math.cos(a)*.65,-.23,Math.sin(a)*.65],.011,honey,5)
  }
  ring(p,0,.246,0,.232,.026,honey,true);ring(p,0,-.185,0,.634,.019,honey,true);
  for(let j=0;j<9;j++)bead(p,.564*Math.sin(j*tau/9),-.299,.564*Math.cos(j*tau/9),.034,brass)
}
export function pastry(g,kind,hue){
  const plate=group(g,3.804,0,.176);
  drum(plate,0,.082,0,.848,.691,.15,milk);ring(plate,0,.145,0,.814,.036,honey,true);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    const b=group(plate,.49*Math.cos(a),.239+(i%2)*.063,.493*Math.sin(a));
    b.rotation.z=.116*Math.cos(a);b.rotation.y=a;
    drum(b,0,0,0,.23,.24,.128,i%2?0xa35526:0xd08038,'y','wood',14);
    ring(b,0,.064,0,.172,.022,milk,true,'wood');
    for(let j=0;j<4;j++)oval(b,.103*Math.cos(j*1.65),.07,.092*Math.sin(j*1.65),.033,.016,.028,cacao)
  }
  for(let i=0;i<3;i++){
    const x=-.24+.222*i,y=.456+.097*i;
    const sweet=group(plate,x,y,-.19+.118*i);
    sweet.rotation.x=.087;sweet.rotation.z=.209;
    drum(sweet,0,0,0,.219,.221,.132,0xf0984b,'y','wood',18);
    oval(sweet,0,.075,0,.191,.045,.191,i%2?hue:milk);
    bead(sweet,0,.145,0,.055,wine)
  }
}
export function coachTrim(g,c,coach=false){
  for(const s of [-1,1]){
    const w=coach?1.968:1.117,x=coach?0:1,y=coach?.868:.911;
    const m=group(g,x,y,.524*s);if(s<0)m.rotation.y=Math.PI;
    for(const d of [-1,1]){
      box(m,0,.192*d,0,w,.028,.035,honey,'metal');
      box(m,d*(w*.5-.043),0,0,.027,.382,.029,honey,'metal');
      for(let k=0;k<3;k++)bead(m,d*(w*.5-.096),.104*(k-1),.031,.019,honey,'metal')
    }
    for(const sign of [-1,1]){
      const a=group(m,sign*(w/2-.093),-.371,0);
      rod(a,[0,.179,.035],[0,-.064,.035],.02,brass,7);
      if(sign<0)box(a,.046,-.075,.034,.249,.041,.146,shade)
    }
    const count=coach?3:2;
    for(let j=0;j<count;j++){
      const d=coach?.578:.514;
      const win=group(m,(j-(count-1)*.5)*d,.499,coach?-.064:-.069);
      box(win,0,.068,.018,d-.03,.024,.046,0x805033);
      box(win,0,.131,.008,.024,.301,.047,wood);
      for(const k of [-1,1]){
        const u=group(win,k*(d*.36),0,.022);
        box(u,0,.117,.01,.045,.273,.031,coach?wine:teal).rotation.z=-k*.221;
        bead(u,0,-.027,.025,.032,honey)
      }
      if(coach){
        const passenger=group(win,0,-.127,.023);
        const tint=[0x9f5c31,0xe5ac67,0x885035][j];
        oval(passenger,0,-.1,.006,.109,.083,.06,tint);
        oval(passenger,0,-.063,.054,.117,.034,.024,j===1?teal:wine);
        for(const k of [-1,1])oval(passenger,k*.097,.096,0,.048,.048,.036,tint);
        oval(passenger,0,.035,0,.128,.113,.062,tint);
        oval(passenger,0,.006,.048,.075,.044,.023,milk);
        for(const u of [-1,1])bead(passenger,.057*u,.062,.063,.014,coal);
        bead(passenger,0,.013,.076,.019,cacao)
      }
    }
    if(coach){
      for(let j=0;j<13;j++){
        const t=j/12;
        const y=.793-.077*Math.sin(t*2*Math.PI)**2;
        oval(m,(t-.5)*1.798,y,.041,.094,.047,.063,j%2?0x0f5a46:0x25845e).rotation.z=Math.cos(t*3.14)*.351;
        bead(m,(t-.5)*1.798,y-.029,.078,.021,j%2?honey:wine,j%2?'lamp':'wood')
      }
    }
  }
}
const shade=0x293340;
export function boilerTrim(loco,c){
  for(const s of [-1,1]){
    const z=.471*s;
    rod(loco,[-1.3,1.267,z],[.316,1.267,z],.019,brass);
    for(let i=0;i<12;i++){
      bead(loco,-1.32+i*.151,.647,z,.027,honey,'metal');
      if(i%3===0)rod(loco,[-1.247+.147*i,1.268,z],[-1.247+.147*i,1.268,z*.87],.027,honey)
    }
    box(loco,-.455,.686,z*1.069,1.94,.066,.132,shade);
    ring(loco,-.399,1.14,z*1.009,.186,.016,honey,false,'metal');
    for(let i=0;i<9;i++)bead(loco,-.404+.331*Math.sin(i*tau/9),1.13+.335*Math.cos(i*tau/9),z*.978,.016,brass)
  }
  for(let j=0;j<12;j++){
    const a=j*tau/12;
    bead(loco,-1.689,1.088+.307*Math.sin(a),.31*Math.cos(a),.023,brass,'metal')
  }
  drum(loco,-1.686,1.08,0,.252,.246,.041,shade,'x');
  star(loco,-1.714,1.08,0,.137).rotation.y=-Math.PI*.5;
  drum(loco,-.239,1.703,0,.168,.18,.083,0xffbd59,'y','metal');
  drum(loco,.138,1.65,.045,.053,.043,.303,brass,'y','metal');
  drum(loco,.138,1.781,.045,.085,.08,.036,honey,'y','metal');
}

export function sugar(g,tint){
  for(const side of [1,-1]){
    oval(g,side*.219,2.328,.245,.076,.078,.041,0x4e2114);
    bead(g,side*.219-.018,2.352,.286,.018,milk,'lamp');
    for(const [x0,y0,len,a] of [[.973,-.206,.57,.47],[.606,1.024,.64,-1.08]]){
      const points=[];
      for(let i=0;i<28;i++){
        const x=.061*Math.sin(i/27*25*.593),y=(i/27-.5)*len;
        points.push([side*(x0+x*Math.cos(a)-y*Math.sin(a)),1.456-y0-x*Math.sin(a)-y*Math.cos(a),.251])
      }
      cord(g,points,.0274,0xfff3dd,false,57);
      for(const k of [0,27])bead(g,...points[k],.028,0xfff3dd)
    }
    for(let i=0;i<4;i++){
      const a=.075+i*.174;
      bead(g,side*a,2.666-Math.pow(a,2)*.726,.251,.029,milk)
    }
  }
  const pts=Array.from({length:24},(_,j)=>{
    const a=Math.PI*(.15+.70*j/23);return [Math.cos(a)*.213,2.224-Math.sin(a)*.213,.253]
  });
  cord(g,pts,.027,milk,false,35);
  for(const k of [0,23])bead(g,...pts[k],.027,milk);
  for(let j=0;j<3;j++){
    const y=1.523-j*.282;
    oval(g,0,y,.255,.108,.108,.072,[tint,honey,0x199776][j]);
    bead(g,-.031,y+.034,.317,.021,milk,'lamp')
  }
}
export function linkage(root){
  const rods=[];
  for(const s of [-1,1]){
    const bar=group(root,0,.36,s*.705);
    box(bar,0,0,0,2.345,.069,.045,brass,'metal');
    for(const x of [-1.188,1.188]){
      drum(bar,x,0,0,.073,.073,.076,honey,'z','metal');
      drum(bar,x,0,.045*s,.043,.043,.045,coal,'z')
    }
    rods.push(bar)
  }
  return (spin,slide)=>{for(const m of rods){m.position.x=.137*Math.cos(spin);m.position.y=.36+.137*Math.sin(spin);m.position.z=Math.sign(m.position.z)*(.692+slide)}}
}
