import {bounceGrid} from './borough-irradiance.js';
import {inlay} from './marquetry.js';
import {irradiance} from './lodge-irradiance.js';
import {cloth,studioVertex,studioFragment} from './atelier-light.js';
import * as T from './three.module.min.js';
import {rand,group,block,bake,tau} from './town-kit.js';

const atlas=new Map();
function canvas(name,w,h,draw){
  if(atlas.has(name))return atlas.get(name);
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.userData.owned=false;atlas.set(name,tex);return tex
}
function timber(){
  return canvas('parquet',1024,1024,(c,w,h)=>{
    const b=h/14;
    c.fillStyle='#341613';c.fillRect(0,0,w,h);
    for(let j=0;j<14;j++)for(let i=-1;i<2;i++){
      const x=(i+rand(j*7+673)*.86)*w/2,y=j*b,l=w/2;
      const col=['#975337','#975137','#a35a39','#b46742','#ac5e38','#904825'][Math.floor(rand(j*9+i+221)*6)];
      c.fillStyle=col;c.fillRect(x+.8,y+.8,l-1.65,b-1.5);
      const g=c.createLinearGradient(0,y,0,y+b);
      for(const [a,f] of [[0,'#fccfa9b0'],[.035,'#21070c55'],[.09,'#7c462228'],[.78,'#e6874316'],[.94,'#3a170d29'],[.99,'#1c070a8a']])g.addColorStop(a,f);
      c.fillStyle=g;c.fillRect(x,y,l,b);
      c.save();c.beginPath();c.rect(x+1,y+1,l-2,b-2);c.clip();
      for(let k=0;k<121;k++){
        const t=k+j*334+i*127+1234,z=y+b*rand(t),a=x+l*(rand(t+204)-.21),len=rand(t+919)*l;
        c.beginPath();c.moveTo(a,z);c.bezierCurveTo(a+len*.22,z+11*rand(t+61)-4,a+len*.611,z+7*rand(t-4)-5,a+len,z);
        c.strokeStyle=k%3?'#4e1d0a22':'#ffe39331';c.lineWidth=.34+1.85*rand(t+65);c.stroke()
      }
      c.restore();
      for(const s of [1,-1]){c.fillStyle='#491b17ac';c.beginPath();c.arc(x+11,y+b*.5+s*19,1.78,0,tau);c.fill()}
    }
  })
}
function medallion(color){
  // The player only inhabits one lodge. Keep one large woven texture at a time.
  for(const [k,v] of atlas)if(k.startsWith('weave')&&k!=='weave'+color){v.dispose();atlas.delete(k)}
  return canvas('weave'+color,1024,1024,(c,w,h)=>{
    c.translate(512,512);c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(-512,-512,w,h);
    const line=(r,l,col)=>{c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()};
    for(const r of [496,487,439,420,416,356,348,145,131,126])line(r,r%2?5:2,'#f8cf89');
    line(468,34,'#36132265');
    for(let k=0;k<64;k++){
      c.rotate(tau/64);
      c.save();c.translate(0,464);c.rotate(Math.PI/4);c.fillStyle='#e9bd74';c.fillRect(-7,-7,14,14);c.restore();
      if(k%2===0){
        c.save();c.translate(0,386);
        for(let a=0;a<6;a++){c.fillStyle='#ffe6ab';c.fillRect(-1.6,0,3.2,22);c.rotate(tau/6)}
        c.restore()
      }
      if(k%4===0){
        c.save();c.translate(0,247);c.beginPath();c.moveTo(-33,3);c.lineTo(0,76);c.lineTo(33,3);c.lineTo(0,-76);c.closePath();
        c.strokeStyle='#f9d59a78';c.lineWidth=3;c.stroke();c.fillStyle='#47132150';c.fill();c.restore()
      }
    }
    const data=c.getImageData(0,0,w,h);
    for(let i=0;i<w*h;i++){
      const k=i*4,f=.85+rand(i)*.27+Math.sin(i%1024*3.146)*.044;
      for(let j=0;j<3;j++)data.data[k+j]*=f
    }
    c.putImageData(data,0,0)
  })
}
function paintGrain(){
  if(atlas.has('grain'))return atlas.get('grain');
  const n=256,b=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
    const x=(i%256)/n,y=Math.floor(i/n)/n;
    b[i*4]=255*rand(i+539);b[4*i+1]=128+51*Math.cos(tau*y*45+1.8*Math.sin(tau*x)+Math.sin(y*tau*16+x*tau))+35*Math.sin(y*tau*91+2.1*Math.sin(tau*x*2.));
    b[i*4+2]=255*rand(i+83);b[i*4+3]=255
  }
  const t=new T.DataTexture(b,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;atlas.set('grain',t);return t
}
const vert=`
uniform vec3 ember,moon;uniform float time,fire,cool;
varying vec3 at,normalW,diffuseLit,pigment,halo;
varying vec2 tex;
float lit(vec3 incoming,vec3 N){
  float r=dot(incoming,incoming);
  return (.14+.86*max(0.,dot(incoming*inversesqrt(r+.001),N)))/(1.+.31*r);
}
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  vec3 n=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
  at=p.xyz;normalW=n;tex=uv;
  #ifdef USE_COLOR
    pigment=color;
  #else
    pigment=vec3(1.);
  #endif
  vec3 w=vec3(1.,.575,.255),b=vec3(.227,.54,1.);
  vec3 light=mix(vec3(.086,.049,.063),vec3(.263,.182,.184),.52+.48*n.y);
  light+=vec3(.17,.131,.108)*max(dot(n,normalize(vec3(-.45,.72,.58))),0.);
  light+=w*lit(vec3(-3.85,4.61,2.47)-at,n)*4.82;
  light+=w*lit(vec3(4.27,4.82,2.55)-at,n)*4.12;
  light+=vec3(1.,.39,.136)*lit(ember-at,n)*fire*(.983+.062*sin(time*8.)+.039*sin(time*13.9));
  light+=b*lit(moon-at,n)*5.67*cool;
  light+=w*lit(vec3(0.,4.,-.37)-at,n)*1.65;
  light+=w*lit(vec3(0.,3.72,6.92)-at,n)*3.34;
  light+=b*(lit(vec3(6.955,3.652,4.564)-at,n)+lit(vec3(-6.951,3.371,4.117)-at,n))*2.74;
  diffuseLit=light;
  halo=w*pow(max(dot(n,normalize(normalize(vec3(-.4,1.,.52))+normalize(cameraPosition-at))),0.),21.);
  gl_Position=projectionMatrix*viewMatrix*p;
}
`;
const frag=`
uniform vec3 hero;uniform mat4 lens;uniform sampler2D lightMap;
uniform vec3 ember,moon;uniform float time;
uniform sampler2D fibers,printTex;uniform float toneGain;
varying vec3 at,normalW,diffuseLit,pigment,halo;
varying vec2 tex;
float shadeAt(vec3 p,vec2 d){
  vec2 s=texture2D(lightMap,p.xy+d).rg;
  return smoothstep(.00017,.00153,p.z-(s.r+s.g/255.));
}
float occlusion(vec3 n,vec3 xyz){
  vec3 p=(lens*vec4(xyz+n*.032,1.)).xyz*.5+.5;
  if(min(p.x,p.y)<.005||max(p.x,p.y)>.995)return 0.;
  float k=0.;
  vec2 r=vec2(.0023,.0009);
  for(int i=0;i<TAPS;i++){
    k+=shadeAt(p,r);
    r=mat2(.5592,.8290,-.8290,.5592)*r*1.107;
  }
  return k/float(TAPS);
}
void main(){
  vec3 ray=hero-cameraPosition;
  float d=length(ray),u=dot(at-cameraPosition,ray)/(d*d+.0001);
  float gap=(1.-u)*d;
  float side=length(at-cameraPosition-ray*u);
  // Clear objects too close to the lens. Furniture occlusion is handled
  // as a whole at the object level, never by cutting a hole in a character.
  #ifndef CHARACTER
    if(length(at-cameraPosition)<.563&&at.y>.21)discard;
  #endif
  vec3 n=normalize(normalW),view=normalize(cameraPosition-at);
  vec2 coord=vec2(at.x+at.z*.926,at.y+at.z*.12);
  vec3 noise=texture2D(fibers,coord*.73).rgb-.5;
  vec3 c=pigment;
  #ifdef PRINTED
    c*=texture2D(printTex,tex).rgb;
  #endif
  float wood=smoothstep(.015,.14,c.r-c.g)*(1.-smoothstep(.26,.54,c.g));
  c*=1.+.077*noise.r+wood*(.319*noise.g+.132*noise.b);
  #ifdef CHARACTER
    float shading=.116;
  #else
    float shading=occlusion(n,at);
  #endif
  vec3 light=diffuseLit;
  float bottom=mix(.68,1.,smoothstep(.0,.58,at.y));
  #ifdef FLOOR
    light*=.31+.69*smoothstep(0.,1.99,min(8.3-abs(at.x),min(6.78+at.z,8.49-at.z)));
    light*=.604;
    vec2 diff=at.xz-ember.xz;
    light+=vec3(1.,.372,.082)*1.68/(1.+.72*dot(diff,diff));
    light+=vec3(.172,.516,1.)*.975*exp(-.22*dot(at.xz-moon.xz,at.xz-moon.xz));
    if(at.y<.01){
      vec2 shift=vec2(.03*noise.g,.04*noise.r);
      vec3 r=reflect(-view,normalize(vec3(shift.x,1.,shift.y)));
      light+=vec3(.95,.41,.14)*pow(max(0.,dot(r,normalize(ember-at))),21.)*1.41;
      light+=vec3(.225,.524,1.)*pow(max(0.,dot(r,normalize(moon-at))),17.)*.642;
    }
    bottom=1.;
  #endif
  float rim=pow(1.-abs(dot(n,view)),3.);
  vec3 col=c*light*bottom;
  col*=mix(vec3(1.),vec3(.396,.397,.49),shading);
  col+=vec3(.058,.046,.031)*pow(max(0.,dot(n,normalize(normalize(ember-at)+view))),19.)*smoothstep(.035,.21,c.r);
  col+=vec3(.126,.066,.012)*rim*max(0.,dot(n,normalize(ember-at)))*2.48/(1.+length(at-ember));
  col+=halo*(.019+.248*smoothstep(.18,.74,c.r))*mix(.92,1.13,noise.r)*(1.-.76*shading);
  col+=vec3(.046,.076,.123)*rim*max(0.,dot(n,vec3(.43,.82,-.31)));
  #ifdef BRIGHT
    col=c*1.91+vec3(.062,.016,.0);
    if(c.b>c.r*1.77&&c.b>.021)col=c*1.89+vec3(.002,.014,.051)+vec3(.014,.071,.145)*exp(-.49*abs(at.y-1.6));
  #endif
  col*=toneGain;
  // Filmic shoulder for brass and candle light; leave the dark greens intact.
  col=clamp(col*(.764+col*2.29)/(.974+col*(1.18+col*1.38)),0.,1.);
  col+=vec3(.006,.004,.009);
  col=mix(col,vec3(.088,.049,.051),.094*smoothstep(9.,19.,length(cameraPosition-at)));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}
`;
export function lightHouse(world,home,hue){
  const {scene}=world,bag=world.materials;
  const uni={cool:{value:1},lightMap:{value:null},lens:{value:new T.Matrix4()},hero:{value:new T.Vector3(0,.798,5)},time:{value:0},fire:{value:home?5.81:3.83},toneGain:{value:1.086},
    ember:{value:new T.Vector3(-5.1,1.35,-2.31)},moon:{value:new T.Vector3(.28,3.61,-4.062)},fibers:{value:paintGrain()}};
  const premiere=world.premiere=true, studio=home||[19,29].includes(world.site?.i);
  const art=premiere?studioFragment(frag.slice(frag.indexOf('float shadeAt'),frag.indexOf('void main'))):frag;
  if(premiere){
    uni.fibers.value=cloth();
    const b64=studio?irradiance[home?0:world.site.i]:bounceGrid[world.site.arcade?[0,5,16,13,9,22,33,4][world.site.i-34]:world.site.i];
    uni.stageKey={value:new T.Vector3()};uni.wash={value:new T.Color()};uni.twilight={value:new T.Color()};uni.pool={value:new T.Vector3()};uni.cue={value:0};uni.motif={value:0};
    const a=b64 instanceof Uint8Array?b64:Uint8Array.fromBase64?Uint8Array.fromBase64(b64):Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    const n=studio?336:224,data=studio?a:new Uint8Array(n*n*4);
    if(!studio)for(let i=0;i<a.length;i++){data[i*2]=(a[i]>>4)*17;data[i*2+1]=(a[i]&15)*17}
    const bounce=world.bounce=new T.DataTexture(data,n,n);
    bounce.magFilter=T.LinearFilter;bounce.minFilter=T.LinearFilter;bounce.needsUpdate=true;
    uni.transfer={value:bounce}
  }
  const material=(flags,map)=>{
    const m=new T.ShaderMaterial({vertexShader:premiere?studioVertex:vert,fragmentShader:art,defines:{TAPS:world.tablet?5:8,...(premiere?{ROOM:home?0:studio?world.site.i:88}:{}),...flags},
      uniforms:{...uni,printTex:{value:map||uni.fibers.value}},vertexColors:!map||!!flags.NEEDLES});
    if(premiere)m.defaultAttributeValues.finish=[0];
    bag.add(m);return m
  };
  const wood=material({}),glow=material({BRIGHT:1}),heroCoat=material({CHARACTER:1});
  function dress(obj,actor=false){
    obj.traverse(o=>{
      if(!o.isMesh)return;
      o.castShadow=o.receiveShadow=false;
      if(o.material.vertexColors&&!o.material.isShaderMaterial&&!o.material.map)o.material=o.material.isMeshBasicMaterial?glow:actor?heroCoat:wood
    });return obj
  }
  const floor=new T.Mesh(new T.PlaneGeometry(25,25,49,49),material({PRINTED:1,FLOOR:1},timber()));
  const uv=floor.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3,uv.getY(i)*4.17);
  floor.rotation.x=-Math.PI/2;floor.position.z=1;scene.add(floor);
  const rug=new T.Mesh(new T.RingGeometry(.001,1,96,9),material({PRINTED:1,FLOOR:1},medallion(home?0x881325:hue)));
  rug.rotation.x=-Math.PI/2;rug.position.set(0,.021,home?0:1.1);rug.scale.set(home?3.43:3.13,home?3.075:2.309,1);scene.add(rug);
  const amb=new T.HemisphereLight(0xffefdb,0x98737a,1.281),key=new T.DirectionalLight(0xffdfae,2.115);
  key.position.set(-3.2,6.18,4.719);const rim=new T.DirectionalLight(0xbfe8ff,1.396);rim.position.set(3.8,4,-6.3);
  scene.add(amb,key,rim);
  const gradient=canvas('shadow',160,160,(c,w)=>{
    const g=c.createRadialGradient(80,80,6,80,80,80);
    for(const [u,col] of [[0,'#190c10f2'],[.46,'#1a0b0ddd'],[.748,'#250d1266'],[1,'#25090e00']])g.addColorStop(u,col);
    c.fillStyle=g;c.fillRect(0,0,w,w)
  });
  const shadows=new Map();
  function shade(x,z,a,b,o=.726){
    if(!shadows.has(o)){
      const mat=new T.MeshBasicMaterial({map:gradient,opacity:o,transparent:true,depthWrite:false});bag.add(mat);shadows.set(o,mat)
    }
    const m=new T.Mesh(new T.PlaneGeometry(a,b),shadows.get(o));m.rotation.x=-Math.PI/2;m.position.set(x,.036,z);m.renderOrder=-1;scene.add(m);return m
  }
  if(premiere)inlay(world,material);
  return {dress,shade,uni,floor,rug,fronds:tex=>material({PRINTED:1,NEEDLES:1},tex)}
}

// A ceiling key is photographed once, independently of the follow camera.
// The colour target packs two bytes of linear distance, so no depth extension
// is needed on a tablet. Dynamic actors have their own contact marks.
export function bakeLight(set,renderer){
  if(set.shadowBuffer)return;
  const n=set.tablet?768:1536;
  const buffer=set.shadowBuffer=new T.WebGLRenderTarget(n,n,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,stencilBuffer:false,depthBuffer:true});
  const cam=new T.OrthographicCamera(-12.19,12.19,12.19,-12.19,.1,34);
  cam.position.set(-4.825,14.26,7.09);cam.lookAt(0,0,.119);cam.updateMatrixWorld();
  const scene=set.scene,visited=[],bg=scene.background;
  const mat=new T.ShaderMaterial({side:T.DoubleSide,
    vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'void main(){float d=gl_FragCoord.z*255.;gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);}'});
  const old=renderer.getRenderTarget();
  scene.traverse(o=>{
    if(!o.visible)return;
    if(o===set.roof||o===set.pip.root||o.name==='Pendant'||o.name==='Swag'||o===set.floor||o.name==='Flames'||o.userData.noShadow||
      o.isPoints||o.isSprite||o.material?.transparent||o.material?.defines?.BRIGHT||o.material?.defines?.FLOOR){
      visited.push(o);o.visible=false
    }
  });
  try{
    scene.background=new T.Color(0xffffff);scene.overrideMaterial=mat;renderer.setRenderTarget(buffer);renderer.render(scene,cam);
    set.uni.lightMap.value=buffer.texture;
    set.uni.lens.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  }finally{
    for(const o of visited)o.visible=true;
    renderer.setRenderTarget(old);scene.overrideMaterial=null;scene.background=bg;mat.dispose()
  }
}
