import {ease, CROWN} from './overture.js?v=carillon';
import {floorProjection} from './sapling.js';

const TAU=Math.PI*2;
const blend=(a,b,t)=>a+(b-a)*t;
let seeds;
try{
  const r=await fetch('./galaxy-orbits.bin');
  if(r.ok)seeds=new Uint16Array(await r.arrayBuffer());
}catch{/* The spiral still has an analytic fallback. */}

export function orbitSeed(random){
  if(seeds?.length){
    const i=Math.floor(random()*(seeds.length/2))*2;
    return [(seeds[i]/65535-.5)*3.6,(random()+random()-1)*.060,(seeds[i+1]/65535-.5)*3.6];
  }
  const r=Math.sqrt(random())*1.50,a=r*4.7+Math.floor(random()*3)*TAU/3+(random()+random()-1)*.66;
  return [r*Math.cos(a),(random()-.5)*.08,r*Math.sin(a)];
}

// Track along the galaxy, pass through its core, then crane from the lowest boughs to the star.
export function flightPose(home,age,idle,reduced){
  const {w,h}=home,small=w/h<1.08;
  const charge=ease(4.38,11.92,age),cut=age>=12,intro=ease(.18,7.4,age);
  const yaw=idle+.064*Math.max(0,Math.min(age,12))+.52*charge;
  if(!cut){
    const lens=small?Math.min(w*.85,h*.56):Math.min(w*.48,h*.818);
    const ride=ease(7.22,11.80,age);
    return {unit:lens*(1.+(reduced?.20:.58)*intro+(reduced?0:1.43)*ride**2),
      x:blend(w*(small?.525:.647),w*.50,intro),
      y:blend(h*(small?.315:.405),h*.49,intro),yaw:reduced?idle:yaw+.27*charge,
      tilt:.457+(reduced?0:.12*Math.sin(intro*3.86)+.33*ride),
      skew:.244-.195*intro+.060*Math.sin(2.2*intro),vertical:1,pitch:.14,
      spool:0,land:0,dust:1,dive:reduced?0:ride,white:ease(11.71,11.997,age)*(reduced?.18:1)};
  }
  const ascent=ease(12.05,25.84,age),retreat=ease(23.7,28.18,age);
  const sweep=Math.sin(Math.PI*ascent),focus=blend(.80,-.88,ascent);
  const breath=ease(12.0,16.2,age);
  const magnification=1.08+.33*breath+.27*sweep;
  const unit=home.unit*(reduced?1.03:small?magnification*.74:magnification);
  const x=w*.5+(reduced?0:w*(.085*Math.sin(ascent*6.283)-.029*(1-ascent)));
  const y=h*(.654-.241*ascent)-focus*unit;
  const spool=ease(12,23.6,age),land=ease(12.04,25.72,age);
  const hero=Math.min(home.unit*1.124,w*.52);
  const finish=h*.507;
  return {unit:blend(unit,hero,retreat),x:blend(x,w*.5,retreat),y:blend(y,finish,retreat),
    tilt:.54,skew:.16,pitch:blend(-.15,.056,ascent),vertical:1,
    yaw:yaw+.33+(reduced?0:1.94*ascent+.23*sweep+.37*retreat),spool,land,
    dust:.17*(1-ease(21.5,31.1,age)),dive:0,white:(1-ease(12.05,13.37,age))*(reduced?.18:1)};
}

// The CPU fallback, hanging lights and the vertex shader follow the same helix.
export function windPoint(p,orbit,phase,g){
  const h=Math.min(1,Math.max(0,(.847-p[1])/1.802));
  const beat=g.land*1.35-h;
  const twist=g.angle+(1-ease(-.34,.15,beat))*g.spool*1.66;
  const c=Math.cos(twist),s=Math.sin(twist),oz=orbit[2]*c-orbit[0]*s;
  const ox=(orbit[0]*c+orbit[2]*s)*g.galaxyScale;
  const disk=(orbit[1]+oz*g.tilt)*g.galaxyScale-ox*g.skew;
  const oy=blend(disk,.853+disk*.18,g.coil||0);
  const lift=ease(-.29,.135,beat),dock=ease(.005,.318,beat);
  const level=1-h,phi=level*TAU*3.3+.72-g.angle+(phase-Math.PI)*.13+(1-lift)*2.41;
  const r=.043+.798*level**.845;
  const hx=r*Math.cos(phi),hz=r*Math.sin(phi);
  const tx=p[0]*g.cos+p[2]*g.sin,tz=p[2]*g.cos-p[0]*g.sin;
  const x=blend(blend(ox,hx,lift),tx,dock);
  const y=blend(blend(oy,p[1]*g.vertical-hz*g.pitch,lift),p[1]*g.vertical-tz*g.pitch,dock);
  const z=blend(blend(oz,hz,lift),tz,dock);
  return floorProjection(g,x,y,z,lift,p[1]);
}

export class StarPassage{
  constructor(canvas,random){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.map=new Image();this.map.src='./galaxy-dust.webp';
    this.stars=Array.from({length:430},()=>({x:random()*2-1,y:random()*2-1,z:random(),hue:random()}));
    this.depth=0;this.last=0;
    this.map.onload=()=>{
      const sheet=document.createElement('canvas');sheet.width=this.map.width;sheet.height=this.map.height;
      const c=sheet.getContext('2d'),r=sheet.width*.5;c.drawImage(this.map,0,0);
      const edge=c.createRadialGradient(r,r,r*.62,r,r,r*1.05);
      edge.addColorStop(0,'#000');edge.addColorStop(.72,'#000e');edge.addColorStop(1,'transparent');
      c.globalCompositeOperation='destination-in';c.fillStyle=edge;c.fillRect(0,0,sheet.width,sheet.height);this.plate=sheet;
    };
  }
  resize(w,h,dpr){
    const ratio=Math.min(1.25,dpr);
    this.canvas.width=Math.round(w*ratio);this.canvas.height=Math.round(h*ratio);this.ratio=ratio;
  }
  glow(g,now,age,film,visibility){
    const c=this.ctx,t=g.quiet?0:now,{x,y,unit,w,h}=g;
    const entering=film&&age>=0&&age<12;
    if(film&&age>=31&&age<41.65)return;
    const unwrap=entering?ease(4.2,11.88,age):0;
    const light=visibility*g.coil*(.38+.62*Math.sin(g.land*Math.PI));
    if(unwrap<.001&&light<.003)return;
    c.save();c.globalCompositeOperation='lighter';
    const halo=(x,y,r,hue,level)=>{
      if(r<=0||level<.002)return;
      const grad=c.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,hue);grad.addColorStop(.41,hue+'71');grad.addColorStop(1,hue+'00');
      c.globalAlpha=Math.min(1,level);c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);
    };
    if(unwrap>0){
      // Drift into a rotating dust lane before the flash. The source stays at the galaxy's core.
      const focus=Math.min(w,h);
      halo(x,y,focus*(.09+.48*unwrap),'#ffdeaa',.21*unwrap);
      for(let i=0;i<108;i++){
        const star=this.stars[i],q=(star.z+t*.021)%1;
        const r=focus*(.008+1.05*q*q),arc=(.29+.24*star.hue)*unwrap;
        const a=star.y*4.7-g.angle+.86*q+.2*Math.sin(t*.4+star.z);
        const pts=[];
        for(let j=0;j<=4;j++){
          const u=j/4,th=a-u*arc,reach=r*(1-u*.38*unwrap);
          const dx=reach*Math.cos(th),dy=reach*Math.sin(th)*g.tilt-dx*g.skew;
          pts.push([x+dx,y+dy]);
        }
        for(let j=1;j<=4;j++){
          c.beginPath();c.moveTo(...pts[j-1]);c.lineTo(...pts[j]);
          c.strokeStyle=star.hue<.56?'#ffdba8':'#addef7';c.lineWidth=.47+1.2*q;
          c.globalAlpha=(1-j*.204)*unwrap*.39;c.stroke();
        }
      }
    }
    if(light>.002){
      const warmth=g.hearth||0,ground=y+unit*.886*g.vertical;
      const seed=ease(.01,.17,g.land)*(1-ease(.73,.999,g.land));
      halo(x,y+unit*.11,unit*1.16,warmth>.4?'#8c501b':'#1a626d',light*.42);
      halo(x-unit*.23,y+unit*.15,unit*.93,'#184d75',light*.27);
      const color=warmth>.4?'#ff9928':'#79dbff';
      c.save();c.translate(x,ground);c.scale(1,.126);
      halo(0,0,unit*.92,color,light*(.18+seed*.24));
      halo(0,0,unit*.42,'#ffca76',seed*.75*light);
      c.restore();
      if(seed>.005){
        for(let k=0;k<5;k++){
          const pulse=(k/5+t*.21)%1;
          c.lineWidth=.5+(1-pulse)*.44;c.globalAlpha=light*seed*.35*(1-pulse)**1.4;
          c.strokeStyle=k%2?'#ffdaa3':color;c.beginPath();
          c.ellipse(x,ground,unit*(.11+1.1*pulse),unit*(.013+.096*pulse),0,0,TAU);c.stroke();
        }
      }
    }
    c.restore();
  }
  paint(g,density,dive,time,reduced){
    const c=this.ctx,{w,h}=g;c.setTransform(this.ratio,0,0,this.ratio,0,0);c.clearRect(0,0,w,h);
    const dt=Math.min(.10,Math.max(0,time-this.last));this.last=time;
    if(density<.004)return;
    this.depth+=reduced?0:dt*(.026+dive*.81);
    c.save();c.globalCompositeOperation='screen';
    if(!this.accelerated && this.map.complete && this.map.naturalWidth){
      const span=3.6*g.unit*g.galaxyScale;
      c.save();c.translate(g.x,g.y);c.transform(1,-g.skew,0,g.tilt,0,0);c.rotate(-g.angle);
      c.globalAlpha=density*.94;c.drawImage(this.plate||this.map,-span/2,-span/2,span,span);
      c.globalAlpha=density*.12;c.scale(1.035,1.035);c.rotate(.016);c.drawImage(this.plate||this.map,-span/2,-span/2,span,span);c.restore();
    }
    for(const star of this.stars){
      const z=1-((star.z+this.depth)%1),scale=.56/(z+.15);
      const dx=star.x*w*.74,dy=star.y*h*.74;
      const x=w*.52+dx*scale,y=h*.46+dy*scale;
      if(x<0||x>w||y<0||y>h)continue;
      const alpha=density*Math.min(1,z*9)*(1-z*.83);
      c.globalAlpha=alpha;c.fillStyle=star.hue>.67?'#ffe2b9':'#bcd8ff';
      c.beginPath();c.arc(x,y,.48+(1-z)**3*1.65,0,TAU);c.fill();
      if(dive>.12 && !reduced){
        const tail=scale-.56/(z+.15+.135*dive);
        c.globalAlpha=alpha*dive*.97;c.strokeStyle=c.fillStyle;c.lineWidth=.55+(1-z)*.6;
        c.beginPath();c.moveTo(x-dx*tail,y-dy*tail);c.lineTo(x,y);c.stroke();
      }
    }
    c.restore();
  }
}
