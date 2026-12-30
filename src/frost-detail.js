import * as T from './three.module.min.js';
import {picture} from './winter-options.js';
import {tablet} from './snow-distance.js';
import {group,rod,block,tube,ball,band,star,bake,tau,rand} from './town-kit.js';
const gold=0xe8a64f,bronze=0x784424,ivory=0xffebbb,snow=0xf5fbff,ink=0x163841,pine=0x20635c,red=0xb41e38;
const prototypes=[],pairs=[-1,1];
// A curved profile, spun like a lathe. Each moulding casts a real silhouette.
function turned(p,x,y,z,r,h,c){
  const profile=[[.04,0],[1,0],[1,.06],[.79,.08],[.7,.135],[.92,.18],[.93,.24],[.67,.275],[.45,.67],[.62,.71],[.63,.752],[.37,.772],[.67,.809],[.724,.862],[.669,.909],[.32,.958],[.04,1]];
  const mat=new T.MeshStandardMaterial({color:c,roughness:.51,metalness:.19});
  const m=new T.Mesh(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(r*a,h*b)),18),mat);
  m.position.set(x,y,z);p.add(m)
}
function model(k){
  const g=new T.Group(),base=group(g),stage=group(g,0,.712,0);
  const tint=[red,0x18556b,pine,0x63315a,0x326268][k];
  turned(base,0,0,0,.323,.724,tint);
  for(const [h,r] of [[.062,.303],[.179,.303],[.512,.217],[.66,.396],[.718,.439]])tube(base,0,h,0,r,r,.031,gold,22);
  tube(base,0,.69,0,.437,.411,.05,ink,22);
  band(base,0,.731,0,.423,.021,ivory,false,true);
  for(let i=0;i<15;i++){
    const a=tau*i/15;
    ball(base,.433*Math.cos(a),.68,.433*Math.sin(a),.023,.025,.023,ivory,true)
  }
  for(let s of pairs){
    const q=group(base,0,.79,0);q.rotation.y=Math.PI*.5*s;
    for(let j=0;j<2;j++)rod(q,[0,.012,-.427],[0,.682,-.427],.016+j*.003,j?gold:bronze,7);
  }
  // Openwork brass dome, eight ribs, frosted bead finial.
  for(let j=0;j<8;j++){
    const s=group(base,0,1.42,0);s.rotation.y=tau*j/8;
    for(let i=0;i<5;i++){
      const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
      rod(s,[.427*Math.cos(a),.347*Math.sin(a),0],[.427*Math.cos(b),.347*Math.sin(b),0],.016,gold)
    }
    if(j%2===0)rod(s,[.426,0,0],[.426,-.694,0],.016,gold,8)
  }
  band(base,0,1.426,0,.425,.026,gold);
  ball(base,0,1.753,0,.126,.077,.126,snow);star(base,0,1.887,0,.112);
  if(k===0){
    // Layered cake, chocolate sticks and hand-set cherries.
    for(let j=0;j<3;j++){
      const y=.107+j*.159,r=.309-j*.064;
      tube(stage,0,y,0,r,r,.142,j%2?0xb65431:0x7a3629,24);
      tube(stage,0,y+.063,0,r+.008,r+.009,.056,ivory,24);
      for(let i=0;i<10;i++){
        const a=tau*i/10;
        ball(stage,r*Math.cos(a),y+.046,r*Math.sin(a),.039,.054,.038,i%2?ivory:0xf3a9ad)
      }
    }
    for(let j=-1;j<=1;j++)ball(stage,j*.097,.575,0,.061,.058,.06,red);
    rod(stage,[.12,.456,0],[.246,.707,0],.026,bronze)
  }else if(k===1){
    // Tin plate locomotive with counterweights and paired running rods.
    block(stage,0,.195,0,.566,.097,.234,tint);
    block(stage,-.163,.344,0,.216,.275,.232,red);
    block(stage,-.163,.499,0,.27,.044,.293,ink);
    block(stage,-.163,.379,0,.125,.109,.249,ivory,true);
    tube(stage,.099,.304,0,.119,.119,.321,pine,18).rotation.z=1.571;
    tube(stage,.195,.43,0,.071,.053,.137,gold);
    for(const s of pairs){
      for(let j=-1;j<2;j++){
        tube(stage,j*.179,.12,s*.126,.083,.083,.045,red,14).rotation.x=1.571;
        band(stage,j*.179,.12,s*.15,.076,.013,gold,true)
      }
      rod(stage,[-.176,.118,s*.17],[.176,.118,s*.17],.013,ivory)
    }
    ball(stage,.27,.338,0,.042,.052,.048,0xffd579,true);
    for(let j=0;j<2;j++)ball(stage,.196-.05*j,.572+j*.09,0,.054,.044,.049,snow)
  }else if(k===2){
    turned(stage,0,.038,0,.222,.53,ivory);
    ball(stage,0,.524,0,.088,.079,.088,gold);
    for(let j=0;j<5;j++){
      const s=group(stage);s.rotation.y=j*tau/5;
      ball(s,.13,.469,0,.054,.106,.052,gold).rotation.z=-.265;
      ball(s,.153,.573,0,.041,.04,.041,red)
    }
  }else if(k===4){
    // Folded ivory glider, pinned above a small brass compass.
    turned(stage,0,.04,0,.086,.341,gold);
    const dart=group(stage,0,.456,0);dart.rotation.set(-.29,.1,-.19);
    for(const s of pairs){
      const pts=[.33,0,0,-.266,.086,s*.284,-.142,.025,0,.33,0,0,-.142,.025,0,-.251,-.113,0];
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex([0,1,2,0,2,1,3,4,5,3,5,4]);geo.computeVertexNormals();
      const face=new T.Mesh(geo,new T.MeshBasicMaterial({color:s<0?ivory:snow}));dart.add(face);
      rod(dart,[.33,0,0],[-.266,.086,s*.284],.012,red)
    }
    band(stage,0,.062,0,.28,.017,gold)
  }else{
    ball(stage,0,.335,0,.202,.205,.205,0x286aad);
    const ring=group(stage,0,.337,0);ring.rotation.z=.47;
    for(let r of [.229,.279,.318])band(ring,0,0,0,r,.016,gold);
    star(stage,-.204,.577,0,.071);star(stage,.293,.586,0,.043);
    ball(stage,-.24,.147,0,.075,.075,.075,0xe89934)
  }
  bake(base,false);bake(stage,false);return g
}
export function windowToy(i,lod,near){
  const n=[6,10,17,23,29].includes(i)?0:[0,14,18,19].includes(i)?1:[3,15,20,37].includes(i)?4:[1,4,7,13,21,22,24,27,28,30,31].includes(i)?2:3;
  const q=(prototypes[n]??=model(n)).clone();
  const side=i===0||i===27?1:i===8||i===21?-1:i%2?1:-1;
  q.position.set(1.95*side,.055,2.024);q.scale.setScalar(.81);
  q.visible=false;near.add(q);return q
}
export function runToy(p,d,t){
  const a=p.toy;if(!a)return;
  a.visible=picture.craft&&p.parent.visible&&p.near.visible&&d<(picture.level===3?360:tablet?53:136);
  if(a.visible)a.children[1].rotation.y=t*.846+p.parent.position.x*.31
}
// Small, bevelled granite pieces follow the exact centreline used by the road atlas.
// Duplicate only one short view around the penguin, including in the extended quarter.
const tile=new T.BoxGeometry(1,1,1,3,1,3);
function paving(root,ix,line){
  const street=new T.CatmullRomCurve3(line.map(([x,z])=>new T.Vector3(x,0,z)));
  const count=Math.ceil(street.getLength()/.434),size=street.getLength()/count;
  const chunks=[];
  for(let i=0;i<count;i+=19){
    const data=[];
    for(let j=i;j<Math.min(count,i+19);j++){
      const u=(j+.5)/count,q=street.getTangentAt(u),p=street.getPointAt(u);
      for(const s of pairs){
        const n=rand(j+ix*226),b=s*1.512;
        data.push([p.x-q.z*b,p.z+q.x*b,-Math.atan2(q.z,q.x),size-.026,.074+n*.025,n])
      }
    }
    chunks.push({data,x:data[data.length>>1][0],z:data[data.length>>1][1]})
  }
  return chunks
}
export function raisedStones(root,roads){
  const sections=roads.flatMap((r,i)=>paving(root,i,r)),obj=new T.Object3D(),color=new T.Color();
  const bevel=tile.attributes.position;
  for(let j=0;j<bevel.count;j++){
    const k=bevel.getY(j)>0&&(Math.abs(bevel.getZ(j))>.49||Math.abs(bevel.getX(j))>.49);
    if(k)bevel.setY(j,.246)
  }
  tile.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({roughness:.82});
  const batch=new T.InstancedMesh(tile,mat,tablet?688:1976);
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;batch.receiveShadow=true;
  batch.count=0;batch.visible=false;root.add(batch);
  let px=Infinity,pz=Infinity,previous;
  return w=>{
    batch.visible=!!(picture.craft&&w?.active&&!w.ride&&w.mode==='walk');
    if(!batch.visible||Math.hypot(w.x-px,w.z-pz)<1.63&&previous===picture.level)return;
    px=w.x;pz=w.z;previous=picture.level;
    let n=0;
    for(const item of sections)item.d=Math.hypot(item.x-px,item.z-pz);
    sections.sort((a,b)=>a.d-b.d);
    for(const {data,d} of sections){
      if(d>(tablet?12:picture.level===3?26:19)||n+data.length>batch.instanceMatrix.count)break;
      for(const [x,z,a,size,h,seed] of data){
        if(Math.hypot(x,z-12.5)<4.19||Math.hypot(x,z+21.48)<3.75||Math.hypot(x-2,z-4.55)<3.1)continue;
        obj.position.set(x,-.027,z);obj.rotation.set(0,a,0);obj.scale.set(size,h*1.66,.212);obj.updateMatrix();
        batch.setMatrixAt(n,obj.matrix);
        color.setHex([0x899dbb,0x9cabc4,0x657795,0xb8c3d0,0x788aaa][Math.floor(seed*5)]);batch.setColorAt(n,color);n++
      }
    }
    batch.count=n;batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true
  }
}

// Apply highlights after the model's lighting calculation. The coordinates stay
// local to the timber so dragging the camera never makes the grain slide.
export function finishCabin(material){
  const native=material.onBeforeCompile;
  material.onBeforeCompile=function(s,r){
    native.call(this,s,r);
    s.uniforms.craftLevel={get value(){return picture.craft?(picture.level===3?1.0:.81):0}};
    s.vertexShader='varying vec3 timberPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n timberPos=position;');
    s.fragmentShader='varying vec3 timberPos;uniform float craftLevel;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      if(craftLevel>0.01){
        vec3 p=timberPos;
        float closeup=1.0-smoothstep(8.0,27.0,length(vViewPosition));
        float honey=smoothstep(0.095,0.52,diffuseColor.r-diffuseColor.b);
        float snow=smoothstep(0.66,0.89,min(diffuseColor.r,diffuseColor.b));
        float gold=honey*smoothstep(0.14,0.47,diffuseColor.g);
        float knot=sin(1.91*(p.x+p.z)+p.y*4.0)*1.4;
        float grain=sin(131.0*p.y+knot+sin(28.0*p.y+knot));
        float light=pow(max(0.0,dot(reflect(-normalize(vViewPosition),normal),normalize(vec3(-.52,.62,.47)))),13.);
        float rim=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
        vec3 varnish=outgoingLight*(.89+.119*smoothstep(0.,1.08,p.y)+closeup*grain*honey*.063);
        varnish+=vec3(1.,.612,.24)*(light*.73+rim*.21)*gold;
        varnish+=vec3(.54,.76,1.)*(light*.19+rim*.097)*snow;
        outgoingLight=mix(outgoingLight,varnish,craftLevel);
      }
      #include <opaque_fragment>
    `)
  }
}
