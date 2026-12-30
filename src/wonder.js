import * as T from './three.module.min.js';
import {group,block,band,ball,rod,tube,star,tau,halo,v,rand,model,glowTexture} from './town-kit.js';
import {gold,brass,maple,wood,loft,ivory,frost,coal,berry,pine,sea,blue,hot,joint,line,placard,clamp,ease,pane} from './boutique.js';

// Light-weight water, dust, fabric and carvings shared across the miniature sets.
export function scatter(b,g,x,y,z,rx,ry,rz,color=hot,n=83,mode=0,mult=.05){
  const geo=new T.BufferGeometry(),p=new Float32Array(3*n);
  for(let j=0;j<n;j++){p[3*j]=rand(j+703);p[3*j+1]=rand(j+119);p[3*j+2]=rand(j+17)}
  geo.setAttribute('position',new T.BufferAttribute(p,3));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time:b.s.uni.time,tint:{value:new T.Color(color)},span:{value:v(rx,ry,rz)},power:{value:1},turn:{value:mode},size:{value:mult}},
    vertexShader:`uniform float time,power,turn,size;uniform vec3 span;varying float k;
    void main(){
     vec3 a=position-.5;
     float t=position.x*42.+time*(.71+position.z);
     a.y=fract(a.y+time*(.033+.05*position.x)*(turn==1.?-1.:1.)*power)-.5;
     a.x+=.088*sin(t);
     if(turn==2.){a.x=cos(t)*(.06+.42*position.y);a.z=sin(t)*(.06+.42*position.y);}
     vec4 q=modelViewMatrix*vec4(a*span*2.,1.);
     k=(.55+.45*sin(t*1.38))*min(1.,power)*smoothstep(0.,.15,.5-abs(a.y));
     gl_Position=projectionMatrix*q;gl_PointSize=clamp(1224.*size*(.37+position.y)/max(.5,-q.z),1.,62.);
    }`,fragmentShader:`uniform vec3 tint;varying float k;void main(){float f=length(gl_PointCoord-vec2(.5));gl_FragColor=vec4(tint,k*(exp(-16.*f*f)*.46+exp(-134.*f*f)));}`});
  b.s.materials.add(m);const q=new T.Points(geo,m);q.position.set(x,y,z);q.frustumCulled=false;q.userData.noShadow=true;g.add(q);
  return m.uniforms.power
}
export function water(b,g,x,z,w,d,y=.105,oval=false){
  const m=new T.ShaderMaterial({uniforms:{time:b.s.uni.time,speed:{value:1}},side:T.DoubleSide,
    vertexShader:`varying vec3 pos;void main(){vec4 q=modelMatrix*vec4(position,1.);pos=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:`varying vec3 pos;uniform float time,speed;void main(){vec2 q=pos.xz;
    float t=time*speed;float s=.5+.5*cos(q.x*1.7+sin(q.y*4.+t)*.56+t*.41);
    float a=cos(35.*q.y+sin(q.x*7.5+cos(9.*q.y+t)+t*.61)*1.4+t*1.61);
    float rip=smoothstep(.73,1.,a)*pow(s,6.);
    vec3 p=mix(vec3(.036,.187,.261),vec3(.093,.43,.579),s*.45+.29+.14*a);
    gl_FragColor=vec4(p+vec3(.74,.63,.34)*rip*.81,1.);}`});
  b.s.materials.add(m);
  const g0=oval?new T.CircleGeometry(1,64):new T.PlaneGeometry(2,2),o=model(g,g0,m,x,y,z);
  o.scale.set(w/2,d/2,1);o.rotation.x=-Math.PI/2;o.userData.keep=true;
  if(oval){const edge=band(g,x,y,z,w*.5,.092,gold,false,false,64);edge.scale.y=d/w}
  else for(const s of [-1,1])block(g,x+s*w*.5,y,z,.139,.27,d,wood);
  return m.uniforms.speed
}
export function moon(b,x,y,z,r,par=b.scene,col=hot){
  const g=joint(par,x,y,z);ball(g,0,0,0,r,r,r,col,true);halo(g,0,0,0,r*5.86,col,.675);return g
}
export function frieze(b,g,x,y,z,w,cols,dir=.68){
  const n=Math.floor(w/.438);
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*w/n,c=cols[i%cols.length];
    block(g,u,y,z,w/n+.008,.081,1.269,c).rotation.x=dir;
    ball(g,u,y-.635*Math.sin(dir),z+.635*Math.cos(dir),w/n*.526,.211,.066,c)
  }
}
export function canopy(b,g,y,r,colors){
  const n=24;
  for(let j=0;j<n;j++){
    const a=j*tau/n,d=r*Math.PI/n,l=colors[j%colors.length];
    const p=group(g);p.rotation.y=a;
    const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute([0,y+r*.566,0,-d,y,r,d,y,r],3));geom.setIndex([0,1,2,2,1,0]);geom.computeVertexNormals();
    model(p,geom,l,0,0,0);
    ball(p,0,y-.068,r,d*1.053,.232,.094,l);ball(p,0,y-.239,r+.094,.066,.071,.064,hot,true);
    rod(p,[0,y+.563*r,0],[d,y,r],.018,gold)
  }
  band(g,0,y,0,r,.068,gold);star(g,0,y+r*.564+.196,0,.253,hot)
}
export function fan(g,x,y,z,r,n,col,bright=false){
  const f=joint(g,x,y,z);
  for(let j=0;j<n;j++){
    const arm=group(f);arm.rotation.z=tau*j/n;
    rod(arm,[0,0,0],[0,r,0],.034,gold);
    block(arm,r*.065,r*.694,0,.182*r,.551*r,.083,j%2?col:ivory,bright).rotation.z=.11
  }
  ball(f,0,0,.073,.195,.195,.121,gold);return f
}
export function stool(b,x,z,c,sc=1){
  const g=b.zone(x,z,0,.42*sc);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2+.897;
    rod(g,[.379*sc*Math.sin(a),0,.379*sc*Math.cos(a)],[.287*sc*Math.sin(a),.789*sc,.287*sc*Math.cos(a)],.061,wood,9)
  }
  band(g,0,.357*sc,0,.335*sc,.041,gold);
  tube(g,0,.73*sc,0,.48*sc,.446*sc,.176,c,24);
  ball(g,0,.823*sc,0,.473*sc,.08,.473*sc,c);
  return g
}
export function arches(b,x,n,step,h,tint=b.paint){
  const sc=h/5.12;
  for(let i=0;i<n;i++){
    const xx=x+(i-(n-1)/2)*step;
    b.part(b.back,'Arcade',xx,0,.699,[step/4.064,sc,.857],0,tint)
  }
}
export function shelves(b,x,z,rows,yaw=0,sc=1,col=b.paint){
  const unit=b.zone(x,z,yaw,3.29*sc,1.024*sc);b.case(unit,0,0,rows,yaw*0,col,sc);return unit
}
export function books(b,x,z,a=0,sc=1){return shelves(b,x,z,['book','book','book','toy','book'],a,sc)}
export function banner(b,x,y,z,w,word,sub,theme=b.paint[1]){
  const g=b.zone(x,z);block(g,0,y,0,w+.126,.845,.127,brass);
  placard(g,0,y,.087,w,.773,word,theme,ivory,sub);
  for(let s of [-1,1])rod(g,[s*w*.39,y+.341,0],[s*w*.39,7.07,0],.015,gold);
  return g
}
export function floorSun(b,x,z,r,color=gold,spokes=16){
  const g=b.zone(x,z);g.userData.noShadow=true;
  for(const t of [r,r-.135,.48*r])band(g,0,.054,0,t,.023,color,false,false,76);
  for(let j=0;j<spokes;j++){
    const p=group(g);p.rotation.y=tau*j/spokes;
    rod(p,[-.189,.047,r*.552],[0,.047,r*(j%2?.674:.875)],.014,color);
    rod(p,[.189,.048,r*.552],[0,.048,r*(j%2?.674:.875)],.014,color);
    star(p,0,.053,r*.754,.086,hot).rotation.x=-Math.PI/2
  }
  return g
}
export function storm(b,action,x,y,z,r,col=hot,mode=1){
  const q=scatter(b,b.scene,x,y,z,r,2.692,r*.78,col,b.s.tablet?111:181,mode,.123);
  b.time.push(t=>q.value=.268+2.967*action.on(t,6));return q
}

// Curled three-dimensional tongues of fire use a single draw call. Their
// tapered tops bend faster than the broad, glowing base by the coals.
export function hearthFire(b,g,x,y,z,r,h,power,round=false){
  const pos=[],uv=[],idx=[],n=round?16:15;
  for(let i=0;i<n;i++){
    const phase=i*tau/n,rx=round?.49*Math.sin(phase):i*1.78/(n-1)-.89;
    const rz=round?.47*Math.cos(phase):.082*Math.cos(7.3*i);
    const f=(.563+.381*rand(i+281))*(round?1:1.12-.397*rx*rx);
    for(let j=0;j<10;j++)for(let k=0;k<8;k++){
      const a=k*tau/8,q=j/9,d=(round?.34:.198)*Math.pow(1.003-q,.715)*(.867+.188*Math.sin(6*q));
      pos.push((rx+d*Math.cos(a))*r,q*h*f,(rz+d*Math.sin(a))*r);
      uv.push(q,phase);
      if(j<9){const s=i*80+j*8,here=s+k,next=s+(k+1)%8;idx.push(here,here+8,next,next,here+8,next+8)}
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  const mat=new T.ShaderMaterial({
    uniforms:{time:b.s.uni.time,intensity:{value:0}},
    vertexShader:`uniform float time,intensity;varying float q,seed;
    void main(){
      q=uv.x;seed=uv.y;
      float k=time*4.8+seed*5.;
      vec3 p=position;
      p.y*=.89+.224*sin(k)+.112*cos(time*8.1+seed*16.)+.254*intensity;
      p.x+=q*q*.219*sin(k-4.*q)+q*.086*sin(time*2.1);
      p.z+=.094*q*cos(9.*seed+time*2.74);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`varying float q,seed;void main(){
      float t=clamp(q+.126*cos(seed*9.),0.,1.);
      vec3 colour=mix(vec3(1.,.938,.463),vec3(1.,.602,.054),smoothstep(.02,.58,t));
      colour=mix(colour,vec3(1.,.212,.03),smoothstep(.51,1.,t));
      gl_FragColor=vec4(colour,1.);
    }`
  });
  b.s.materials.add(mat);
  const flames=model(g,geo,mat,x,y,z);flames.userData.noShadow=true;
  b.time.push(t=>mat.uniforms.intensity.value=power.on(t,6.6));
  const ash=scatter(b,g,x,y+h*.72,z,r,h*.731,r*.133,hot,43,0,.034);
  b.time.push(t=>ash.value=.721+power.on(t,6)*1.816);
}
