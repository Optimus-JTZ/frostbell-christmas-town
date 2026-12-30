const tau=Math.PI*2;
const clip=n=>Math.min(1,Math.max(0,n));
const ease=n=>{const t=clip(n);return t*t*(3-2*t)};
const arc=n=>Math.sin(Math.PI*clip(n));
const mix=(a,b,p)=>a+(b-a)*p;
function stroke(c,points,color,width=1){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
}
function shadow(c,x,y,rx,ry,intensity=.43){
  c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(27,14,17,'+intensity+')');g.addColorStop(1,'rgba(23,15,11,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function flake(c,x,y,size,angle,progress,color){
  c.save();c.translate(x,y);c.rotate(angle);c.strokeStyle=color;c.lineWidth=Math.max(.7,size*.056);c.lineCap='round';
  for(let i=0;i<6;i++){
    c.rotate(tau/6);c.beginPath();c.moveTo(0,0);c.lineTo(0,-size*progress);
    for(const [base,spread] of [[.41,.21],[.64,.19],[.81,.11]]){
      const wing=clip((progress-base)*4)*spread;
      if(!wing)continue;
      for(const s of [-1,1]){c.moveTo(0,-size*base);c.lineTo(s*size*wing,-size*(base+wing))}
    }c.stroke();
  }c.restore();
}
function moth(T,x,y,w,t,turn=0,alpha=1){
  const c=T.c;c.save();c.translate(x,y);c.rotate(turn);c.scale(.41+.59*Math.abs(Math.cos(t*8)),1);
  T.image('butterfly',0,0,w,0,1,alpha);c.restore();
}
function stamp(c,x,y,r,tint){
  c.save();c.translate(x,y);c.rotate(-.36);c.fillStyle=tint;
  for(const k of [-1,1]){
    c.beginPath();c.ellipse(k*r*.47,0,r*.34,r*.76,k*.15,0,tau);c.fill();
  }c.restore();
}
function musicalStaff(T,t,origX,origY){
  const c=T.c;c.save();const p=ease(t/.8)*(1-ease((t-4)/1.6));c.globalAlpha*=.62*p;
  for(let j=0;j<5;j++){const points=[];for(let i=0;i<=60;i++){
    const k=i/60;points.push([origX-230*k,origY-74*k-25*Math.sin(k*4+t*.5)+j*3.2]);
  }stroke(c,points,'#eac98e',.85)}
  for(let i=0;i<8;i++){
    const k=(t*.18+i*.125)%1,x=origX-230*k,y=origY-74*k-25*Math.sin(k*4+t*.5)+[0,3,7,1.5,8,5,3,11][i];
    c.fillStyle='#fff1c4';c.beginPath();c.ellipse(x,y,4.1,2.7,-.47,0,tau);c.fill();stroke(c,[[x+3,y-1],[x+3,y-12]],'#f6deb2',1.2);
  }c.restore();
}
function envelope(T,x,y,w,tilt){
  const c=T.c;c.save();c.translate(x,y);c.rotate(tilt);c.shadowColor='#3b1b26';c.shadowBlur=3;c.shadowOffsetY=2;
  c.fillStyle='#dfc89f';c.fillRect(-w/2,-w*.32,w,w*.64);c.shadowBlur=0;c.shadowOffsetY=0;
  stroke(c,[[-w*.48,-w*.30],[0,w*.026],[w*.49,-w*.30]],'#987852',Math.max(1,w*.02));
  c.fillStyle='#8c2f2c';c.beginPath();c.arc(0,w*.018,w*.071,0,tau);c.fill();c.restore();
}
export function booksOnSill(T){
  const c=T.c;c.save();c.translate(1623,425);c.rotate(-.035);shadow(c,0,0,30,3,.40);
  for(const [x,y,w,col,turn] of [[0,-3,45,'#623d35',.01],[-2,-10,41,'#2c524a',-.055],[1,-16,37,'#592e34',.06]]){
    c.save();c.translate(x,y);c.rotate(turn);c.fillStyle=col;c.fillRect(-w*.5,-5,w,7);
    c.fillStyle='#cbb396';c.fillRect(-w*.5+8,-3,w-9,3.5);stroke(c,[[w*.5-1,-1],[-w*.26,-1]],'#a18a69',.56);
    for(const p of [.08,.16]){c.fillStyle='#bc975d';c.fillRect(-w*.5+w*p,-4,.8,5)}c.restore();
  }c.restore();
}
export function trayMagic(T,id,t){
  const c=T.c;
  switch(id){
  case 'fire': {
    const u=ease((t-.18)/4.45),height=arc(u),x=278+319*u,y=665+72*u-120*height;
    if(!height)break;
    c.save();c.globalAlpha*=.24*arc(Math.min(1,u+.04));c.filter='brightness(0)';
    T.image('stag',x-18,y-57-19*height,42+99*height,-.23+.36*u,-1);c.restore();
    shadow(c,x,674+71*u,14+26*height,3.3);
    for(let j=0;j<6;j++){const f=clip((u-j*.12)*7)*(1-ease((u-j*.12-.18)*4));c.save();c.globalAlpha*=f*.6;stamp(c,292+j*46,691+7*j,4,'#f1bf76');c.restore()}
    T.image('stag',x,y,35+73*height,-.19+.30*u,-1,Math.min(1,height*8));T.light(x-9,y-31,12,.25*height);break;
  }
  case 'snow': {
    const u=ease((t-.75)/2.4),out=1-ease((t-4.35)/1.15);
    for(let j=0;j<10;j++){const p=(t*.19+j*.109)%1;flake(c,351+Math.sin(j*18.2+p*4)*p*145,453+p*246,3+9*p,p+j,ease(p*5),'rgba(218,239,249,'+.87*arc(p)+')')}
    if(u){shadow(c,377,705,26*u,4,.32*out);T.image('snowman',377,704-27*u,45*u,Math.sin(t*3)*.07,1,out)}break;
  }
  case 'letter':case 'present': {
    const letter=id==='letter',u=ease(t/1.14),x=letter?431-45*u:155+63*u,y=letter?432+135*u-53*arc(u):704+16*u-38*arc(u);
    T.image('postmouse',x,y,22+45*u,-.22+.22*u,letter?-1:1,u);
    envelope(T,x+(letter?-22:23),y-9,22+8*u,(letter?-.13:.13)+.2*arc(u));
    if(!letter){const a=ease(t/.68);for(const s of [-1,1]){
      const path=[];for(let n=0;n<=20;n++){const z=n/20;path.push([158+s*(9+64*a)*z,686-15*a*Math.sin(z*7)*(1-z)-29*a*z+11*z*z])}stroke(c,path,'#d5a760',2.5);
    }}break;
  }
  case 'lantern':case 'books': {
    const books=id==='books',ox=books?1626:119,oy=books?403:278;
    for(let j=0;j<(books?2:4);j++){
      const p=clip((t-j*.27)/4.7);if(!p||p===1)continue;
      const x=ox+(books?-1:1)*p*(174+30*j),y=oy-73*arc(p)+Math.sin(p*8+j)*18*p-31*p;
      T.beam(x,y,18*arc(p),.24);moth(T,x,y,17+27*arc(p),t+j,Math.sin(p*7+j)*.27,arc(p)**.45);
    }break;
  }
  case 'wreath': {
    const u=arc(t/5.45);T.image('bell',302,149,52+u*13,.37*Math.sin(t*6)*Math.exp(-t*.34),1,Math.min(1,u*8));
    for(let j=0;j<17;j++){const p=(t*.28+j/17)%1,a=p*tau;T.star(312+Math.cos(a)*98,142+Math.sin(a)*98,1.5+3*arc(p),u*(1-p),j%3?'#f5d590':'#fac6be')}break;
  }
  case 'candy': {
    for(let k=0;k<3;k++){const p=clip((t-.8-.21*k)/3.6);if(!p||p===1)continue;
      const ground=697+14*k,x=280+(40+k*41)*p,y=ground-215*(1-p)**3-42*Math.abs(Math.sin(p*Math.PI*3))*(1-p);
      shadow(c,x,ground,9+8*p,2.6);T.image('mint',x,y,17+7*p,p*(k+1)*3,1,Math.min(1,(1-p)*9));
    }break;
  }
  case 'bear':case 'cocoa':case 'marshmallow': {
    const bear=id==='bear',combo=id==='marshmallow',u=ease((t-.35)/4.4),alpha=arc(u)**.45;
    const x=(bear?484:1431)+(bear?77:-63)*u+Math.sin(u*7)*13,y=(bear?585:503)-(combo?170:107)*u;
    if(alpha){T.image('balloon',x,y,18+(combo?77:46)*arc(u),.10*Math.sin(t*2),1,alpha);if(bear)T.image('postmouse',x,y+15+15*arc(u),14+8*arc(u),.08,1,alpha)}
    break;
  }
  case 'blocks': {
    const p=ease(t/2.8);T.image('postmouse',13+151*p,753-5*Math.abs(Math.sin(t*9)),34,-.05,1,arc(t/5.4)**.45);break;
  }
  case 'gram':case 'duet': {
    musicalStaff(T,t,1138,393);
    if(id==='duet'){const p=clip(t/6);moth(T,1192-175*arc(p),314-146*p,42*arc(p),t,.2);T.image('bird',966+102*Math.sin(p*tau),182+93*p-42*arc(p),30*arc(p),.12,-1)}break;
  }
  case 'bridge':case 'finale': {
    for(let j=0;j<4;j++){
      const p=clip((t-.28*j)/6);if(!p||p>=1)continue;
      const x=1490-1100*p,y=255-161*arc(p)-12*Math.abs(Math.sin(p*18))+8*j;
      T.image('stag',x,y,35+16*arc(p),-.17*Math.cos(p*10),-1,arc(p)**.5);
      for(let k=0;k<3;k++){const xx=x+11*k,yy=y+24+3*k;c.save();c.globalAlpha*=.48/(k+1);stamp(c,xx,yy,3.4,'#f3cf97');c.restore()}
    }break;
  }
  case 'clock': {
    const swing=Math.sin(t*5.2),u=arc(t/5.4);c.save();c.translate(1223,225);c.rotate(swing*.16);
    stroke(c,[[0,0],[0,52]],'rgba(201,160,90,'+u+')',1.7);c.fillStyle='rgba(193,151,76,'+u+')';c.beginPath();c.ellipse(0,52,5.5,8,0,0,tau);c.fill();c.restore();
    break;
  }
  case 'window':case 'moon':case 'village': {
    const moon=id==='moon',night=id==='window',u=clip(t/4.25),ox=moon?1526:1424,oy=moon?112:392;
    const xs=[ox,1440,1380,1457,1536,1582],ys=[oy,312,276,248,264,267];
    const count=5*u,points=[[xs[0],ys[0]]];for(let i=1;i<=Math.floor(count);i++)points.push([xs[i],ys[i]]);
    const k=Math.min(4,Math.floor(count)),f=count-k,x=mix(xs[k],xs[k+1],f),y=mix(ys[k],ys[k+1],f)-13*arc(f);points.push([x,y]);
    if(!night){c.save();c.globalAlpha*=.7*arc(t/5.4);c.setLineDash([2,5]);stroke(c,points,'#ead5a4',1);c.restore();T.star(x,y,5,arc(t/5.4));T.light(x,y,12,.33)}
    else {T.image('stag',1354+102*u,285-5*arc(u),16,Math.sin(t*6)*.05,1,arc(u));}break;
  }
  case 'cookies':case 'house': {
    const house=id==='house',p=clip((t-.35)/4.1);if(!p||p===1)break;
    const x=(house?1554:1332)+(house?-48:61)*Math.sin(p*Math.PI),y=house?549:558;
    shadow(c,x,y+3,14,2.5);T.image('postmouse',x,y-14-2.8*Math.abs(Math.sin(t*11)),27,Math.sin(t*7)*.06,p>.5?1:-1,arc(p)**.5);
    break;
  }
  case 'runner': {
    const u=ease(t/2.8);c.save();c.translate(1422,647);c.scale(.82,1);
    for(let j=0;j<6;j++){const a=j*tau/6;for(let k=1;k<=8*u;k++){
      const x=Math.cos(a)*k*3.85,y=Math.sin(a)*k*3.85;
      for(const s of [-1,1])stroke(c,[[x-1.4,y-s*1.35],[x+1.4,y+s*1.35]],'#f8e0b3',1.15);
    }}c.restore();break;
  }
  case 'berries': {
    for(let j=0;j<7;j++){const a=(j/7)*tau,u=clip((t-j*.16)/3.6);if(!u||u===1)continue;
      const x=1573+Math.sin(a)*32*u,y=367-53*u+Math.cos(a)*14*u;
      c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#7c9b6a';c.beginPath();c.ellipse(0,-5,2.3,5,.43,0,tau);c.fill();c.restore();T.light(x-2,y-4,3.3,arc(u));}break;
  }
  case 'bauble': {
    const [x,y]=T.anchor('ruby'),u=ease(t/1.1)*(1-ease((t-3.55)/1.65)),r=39*u;
    if(!r)break;c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    const sky=c.createRadialGradient(-r*.2,-r*.35,0,0,0,r);sky.addColorStop(0,'#22364e');sky.addColorStop(.75,'#3d4156');sky.addColorStop(1,'#af7770');c.fillStyle=sky;c.fillRect(-r,-r,2*r,2*r);
    for(let j=0;j<25;j++)T.star(Math.sin(j*8.91)*r,Math.sin(j*14.121+t*.32)*r,1+(j%3)*.49,.8);
    T.image('snowman',1,r*.37,r*.90,0,1,u);stroke(c,[[-r*.68,-r*.41],[-r*.49,-r*.66],[-r*.26,-r*.77]],'#ffe4c4',1);c.restore();break;
  }
  case 'star': {
    const [x,y]=T.anchor('tip');for(let j=0;j<5;j++){const p=clip((t-j*.13)/3.4);if(!p||p===1)continue;
      const a=p*tau*1.55+j*.72;T.star(x+Math.sin(a)*(10+157*p),y+418*p,3.6,arc(p));T.light(x+Math.sin(a)*(10+157*p),y+418*p,13,arc(p)*.56)}
    break;
  }
  }
}
