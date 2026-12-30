// Behind the railway. Model the silhouette, paint the window light into
// vertex colours and batch each hillside independently for frustum culling.
import * as T from './three.module.min.js';
import {group,tau,rand} from './town-kit.js';
const sides=[-1,1],glaze=0xebe6f7,frost=0xb5c9ee,pearl=0xffeac4,honey=0xffb951,slate=0x293566,teal=0x167284,rose=0xc84159,brass=0xdd8f45;
const cuts=[0x466ba8,0x308889,0x933851,0xcd7662,0x5e4d90,0x457dac],covers=[0x273263,0x226275,0x6e2d54,0x3c56a1];
const plain=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
let needles;
function mason(g,lights){
 const trees={p:[],idx:[],uv:[]};
 if(!needles){
   const map=new T.TextureLoader().load('./room/fir-ridge.webp');
   map.colorSpace=T.SRGBColorSpace;
   needles=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.31})
 }
 g.updateWorldMatrix(true,false);
 function glow(x,y,z,size,c=0xffad53){
   const v=new T.Vector3(x,y,z+.128).applyMatrix4(g.matrixWorld);
   lights.push([v.x,v.y,v.z,-size,c])
 }
 const p=[],c=[],idx=[],ink=new T.Color();
 function vert(x,y,z,color,k=1){
   const id=p.length/3;p.push(x,y,z);ink.set(color).multiplyScalar(k);c.push(ink.r,ink.g,ink.b);return id
 }
 function pane(x,y,z,w,h,color,k=1){
   const n=vert(x-w/2,y,z,color,k);vert(x+w/2,y,z,color,k);vert(x+w/2,y+h,z,color);vert(x-w/2,y+h,z,color);
   idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 function tri(a,b,q,color,fac=1){idx.push(vert(...a,color,fac),vert(...b,color,fac),vert(...q,color))}
 function quad(a,b,d,e,color,k=1,u=k){
   const n=vert(...a,color,k);vert(...b,color,k);vert(...d,color,u);vert(...e,color,u);idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 function box(x,y,z,w,h,d,color,lit=1){
   const l=x-w/2,r=x+w/2,a=z+d/2,b=z-d/2;
   quad([l,y,a],[r,y,a],[r,y+h,a],[l,y+h,a],color,.56*lit,lit);
   for(let s of [l,r])quad([s,y,b],[s,y,a],[s,y+h,a],[s,y+h,b],color,.32*lit,.69*lit);
   quad([l,y+h,b],[r,y+h,b],[r,y+h,a],[l,y+h,a],color,1.16*lit);
   quad([l,y,b],[r,y,b],[r,y+h,b],[l,y+h,b],color,.53*lit)
 }
 function shaft(x,y,z,r,h,n,profile){
   for(let j=0;j<n;j++){
     const a=(j-.5)*tau/n,b=(j+.5)*tau/n,light=.7+.264*Math.cos(a+.96);
     const point=(v,f)=>[x+r*v[1]*Math.sin(f),y+h*v[0],z+r*v[1]*Math.cos(f)];
     for(let i=1;i<profile.length;i++){
       const v=profile[i-1],w=profile[i],f=w[3]||1;
       const hue=Array.isArray(w[2])?w[2][j%w[2].length]:w[2];
       quad(point(v,a),point(v,b),point(w,b),point(w,a),hue,light*f*.74,light*f*1.07)
     }
   }
 }
 function hill(x,z,h,w,d,col){
   const n=14,q=[];
   for(let j=0;j<n;j++){
     const a=tau*j/n,k=.98+.13*rand(j+x*55+z);
     q.push([[x+w*Math.sin(a)*k,-.51,z+d*Math.cos(a)*k],[x+w*.72*Math.sin(a),h*(.47+.21*rand(j+z)),z+d*.72*Math.cos(a)],[x+w*.44*Math.sin(a),h*(.72+.16*rand(j*19+z)),z+d*.42*Math.cos(a)]])
   }
   const high=[x,h,z];
   for(let j=0;j<n;j++){
     const a=q[j],b=q[(j+1)%n],bri=.94-.123*Math.sin((j+.5)*tau/n);
     quad(a[0],b[0],b[1],a[1],col,.369,bri*.648);quad(a[1],b[1],b[2],a[2],col,bri*.648,bri);tri(a[2],b[2],high,col,bri)
   }
 }
 // Six sloping sprays intersect at the trunk. The silhouette is taken from
 // the near 3D cedar. The inclined planes leave a crown visible overhead.
 function cedar(x,y,z,h,seed){
   const tile=(Math.abs(Math.floor(seed))%4)*.25;
   const base=trees.p.length/3;
   for(let k=0;k<3;k++){
     const a=seed*1.493+k*Math.PI/3,cs=Math.cos(a),sn=Math.sin(a);
     for(let j=0;j<3;j++){
       const n=trees.p.length/3,dx=(j-1)*.408*h;
       for(let m=0;m<2;m++){
         const q=m?0:Math.abs(j-1)*.104*h;
         trees.p.push(x+dx*cs+q*sn,y+h*(m?1.064:-.021),z-dx*sn+q*cs);
         trees.uv.push(tile+.002+.123*j,m);
       }
       if(j)trees.idx.push(n-2,n,n+1,n-2,n+1,n-1)
     }
   }
   if(seed%4===1)for(let j=0;j<5;j++){
     const a=j*4.9,dy=.323+j*.119;
     glow(x+Math.cos(a)*h*.293*(1-dy),y+h*dy,z+.115*h,.49*h,0xffc265)
   }
 }
 function lancet(x,y,z,w,h,tint,full=true){
   pane(x,y-.076,z,w*1.28,h*1.13,slate);pane(x,y,z+.014,w,h,tint,1.68);
   tri([x-w/2,y+h,z+.014],[x+w/2,y+h,z+.014],[x,y+h+w*.59,z+.014],tint);
   if(full)glow(x,y+h*.55,z,2.615);
   if(full){pane(x,y,z+.036,w*.096,h*1.08,0x63324a);pane(x,y+h*.592,z+.037,w,h*.068,0x63324a)}
 }
 function chalet(x,y,z,s,h,i){
   const w=1.38*s,d=1.27*s,fg=cuts[i%6],cap=covers[(i+1)%4],top=y+h+1.679*s;
   box(x,y-1.34,z,w*2,h+1.34,d*2,fg);
   const f=z+d+.024,e=y+h-.13;
   tri([x-w,e,f],[x+w,e,f],[x,top,f],fg);
   for(const j of [0,1]){
     const a=e-.564-s*1.02-j*1.41*s;
     if(a<y-.836)continue;
     pane(x,a-.17,f+.025,w*2,.142,0x613958);
     for(const k of [-1,0,1])lancet(x+k*.842*s,a,f+.058,.447*s,.949*s,(j+k+i)%4?honey:pearl,j===0)
   }
   pane(x,e-.051,f+.195,w*2.167,.13,cap);
   pane(x,e+.076,f+.21,w*2.22,.075,glaze);
   lancet(x,e+.178,f+.109,.523*s,.717*s,pearl);
   for(const sign of sides){
     const l=x+sign*(w+.232),r=x+sign*(w+.16),back=z-d-.214,front=z+d+.252;
     quad([l,e-.25,front],[l,e-.25,back],[x,top,back],[x,top,front],cap,.56,.838);
     quad([r,e+.095,front],[r,e+.095,back],[x,top+.15,back],[x,top+.15,front],glaze,sign>0?.512:.839,1.02);
     quad([l,e-.25,front],[r,e+.095,front],[x,top+.15,front],[x,top,front],brass);
     quad([l,e-.25,front],[l,e-.25,back],[r,e+.095,back],[r,e+.095,front],cap);
     pane(x+sign*w*.94,y-.4,f+.081,.137,h+.37,cap);
     const xp=x+sign*.851*s;
     pane(xp,e+.042,f+.051,.117,.692*s,cap);
     quad([x+sign*w*.83,e-.179,f+.127],[x+sign*w*.95,e-.179,f+.127],[x+sign*.262*s,e+.963*s,f+.127],[x+sign*.219*s,e+.89*s,f+.127],cap);
     for(let j=0;j<3;j++){
       const b=z+(j-1)*.798*s,l=x+sign*(w+.012),a=e-s*1.521;
       quad([l,a,b-.219],[l,a,b+.219],[l,a+.919,b+.219],[l,a+.919,b-.219],honey,.679,1.522);
       quad([l+.033*sign,a+.443,b-.24],[l+.033*sign,a+.443,b+.24],[l+.033*sign,a+.507,b+.24],[l+.033*sign,a+.507,b-.24],cap)
     }
     for(let j=0;j<5;j++)pane(x+sign*(j+.35)*w*.206,e+(5-j)*.325*s-.206,front+.04,.072,.078,honey)
   }
   box(x+.886*s,top-1.32*s,z-.29,.38*s,1.601*s,.437*s,cap);
   box(x+.886*s,top+.223*s,z-.29,.51*s,.21*s,.545*s,glaze)
 }
 function tower(x,y,z,r,h,variant){
   const hue=[0xd59aaa,0xb8a3cf,0xf6c189,0xedafa2][variant%4],ink=covers[variant%4];
   const tip=h*.571+1.87,b=h*.062;
   shaft(x,y,z,r,h,12,[[0,1.23],[.139,1.02,slate],[.716,.949,hue],[.759,1.04,brass],[.783,1.19,ink],[.824,1.131,glaze],[.974,1.077,hue],[.996,1.205,brass],[1,1.256,ink]]);
   for(const j of [-2,-1,0,1,2,3,4,5]){
     const a=j*tau/8;
     const paneAt=(ym,hh,f,w,col)=>{
       const p=(u,v)=>[x+r*f*Math.sin(u),y+h*v,z+r*f*Math.cos(u)];
       quad(p(a-w,ym),p(a+w,ym),p(a+w,ym+hh),p(a-w,ym+hh),col,1.54,1.05);
       tri(p(a-w,ym+hh),p(a+w,ym+hh),p(a,ym+hh+.02),col);
     };
     paneAt(.844,.102,1.155,.161,0xffe394);paneAt(.581,.089,1.025,.107,honey);
     if(variant%2===1)paneAt(.343,.122,1.05,.119,pearl)
   }
   const v=y+h;
   shaft(x,v,z,r,tip,12,[[0,1.35],[.036,1.44,glaze],[.078,1.28,ink],[.327,.708,[ink,0x4576a3]],[.375,.781,brass],[.41,.788,glaze],[.47,.564,ink],[.916,.118,[ink,0x5486bb]],[.972,.154,brass],[1,.029,pearl]]);
   const a=v+tip;glow(x,a+1.12,z,3.31,0xffcc64);glow(x,y+.89*h,z+1.23*r,r*4.25,0xffad38);box(x,a-.12,z,.07,1.23,.074,honey);
   tri([x,a+1.1,z],[x,a+.437,z],[x+r*1.59,a+.868,z+.227],variant%2?rose:0xffcc79);
   pane(x,a+1.134,z,.183,.156,pearl)
 }
 function castle(x,y,z,scale,variant){
   const u=scale,coat=variant%2?0xc56469:0xc189a6;
   box(x,y-2,z,12*u,7.46*u,4.3*u,coat);
   for(let s of sides){
     tower(x+s*5.6*u,y-1.818*u,z+1.118*u,1.167*u,(7.71+s*.61)*u,variant+1);
     tower(x+s*2.941*u,y-.23*u,z-.833*u,1.361*u,(9.048-.69*s)*u,variant+2)
   }
   tower(x,y,z-1.09*u,1.86*u,11.105*u,variant);
   const f=z+2.284*u;
   for(let i=-5;i<=5;i++)lancet(x+.8*u*i,y+1.13*u,f,.43*u,2.47*u,pearl);
   box(x,y+4.324*u,z,11.486*u,.389*u,4.71*u,slate);
   box(x,y+4.612*u,z,11.591*u,.194*u,4.78*u,glaze);
   for(let i=-5;i<=5;i++)box(x+i*.881*u,y+4.811*u,f,.576*u,.439*u,.392*u,coat);
   const a=y+5.96*u,b=f+.579*u;glow(x,a,b+.324,6.81,0xffc367);
   box(x,y-.361*u,f,4.02*u,7.29*u,1.09*u,0xb86460);
   for(const s of sides)tower(x+s*1.989*u,y-.146*u,f+.333*u,.544*u,6.97*u,variant+1);
   tri([x-2.018*u,a+.961*u,b],[x+2.018*u,a+.961*u,b],[x,y+9*u,b],0xb76464);
   lancet(x,y-.4*u,b+.041,2.367*u,3.04*u,0xff9e56);
   for(let j=0;j<28;j++){
     const u0=tau*j/28,u1=tau*(j+1)/28,px=(k,d)=>[x+Math.sin(k)*u*d,a+Math.cos(k)*u*d,b+.071];
     quad(px(u0,1.203),px(u1,1.203),px(u1,1.452),px(u0,1.452),brass);
     tri(px(u0,1.21),px(u1,1.21),px(u0,0),pearl);
     if(j%7===0)pane(x+1.04*u*Math.sin(u0),a+1.04*u*Math.cos(u0)-.059,b+.128,.16,.16,rose)
   }
   for(const k of [-.76,.482])tri([x-.112*u,a,b+.149],[x+.112*u,a,b+.149],[x+.9*u*Math.sin(k),a+.87*u*Math.cos(k),b+.149],slate)
 }
 function aqueduct(x,z,n,high){
   for(let i=0;i<n;i++){
     const a=x+i*4.1,y=high-2.242;
     box(a,high-.452,z,4.102,.457,1.345,slate);box(a,high,z,4.1,.167,1.563,glaze);
     const f=z+.614;
     for(let j=0;j<8;j++){
       const u=(t,r)=>[a+Math.cos(t*Math.PI/8)*r,y+Math.sin(t*Math.PI/8)*r,f],b=u(j,1.692),c=u(j+1,1.692);
       quad(b,c,[c[0],high-.41,f],[b[0],high-.41,f],0x7d6c93,.481,.937);
       quad(u(j,1.645),u(j+1,1.645),b,c,brass);
       pane(a-1.96+.512*j,high-.28,f+.098,.134,.134,pearl)
     }
     box(a-2.045,-.29,z,.822,y+.388,1.42,0x796790);
     box(a-2.045,y-.196,z,1.092,.351,1.65,0x60446a);
     if(i%2===1){box(a-2.045,high,z,.136,1.192,.135,slate);box(a-2.045,high+1.11,z,.415,.523,.394,pearl,1.56)}
   }
 }
 function finish(){
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(idx);
   const all=new T.Mesh(geo,plain);all.name='Lantern valley';g.add(all);
   if(trees.idx.length){
     const pine=new T.BufferGeometry();
     pine.setAttribute('position',new T.Float32BufferAttribute(trees.p,3));
     pine.setAttribute('uv',new T.Float32BufferAttribute(trees.uv,2));
     pine.setIndex(trees.idx);const fir=new T.Mesh(pine,needles);fir.name='Lantern valley';g.add(fir)
   }
 }
 return {finish,hill,chalet,tower,castle,aqueduct,cedar}
}
// All ranks face inward. Keep a clear verge along both rails.
export function valley(root,lights){
 for(let axis=0;axis<4;axis++){
   const side=group(root);side.rotation.y=axis*tau/4;
   const depth=[51.24,54,34.8,54][axis],half=axis%2?51:56,spire=[11,7,14,-7][axis];
   for(const s of sides){
     const {hill,chalet,castle,aqueduct,cedar,tower,finish}=mason(side,lights);
     const base=-depth-9.5,seed=(axis+1)*100+37*s;
     for(let j=0;j<6;j++){
       const n=seed+j,x=s*(2.7+j*half/5.38),z=base+1.48-3.96*rand(n);
       hill(x,z,1.621+rand(n+62)*1.38,7+rand(n)*4,8.7,0xb1c1ec);
       hill(x,base-11,4+rand(n+77)*2.83,10.5,11.368,0x7886b5);
       if(j===0||j===3||j===5)hill(x,base-19,5.244+rand(n+133)*5.673,12.99,13.19,0x6b81b5);
       if((j<5||!(axis%2))&&(j+axis)%5!==2)chalet(x+rand(n)*.851,1.61,z+.72,.717+.242*rand(n+99),1.957+rand(n+541)*1.968,Math.abs(n));
       if((j+axis)%2&&!((spire-x)**2<59))chalet(x-1,3.189,base-5.046,.75,2.388+rand(n)*1.63,Math.abs(n+23));
       for(let k=0;k<3;k++){
         const xx=x+s*(k*1.221+1.53-1.43*rand(n*81+k));
         cedar(xx,.002,-depth-(2.215+k*1.776+rand(n+61+k)*2.296),2.481+rand(n*4+k+41)*3.716,n+k);
         if(!k)cedar(x+1.25,1.84,base-2,3.87+rand(n+26)*3.74,n);
         if(k===1||j===5)cedar(x-s*rand(n+74)*2.65,3.681,base-8.262,3.761+rand(n+164)*5.02,n+k+1)
       }
     }
     if(s===Math.sign(spire)){
       hill(spire,base-8.88,3.934,11.6,7.13,0x9eb3de);
       castle(spire,3.469,base-8.838,[.625,.748,.588,.669][axis],axis)
     }else{
       const x=[-16,-13,-19,16][axis];
       tower(x,2.16,base-6.282,1.077,5.29+.31*axis,axis+1);
       if(axis%2===0)tower(x+2.62,2.325,base-6.845,.86,3.496,axis);
       if(axis%2===0){
         const p=s>0?4.89:-21.133,z=-depth-5.334;
         aqueduct(p,z,5,2.619);
         for(const u of [p-2.05,p+18.45]){
           hill(u,z,3.03,5.82,3.658,0xb2bfe2);
           tower(u,1.584,z,.917,3.44,axis+1)
         }
       }else for(let j=0;j<5;j++)cedar(s*(j*4.29+3.151),0,-depth-4.787,2.998+rand(j+.14)*3.754,j);
     }
     finish()
   }
 }
}

// Single panoramic painting. The night sky is resident across camera turns.
export function velvetSky(w,h){
 const sky=document.createElement('canvas');sky.width=w;sky.height=h;
 const c=sky.getContext('2d'),r=c.createLinearGradient(0,0,0,h);
 for(const [k,color] of [[0,'#101942'],[.134,'#111544'],[.262,'#192563'],[.35,'#48458a'],[.404,'#a1699b'],[.463,'#ffb183'],[.56,'#7c8cb7'],[1,'#7287a8']])r.addColorStop(k,color);
 c.fillStyle=r;c.fillRect(0,0,w,h);
 function aura(x,y,rgb,r,k){
   const fog=c.createRadialGradient(x,y,0,x,y,r);fog.addColorStop(0,'rgba('+rgb+','+k+')');fog.addColorStop(.28,'rgba('+rgb+','+k*.36+')');fog.addColorStop(1,'rgba('+rgb+',0)');
   c.fillStyle=fog;c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.globalCompositeOperation='lighter';
 for(let i=0;i<140;i++){
   const x=rand(i+31);aura(x*w,h*(.23+.076*Math.cos(x*8.2)+.119*rand(i+372)),'148,169,250',w*(.013+.067*rand(i+18)),.034)
 }
 for(let k=0;k<3;k++)for(let x=0;x<w;x+=1.5){
   const u=x/w,a=.087+.064*Math.sin(13*u+.8*k)+.079*rand(188+x+31*k);
   const y=h*(.315-.046*k+.051*Math.sin(u*9.6+k*.55)+.016*Math.cos(17*u-k*.665)+.008*Math.sin(53*u+4*k));
   const end=y-h*(.092+.044*rand(x+43));
   const curtain=c.createLinearGradient(x,y+8,x,end),rgb=['72,224,209','87,195,246','186,107,226'][k];
   for(const [m,v] of [[0,0],[.098,a],[.26,a*.772],[1,0]])curtain.addColorStop(m,'rgba('+rgb+','+v+')');
   c.fillStyle=curtain;c.fillRect(x,end,1.633,y-end+8)
 }
 for(let j=0;j<1670;j++){
   const x=w*rand(j+500),y=h*(.022+rand(987+j)*.394),s=rand(j*3.11+888)**7,r=w*(.000186+.000574*s);
   c.fillStyle='rgba(223,235,255,'+(.38+.51*s)+')';c.beginPath();c.arc(x,y,r,0,tau);c.fill();
   if(j%65===0){aura(x,y,'255,214,169',r*21,.578);c.fillStyle='#fff3c2';c.fillRect(x-.8,y-4*r,1.6,r*8);c.fillRect(x-3*r,y-.64,6*r,1.28)}
 }
 const x=.471*w,y=.362*h,R=w*.016;
 aura(x,y,'245,149,87',R*4,.622);c.globalCompositeOperation='source-over';c.fillStyle='#fff3c4';
 c.beginPath();c.arc(x,y,R,-1.025,2.456);
 const a=x-R*.774,b=y+.633*R;
 c.lineTo(a,b);c.bezierCurveTo(x+.053*R,y+.747*R,x+.788*R,y-.056*R,x+.52*R,y-.854*R);c.closePath();c.fill();
 // Indigo cut-paper silhouettes at the snow line.
 for(let j=0;j<3;j++){
   c.beginPath();c.moveTo(0,h);
   for(let i=0;i<=84;i++)c.lineTo(i*w/84,h*(.399+.033*j+.028*Math.sin(i*.4+j)+.031*rand(i+j*12)));
   c.lineTo(w,h);c.closePath();c.fillStyle=['#6d639943','#58599091','#6274a1'][j];c.fill()
 }
 return sky
}

// Red lacquer guard rail follows the very same centripetal curve as the
// train. Offsetting by the horizontal normal keeps clearance at bends.
export function verge(root,lights,path){
 const g=group(root),pos=[],clr=[],idx=[],tint=new T.Color(),len=path.getLength(),n=Math.round(len/1.22);
 const vert=(x,y,z,col,k)=>{pos.push(x,y,z);tint.set(col).multiplyScalar(k);clr.push(tint.r,tint.g,tint.b)};
 const pt=(d,u)=>{
   const p=path.getPointAt(u),v=path.getTangentAt(u);
   return [p.x-v.z*d,p.z+v.x*d]
 };
 const quad=(a,b,y,h,col)=>{
   const i=pos.length/3;
   vert(a[0],y,a[1],col,.61);vert(b[0],y,b[1],col,.61);vert(b[0],y+h,b[1],col,1.069);vert(a[0],y+h,a[1],col,1.069);
   idx.push(i,i+1,i+2,i,i+2,i+3)
 };
 function post(p,y,r,h,color){
   const k=pos.length/3;
   for(let j=0;j<5;j++){
     const a=j*tau/4,x=p[0]+r*Math.cos(a),z=p[1]+r*Math.sin(a);
     vert(x,y,z,color,.531);vert(x,y+h,z,color,1.13);
     const f=k+j*2;if(j)idx.push(f-2,f,f+1,f-2,f+1,f-1)
   }
   idx.push(k+1,k+3,k+5,k+1,k+5,k+7)
 }
 for(let i=0;i<n;i++){
   const a=pt(2.26,i/n),b=pt(2.26,(i+1)/n);
   quad(a,b,.26,.096,0x763452);quad(a,b,.574,.117,0x97344a);quad(a,b,.68,.081,glaze);
   post(a,.025,.148,.793,0x294367);post(a,.758,.186,.117,honey);post(a,.86,.186,.066,glaze);
   if(i%4===1){
     post(a,.69,.121,.618,slate);post(a,1.139,.206,.331,pearl);post(a,1.463,.239,.093,rose);post(a,1.556,.218,.108,glaze);
     lights.push([a[0],1.305,a[1],2.467,0xffb754])
   }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(clr,3));geo.setIndex(idx);
 const railing=new T.Mesh(geo,plain);g.add(railing)
}
