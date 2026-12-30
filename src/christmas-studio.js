import * as T from './three.module.min.js';
import {combine,joint,placard} from './boutique.js';
import {put,littleModel} from './sugarloaf.js';
import {group,block,ball,band,rod,star,halo,rand,tau} from './town-kit.js';

const gold=0xf1af42,evergreen=0x135649,red=0xb51429,light=0xffda7d,brass=0xbc692a;
function batch(s,g,painted=false){
  g.updateWorldMatrix(true,true);combine(g,s,painted);
  for(const k of [...g.children])if(k.isGroup)k.removeFromParent()
}
function radiant(s,root,spots,colour){
  if(!spots.length)return;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(spots.flat(),3));
  const m=new T.ShaderMaterial({uniforms:{time:s.uni.time,hue:{value:new T.Color(colour)}},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`uniform float time;
    varying float pulse;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);
      pulse=pow(max(0.,sin(time*1.73+position.x*52.+position.z*1.38+position.y*7.7)),10.);
      gl_PointSize=clamp((381.+398.*pulse)/max(.12,-p.z),3.,124.);
      gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform vec3 hue;varying float pulse;
    void main(){
      vec2 u=abs(gl_PointCoord-.5);
      float d=dot(u,u),a=max(0.,.5-length(u));
      float streak=a*a*exp(-95.*min(u.x,u.y));
      float k=.19*exp(-16.*d)+.324*exp(-140.*d)+pulse*(.58*exp(-280.*d)+2.36*streak);
      gl_FragColor=vec4(hue,k);}`});
  s.materials.add(m);root.add(new T.Points(geo,m))
}
export function homeStudio(s,hearth,pony){
  for(const fixed of [s.branches,s.pile,...s.garlands])batch(s,fixed,true);
  s.part('Chimney',0,0,0,0,1,hearth);
  s.part('Stitches',0,0,0,0,1,s.seats.bear.obj);
  s.part('PlushPatch',0,0,0,0,1,s.seats.bear.head);
  s.part('Prancer',0,0,0,0,1,pony);
  for(const sign of [-1,1])s.part('NoelChest',0,0,-.106*sign,sign>0?0:Math.PI,1,s.chest);
  for(const side of [-1,1])halo(hearth,side*1.916,4.203,.286,1.38,0xff9737,.7);
  const tree=s.tree,g=group(tree),shine=[];
  const part=(name,x,y,z,yaw,sc,roll=0)=>{
    const o=put(g,s.tablet?littleModel(name):name,null,x,y,z);
    o.rotation.set(0,yaw,roll,'YXZ');o.scale.setScalar(sc);return o
  };
  // Garland geometry stays on the rotating fir, including its animated glints.
  for(let row=0;row<5;row++){
    const count=4+row*2,y=5.56-row*1.048;
    for(let j=0;j<count;j++){
      const a=tau*j/count+row*.874+.288;
      const r=.19+2.77*((6.23-y)/5.714)**.85;
      const pos=(a,h=0,extra=0)=>[(r+extra)*Math.sin(a),y+h,(r+extra)*Math.cos(a)];
      let last=pos(a,0,.004);
      const seg=s.tablet?8:12;
      for(let k=1;k<=seg;k++){
        const w=k/seg,b=a+w*tau/count,h=-Math.sin(Math.PI*w)*(.241+.03*row);
        const p=pos(b,h,.015-.51*h);
        rod(g,last,p,.009,gold,4);
        if(k%2===1){
          const rad=k===5?.034:.024;
          ball(g,...p,rad,rad,rad,light,true);
          shine.push(pos(b,h,.071-.51*h))
        }
        last=p
      }
      const theta=(((a+Math.PI)%tau)+tau)%tau-Math.PI;
      const close=s.tablet&&Math.abs(theta)>1.646;
      if(close&&j%2)continue;
      if(!(j%2))part('SatinBow',...pos(a,0,.106),a,.205+row*.029,.2*Math.cos(a*9));
      else if((j+row)%3===1)part('CandyCrook',...pos(a,-.094,.132),a,.454+.018*row,.44);
      else part((j+row)%3?'Pomegranate':'Carillon',...pos(a,-.266,.248),a,.76+.063*row,.119*Math.sin(j))
    }
  }
  part('SatinBow',0,5.874,.461,0,.503,-.044);
  batch(s,g);radiant(s,tree,shine,0xffbf5c);
  // A close trim of feathered Nordmann tips. One cutout batch, no alpha sorting.
  sprigs(s,tree);
  const tr=group(s.walls[0]);
  for(const a of [1,-1]){
    const q=put(tr,s.tablet?littleModel('SatinBow'):'SatinBow',null,6.6*a,5.06,.72);
    q.scale.setScalar(.404);
    for(let i=0;i<4;i++){
      let x=(5.661+i*.514)*a,h=5.035-(i%2)*.45,rad=i%2?.127:.086;
      rod(tr,[x,5.437,.646],[x,h,.646],.009,gold,5);
      star(tr,x,h,.646,rad,gold)
    }
  }
  batch(s,tr)
}
let leaves;
function sprigs(s,tree){
  if(!leaves){
    let c=document.createElement('canvas');c.width=256;c.height=256;
    const p=c.getContext('2d');
    function shoot(x,y,x1,y1,l,count,seed){
      const dx=x1-x,dy=y1-y,len=Math.hypot(dx,dy);
      p.strokeStyle='#6c683a';p.lineWidth=3;p.beginPath();p.moveTo(x,y);p.lineTo(x1,y1);p.stroke();
      for(let i=0;i<count;i++)for(const side of [-1,1]){
        const f=i/count,n=seed+i*21+side,dist=(.62+.56*rand(n))*l*(1-.603*f);
        let u=dx/len,v=dy/len;
        const w=(.348+.323*rand(n+99))*side,xx=x+dx*f,yy=y+dy*f;
        const tip=[xx+dist*(u-w*v),yy+dist*(v+w*u)];
        const t=rand(n+41);
        p.beginPath();p.moveTo(xx,yy);p.quadraticCurveTo(xx+dist*(u*.732-v*w*.75),yy+dist*(v*.732+u*w*.75),...tip);
        p.lineCap='round';p.lineWidth=3.6+rand(n+84)*2.41;
        p.strokeStyle=['#06422e','#176040','#28714e','#387f4f','#7a9b59'][Math.min(4,Math.floor(t*2.9+f*1.74))];p.stroke()
      }
    }
    for(let k=0;k<4;k++)for(const side of [-1,1])shoot(128,231-k*37,128+side*(84-k*11),156-k*33,35,26,k*57+side);
    shoot(128,246,128,29,36,56,666);leaves=new T.CanvasTexture(c);leaves.colorSpace=T.SRGBColorSpace
  }
  const verts=[],uv=[],col=[],face=[],norm=[];
  for(let i=0;i<15;i++){
    const h=(i+1)/15,n=Math.ceil((14+h*24)*(s.tablet?.76:1));
    for(let j=0;j<n;j++){
      const seed=100*i+j,a=2.399*i+j*tau/n,dx=Math.sin(a),dz=Math.cos(a);
      const r=(.116+2.635*h**.84)*(.935+.124*rand(seed+21)),y=6.233-h*5.587+rand(seed+51)*.18;
      const len=.304+h*.57,span=len*.427,tip=rand(seed+231)*.47-.217,lean=-.134+rand(seed+60)*.28,roll=(rand(seed+991)-.5)*1.7;
      const off=verts.length/3;
      for(let row=0;row<=2;row++)for(let k of [-1,1]){
        const u=row*.5,x=k*span*Math.cos(roll)+u*lean,q=r+len*(u-.88),ht=y+tip*u+.258*len*(1-u)**2+k*span*Math.sin(roll);
        verts.push(dx*q+dz*x,ht,dz*q-dx*x);uv.push(k<0?0:1,u);
        norm.push(dx*.66-dz*Math.sin(roll),.7,dz*.66+dx*Math.sin(roll));col.push(.277+u*.943,.31+.864*u,.264+1.239*u)
      }
      face.push(off,off+2,off+1,off+1,off+2,off+3,off+2,off+4,off+3,off+3,off+4,off+5)
    }
  }
  const geo=new T.BufferGeometry();
  for(const [k,buf] of Object.entries({position:verts,uv,color:col,normal:norm}))geo.setAttribute(k,new T.Float32BufferAttribute(buf,k==='uv'?2:3));
  geo.setIndex(face);
  const mat=s.fronds(leaves);mat.side=T.DoubleSide;
  const obj=new T.Mesh(geo,mat);obj.userData.noShadow=true;tree.add(obj)
}

// The rotation of every movement is integrated from the same axle distance.
// Stopping at the signal actually winds down the whole escapement.
export function toyStudio(b,car,jack){
  const s=b.s,parts=[],shine=[],spring=b.effects.find(q=>q.id==='play2');
  b.part(b.back,'Horologist',-.713,0,.715);
  const rodset=joint(car.units[0]);b.part(rodset,'DrivingBar');
  for(const c of car.units.slice(1))b.part(c,'GoldLine');
  function gear(g,x,y,z,r,ratio){
    const p=joint(g,x,y,z);
    b.part(p,'Clockwork',0,0,0,r);parts.push([p,ratio])
  }
  for(const side of [-1,1]){
    const wall=side<0?b.left:b.right;
    const u=group(wall,2.019*side,1.618,.248);
    b.part(u,'SteamCase');
    gear(u,-.423,1.881,.436,.655,.73);gear(u,.647,1.567,.491,.41,-1.16);
    gear(u,.486,2.372,.513,.337,1.42);
    const a=group(b.back,-.71+side*3.607,5.232,.849);
    gear(a,.036,0,.073,.706,side*.596);
    gear(a,.744*side,.816,.191,.351,-side*1.19);
    // lit arcade behind the train
    for(let i=0;i<21;i++){
      const q=i*Math.PI/40,x=-.713+side*3.572*Math.cos(q),y=2.827+3.327*Math.sin(q);
      shine.push([x,y,1.171])
    }
    const box=group(b.back,side*5.444,.02,.499);
    b.part(box,'TicketCase',-.07,0,1.501,.768,side*.23);
    b.part(wall,'TicketCase',side*4.226,0,.869,1.07,-side*.33);
    b.s.box(side*7.51,5.226,1.13,1.726);
    for(let k=0;k<5;k++){
      let x=(1.04+k*1.113)*side;
      const h=6.207-.173*Math.sin(k*1.66);
      let q=group(b.roof,x,h,-.037);
      rod(q,[0,0,0],[0,1.372,0],.009,brass);
      if(k%2===0)star(q,0,-.09,0,.139,gold);
      else b.part(q,'Carillon',0,-.22,0,.842)
    }
  }
  radiant(s,b.back,shine,0xffc163);
  const sky=b.zone();sky.userData.noShadow=true;
  const dirigible=joint(sky,-3.946,5.177,.269),prop=joint(dirigible,-1.589,0,0);
  b.part(dirigible,'Starlight');b.part(prop,'PropSpin');
  for(let k of [-1,1])rod(dirigible,[.771*k,.484,0],[.771*k,2.98,0],.009,brass);
  const coil=joint(jack,0,.251,0);
  for(let i=1;i<=54;i++){
    const pt=j=>[.227*Math.cos(j*.677),j/54,.227*Math.sin(j*.677)];
    rod(coil,pt(i-1),pt(i),.026,brass,5)
  }
  const handle=joint(jack,0,.53,.878);
  b.part(handle,'KeyBow');
  let pos=0;
  b.time.push((t,c,dt)=>{
    const a=-car.d/(.124*car.scale);
    rodset.position.set(.074*Math.cos(a),.136+.074*Math.sin(a),0);
    pos+=car.speed*dt;
    for(const [q,r] of parts)q.rotation.z=pos*r;
    dirigible.position.y=5.13+.126*Math.cos(pos*.441);
    dirigible.position.x=-3.962+1.4*Math.sin(pos*.21-1.41);
    dirigible.rotation.set(.063*Math.sin(.837*t),-.215+.116*Math.sin(.47*t),.061*Math.cos(.71*t));
    prop.rotation.x=pos*5;
    sky.visible=c.position.distanceToSquared(dirigible.position)>3.61;
    const u=t-(s.events.play2??-15);
    handle.rotation.z=-Math.min(1,Math.max(0,u*.626))*tau*2;
    const bounce=spring.on(t);
    coil.visible=bounce>.001;coil.scale.y=.181+bounce*(1.107+.613*Math.abs(Math.sin(6*t)))
  })
}
export function bakeryStudio(b,oven,mixer,deck,peel){
  b.part(oven,'VienneseTile',0,0,0,1.123);
  b.part(mixer,'Patissier',-.232,1.289,0,1.352);
  for(const k of [-1,1]){
    const w=k<0?b.left:b.right;
    for(const [x,y] of [[1.6*k,2.186],[5.53*k,2.033]])b.part(w,'Pantry',x,y,.379,.998);
    const sign=group(oven,1.492*k,4.802,1.039);
    for(let j=0;j<5;j++){
      const q=(j-2)*.116;
      rod(sign,[0,-.231,0],[k*.211*Math.sin(q*4),.156,0],.009,gold,4);
      ball(sign,k*.209*Math.sin(q*4),.164-.114*Math.abs(Math.sin(q*4)),0,.039,.096,.021,gold).rotation.z=-k*q*3
    }
    for(let o of [deck,mixer]){
      const y=o===mixer?.631:.664,d=o===mixer?.675:.679;
      for(let x of [-1,0,1]){
        let u=x*(o===mixer?.823:.86);
        for(let i of [-1,1]){
          block(o,u+.27*i,y,k*d,.012,.434,.025,gold);
          block(o,u,y+i*.216,k*d,.548,.012,.025,gold)
        }
      }
    }
  }
  // Tiny tier of macarons next to the mixer. The box remains clear of both handles.
  for(let i=0;i<3;i++)b.part(mixer,'Macaron',-.994+.033*Math.sin(i),1.258+.145*i,.437,.79,.154*i,[[0xf4bf55,0xc13353,0x3f9184][i]]);
  placard(deck,0,1.753,.649,.767,.283,'FRESH',evergreen,0xffe8bf);
  const ar=group(b.back,-2.37,5.633,.86);
  for(const side of [-1,1]){
    b.part(ar,'SatinBow',side*1.959,-.363,.162,.326);
    for(let i=1;i<(side===-1?7:10);i++){
      const x=2.237*side+i*.446*side,y=-.283-.417*Math.sin(i*.43);
      rod(ar,[x,y,.109],[x,.551,.109],.01,brass,4);
      if(i%2)b.part(ar,'Pomegranate',x,y,.106,.7);
      else star(ar,x,y,.106,.106,gold)
    }
  }
}
