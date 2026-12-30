import {library as bespoke} from './midwinter-models.js';
import {encaustic} from './marquetry.js';
import {library as atelier} from './atelier-models.js';
import * as T from './three.module.min.js';
import {group,block,band,ball,halo,rod,tube,star,tau,rand,v,model,glowTexture,mat} from './town-kit.js';
import {put} from './sugarloaf.js';
import {library as small} from './festival-tablet.js';
import {library as lightMeshes} from './lodge-tablet.js';
import {viewOutside,tileFloor,css} from './winter-surfaces.js';
import {list} from './maker-names.js';
import {miniatureBuild} from './maker-kit.js';
import {product} from './maker-toys.js';
import {showcase} from './lodge-toys.js';
import {starlamps} from './lodge-trim.js';

export const gold=0xf2ae43,brass=0xbb7330,maple=0xbc6835,wood=0x7a3825,loft=0x452124,
 ivory=0xffe7b8,frost=0xe1f7ff,coal=0x1d192d,berry=0xb92030,pine=0x185647,sea=0x308797,blue=0x26568c,hot=0xffda7a;
export const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
export const arc=(x,y,r,n=36)=>Array.from({length:n+1},(_,j)=>[x+r*Math.cos(Math.PI*j/n),y+r*Math.sin(Math.PI*j/n)]);
export function joint(parent,x=0,y=0,z=0){const g=group(parent,x,y,z);g.userData.joint=true;return g}
export function line(g,pts,r,col,n=6,close=false){
  const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p)),close);
  return model(g,new T.TubeGeometry(curve,Math.max(9,pts.length*2),r,n,close),col)
}
export function placard(g,x,y,z,w,h,word,bg=pine,fg=ivory,sub=''){
  const cv=document.createElement('canvas');cv.width=768;cv.height=Math.ceil(768*h/w);
  const ctx=cv.getContext('2d'),a=cv.height;
  ctx.fillStyle=css(bg);ctx.fillRect(0,0,768,a);
  for(const k of [5,12]){ctx.strokeStyle='#e7b265';ctx.lineWidth=k===5?4:1.6;ctx.strokeRect(k,k,768-2*k,a-2*k)}
  ctx.fillStyle=css(fg);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+Math.round(a*(sub?.401:.546))+'px Georgia,serif';ctx.fillText(word,384,a*(sub?.38:.536),689);
  if(sub){ctx.font='italic '+Math.round(.224*a)+'px Georgia';ctx.fillText(sub,384,a*.75,636)}
  for(let i of [26,742]){ctx.fillStyle='#ffe396';ctx.beginPath();ctx.arc(i,a*.5,4.5,0,6.29);ctx.fill()}
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const q=model(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);q.userData.sheet=true;return q
}
export function pane(g,points,tex,x=0,y=0,z=0){
  const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const geom=new T.ShapeGeometry(path),uv=geom.attributes.uv;
  geom.computeBoundingBox();const b=geom.boundingBox;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-b.min.x)/(b.max.x-b.min.x),(uv.getY(i)-b.min.y)/(b.max.y-b.min.y));
  let m=tex.isTexture?new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}):new T.MeshBasicMaterial({color:tex,side:T.DoubleSide});
  const panel=model(g,geom,m,x,y,z);panel.userData.sheet=true;panel.userData.noShadow=true;return panel
}
// Merge in the coordinating object's own space, including Blender's split normals
// and per-vertex AO. Each moving part retains its independent local origin.
export function combine(parent,set,painted=false){
  const buckets=[[],[]],transform=new T.Matrix4(),norm=new T.Matrix3(),v3=v();
  const collect=g=>{
    if(g!==parent&&g.userData.joint){combine(g,set);return}
    if(g!==parent&&g.userData.keep)return;
    if(g.isMesh){
      const m=g.material;
      if(!m||m.map||m.transparent||(m.isShaderMaterial&&(!painted||!m.vertexColors))||m.side===T.DoubleSide)return;
      buckets[+!!(m.isMeshBasicMaterial||m.defines?.BRIGHT)].push(g)
    }else for(const p of [...g.children])collect(p)
  };
  collect(parent);
  const inverse=parent.matrixWorld.clone().invert();
  for(const [which,packet] of buckets.entries()){
    if(!packet.length)continue;
    let count=0,k=0;
    for(const o of packet){count+=o.geometry.attributes.position.count;k+=o.geometry.index?.count??o.geometry.attributes.position.count}
    const geo=new T.BufferGeometry(),pos=new Float32Array(count*3),normal=new Int8Array(count*3),colors=new Uint8Array(count*3);
    const finish=packet.some(o=>o.geometry.attributes.finish)?new Uint8Array(count):null;
    const index=count>65534?new Uint32Array(k):new Uint16Array(k);
    let offset=0,idx=0;
    for(const o of packet){
      transform.multiplyMatrices(inverse,o.matrixWorld);norm.getNormalMatrix(transform);
      const f=o.geometry.attributes,e=o.geometry.index,c=o.material.color,first=offset;
      for(let i=0;i<f.position.count;i++,offset++){
        v3.fromBufferAttribute(f.position,i).applyMatrix4(transform).toArray(pos,offset*3);
        v3.fromBufferAttribute(f.normal,i).applyMatrix3(norm).normalize().multiplyScalar(127).toArray(normal,offset*3);
        if(finish&&f.finish)finish[offset]=f.finish.getX(i);
        if(f.color)v3.fromBufferAttribute(f.color,i);else v3.set(c.r,c.g,c.b);
        v3.multiplyScalar(255).round().toArray(colors,offset*3)
      }
      for(let i=0;i<(e?e.count:f.position.count);i++)index[idx++]=first+(e?e.getX(i):i);
      o.removeFromParent()
    }
    geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(normal,3,true));geo.setAttribute('color',new T.BufferAttribute(colors,3,true));
    if(finish)geo.setAttribute('finish',new T.BufferAttribute(finish,1));
    geo.setIndex(new T.BufferAttribute(index,1));geo.computeBoundingSphere();
    const obj=new T.Mesh(geo,which?litMat:baseMat);parent.add(obj);set.dress(obj)
  }
}
const litMat=new T.MeshBasicMaterial({vertexColors:true}),baseMat=new T.MeshLambertMaterial({vertexColors:true});
export class Studio{
  constructor(set){
    this.s=set;this.i=set.site.i;this.scene=set.scene;this.paint=[berry,pine,gold];this.sky='snow';
    this.groups=[];this.time=set.actions;this.effects=[];this.notes=[];this.description='';
    this.s.dynamicBounds=[];this.s.shop=this;
  }
  zone(x=0,z=0,yaw=0,w=0,d=0,hide=true){
    const g=group(this.scene,x,0,z);this.groups.push(g);g.rotation.y=yaw;
    if(w&&d){
      const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
      this.s.box(x,z,c*w+s*d,c*d+s*w)
    }else if(w)this.s.dot(x,z,w);
    if(hide&&w)this.s.dynamicBounds.push(g);
    return g
  }
  part(g,k,x=0,y=0,z=0,sc=1,a=0,col=this.paint){
    const code=this.s.tablet&&(bespoke['Lite'+k]||atelier['Lite'+k]||lightMeshes['Lite'+k]||small['Lite'+k])?'Lite'+k:k;
    const b=put(g,code,col,x,y,z);b.rotation.y=a;
    if(Array.isArray(sc))b.scale.set(...sc);else b.scale.setScalar(sc);
    return b
  }
  model(g,k,x,y,z,scale=.53,yaw=0,colour=0,live=false){
    const p=miniatureBuild(this.s.tablet&&scale<.83,()=>product(list[k],{ready:true,p:6,c:colour,a:[0,1,2,3,4,5,6,7],ink:[]}));
    g.add(p.root);p.root.position.set(x,y,z);p.root.rotation.y=yaw;p.root.scale.setScalar(scale);
    if(live){p.root.userData.keep=true;this.s.dress(p.root);this.time.push(t=>p.tick(t,true))}
    return p.root
  }
  // Register an actual pickup position, not a screen hotspot. Effects can
  // read count and elapsed time even after walking away from a machine.
  act(g,zh,en,at,walk,info,notes,fn,reach=1.32){
    const a=this.s.spot('play'+this.effects.length,zh,en,at,walk,reach,Array.isArray(g)?g:[g]);
    a.times=0;a.info=info;a.notes=notes;
    a.age=t=>t-(a.when??-1e3);
    a.on=(t,len=4)=>{const dt=a.age(t);return ease(dt*3.1)*ease((len-dt)*1.83)};
    a.trigger=(t,l)=>{
      a.times++;a.when=t;
      if(fn)fn(t,a,l);
      return typeof info==='function'?info(a):info;
    };
    this.effects.push(a);return a
  }
  fire(point,c=0xff8026,s=3.26,power=5.72){
    this.s.uni.ember.value.set(...point);this.s.uni.fire.value=power;
    return halo(this.scene,...point,s,c,.49)
  }
  sun(x,y,z,lum=1.02){this.s.uni.moon.value.set(x,y,z);this.s.uni.cool.value=lum}
  rug(x,z,w,d,ang=0){
    const r=this.s.rug;r.visible=true;r.scale.set(w,d,1);r.position.set(x,.023,z);r.rotation.z=ang
  }
  bench(x,z,a=0,kind='OakBench',tint=this.paint){
    const round=kind==='Stand',tall=kind==='Plinth';
    const q=this.zone(x,z,a,round?1.367:tall?3.23:3.71,round?0:tall?1.468:1.871);
    this.s.bench=q;
    this.part(q,kind,0,0,0,round?[1.225,1,1.225]:1,0,tint);
    const height=round?1.269:tall?1.367:1.389;
    const label=round?1.062:tall?.743:.882;
    if(!round)placard(q,0,.682,label+.026,1.75,.366,this.s.site.en.toUpperCase(),tint[1]||pine);
    if(!round){
      const hand=this.i===29?-1:1;
      this.part(q,'DeskLamp',-1.273*hand,height,-.301,.813,0,[tint[0]]);
      halo(q,-1.273*hand,height+.618,-.251,1.456,hot,.758);
      for(let i=0;i<3;i++)block(q,1.328*hand,height+.036+i*.073,-.235,.407,.071,.651,[gold,wood,tint[1]][i]).rotation.y=i*.307;
    }
    this.part(q,'Spindle',0,height-.029,0,[.272,.218,.266],0,[tint[0]]);
    const stop=[x+Math.sin(a)*2.096,z+Math.cos(a)*2.096];
    const site=this.s.site;
    this.s.spot('bench','做'+site.title,'Make · '+site.en,[x,height+1.433,z],stop,1.326,[q]);
    this.example=showcase(this.s,site,x,height+.078,z);
    this.example.root.parent.userData.keep=true;
    return q
  }
  frame(g,x,y,z,w,h,bg=this.sky,kind='arch',trim=gold){
    const u=group(g,x,y,z),r=w/2,round=kind==='circle',arch=kind==='arch';
    let p;
    if(arch)p=[[-r,0],[r,0],...arc(0,h-r,r)];
    else if(round)p=Array.from({length:52},(_,j)=>[r*Math.cos(tau*j/52),h/2+r*Math.sin(tau*j/52)]);
    else p=[[-r,0],[r,0],[r,h],[-r,h]];
    const sky=pane(u,p,viewOutside(bg)),uv=sky.geometry.attributes.uv;
    const aspect=w/h*9/16;
    if(aspect<1){
      const shift=x<0?.066:1-aspect-.038;
      for(let j=0;j<uv.count;j++)uv.setX(j,Math.min(.999,Math.max(0,shift+uv.getX(j)*aspect)))
    }else for(let j=0;j<uv.count;j++)uv.setY(j,Math.min(.999,(uv.getY(j)/aspect)+(1-1/aspect)*.55));
    if(arch||round){
      const pp=round?p:p.slice(2),pt=pp.map(([a,b])=>[a,b,.039]);
      line(u,pt,.173,loft,8,round);
      line(u,pt.map(([a,b])=>[a,b,.186]),.043,trim,6,round);
    }
    if(!round){
      const m=arch?h-r:h;
      for(const s of [-1,1]){
        block(u,s*r,m/2,.064,.302,m+.085,.267,loft);
        block(u,s*r,m/2,.219,.056,m,.034,trim)
      }
      if(!arch)block(u,0,h,.102,w+.271,.237,.36,wood);
      block(u,0,-.04,.067,w+.503,.243,.625,wood);
      block(u,0,.074,.119,w+.626,.051,.617,trim)
    }
    if(kind!=='wide'&&!round){
      const n=w>5.4?6:w>3?4:3;
      for(let j=1;j<n;j++){
        const a=-r+j*w/n,H=arch?h-r+Math.sqrt(Math.max(0,r*r-a*a)):h;
        block(u,a,H*.5,.103,.068,H,.104,loft)
      }
      block(u,0,h*(arch?.468:.571),.111,w,.085,.125,loft)
    }else if(round)for(let j=0;j<18;j++){
      const a=j*tau/18;ball(u,r*Math.cos(a),r+r*Math.sin(a),.215,.061,.061,.035,trim,true)
    }
    return u
  }
  crystal(x,y,z,r,col=0x8fc8ff,k=.18,par=this.scene){
    const m=new T.MeshBasicMaterial({color:col,opacity:k,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    this.s.materials.add(m);const obj=model(par,new T.SphereGeometry(r,26,16),m,x,y,z);
    obj.userData.noShadow=true;return obj
  }
  candy(g,x,y,z,len,r,c=berry){
    const u=group(g,x,y,z);
    tube(u,0,len*.5,0,r,r,len,ivory,13);
    for(let i=0;i<2;i++)line(u,Array.from({length:25},(_,j)=>[r*.963*Math.cos(j*.624+Math.PI*i),j*len/24,r*.963*Math.sin(j*.624+Math.PI*i)]),.229*r,c,6);
    return u
  }
  flags(g,x,y,z,len,dip,cols=this.paint,lights=false){
    const n=Math.round(len*1.67),d=len/n,py=j=>y-dip*Math.sin(Math.PI*j/n);
    for(let j=0;j<n;j++){
      const u=x+j*d;
      rod(g,[u,py(j),z],[u+d,py(j+1),z],.018,brass);
      if(lights){
        ball(g,u,py(j)-.077,z,.077,.116,.077,j%3===0?hot:cols[j%cols.length]||hot,true);
        if(j%5===0)halo(g,u,py(j)-.125,z,.981,hot,.495)
      }else{
        const t=tube(g,u+d/2,py(j+.5)-.212,z,.317,.029,.426,cols[j%cols.length],3);
        t.scale.z=.117;t.rotation.y=Math.PI;t.rotation.z=Math.atan2(py(j+1)-py(j),d)
      }
    }
  }
  lantern(g,x,y,z,s=.65,c=this.paint){
    this.part(g,'CagedLamp',x,y,z,s,0,c);
    halo(g,x,y+.694*s,z+.123,2.276*s,hot,.677)
  }
  pine(g,x,z,h=1.1,y=0){this.part(g,'Firling',x,y,z,h)}
  case(g,x,z,row,yaw=0,col=this.paint,sc=1){
    const rack=this.part(g,'Armoire',x,0,z,sc,yaw,col);
    for(let j=0;j<5;j++)this.part(rack,'Tray'+row[j%row.length],0,.777+.894*j,0,1,0,col);
    return rack
  }
  crate(g,x,z,y=0,s=.95,col=maple){
    const p=group(g,x,y,z);p.scale.setScalar(s);
    for(const a of [-1,1]){
      for(let j=0;j<3;j++){
        block(p,0,.137+.242*j,.534*a,1.471,.208,.061,col);
        block(p,.688*a,.137+.242*j,0,.079,.212,1.11,col)
      }
      for(const b of [-1,1])block(p,.678*a,.39,b*.54,.103,.786,.104,wood);
      block(p,.535*a,.398,.604,.093,.762,.063,brass)
    }
    block(p,0,.074,0,1.44,.141,1.064,loft);return p
  }
  shell(wall,accent,secondary,sky,floor,style='house'){
    const s=this.s,i=this.i,co=[accent,secondary,gold];
    this.paint=co;this.sky=sky;s.rug.visible=false;
    const mat=s.floor.material;
    if(floor!=='wood')mat.uniforms.printTex.value=i===29?encaustic():tileFloor(floor);
    const dark=['dome','harbour','lodge','belfry','stage'].includes(style);
    const pale=['patio','pastry','garden','fabric','creamery'].includes(style);
    const iron=['station','dome','press','harbour','belfry'].includes(style);
    const woodwork=iron?(style==='harbour'?0x274859:0x183742):pale?0xad6039:loft;
    const frame=iron?brass:pale?ivory:maple;
    const panes=['garden','patio','dome'].includes(style);
    s.uni.toneGain.value=dark?1.038:pale?1.111:1.056;
    s.uni.fire.value=3.277;
    this.sun(i%2?4.16:-3.941,4.174,-4.227,dark?1.35:pale?.733:.917);
    const roof=this.zone();this.roof=s.roof=roof;
    block(roof,0,7.628,1,17.25,.294,15.79,dark?0x18213a:woodwork);
    for(let j=0;j<6;j++){
      const z=-5.64+2.676*j;
      block(roof,0,7.076,z,16.85,.372,.391,woodwork);
      block(roof,0,6.877,z,16.81,.059,.242,frame);
      for(const a of [-1,1])block(roof,7.092*a,6.082,z,.307,2.766,.242,woodwork).rotation.z=.811*a
    }
    for(const [j,x,z,yaw,width] of [[0,0,-6.62,0,16.92],[1,-8.4,1,Math.PI/2,15.42],[2,8.4,1,-Math.PI/2,15.42],[3,0,8.59,Math.PI,16.92]]){
      const g=this.zone(x,z,yaw);s.walls.push(g);
      block(g,0,3.701,-.162,width+.119,7.746,.315,wall);
      const span=width/20;
      if(!panes){
        for(let k=0;k<20;k++){
          const xx=-width/2+span*(k+.5);
          block(g,xx,3.782,-.032,span-.008,7.365,.131,new T.Color(wall).multiplyScalar(.972+.093*rand(k)));
          block(g,xx,.694,.07,span-.014,1.388,.148,woodwork);
          block(g,xx,.726,.148,span-.097,.906,.063,j%2?wall:woodwork);
          if(style==='fabric'||style==='chalet'||style==='stage'||style==='patio'||style==='lodge'){
            block(g,xx,3.864,.044,.031,4.7,.052,new T.Color(accent).multiplyScalar(.571));
            for(let y=0;y<5;y++)block(g,xx,1.829+.924*y,.078,.098,.098,.047,brass).rotation.z=.785
          }
        }
      }else if(j!==3){
        this.frame(g,0,.607,.081,width-.4,5.637,sky,'grid',frame);
        for(let k=0;k<5;k++)block(g,(k-2)*width/5,3.009,.197,.064,5.791,.144,frame)
      }
      for(const [y,d,h,c] of [[.18,.37,.316,woodwork],[.345,.391,.049,brass],[1.393,.269,.171,woodwork],[1.531,.325,.046,frame],[5.965,.211,.1,frame],[6.161,.317,.304,woodwork],[6.386,.407,.083,frame],[7.158,.567,.59,woodwork]]){
        if(panes&&y>1&&y<2)continue;
        block(g,0,y,d*.51,width+.06,h,d,c)
      }
      for(let k=0;k<5;k++){
        const xx=width*(k-2)*.242;
        block(g,xx,3.643,.238,.239,7.336,.351,woodwork);
        for(const y of [.498,1.492,5.701,5.892,6.273]){
          block(g,xx,y,.239,.368,y===5.701?.189:.072,.487,frame)
        }
      }
      if(j!==0&&!panes){
        if(j===3){
          for(const a of [-1,1]){
            this.frame(g,a*5.012,1.202,.386,3.38,4.192,sky,dark?'circle':'arch');
            this.lantern(g,a*1.981,2.714,.672,.681)
          }
        }else if(!['stage','loft','press','belfry'].includes(style)){
          this.frame(g,(j===1?1:-1)*(3.254+.225*Math.sin(i)),1.219,.388,4.353,4.112,sky,iron?'circle':'arch');
          if(!iron){this.part(g,'Curtain',j===1?5.469:-5.469,.66,.674,.919,0,co)}
        }else if(style==='stage'||style==='loft'){this.part(g,'Curtain',.36,.174,.557,1.128,0,co)}
      }
      if(j===3){
        const entry=joint(g,0,0,.397);
        this.part(entry,'FrontDoor',0,0,0,1.076,0,co);
        placard(entry,0,4.184,.344,2.355,.563,'FROSTBELL',secondary);
        s.spot('door','出门去小镇','Outside',[0,2.26,7.483],[0,6.922],1.22,[entry]);
        s.box(0,8.298,2.986,.901)
      }
      if(j>0||style==='chalet'||style==='creamery'){
        if(j===3||style==='chalet'){
          for(let k=-1;k<=1;k++)this.part(g,'Swag',5.101*k,.13,.575,.993);
          starlamps(s,g)
        }else this.flags(g,-width*.463,6.327,.611,width*.926,.772,co,true)
      }
      s.shade(x,z,j===0||j===3?27:3,j===0||j===3?3:27,.89)
    }
    this.back=s.walls[0];this.left=s.walls[1];this.right=s.walls[2];this.front=s.walls[3];
    if(!['dome','garden','patio','stage','station'].includes(style)){
      const x=i%2?5.668:-5.668;
      const g=this.zone(x,2.055);
      rod(g,[0,5.1,0],[0,7.39,0],.026,brass);
      this.part(g,iron?'CagedLamp':'Pendant',0,iron?3.856:4.779,0,iron?.88:1.117);
      halo(g,0,4.262,0,2.98,hot,.622)
    }
    return this
  }
  finish(){
    const s=this.s;s.scene.updateMatrixWorld(true);
    // Do not update world matrices for hundreds of empty Blender containers
    // after their geometry has become part of a batch.
    const prune=p=>{
      for(let i=p.children.length-1;i>=0;i--){
        const child=p.children[i];
        if(!child.isGroup||child.userData.keep)continue;
        prune(child);
        if(!child.children.length&&!child.userData.joint)child.removeFromParent()
      }
    };
    for(const g of this.groups){combine(g,s);prune(g)}
    for(const a of s.hits){
      const [x,z]=a.stop;
      if(!s.walkable(x,z)){
        let nearest=null,score=1e6;
        for(let n=1;n<=35;n++)for(let j=0;j<36;j++){
          const r=.094*n,dx=r*Math.cos(tau*j/36),dz=r*Math.sin(tau*j/36);
          const d=r+.113*Math.hypot(a.at.x-x-dx,a.at.z-z-dz);
          if(d<score&&s.walkable(x+dx,z+dz)){nearest=[x+dx,z+dz];score=d}
        }
        if(nearest)a.stop=nearest
      }
    }
    for(const a of s.hits)if(a.id==='bench')this.task=a;
    s.events.special=-10
  }
}
