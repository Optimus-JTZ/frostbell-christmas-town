// Comets rise from the star. Each spark owns a depth, a ground height and a landing.
const tau=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n));
const frac=n=>{const x=Math.sin(n*83.361+4.73)*34621.37;return x-Math.floor(x)};
const hues=[['#fff5ce','#ffc261'],['#eaffff','#62dce5'],['#fff1db','#ff986f'],['#ffeaff','#cf9ae4']];
const score=[[26,0,0,.46,0,192],[26.92,-.282,-.103,.289,1,151],[27.55,.264,-.095,.313,2,159],
  [28.36,-.174,-.212,.229,3,121],[29.15,.038,-.143,.44,0,221],[29.86,.347,-.046,.248,1,137]];
function emberSprite(hue){
  const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,31);
  g.addColorStop(0,'#ffffe8');g.addColorStop(.09,'#fffae5');g.addColorStop(.20,hue+'ee');g.addColorStop(.41,hue+'57');g.addColorStop(1,hue+'00');
  c.fillStyle=g;c.fillRect(0,0,64,64);return cv;
}
function cloudSprite(){
  const cv=document.createElement('canvas');cv.width=cv.height=192;const c=cv.getContext('2d');
  for(let i=0;i<64;i++){const a=i*2.399,r=65*Math.sqrt(frac(i+98)),x=96+r*Math.cos(a),y=96+r*Math.sin(a),rad=13+frac(i+18)*30;
    const g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(196,170,142,.15)');g.addColorStop(.42,'rgba(140,147,163,.09)');g.addColorStop(1,'rgba(111,128,154,0)');
    c.fillStyle=g;c.fillRect(x-rad,y-rad,2*rad,2*rad)}
  return cv;
}
function flare(c,x,y,r,color,alpha){
  if(r<.2||alpha<.008)return;
  c.globalAlpha=clamp(alpha);const k=c.createRadialGradient(x,y,0,x,y,r);
  k.addColorStop(0,'#fff8da');k.addColorStop(.11,color);k.addColorStop(.41,color+'53');k.addColorStop(1,color+'00');
  c.fillStyle=k;c.fillRect(x-r,y-r,2*r,2*r);
}
export class CrownFire{
  constructor(canvas){
    this.cv=canvas;this.ctx=canvas.getContext('2d');this.clear=true;this.embers=hues.map(h=>emberSprite(h[1]));this.cloud=cloudSprite();
    this.blooms=score.map(([at,dx,dy,span,col,n],b)=>({at,dx,dy,span,col,
      stars:Array.from({length:n},(_,i)=>{
        const seed=i+1000*b+1;
        const theta=i*2.399963+frac(seed)*.062,z=1-2*(i+.5)/n;
        const rr=Math.sqrt(1-z*z)*(.80+.21*frac(seed+39));
        return {vx:Math.cos(theta)*rr,vy:Math.sin(theta)*rr,depth:z,fall:.058+.053*frac(seed+91),
          wind:frac(457+seed)-.5,drag:1.35+frac(seed+856)*1.24,sway:frac(seed+824),
          charge:frac(seed+617),life:1.46+frac(seed+33)*2.80,
          ground:.80+.16*frac(seed+143),k:frac(seed+204),seed};
      })}));
  }
  resize(w,h,d){this.d=Math.min(d,1.5);this.cv.width=Math.round(w*this.d);this.cv.height=Math.round(h*this.d);this.clear=true}
  paint(t,g,quiet,starAt){
    const c=this.ctx,w=g.w,h=g.h;c.setTransform(this.d,0,0,this.d,0,0);
    if(t<25.5||t>34.25){if(!this.clear)c.clearRect(0,0,w,h);this.clear=true;return}
    this.clear=false;c.clearRect(0,0,w,h);
    const coreX=w*.50,coreY=h*.458,field=Math.min(w*.64,h*1.13),minor=Math.min(w,h);
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
    const finale=clamp((34.25-t)/.85),power=quiet?.47:1;
    for(const [k,b] of this.blooms.entries()){
      const age=t-b.at;if(age<-.51||age>4.92)continue;
      const source=starAt(k?b.at-.51:b.at),x=k?coreX+b.dx*w:source[0],y=k?coreY+b.dy*h:source[1],palette=hues[b.col];
      const sprite=this.embers[b.col],tint=palette[1];
      if(age<0){
        const u=clamp(1+age/.51),cx=source[0]+(x-source[0])*u,cy=source[1]+(y-source[1])*u-Math.sin(u*Math.PI)*h*.075;
        c.strokeStyle=palette[1];c.lineWidth=1.45;c.globalAlpha=u*.83*power;c.beginPath();
        c.moveTo(cx-(x-source[0])*.09,cy-(y-source[1])*.09+h*.009);c.lineTo(cx,cy);c.stroke();flare(c,cx,cy,minor*.009,palette[0],u*power);
        continue;
      }
      const cloudRadius=field*b.span*(.69+.25*age);
      const aperture=clamp(1-age/.26);
      if(aperture>0){
        flare(c,x,y,minor*.51,tint,aperture**2*.23*power);
        c.globalAlpha=aperture**2*power*.6;
        c.drawImage(sprite,x-w*.31,y-minor*.004,w*.62,minor*.008);
      }
      c.globalAlpha=power*.31*(1-Math.exp(-age*3.9))*Math.exp(-age*.56);
      c.drawImage(this.cloud,x-cloudRadius+age*3,y-cloudRadius*.70-age*5,cloudRadius*2,cloudRadius*1.38);
      flare(c,x,y,minor*(.033+.19*Math.exp(-age*4.9)),tint,Math.exp(-age*3.7)*power);
      if(age<.72){
        const inner=minor*(.006+.072*Math.exp(-age*4));c.globalAlpha=(1-age/.72)*power;
        c.drawImage(sprite,x-inner*1.8,y-inner*.085,inner*3.6,inner*.17);
      }
      const radius=field*b.span;
      // Two nested shells of pearls open at different speeds. The pistil is
      // condensed amber, while the outer blossoms pick up the night sky.
      if(age<1.94){
        const shine=clamp((1.94-age)*1.14)*power*finale;
        const shell=k===4?3:2;
        for(let n=0;n<shell;n++){
          const delay=n*.11,u=age-delay;if(u<0)continue;
          const rad=radius*(.235+.162*n)*(1-Math.exp(-u*(4.2-n*.81)));
          const N=quiet?32:89+n*24;
          for(let i=0;i<N;i++){
            const angle=i*2.39996+k+.13*n+.096*u,z=(i+.5)*2/N-1;
            const rr=rad*Math.sqrt(1-z*z)*(.91+.156*frac(i+k*147));
            const off=.51+.47*frac(i*6+k),out=.87+.15*z;
            const dx=Math.cos(angle)*rr*out,dy=Math.sin(angle)*rr*out;
            const sy=y+h*u*u*.075*off;
            const bx=x+dx+5*u*z,by=sy+dy;
            const pulse=.35+.65*Math.pow(.5+.5*Math.cos(i*7.93+u*(9.+off*11.)),3);
            const scale=Math.max(.75,minor/700)*(1.+1.25*pulse);
            const spread=scale*(3.8+1.5*off);
            c.globalAlpha=shine*(.49+.59*pulse)*(.62+z*.24);
            c.drawImage(this.embers[n===0?0:n===2?3:b.col],bx-spread,by-spread,2*spread,2*spread);
            c.fillStyle=n===0?'#ffd077':palette[0];c.fillRect(bx-scale*.5,by-scale*.5,scale,scale);
            if(u<.64&&i%3===1){
              const beam=.11*(1.-u/.65);
              c.beginPath();c.moveTo(bx-dx*beam,by-dy*beam);c.lineTo(bx,by);
              c.strokeStyle=n===0?'#ffc368':tint;c.lineWidth=1.05;c.stroke();
            }
          }
        }
      }
      for(let j=0;j<b.stars.length;j+=quiet?3:1){
        const p=b.stars[j],a=age-.023*p.k;if(a<0)continue;
        const scale=radius*(1.+p.depth*.084);
        const out=s=>1.-Math.exp(-s*p.drag);
        const breeze=s=>s*s*minor*.009*(.41+p.wind*1.34)+s*minor*.004*Math.sin(s*3.36+p.seed)*p.sway;
        const sx=s=>x+p.vx*scale*(out(s)+.109*s)+breeze(s)+Math.sin(s*5.71+p.seed)*s*(.62+1.95*p.sway);
        const sy=s=>y+p.vy*scale*(out(s)+.027*s)+h*p.fall*Math.max(0,s-.088)**2+Math.sin(s*3.2+p.seed)*s*s*p.charge;
        const gy=p.ground*h,head=sy(a),ex=sx(a);
        if(head>=gy){
          const impact=(head-gy)/(h*p.fall*2*Math.max(.5,a-.19));
          if(impact<.59&&p.k>.30&&a<p.life+.63){
            c.globalAlpha=(1-impact/.59)*.80*power*finale;c.fillStyle=tint;
            const groundGlow=5+p.k*10;c.drawImage(sprite,ex-groundGlow,gy-groundGlow*.22,groundGlow*2,groundGlow*.44);
            c.beginPath();c.ellipse(ex,gy,2+p.k*6,1,0,0,tau);c.fill();
            for(let l=0;l<2;l++)c.fillRect(ex+(l?1:-1)*impact*(17+p.k*27),gy-23*impact+60*impact*impact,1.3,1.3);
          }
          continue;
        }
        if(a>=p.life)continue;
        const life=clamp((p.life-a)/.75)*(.63+.37*(.5+.5*Math.sin(a*18+p.seed*3))**2);
        const opacity=life*power*finale*(.71+.29*p.k),tail=Math.min(a,.086+.143*p.k+.25*Math.exp(-a*2.));
        if(ex<-40||ex>w+40||head<-68)continue;
        if(a<1.35){
          const gtail=Math.min(a,.43+.26*p.k);
          c.globalAlpha=opacity*.14;c.strokeStyle=tint;c.lineWidth=minor/700*(2.9+1.35*p.k);
          c.beginPath();c.moveTo(sx(a-gtail),sy(a-gtail));
          c.quadraticCurveTo(sx(a-gtail*.46),sy(a-gtail*.46),ex,head);c.stroke();
        }
        let px=sx(a-tail),py=sy(a-tail);
        for(let l=1;l<=3;l++){
          const u=l/3,s=a-tail*(1-u),nx=sx(s),ny=sy(s);
          c.strokeStyle=l===3?palette[0]:palette[1];c.globalAlpha=opacity*(.19+.71*u*u)*(1.-clamp((a-.61)/.73)*.80);
          c.lineWidth=Math.max(.7,minor/705)*(.68+.60*u+.50*p.k);
          c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();px=nx;py=ny;
        }
        c.globalAlpha=opacity;c.fillStyle=palette[0];const sz=(1.08+p.k*1.44)*Math.max(.80,minor/745);
        const halo=sz*(3.13+2.45*Math.exp(-a*.70));c.drawImage(sprite,ex-halo,head-halo,halo*2,halo*2);
        c.fillRect(ex-sz*.38,head-sz*.38,sz*.76,sz*.76);
        // Short-lived pearls break off the tail and drift at their own speed.
        const n=quiet?3:(a<.92?11:7);
        const duration=Math.min(a,.22+.35*p.k+.22*Math.exp(-a*.73));
        c.fillStyle=tint;
        for(let d=1;d<=n;d++){
          const span=d/n,lag=duration*span*(.91+.08*Math.sin(d*9.7+p.seed)),prev=Math.max(0,a-lag);
          const twinkle=.5+.5*Math.cos(p.seed*1.93+d*4.7+a*(16.+p.charge*11.));
          const grain=sz*(.27+.52*twinkle)*(1-.26*span);
          const qx=sx(prev)+Math.sin(d*7.19+p.seed)*lag*(3.7+19.*p.charge);
          const qy=sy(prev)+lag*(5.8+9.2*Math.sin(p.seed+d*2.41))+8.*lag*lag;
          c.globalAlpha=opacity*(1.-span*.73)*(.47+.68*twinkle);
          c.fillRect(qx,qy,grain,grain);
          if(d%4===1&&p.charge>.51)c.drawImage(sprite,qx-grain*3,qy-grain*3,grain*6,grain*6);
        }
        if(j%4===0&&p.k>.25&&a>.49){
          const start=.45+.61*p.sway,split=a-start;
          if(split>0&&split<1.22){
            const cx=sx(start),cy=sy(start),gold=this.embers[0];
            const spread=radius*(.086+.112*p.k)*(1-Math.exp(-split*3.1));
            const fade=opacity*(1.-split/1.22);
            if(split<.19){c.globalAlpha=fade*(1.-split/.19);c.drawImage(gold,cx-27,cy-27,54,54)}
            for(let l=0;l<9;l++){
              const ang=p.seed+l*tau/9+(.28+.057*l)*split,dist=spread*(.8+.22*Math.sin(ang*3.94));
              const vx=Math.cos(ang)*dist,vy=Math.sin(ang)*dist;
              const px=cx+vx+split*p.vx*32,py=cy+vy+h*(.071*split*split+.046*split);
              const flicker=.58+.4*Math.sin(l*1.7+a*19+p.seed);
              c.globalAlpha=fade*flicker;c.strokeStyle=l%3?tint:'#fff9cf';c.lineWidth=.90;
              c.beginPath();c.moveTo(px-.19*vx,py-.19*vy-h*.010*split);c.lineTo(px,py);c.stroke();
              c.drawImage(l%3?gold:sprite,px-5,py-5,10,10);
            }
          }
        }
        if(j%13===0&&a>.35&&p.k>.5){const r=2.8*life;c.fillRect(ex-r,head,r*2,.68);c.fillRect(ex,head-r,.68,r*2)}
      }
    }
    c.restore();
  }
}
