import {poolMap,litSnow,litShop} from './snow-light.js';
import * as T from './three.module.min.js';
import {rand,tau,v} from './town-kit.js';
const sat=x=>Math.min(1,Math.max(0,x));
let grain;
function fibers(){
  if(grain)return grain;
  const n=256,bytes=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,b=i*4;
    const line=y+2.27*Math.sin(tau*x/n+1.64*Math.sin(tau*y/n))+.86*Math.sin((x*4+y)*tau/n);
    bytes[b]=Math.floor(255*rand(i+613));
    bytes[b+1]=255*sat(.54+.212*Math.sin(tau*line*37/n)+.136*Math.sin(tau*line*66/n)+.131*Math.sin(tau*line*117/n)+.254*(rand(i+214)-.5));
    bytes[b+2]=Math.floor(255*rand(5*i+94));bytes[b+3]=255
  }
  grain=new T.DataTexture(bytes,n,n);grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true;return grain
}
function tint(mat,indoor,pivot,snowfield,pools=null){
  const m=mat;
  const basic=mat.isMeshBasicMaterial;
  const old=m.onBeforeCompile;
  m.customProgramCacheKey=()=>['winter17',indoor,basic,snowfield].join('/');
  m.onBeforeCompile=(s,renderer)=>{
    old?.call(m,s,renderer);
    s.uniforms.glacier={value:pools};s.uniforms.pipEye=pivot;s.uniforms.flax={value:fibers()};
    s.vertexShader='varying vec3 wPosition;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      wPosition=(vec4(mvPosition.xyz,1.0)*viewMatrix).xyz+cameraPosition;
    `);
    s.fragmentShader='uniform sampler2D flax,glacier; uniform vec4 pipEye; varying vec3 wPosition;\n'+s.fragmentShader;
    if(!indoor&&!snowfield){
      // Discard the portion of an occluder that lies between the lens and the player.
      s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if(pipEye.w>.5){
          vec3 sightline=pipEye.xyz-cameraPosition;
          vec3 ray=wPosition-cameraPosition;
          float span=dot(sightline,sightline);
          float u=clamp(dot(ray,sightline)/span,0.,1.);
          float gap=(1.-u)*sqrt(span);
          float dist=length(ray-u*sightline);
          float front=clamp(pipEye.w-1.,0.,1.);
          float wide=(.52+front*3.53)*(1.-smoothstep(.248,.938,u));
          float cut=(1.-smoothstep(.85+wide,1.27+wide,dist))*smoothstep(.49,.71,gap);
          cut=max(cut,1.-smoothstep(1.43+front,2.06+front,length(ray)));
          if(cut>0.001 && cut>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
        }
      `)
    }
    if(basic)return;
    const effect=snowfield?`
      vec2 uvSnow=wPosition.xz;
      vec3 dust=texture2D(flax,uvSnow*.56).rgb;
      float ripples=texture2D(flax,uvSnow*.118).r;
      outgoingLight*=.9+dust.r*.125+ripples*.073;
      vec2 uvSpark=uvSnow*33.;
      vec2 cell=floor(uvSpark);
      float dice=fract(52.982*fract(dot(cell,vec2(.06711,.00584))));
      float gleam=smoothstep(.89,.978,dice)*smoothstep(.79,1.,sin(73.*dice+dot(normalize(cameraPosition-wPosition),vec3(17.,11.,-8.))));
      float flake=1.-smoothstep(.0,.398,length(fract(uvSpark)-.5));
      outgoingLight+=vec3(.91,1.,1.04)*gleam*flake*(1.-smoothstep(4.5,16.,length(wPosition-cameraPosition)));
    `:`
      vec3 V=normalize(vViewPosition);
      float facing=clamp(dot(normal,V),0.,1.);
      float rim=pow(1.-facing,2.6);
      vec3 halfR=reflect(-V,normal);
      vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);
      vec3 base=diffuseColor.rgb;
      vec3 fiber=texture2D(flax,vec2(wPosition.x*.41+wPosition.z*.28,wPosition.y*.714+wPosition.z*.117)).rgb;
      float warm=smoothstep(.041,.41,base.r-base.b);
      float brass=smoothstep(.41,.84,base.r)*smoothstep(.19,.40,base.g)*(1.-smoothstep(.15,.455,base.b));
      float cream=smoothstep(.48,.89,base.b)*smoothstep(.46,.72,base.g);
      float shimmer=pow(max(0.,dot(halfR,normalize(vec3(-.77,.94,.83)))),27.);
      float amber=pow(max(0.,dot(halfR,normalize(vec3(.9,.57,.24)))),18.);
      float ice=pow(max(0.,dot(halfR,normalize(vec3(.12,1.,-.57)))),12.);
      float bevel=smoothstep(.02,.43,1.-max(abs(wn.y),max(abs(wn.x),abs(wn.z))));
      outgoingLight*=1.+(fiber.g-.5)*(.053+warm*.128)+(fiber.r-.5)*.053;
      outgoingLight+=vec3(1.,.798,.46)*(shimmer+.528*amber)*(.012+brass*.63+.139*bevel+.042*warm);
      outgoingLight+=vec3(.48,.704,1.)*ice*(.056+.238*bevel+.22*cream);
      outgoingLight+=rim*vec3(.128,.162,.241)*(.34+.63*bevel+.39*wn.y);
      outgoingLight+=vec3(.35,.175,.037)*brass*rim;
      outgoingLight+=vec3(.085,.025,.003)*warm*max(0.,wn.y)*(.24+bevel);
      ${indoor?`
      outgoingLight*=.86+.17*smoothstep(.0,.8,wPosition.y);
      outgoingLight+=vec3(1.,.431,.116)*max(0.,dot(wn,normalize(vec3(-3.,3.,.8))))*rim*.27;
      `:`
      outgoingLight*=.685+.315*smoothstep(-.04,.759,wPosition.y);
      outgoingLight+=vec3(.24,.089,.019)*max(.0,-wn.y)*(.19+warm*.51)*smoothstep(0.,.231,wPosition.y);
      outgoingLight+=vec3(.051,.063,.092)*cream*max(.0,wn.y);
      `}
    `;
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',effect+(indoor?'':snowfield?litSnow:litShop)+'\n#include <opaque_fragment>')
  };
  m.needsUpdate=true;
}
const indoorPivot={value:new T.Vector4()};
const coated=new WeakSet();
export function velvet(root){
  root.traverse(o=>{
    const m=o.material;
    if(!o.isMesh||!m||coated.has(m)||m.isMeshBasicMaterial||m.isShaderMaterial||m.map||m.transparent)return;
    // Batches shared with the outdoor renderer get a dedicated, reusable indoor material.
    if(m.vertexColors){
      if(!indoorBatch.has(m)){const q=m.clone();tint(q,true,indoorPivot,false);indoorBatch.set(m,q);coated.add(q)}
      o.material=indoorBatch.get(m);return
    }
    if(!m.isMeshPhongMaterial)return;
    tint(m,true,indoorPivot,false);coated.add(m)
  })
}
const indoorBatch=new Map();
export function landscapeFinish(world){
  const pivot={value:new T.Vector4()},used=new WeakMap();
  const character=world.town.pip,pools=poolMap(world);
  // Keep the player opaque in the cutaway.
  world.scene.traverse(o=>{
    const m=o.material;
    if(!o.isMesh||!m||m.isShaderMaterial||Array.isArray(m)||o.name==='Lantern valley')return;
    if(!used.has(m)){
      const q=m.clone();tint(q,false,pivot,o===world.floor,pools);used.set(m,q)
    }
    o.material=used.get(m)
  });
  character.root.traverse(o=>{
    if(o.isMesh&&o.material){
      o.material=o.material.clone();
      o.material.onBeforeCompile=()=>{};
      o.material.customProgramCacheKey=()=>'snowHost';
      if(!o.material.isMeshBasicMaterial)tint(o.material,true,indoorPivot,false);
    }
  });
  return ()=>{
    const p=world.explorer;
    if(!p||p.mode!=='walk'||p.ride||!p.active){pivot.value.w=0;return}
    pivot.value.set(p.x,character.root.position.y+(p.sled?1.098:.86),p.z,1+(p.pilot?.shop||0))
  }
}

export function cullOldTown(root,bake,glowing){
  // Reuse the same local transforms, but cull small hardware by street rather than by material.
  const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&/Mobile|Android|Macintosh|iPad|iPhone/.test(navigator.userAgent);
  const chunks=new Map(),lightweight=new T.SphereGeometry(1,8,6);
  root.updateWorldMatrix(true,true);
  root.traverse(o=>{
    if(!o.isMesh)return;
    const {geometry:g,material:m}=o;
    if(!g.boundingSphere)g.computeBoundingSphere();
    const bounds=g.boundingSphere.clone().applyMatrix4(o.matrixWorld);
    const loc=bounds.center,rx=Math.round(loc.x/6)*6,rz=Math.round(loc.z/6)*6;
    const key=rx+' '+rz;
    if(!chunks.has(key)){
      const lod=new T.LOD(),near=new T.Group(),far=new T.Group();
      lod.position.set(rx,1,rz);lod.addLevel(near,0);lod.addLevel(far,matchMedia('(pointer:coarse)').matches?13.2:16,.14);
      chunks.set(key,{lod,near,far})
    }
    const {lod,near,far}=chunks.get(key);
    const apply=(target,geo)=>{
      const glow=m.emissiveIntensity>0&&m.emissive?.getHex()&&!m.map;
      const q=new T.Mesh(geo,glow?glowing(m.color.getHex(),true):m);
      q.matrix.copy(o.matrixWorld);q.matrix.elements[12]-=rx;q.matrix.elements[13]-=1;q.matrix.elements[14]-=rz;
      q.matrixAutoUpdate=false;target.add(q)
    };
    if(m.map||m.transparent){
      // Signs, contact planes and window cards disappear below a few pixels.
      const small=touch&&(m.transparent||bounds.radius<.83);
      apply(small?near:lod,g)
    }
    else{
      apply(near,g);
      if(bounds.radius>.126||m.emissive?.getHex())apply(far,g.type==='SphereGeometry'&&g.parameters?.radius===1?lightweight:g)
    }
  });
  root.clear();
  for(const {lod,near,far} of chunks.values()){
    bake(near,true);bake(far,true);root.add(lod)
  }
}
