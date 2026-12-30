import {firModel} from './silver-fir.js';
import {pieces} from './sugarloaf.js';

const layers=['Velvet','Jewel0','Jewel1','Crown'];
// Interleave the Blender meshes once for the moving galaxy and the hearth.
export function winterTree(){
  let vertices=0,tri=0;
  const parts=[];
  firModel().traverse(o=>{
    if(!o.geometry)return;
    const g=o.geometry;parts.push([g,o.material.isMeshBasicMaterial?3:0]);
    vertices+=g.attributes.position.count;tri+=g.index.count
  });
  for(const name of layers){
    for(const decode of pieces(name)){
      const [light,g]=decode(null);
      parts.push([g,light?3:name==='Velvet'?1:/Jewel|Crown/.test(name)?2:0]);
      vertices+=g.attributes.position.count;tri+=g.index.count
    }
  }
  const data=new Float32Array(vertices*10),indices=new Uint32Array(tri);
  let next=0,idx=0;
  for(const [g,finish] of parts){
    const {position:p,normal:n,color:c}=g.attributes,base=next/10;
    for(let i=0;i<p.count;i++){
      data[next++]=p.getX(i)/3.55;data[next++]=.9-p.getY(i)/3.55;data[next++]=p.getZ(i)/3.55;
      data[next++]=n.getX(i);data[next++]=n.getY(i);data[next++]=n.getZ(i);
      data[next++]=c.getX(i);data[next++]=c.getY(i);data[next++]=c.getZ(i);data[next++]=finish;
    }
    for(const id of g.index.array)indices[idx++]=base+id;
  }
  return {data,indices}
}
// The two strings of blown-glass bulbs on the Blender tree. The shader draws
// their lens bloom in the existing particle pass, so it costs no extra draw call.
export function bulbHalos(fairy){
  const data=new Float32Array(fairy.length+178*6);data.set(fairy);
  let off=fairy.length;
  for(let k=0;k<2;k++)for(let j=0;j<89;j++){
    const u=(j+.41)/89,a=j*2.4+k*Math.PI,rad=(.051+2.841*u**.862)/3.55;
    data.set([Math.cos(a)*rad,.9-(6.211-5.713*u)/3.55,Math.sin(a)*rad,.58+.28*u,j*1.13+k,-1],off);
    off+=6
  }
  return data
}
export const firLight=`
in vec3 pos,normal,color;
in float craft;
out vec4 shade;
void main(){
  vec3 p=rotateTree(pos);
  float stage=arrival(pos.y)-.018*length(pos.xz);
  float spread=smoothstep(.046,.319,stage);
  float grown=smoothstep(.00,.256,stage);
  vec2 opening=spin(p.xz,.78*(1.-grown)*(1.-heightOf(pos.y)*.65));
  p.xz=opening*(.09+.91*grown);
  p.y=mix(.892,p.y,spread)+.052*sin(12.*stage+pos.y*11.)*(1.-grown);
  float tip=smoothstep(.39,.91,length(pos.xz));
  p.y+=.003*tip*sin(uLens.w*1.58+11.*pos.y+6.*pos.x);
  vec2 w=spin(normal.xz,uLens.z);
  vec3 n=normalize(vec3(w.x,normal.y,w.y));
  vec3 v=normalize(vec3(-.08*p.x,-uTree.y,1.));
  if(dot(n,v)<0.) n=-n;
  vec3 key=normalize(vec3(-.67,.81,.52)),rim=normalize(vec3(.83,.53,-.7));
  float edge=pow(1.-max(0.,dot(n,v)),3.);
  float wave=exp(-pow(abs(pos.y-uLight.y)*6.,2.));
  float front=sat(.52+.69*p.z);
  vec3 tint=mix(vec3(.74,.9,1.1),vec3(1.22,1.,.78),uTree.w);
  vec3 lit=color*(vec3(.137,.158,.196)+tint*max(0.,dot(key,n))*1.43+vec3(.27,.49,.86)*max(0.,dot(rim,n)));
  lit*=.56+front*.69;
  if(craft<.5){
    float radial=sat(length(pos.xz)/(.08+.72*pow(1.-heightOf(pos.y),.81)));
    lit*=mix(.47,1.22,smoothstep(.21,.98,radial));
    float pin=pow(max(0.,sin(26.*pos.y+18.*pos.z+uLens.w)*cos(31.*pos.x-15.*pos.y+uLens.w*.58)),11.);
    lit+=vec3(1.,.49,.107)*(pin*radial*.146+.41*exp(-abs(stage-.292)*21.));
    lit*=mix(vec3(1.),vec3(1.20,.91,.76),uTree.w);
  }
  float gloss=pow(max(0.,dot(n,normalize(v+key))),craft<.5?13.:craft<1.5?32.:55.);
  lit+=gloss*vec3(1.,.82,.52)*(craft<.5?.014:craft<1.5?.34:2.74);
  lit+=edge*vec3(.36,.68,.92)*(craft<.5?.009:.19);
  lit+=vec3(1.,.44,.13)*(wave*.109+.044*uLight.x)*(.2+front);
  if(craft>2.5)lit=color*vec3(1.27,1.05,.75)*(1.12+.24*sin(1.94*uLens.w+pos.y*38.));
  shade=vec4(pow(max(vec3(.0),lit),vec3(.45455)),spread);
  gl_Position=projected(p);
}
`;
