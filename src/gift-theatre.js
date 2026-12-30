const TAU=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(1,v));
const curve=t=>{const v=clamp(t);return v*v*(3-2*v)};
const noise=i=>{const n=Math.sin(i*19.7123+4.087)*35268.15;return n-Math.floor(n)};

function glimmer(rgb){
  const c=document.createElement('canvas');c.width=c.height=80;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(40,40,0,40,40,40);
  for(const [p,a] of [[0,1],[.08,1],[.2,.55],[.53,.12],[1,0]])g.addColorStop(p,'rgba('+rgb+','+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,80,80);return c;
}
export class GiftTheatre{
  constructor(canvas,images){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.images=images;
    this.gold=glimmer('255,213,137');this.ice=glimmer('174,225,255');
    this.dots=Array.from({length:210},(_,i)=>({u:noise(i+1),v:noise(i+303),q:noise(i+601),a:noise(i+990)*TAU}));
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pointer={x:.52,y:.37};this.phase=0;this.running=false;
    const c=document.createElement('canvas');c.width=360;c.height=90;
    const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.textAlign='center';ctx.font='italic bold 84px Georgia';ctx.fillText('2026',180,74);
    const pix=ctx.getImageData(0,0,360,90).data;this.year=[];
    for(let y=1;y<89;y+=3)for(let x=1;x<359;x+=3)if(pix[(y*360+x)*4+3]>150)this.year.push([x/360-.5,y/90-.5]);
  }
  play(id){
    this.stop();this.id=id;this.phase++;this.zero=performance.now()/1000;this.running=true;
    this.frame();
  }
  stop(){this.running=false;cancelAnimationFrame(this.raf)}
  glow(x,y,r,warm=true,alpha=1){
    this.ctx.globalAlpha=clamp(alpha);this.ctx.drawImage(warm?this.gold:this.ice,x-r,y-r,r*2,r*2);
  }
  sprite(id,x,y,size,angle=0,alpha=1){
    const im=this.images[id];if(!im?.naturalWidth)return;
    const c=this.ctx,ratio=size/Math.max(im.naturalWidth,im.naturalHeight);
    c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=clamp(alpha);
    c.drawImage(im,-im.naturalWidth*ratio/2,-im.naturalHeight*ratio/2,im.naturalWidth*ratio,im.naturalHeight*ratio);c.restore();
  }
  line(x1,y1,x2,y2,color,alpha,width=1){
    const c=this.ctx;c.globalAlpha=clamp(alpha);c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  }
  ring(x,y,rx,ry,angle,alpha,color){
    const c=this.ctx;c.globalAlpha=clamp(alpha);c.strokeStyle=color;c.lineWidth=1.15;c.beginPath();c.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),angle,0,TAU);c.stroke();
  }
  frame(){
    if(!this.running)return;
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,1.5);
    if(this.canvas.width!==Math.round(w*dpr)||this.canvas.height!==Math.round(h*dpr)){
      this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);
    }
    const c=this.ctx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
    const age=performance.now()/1000-this.zero;
    const t=this.reduced?Math.min(age,1.8):age;
    const S=Math.min(w,h),cx=w*.5,cy=h*.40;
    c.save();
    // Each keepsake has its own choreography and interaction.
    switch(this.id){
      case 0: // Snow from the shaken globe spirals outward, then settles.
        for(const d of this.dots){
          const p=(d.v+t*(.047+.073*d.q))%1,wind=Math.sin(t*1.15+d.a)*S*.040;
          const x=d.u*w+wind+(d.u-.5)*Math.exp(-t*1.3)*S*.3,y=p*h;
          if(d.q>.83){c.save();c.translate(x,y);c.rotate(d.a+t*.25);
            for(let a=0;a<3;a++){c.rotate(Math.PI/3);this.line(0,-4-d.q*2,0,4+d.q*2,'#e3f7ff',.66,.9)}c.restore()}
          else this.glow(x,y,2+d.q*4,false,.34+.48*d.q);
        }break;
      case 1: { // Reflections trail behind a little moonboat.
        const p=(t*.085)%1,x=w*(.1+.8*p),y=h*(.62-.11*Math.sin(p*Math.PI));
        for(let k=0;k<13;k++){
          const n=(t*.48+k/13)%1;this.ring(x-n*S*.29,y+n*S*.05,S*(.025+n*.18),S*(.004+.028*n),0,(1-n)*.50,'#ecd49a');
        }
        this.sprite(1,x,y-S*.045,S*.14,Math.sin(t*1.2)*.07);break;
      }
      case 2: // A folded crane leads a changing V formation.
        for(let k=0;k<9;k++){const p=(t*.077+.72-k*.016+1)%1,side=k%2?1:-1;
          this.sprite(2,w*(1.11-p*1.26),h*(.23+.12*Math.sin(p*TAU)+side*Math.ceil(k/2)*.032),S*(.105-.006*k),Math.sin(t*1.65+k)*.12,.97-k*.045)}
        break;
      case 3: // Lantern fireflies drift toward the viewer's finger.
        for(const d of this.dots.slice(0,96)){
          const a=d.a+t*(.16+d.q*.36),r=(.09+.55*d.v)*S;
          this.glow(w*this.pointer.x+Math.cos(a)*r,h*this.pointer.y+Math.sin(a*1.4+d.u)*r*.64,
            4+d.u*10,true,.23+.72*(.5+.5*Math.sin(a*4+d.q))**2);
        }break;
      case 4: // A rotating orrery, with a pearl on each orbit.
        for(let k=0;k<7;k++){
          const r=S*(.18+.043*k),rot=-.29+.035*Math.sin(t*.4+k),a=t*(.40+.05*k)+k;
          this.ring(cx,cy,r,r*.27,rot,.32-k*.019,k%2?'#a9e0eb':'#f3cf93');
          const xx=r*Math.cos(a),yy=r*.27*Math.sin(a);
          this.glow(cx+xx*Math.cos(rot)-yy*Math.sin(rot),cy+xx*Math.sin(rot)+yy*Math.cos(rot),8+k*.8,k%2===0,.95);
        }break;
      case 5: // Gold musical notes travel along a curved five-line staff.
        for(let k=0;k<5;k++){
          c.beginPath();for(let j=0;j<=85;j++){
            const u=j/85,x=u*w,y=h*.39+S*.15*Math.sin(u*TAU+t*.45)+k*5;
            if(j)c.lineTo(x,y);else c.moveTo(x,y);
          }c.globalAlpha=.31;c.strokeStyle='#eacb89';c.lineWidth=.9;c.stroke();
        }
        for(let k=0;k<22;k++){const u=(k/22+t*.045)%1,x=u*w,y=h*.39+S*.15*Math.sin(u*TAU+t*.45)+(k%5)*5;
          c.globalAlpha=.75;c.fillStyle=k%2?'#ffdeb2':'#b8deed';c.font=(15+k%4*3)+'px Georgia';c.fillText(k%3?'♪':'♫',x,y)}
        break;
      case 6: // A small pod crosses the screen through a wake of luminous bubbles.
        for(let k=0;k<3;k++){
          const p=(t*.062+.26-k*.115+1)%1,x=w*(1.24-1.49*p),y=h*(.27+.14*Math.sin(p*TAU+k*.39)+k*.07);
          for(const d of this.dots.slice(0,32)){const f=(d.u+t*.25)%1;
            this.ring(x+S*(.03+f*.32),y-S*f*.14+Math.sin(d.a+t)*S*.02,1+5*f,1+5*f,0,(1-f)*.66,'#a9e6ff')}
          this.sprite(6,x,y,S*(.29-k*.065),-.10+.17*Math.sin(p*TAU),1-k*.13);
        }break;
      case 7: // Meteors fan outward from the compass radiant.
        for(const d of this.dots.slice(0,78)){
          const p=(t*(.18+.15*d.q)+d.u)%1,a=d.a,r=S*(.06+1.1*p*p),x=cx+Math.cos(a)*r,y=h*.25+Math.sin(a)*r*.77;
          const l=S*(.014+.105*p)*d.q;this.line(x-Math.cos(a)*l,y-Math.sin(a)*l*.77,x,y,d.v>.52?'#a7dcff':'#ffe0a4',Math.sin(p*Math.PI)*.65,1.1);
          this.glow(x,y,3+d.v*3,d.v<.52,.8);
        }break;
      case 8: { // Eight lunar phases are cut from the illuminated hemisphere.
        for(let k=0;k<8;k++){
          const a=k*TAU/8+t*.047,x=cx+Math.cos(a)*S*.32,y=cy+Math.sin(a)*S*.19,r=S*.024;
          c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.fillStyle='#e4d5b4';c.globalAlpha=.9;c.fillRect(x-r,y-r,r*2,r*2);
          c.fillStyle='#172336';c.beginPath();c.arc(x+Math.cos(a+this.phase*.63)*r*1.62,y,r,0,TAU);c.fill();c.restore();
        }break;
      }
      case 9: // A village lights up window by window.
        for(let k=0;k<7;k++){
          const x=w*(.07+.142*k),y=h*(.62+.032*Math.sin(k*4)),s=S*(.082+.023*(k%3));
          this.sprite(9,x,y,s,0,.77);this.glow(x,y-s*.02,s*.54,true,curve(t-k*.26)*(.68+.12*Math.sin(t*2+k)));
          for(let j=0;j<4;j++){const p=(t*.14+j*.25)%1;this.glow(x+s*.22+Math.sin(p*4+k)*s*.09,y-s*(.3+p*.75),s*(.08+p*.1),false,.16*(1-p))}
        }break;
      case 10: { // A sleigh writes a gold path across the trees.
        const p=(t*.105+.03)%1,x=w*(-.16+1.34*p),y=h*(.42-.20*Math.sin(p*Math.PI));
        for(const d of this.dots.slice(0,115)){
          const u=Math.max(0,p-d.u*.27),xx=w*(-.16+1.34*u),yy=h*(.42-.20*Math.sin(u*Math.PI));
          this.glow(xx,yy+(d.v-.5)*S*.06*d.u,2+d.q*5,true,(1-d.u)*.8);
        }this.sprite(10,x,y,S*.24,-.19*Math.cos(p*Math.PI));break;
      }
      case 11: { // Sealed letters lift off in a spiral.
        for(let k=0;k<14;k++){const p=(t*.105+k/14)%1,a=p*TAU*1.22+k*.31;
          const x=cx+Math.cos(a)*S*(.10+.45*p),y=h*(.84-.78*p);
          c.save();c.translate(x,y);c.rotate(Math.sin(a)*.38);c.globalAlpha=Math.sin(Math.PI*p)*.87;
          const q=S*(.019+.014*(1-p));c.fillStyle='#f3dec0';c.fillRect(-q,-q*.62,q*2,q*1.24);
          c.beginPath();c.moveTo(-q,-q*.6);c.lineTo(0,q*.12);c.lineTo(q,-q*.6);c.strokeStyle='#a78358';c.stroke();
          c.fillStyle='#ab4348';c.beginPath();c.arc(0,q*.09,Math.max(1.2,q*.14),0,TAU);c.fill();c.restore();
        }break;
      }
      case 12: { // Twelve birth stars release the particles that write the year.
        const u=curve((t-.34)/2.6),span=Math.min(w*.9,S*1.03),base=h*.38;
        const birth=this.dots.slice(0,12).map((d,i)=>[cx+Math.cos(i*TAU/12)*span*.46,base+Math.sin(i*TAU/12)*span*.19]);
        for(let i=0;i<12;i++){const a=birth[i],b=birth[(i+1)%12];this.line(...a,...b,'#edc68a',.24);this.glow(...a,11,true,.87)}
        this.year.forEach(([xx,yy],i)=>{
          const a=birth[i%12],d=this.dots[i%this.dots.length],elbow=Math.sin(u*Math.PI);
          this.glow(a[0]*(1-u)+(cx+xx*span)*u+elbow*Math.cos(d.a)*S*.15,a[1]*(1-u)+(base+yy*span*.28)*u+elbow*Math.sin(d.a)*S*.15,2.3+d.u*2,i%3!==0,.65+.3*Math.sin(t*2+d.a)**2);
        });break;
      }
    }
    c.restore();this.raf=requestAnimationFrame(()=>this.frame());
  }
}
