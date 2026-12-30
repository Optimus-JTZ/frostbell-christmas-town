// Woven jacquard, brass and walnut inlay and encaustic tiles. These surfaces
// receive the same static transfer and moving contact shadows as the floor.
import * as T from './three.module.min.js';
import {tau,rand} from './town-kit.js';
const cache=new Map();
function sheet(id,w,h,draw){
  if(cache.has(id))return cache.get(id);
  const surface=document.createElement('canvas');surface.width=w;surface.height=h;
  const c=surface.getContext('2d');
  function stroke(x,y,a,b,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
  function pin(x,y,r,q,k,col){
    c.beginPath();for(let j=0;j<k*2;j++){
      let a=tau*j/(k*2),s=j%2?q:r;c[j?'lineTo':'moveTo'](x+s*Math.sin(a),y+s*Math.cos(a))
    }
    c.closePath();c.fillStyle=col;c.fill()
  }
  function wheel(x,y,r,color,width){
    c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function snow(x,y,r,col){
    c.save();c.translate(x,y);c.scale(r/46,r/46);
    for(let j=0;j<8;j++){
      c.rotate(tau/8);stroke(0,0,0,46,col,5);
      for(const u of [-1,1])for(const k of [18,29])stroke(0,k,u*11,k+8,col,4)
    }
    c.restore()
  }
  draw(c,stroke,pin,wheel,snow,dot);
  const data=c.getImageData(0,0,w,h);
  for(let i=0;i<w*h;i++){
    const gain=.929+.133*rand(i+179)+.036*(i%2)+.047*(Math.floor(i/w)%2);
    for(let j=0;j<3;j++)data.data[4*i+j]*=gain
  }
  c.putImageData(data,0,0);
  const tex=new T.CanvasTexture(surface);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;cache.set(id,tex);return tex
}
function welcome(){
  return sheet('wool',1024,512,(c,line,star,arc,snow,dot)=>{
    const burgundy='#8e1323',felt='#2a4743',warm='#d7a568',paper='#efd799';
    c.fillStyle=burgundy;c.fillRect(0,0,1024,512);
    for(let i of [0,11,17,23,57,63,72,82]){
      c.strokeStyle=i===23?felt:i===11?burgundy:i%2?warm:paper;c.lineWidth=i===23?46:i===0?12:i%2?4:2;
      c.strokeRect(i,i,1024-2*i,512-2*i)
    }
    for(let i=0;i<27;i++)for(const y of [32,480]){
      const x=57+35*i;
      if(i%2)star(x,y,14,8,4,warm);else snow(x,y,11,paper)
    }
    for(let i=1;i<13;i++)for(const x of [32,992])star(x,32+34*i,11,5,4,paper);
    for(let i=0;i<5;i++){
      const x=177+167*i;
      star(x,256,117,54,4,'#6c1522');star(x,256,102,48,4,i%2?warm:'#d7a264');star(x,256,94,44,4,i%2?burgundy:felt);
      snow(x,256,i%2?41:50,paper);
      for(const y of [116,396])star(x,y,14,8,4,warm);
      if(i<4)for(const y of [149,363]){
        star(x+83,y,54,37,4,'#d19656');star(x+83,y,45,33,4,burgundy);
        snow(x+83,y,27,paper);
        for(let s of [-1,1])dot(x+83+s*58,y,4,warm)
      }
    }
  })
}
function railway(){
  return sheet('inlay',768,768,(c,line,star,arc,snow,dot)=>{
    const gold='#c6873d',pine='#183837',brandy='#764328',oak='#54231a';
    c.translate(384,384);
    dot(0,0,390,oak);dot(0,0,374,pine);
    for(let i=0;i<48;i++){
      c.rotate(tau/48);c.beginPath();c.moveTo(0,0);c.arc(0,0,291,0,tau/48);c.closePath();
      c.fillStyle=i%2?brandy:'#915634';c.fill();
      star(0,352,13,7,4,gold);dot(0,352,2.3,pine)
    }
    for(let i=0;i<138;i++){c.rotate(tau/138);line(0,292,0,333,'#b46631',5)}
    for(let r of [379,373,342,326,304,286,266,260,173,169,159,75,62]){
      arc(0,0,r,r<375?gold:'#f8c274',r%2?3:5)
    }
    star(0,0,244,121,16,oak);star(0,0,226,116,16,gold);
    star(0,0,214,111,16,brandy);star(0,0,179,82,8,pine);
    dot(0,0,67,oak);arc(0,0,65,gold,4);star(0,0,56,25,8,gold)
  })
}
export function encaustic(){
  return sheet('tile',768,768,(c,line,star,arc,snow,dot)=>{
    c.fillStyle='#543021';c.fillRect(0,0,768,768);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      c.save();c.translate(64+128*i,64+128*j);
      const cream=!!((i+j)%2);
      c.fillStyle=cream?'#ecc586':'#963631';c.beginPath();
      for(let a=0;a<4;a++){c.rotate(-tau/4);c.lineTo(-43,62);c.lineTo(43,62)}
      c.closePath();c.fill();
      const edge=cream?'#b77a42':'#ec9b52';
      for(let a=0;a<4;a++){
        c.rotate(tau/4);line(-41,56,41,56,edge,2);
        line(41,56,56,41,edge,2);dot(38,45,2.7,edge);
        c.fillStyle=cream?'#d18f50':'#c0673e';c.beginPath();
        c.moveTo(0,3);c.bezierCurveTo(-14,20,0,22,0,32);c.bezierCurveTo(0,22,14,20,0,3);c.fill()
      }
      star(0,0,10,6,4,edge);c.restore()
    }
    for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){
      let x=i*128,y=j*128;star(x,y,20,14.14,4,'#0b4040');star(x,y,12,5,4,'#ffc066')
    }
  })
}
export function inlay(s,make){
  const isHome=s.home;
  if(!isHome&&s.site.i!==19){
    const n=s.site.i;
    const plan={
      0:['wheel',0x5b2f20,-.53,4.59,1.962,1.944],4:['petal',0x156255,0,4.15,1.541,1.692],
      5:['moon',0x1e4789,.28,4.68,1.726,1.704],7:['petal',0x206247,-.659,4.299,2.11,1.912],
      8:['petal',0x174e42,1.04,4.444,2.076,1.849],9:['moon',0x235652,.732,4.638,1.925,1.816],
      13:['petal',0x821237,-.841,4.268,1.9,1.593],14:['moon',0x821e32,.879,4.288,1.824,1.677],
      15:['sea',0x1c575b,-.597,4.799,2.066,1.842],18:['wheel',0x652023,-.352,4.937,1.972,1.628],
      21:['petal',0x175259,-.337,4.757,1.775,1.61],22:['moon',0x691b2a,.083,4.961,1.949,1.662],
      25:['petal',0x52244a,.652,4.362,1.908,1.5],27:['moon',0x811934,.238,5.2,1.777,1.484],
      28:['petal',0x1e5347,-.179,4.907,1.997,1.592],32:['wheel',0x165251,.36,4.849,1.967,1.547],
      33:['sea',0x202e69,-.362,4.962,1.789,1.651]
    }[n];
    if(plan)atelierMat(s,...plan,make);
    return
  }
  const geom=isHome?new T.PlaneGeometry(6.86,3.41,22,12):new T.CircleGeometry(1.838,80);
  const mat=make({PRINTED:1,FLOOR:1,INLAY:1},isHome?welcome():railway());
  const carpet=new T.Mesh(geom,mat);
  carpet.rotation.x=-Math.PI/2;
  carpet.position.set(isHome?0:.831,.022,isHome?5.957:5.023);s.scene.add(carpet)
}

// Small woven or brass inserts. Motifs follow the craft in the room. The
// room owns its texture, so visiting the complete street doesn't pin 34 rugs.
export function atelierMat(s,kind,hue,x,z,r,depth,output){
 const N=512,gold='#e8ad61',ivory='#ffe4a5',red='#ba2838',dark='#3f1c25';
 const name='guild'+s.site.i;
 const tex=sheet(name,N,N,(c,line,star,ring,snow,dot)=>{
   c.translate(256,256);
   const col='#'+hue.toString(16).padStart(6,'0');
   dot(0,0,371,dark);dot(0,0,253,col);
   for(const [radius,size,shade] of [[245,7,gold],[233,3,ivory],[204,4,gold],[192,8,dark],[182,2,gold]])ring(0,0,radius,shade,size);
   for(let k=0;k<48;k++){
     c.rotate(tau/48);
     if(k%3===0)star(0,219,16,6,4,ivory);
     else {line(-7,215,0,224,gold,3);line(0,224,7,215,gold,3)}
   }
   const f=kind==='sea'||kind==='wheel'?8:6;
   for(let j=0;j<f;j++){
     c.rotate(tau/f);
     if(kind==='wheel'){
       line(0,0,0,145,gold,17);dot(0,143,22,dark);ring(0,143,23,gold,6);ring(0,143,12,ivory,2)
     }else if(kind==='sea'){
       for(let h of [-1,1]){
         c.fillStyle=h===1?gold:ivory;
         c.beginPath();c.moveTo(0,0);c.lineTo(26*h,32);c.lineTo(0,j%2?117:157);c.fill()
       }
       star(56,131,18,5,4,gold)
     }else if(kind==='petal'){
       c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-52,60,-34,138,0,160);c.bezierCurveTo(34,138,52,60,0,0);
       c.fillStyle=j%2?gold:red;c.fill();c.strokeStyle=ivory;c.lineWidth=4;c.stroke();
       line(0,36,0,128,ivory,2.75);star(65,118,16,5,4,gold)
     }else{
       ring(0,92,62,gold,5);ring(0,92,53,dark,9);star(0,106,34,13,j%2?4:5,j%2?gold:ivory);
       dot(71,126,7,gold)
     }
   }
   if(kind==='wheel')ring(0,0,104,gold,11);
   dot(0,0,56,dark);ring(0,0,56,gold,7);star(0,0,40,18,6,ivory);
   for(let j=0;j<120;j++){c.rotate(tau/120);line(-3,249,3,249,dark,3)}
 });
 cache.delete(name);
 const geom=new T.CircleGeometry(1,80),mat=output({PRINTED:1,FLOOR:1,INLAY:1},tex);
 const rug=new T.Mesh(geom,mat);
 rug.rotation.x=-Math.PI/2;rug.position.set(x,.017,z);rug.scale.set(r,depth,1);s.scene.add(rug);
 s.guildMat=tex
}
