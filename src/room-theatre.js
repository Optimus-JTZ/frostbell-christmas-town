import {pocket,studio,attachStreet,borrow,giveBack,sizeFrame} from './pocket-stage.js';
import {CarvedToys} from './carved-toys.js';
import {PineRailway,followRail,projectRail} from './railway.js';
import {trayMagic,booksOnSill} from './paper-theatre.js';
const TAU=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(1,v));
const noise=n=>(Math.sin(n*43.12+3.71)*24791.731)%1+1;
const unitNoise=n=>noise(n)%1;
const fade=(t,length)=>Math.min(1,t*4,Math.max(0,(length-t)*1.7));
const heart=(a)=>[16*Math.sin(a)**3,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))];
function sprite(path){const img=new Image();img.src=path;return img}
function glowSprite(){
  const cv=document.createElement('canvas');cv.width=cv.height=72;const c=cv.getContext('2d'),g=c.createRadialGradient(36,36,0,36,36,36);
  for(const [p,col] of [[0,'#fffbe7'],[.08,'#fff5b9'],[.23,'#ffcd68b0'],[.58,'#ff94342a'],[1,'#f9853300']])g.addColorStop(p,col);
  c.fillStyle=g;c.fillRect(0,0,72,72);return cv;
}
export class RoomTheatre{
  constructor(canvas,objects,trainPosition){
    this.canvas=canvas;this.c=canvas.getContext('2d');this.objects=objects;this.trainPosition=trainPosition;
    this.pics={
      bird:sprite('./room/bird.webp'),cookie:sprite('./room/cookie.webp'),mint:sprite('./room/mint.webp'),
      stag:sprite('./room/stag.webp'),postmouse:sprite('./room/postmouse.webp'),butterfly:sprite('./room/butterfly.webp'),
      balloon:sprite('./room/balloon.webp'),snowman:sprite('./room/snowman.webp'),bell:sprite('./room/bell.webp')
    };
    this.glow=glowSprite();this.events=new Map();this.reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.railway=new PineRailway(document.getElementById('railStage'),trainPosition);
    this.toys=new CarvedToys(document.getElementById('roomToys'),this.reduced,this.railway);
    this.frame=this.frame.bind(this);requestAnimationFrame(this.frame);
  }
  play(id){
    const now=performance.now()/1000;
    this.events.delete(id);this.events.set(id,{start:now});this.toys.play(id,now);
    if(id==='train'||id==='finale')this.railway.start();
    if(['train','coach','post','lanternCar'].includes(id))this.railway.cue(id,now);
  }
  clear(){this.events.clear();this.toys.stop();this.railway.reset()}
  anchor(name){
    const s=document.getElementById('stage').style;
    return [1672*(parseFloat(s.getPropertyValue('--'+name+'-x'))||48.2)/100,941*(parseFloat(s.getPropertyValue('--'+name+'-y'))||14)/100];
  }
  light(x,y,r,alpha=1){const c=this.c;c.save();c.globalAlpha*=clamp(alpha);c.drawImage(this.glow,x-r,y-r,r*2,r*2);c.restore()}
  star(x,y,r,alpha=1,col='#fff3b9'){
    const c=this.c;c.save();c.translate(x,y);c.globalAlpha*=clamp(alpha);c.fillStyle=col;c.beginPath();c.moveTo(0,-r);
    for(let i=1;i<8;i++){const a=i*Math.PI/4-Math.PI/2,d=i%2?r*.17:r;c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}c.closePath();c.fill();c.restore();
  }
  image(id,x,y,w,rotation=0,flip=1,alpha=1){
    const im=this.pics[id];if(!im?.naturalWidth)return;const c=this.c,h=w*im.height/im.width;
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(flip,1);c.globalAlpha*=clamp(alpha);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  }
  beam(x,y,r,alpha){const c=this.c;c.save();c.globalCompositeOperation='screen';this.light(x,y,r,alpha);c.restore()}
  text(t,x,y,size,col,rot=0){const c=this.c;c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.textAlign='center';c.font='bold '+size+'px Georgia,serif';c.fillText(t,0,0);c.restore()}
  engine(t){
    const r=this.railway,p=r.poses?.[0];if(!p)return;
    const whistleTime=t-(r.carCue.train??-20),whistling=whistleTime>=0&&whistleTime<2.1;
    if((r.speed<.08||this.reduced)&&!whistling)return;
    const c=this.c;
    if(whistling){
      for(const onset of [0,.53]){
        const u=whistleTime-onset;if(u<0||u>1.52)continue;
        const old=followRail(r.distance-Math.max(0,u)*r.speed*.74);
        const [cx,cy]=projectRail(old.x+.258*old.tx,.85,old.z+.258*old.tz);
        for(let j=0;j<(this.reduced?3:8);j++){
          const d=Math.max(0,u-.05*j),x=cx+9*Math.sin(j*2.4)+d*(9+j*2),y=cy-(this.reduced?12:82*d)-3*j;
          const rad=4+6*d+3*Math.sin(j*2.3)**2,v=c.createRadialGradient(x,y,0,x,y,rad);
          v.addColorStop(0,'rgba(255,249,228,'+(.73*Math.max(0,1-u/1.52))+')');v.addColorStop(1,'rgba(238,225,207,0)');
          c.fillStyle=v;c.fillRect(x-rad,y-rad,2*rad,2*rad);
        }
      }
    }
    if(this.reduced)return;
    for(let j=0;j<12;j++){
      const u=(t*(whistling?.80:.60)+j/12)%1,radius=2.3+11*u;
      const old=followRail(r.distance-u*r.speed*(whistling?1.1:1.5));
      if(!whistling&&old.z<0&&Math.abs(old.x)<1.65)continue;
      const [cx,cy]=projectRail(old.x+.258*old.tx,.85,old.z+.258*old.tz);
      const x=cx+u*(8+4*Math.sin(j*.6+t*.43)),y=cy-(whistling?84:59)*u;
      const vapor=c.createRadialGradient(x,y,0,x,y,radius);
      vapor.addColorStop(0,'rgba(255,239,217,'+(.34*(1-u))+')');vapor.addColorStop(.67,'rgba(224,217,210,'+(.17*(1-u))+')');vapor.addColorStop(1,'rgba(212,208,200,0)');
      c.fillStyle=vapor;c.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
  }
  car(id,t){
    const i={coach:1,post:2,lanternCar:3}[id],p=this.railway.poses?.[i];if(!p)return;
    if(p.z<0 && Math.abs(p.x)<2)return;
    const [x,y]=projectRail(p.x,.76,p.z);
    const u=clamp(t/4.5),arc=Math.sin(Math.PI*u);
    if(id==='post')this.image('postmouse',x+7+Math.sin(u*7)*11,y-16*arc,25*arc,.13*Math.sin(t*6),p.tx<0?-1:1);
    if(id==='coach'){this.image('bird',x+11-42*u,y-37*arc,20*arc,Math.sin(t*7)*.13,p.tx<0?-1:1);this.star(x-14,y+12,3,arc)}
    if(id==='lanternCar'){for(let k=0;k<7;k++){const v=(u+k/7)%1;this.light(x+15*Math.sin(k*4+v*2)*v,y-59*v,7+2*v,arc*Math.sin(Math.PI*v))}}
  }
  window(t,meteor=false){
    const c=this.c;c.save();c.beginPath();c.moveTo(1321,425);c.lineTo(1321,194);c.bezierCurveTo(1359,37,1533,21,1626,126);c.lineTo(1626,421);c.closePath();c.clip();
    if(meteor){for(let i=0;i<4;i++){const u=clamp((t-i*.57)/1.05);if(u<=0||u>=1)continue;
      const x=1585-235*u,y=79+126*u+i*8;c.beginPath();c.moveTo(x+51,y-25);c.lineTo(x,y);c.strokeStyle='#d9faff';c.lineWidth=1.5;c.stroke();this.star(x,y,4,.9)}}
    else{for(let i=0;i<92;i++){const x=1310+unitNoise(i)*327+Math.sin(t+i)*5,y=30+((unitNoise(i+98)*420+t*(18+unitNoise(i+5)*22))%405);this.star(x,y,1+unitNoise(i+66)*2.6,.36+unitNoise(i+31)*.54,'#d7eeff')}
      for(let i=0;i<5;i++)this.light(1411+i*9,255+Math.sin(i*3)*6,6,clamp(t-i*.4));}
    c.restore();
  }
  steam(t,magic){const c=this.c;c.save();c.lineWidth=magic?2.6:1.5;c.lineCap='round';
    for(let k=0;k<3;k++){c.beginPath();for(let j=0;j<36;j++){const p=j/35,x=1427+k*4+Math.sin(t*1.4+p*8+k)*9*p,y=513-p*(43+5*k);if(j)c.lineTo(x,y);else c.moveTo(x,y)}
      c.strokeStyle='rgba(255,234,204,'+(magic?.39:.15)+')';c.stroke()}
    if(magic)for(let k=0;k<4;k++){const p=(t*.31+k/4)%1,hx=1431+Math.sin(k*6+p*4)*16,hy=487-p*112;
      c.beginPath();for(let n=0;n<=45;n++){const [dx,dy]=heart(n*TAU/45),size=.18+p*.72;
        if(n)c.lineTo(hx+dx*size,hy+dy*size);else c.moveTo(hx+dx*size,hy+dy*size)}
      c.strokeStyle='rgba(255,234,200,'+(Math.sin(p*Math.PI)*.85)+')';c.stroke()}
    c.restore();
  }
  notes(t,duet){const c=this.c;
    for(let i=0;i<(duet?15:11);i++){const p=(t*.21+i/11)%1,x=1130-p*310+Math.sin(i)*36,y=390-p*160+Math.sin(p*6+i)*22;
      c.save();c.globalAlpha*=Math.sin(p*Math.PI)*.94;this.text(i%3?'♪':'♫',x,y,18+p*20,i%2?'#ffdb8b':'#ffecc6',Math.sin(p*7)*.21);c.restore()}
  }
  bird(t,duet){const u=clamp(t/(duet?7:5)),s=Math.sin(Math.PI*u),x=1225-400*s+(duet?65:0)*Math.sin(u*TAU),y=145-76*s+47*Math.sin(u*TAU);
    this.image('bird',x,y,30+s*47,Math.sin(t*9)*.13,u<.5?-1:1,Math.min(1,s*7));}
  orbitStars(t){
    for(let i=0;i<75;i++){const u=(i/75+t*.19)%1,x=312+(1530-312)*u,y=119-84*Math.sin(u*Math.PI)+40*Math.sin(u*TAU);
      this.star(x,y+Math.sin(i*7+t*3)*6,1+unitNoise(i)*4,.32+.58*Math.sin(i+t)**2,i%3?'#ffe6a8':'#a2f3f1');}
  }
  renderEffect(id,t){
    const c=this.c;
    switch(id){
    case 'fire':
      this.beam(273,631,152,.40+.12*Math.sin(t*8));
      for(let i=0;i<59;i++){const p=(t*.36+i/59)%1;this.light(271+(unitNoise(i)-.5)*(74+p*172)+Math.sin(p*6+i)*20,651-200*p-73*p*p,2+unitNoise(i+1)*6,(1-p)*.96)}break;
    case 'candy':
      for(let i=0;i<7;i++){const u=clamp((t-i*.19)/2.15);if(u<=0||u>=1)continue;
        this.image('mint',259+(i-2.4)*30*u,405-149*Math.sin(u*Math.PI)+145*u,22+u*17,u*(i-3)*1.4,1,Math.min(1,(1-u)*6));}break;
    case 'snow':
      for(let i=0;i<72;i++){const u=(t*.21+i/72)%1;
        this.star(356+(unitNoise(i)-.5)*(40+u*433)+Math.sin(u*8+i)*11,422+u*305,2+unitNoise(i+5)*4,Math.sin(Math.PI*u)*.87,'#d0f3ff');}break;
    case 'lantern':
      for(let i=0;i<34;i++){const u=(t*.17+i/34)%1;this.light(119+u*(592+Math.sin(i)*70),280+Math.sin(u*TAU+i)*60*u+u*49,6+3*Math.sin(i+t),Math.sin(Math.PI*u)*.9)}break;
    case 'wreath':
      for(let i=0;i<24;i++){const a=i*TAU/24;this.light(301+123*Math.cos(a),157+128*Math.sin(a),14,(.5+.5*Math.cos(a-t*3.3))**4)}break;
    case 'bear':
      for(let i=0;i<3;i++){const u=(t*.23+i/3)%1;c.save();c.globalAlpha*=Math.sin(u*Math.PI);this.text('z',511+u*48,573-58*u,11+12*u,'#ffebbe',-.2);c.restore()}break;
    case 'blocks':
      for(let i=0;i<4;i++){const u=clamp((t-i*.16)/.65),x=48+i*34,y=749-Math.sin(u*Math.PI)*42-u*27;
        c.save();c.translate(x,y);c.rotate(Math.sin(u*Math.PI)*.31);c.fillStyle=['#bc3b36','#1d7271','#d49b37','#3a737d'][i];c.fillRect(-14,-15,29,30);c.strokeStyle='#f0cb8a';c.strokeRect(-12,-13,25,26);this.text('2026'[i],0,8,22,'#fff2bc');c.restore()}break;
    case 'star':
      for(let i=0;i<38;i++){const u=(t*.33+i/38)%1,a=u*TAU*3.4+t*.46;this.light(806+Math.cos(a)*u*204,126+u*579,5+9*u,Math.sin(u*Math.PI)*.94)}
      this.star(806,125,32+Math.sin(t*4)*9,.72);break;
    case 'gram':this.beam(1141,412,61,.16+.10*Math.sin(8*t));break;
    case 'clock':this.bird(t,false);break;
    case 'window':this.window(t,false);break;
    case 'moon':this.window(t,true);break;
    case 'cocoa':this.steam(t,true);break;
    case 'cookies':
      for(let k=0;k<3;k++){const u=clamp((t-k*.32)/.65),beat=Math.abs(Math.sin(t*4.2+k));this.image('cookie',1340+(k-1)*45*u,548-u*(30+22*beat),u*43,Math.sin(t*4+k)*.29)}break;
    case 'house':
      for(const [i,[x,y]] of [[1518,529],[1549,535],[1584,530],[1558,492]].entries())this.beam(x,y,18,clamp(t*1.8-i*.6)*.91);
      this.image('cookie',1558,534-Math.abs(Math.sin(t*3))*5,18,Math.sin(t*3)*.17);break;
    case 'runner': {
      const u=clamp(t/2.4);c.save();c.translate(1422,649);c.scale(.80,1);c.strokeStyle='#fff1bf';c.lineWidth=2.6;
      for(let k=0;k<6;k++){c.rotate(TAU/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,-32*u);c.stroke();
        if(u>.38)for(let n=1;n<=2;n++){const f=clamp((u-.3*n)*2.5);c.beginPath();c.moveTo(-8*f,-10*n-7*f);c.lineTo(0,-10*n);c.lineTo(8*f,-10*n-7*f);c.stroke()}}
      c.restore();break;}
    case 'berries':
      for(let i=0;i<13;i++){const u=(t*.27+i/13)%1,a=i*2.4,pt=heart(a);
        const x=1574+pt[0]*u*3,y=346-80*u+pt[1]*u*2;
        c.beginPath();c.fillStyle='#d94047';c.arc(x,y,4+2*Math.sin(u*Math.PI),0,TAU);c.fill();this.star(x-1.3,y-1.5,2,.9)}
      break;
    case 'village':
      for(const [i,[x,y]] of [[1426,402],[1414,259],[1428,259],[1535,276],[1554,278],[1586,281]].entries()){
        const u=clamp(t*1.9-i*.61);this.beam(x,y,(i?11:31)*(1+u*.4),u*.92);
        if(i&&u>0&&u<1)this.star(1426+(x-1426)*u,402+(y-402)*u-24*Math.sin(Math.PI*u),4);
      }break;
    case 'books':
      for(let k=0;k<5;k++){const u=clamp((t-k*.22)/3.3);if(u<=0||u>=1)continue;
        c.save();c.translate(1630-370*u,394-127*Math.sin(u*Math.PI)-65*u+k*6);c.rotate(-.1+.24*Math.cos(u*5));
        const flap=Math.sin(t*9+k)*10;c.fillStyle='#fff0d2';c.beginPath();c.moveTo(0,2);c.lineTo(-17,-9-flap);c.lineTo(-4,6);c.lineTo(9,9);c.fill();
        c.fillStyle='#b9c6bc';c.beginPath();c.moveTo(0,2);c.lineTo(12,-8+flap);c.lineTo(9,9);c.fill();c.restore()}break;
    case 'coach':case 'post':case 'lanternCar':this.car(id,t);break;
    case 'marshmallow':
      for(let i=0;i<18;i++){const p=(i/18+t*.24)%1;c.save();c.translate(1430+(unitNoise(i)-.5)*150*(1-p),378+p*148);c.rotate(i+p);c.fillStyle='#fbdec9';c.beginPath();c.roundRect(-4,-5,10,10,3);c.fill();c.restore()}break;
    case 'duet':this.notes(t,true);this.bird(t,true);break;
    case 'bridge':this.orbitStars(t);break;
    case 'finale':
      this.orbitStars(t);this.bird(t,true);this.notes(t,true);
      for(let i=0;i<64;i++){const u=(t*.13+i/64)%1;this.star(140+unitNoise(i)*1390,20+u*770,2+unitNoise(i+21)*5,Math.sin(u*Math.PI)*.8)}
      c.save();c.globalAlpha*=clamp((t-.8)/1.5);c.shadowColor='#ffd782';c.shadowBlur=18;this.text('2026',808,245,75,'#fff0ba');c.restore();break;
    }
  }
  frame(now){
    requestAnimationFrame(this.frame);if(document.hidden||document.body.classList.contains('isAtLodge'))return;
    const stage=document.getElementById('stage'),here=stage.dataset.here==='home',lit=Number(stage.style.getPropertyValue('--room-light'));
    if(lit<.016||stage.dataset.travelView==='yard'||pocket&&(stage.hasAttribute('data-gate')||stage.dataset.trip==='yard'||stage.dataset.show==='idle'||document.body.classList.contains('isAtLodge'))){this.railway.last=now/1000;return}
    const t=now/1000,c=this.c,scale=Math.min(1.4,Math.max(.7,this.canvas.clientWidth/1672)*(devicePixelRatio||1));
    const w=Math.round(1672*scale),h=Math.round(941*scale);
    if(w!==this.canvas.width||h!==this.canvas.height){this.canvas.width=w;this.canvas.height=h}
    c.setTransform(w/1672,0,0,h/941,0,0);c.clearRect(0,0,1672,941);
    // The log and ash are part of the Cycles plate. Paint only the moving light.
    c.save();c.globalCompositeOperation='lighter';
    const f=this.reduced?0:Math.sin(t*5.3)*.04+Math.sin(t*11.9)*.024;
    this.light(272,640,158,.22+f);this.light(273,647,71,.29+f);
    if(!this.reduced)for(let i=0;i<19;i++){
      const u=(i*.461+t*(.41+.11*Math.cos(i)))%1;
      const x=271+Math.sin(2.4*i)*66*(1-u*.69)+Math.sin(11*u+i)*5;
      this.light(x,647-u*(82+Math.cos(i)*29),3.7+3.3*(1-u),.68*Math.sin(u*Math.PI));
    }
    c.restore();this.beam(273,632,86,.12+f);this.steam(t,false);
    booksOnSill(this);
    this.toys.tick(t);this.railway.grow(Number(stage.style.getPropertyValue('--root-growth')||1));this.railway.tick(t);this.engine(t);
    if(!here)return;
    for(const [id,event] of this.events){
      const duration=id==='train'?8.8:id==='finale'?12:id==='duet'||id==='bridge'?7:5.4;
      const age=t-event.start;if(age>duration){this.events.delete(id);continue}
      c.save();c.globalAlpha=fade(age,duration);
      const phase=this.reduced?Math.min(age,1.7):age;this.renderEffect(id,phase);trayMagic(this,id,phase);c.restore();
    }
  }
}
