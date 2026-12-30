import {university} from './school-names.js';
import * as T from './three.module.min.js';
import {lampSites,houses,little} from './town-blocks.js';
// Horizontal irradiance and sky visibility. Bake at startup so a snow crystal costs
// one bilinear tap regardless of how many windows and street lamps there are.
export function poolMap(world){
 const span=116,n=800,data=new Uint8Array(n*n*4),d=n/span;
 function daub(x,z,a,b,r,value,k){
   const sx=Math.sin(r),cz=Math.cos(r),m=Math.ceil(Math.max(a,b)*d),u=x*d+n/2,v=z*d+n/2;
   for(let j=Math.max(0,Math.floor(v)-m);j<Math.min(n,v+m+1);j++)for(let i=Math.max(0,Math.floor(u)-m);i<Math.min(n,u+m+1);i++){
     const X=(i+.5-u)/d,Z=(j+.5-v)/d,dx=(X*cz-Z*sx)/a,dz=(X*sx+Z*cz)/b;
     const q=1-dx*dx-dz*dz;if(q<=0)continue;
     const idx=4*(i+n*j)+k;
     data[idx]=Math.min(255,data[idx]+Math.round(255*value*q*q))
   }
 }
 for(const [x,z,w,a] of [...houses,...little,...university,[-5.1,-2.4,1.26,0],[-9.26,-5.55,.86,0],[3.8,-4.5,.84,0],[-16.12,28.15,1.25,Math.PI],[-1.45,-6.8,.71,0]]){
   const offset=(px,pz,l,h,p,k)=>daub(x+w*(px*Math.cos(a)+pz*Math.sin(a)),z+w*(pz*Math.cos(a)-px*Math.sin(a)),l*w,h*w,a,p,k);
   offset(.09,-.16,3.82,2.95,1.66,2);
   offset(.12,1.77,3.73,2.65,.56,0);
   offset(0,2.178,1.09,2.666,.55,0);
   offset(0,1.6,2.095,.51,.61,2);
   for(const d of [-1,1])offset(d*1.26,-1.629,.912,1.363,.64,0);
   for(const m of [-1,1]){
     offset(m*1.3,2.235,1.034,2.146,.481,0);
     offset(m*1.81,-.23,1.39,1.69,.32,0);
     offset(m*1.562,1.783,.945,.936,.809,1)
   }
 }
 for(const [x,z] of lampSites){
   daub(x,z,3.317,3.317,0,.82,0);daub(x,z,1.5,1.5,0,.86,1);daub(x,z,.58,.58,0,1.2,2)
 }
 for(const [x,z,h] of world.townTrees||[])daub(x,z,h*.42,h*.481,.22,1,2);
 for(const [x,z,r,k] of [[0,12.5,5.2,0],[-22.6,9,4.58,0],[22.6,10,4,0],[2,-17.62,4.87,0],[-21.54,-13.2,3.56,0],[1.93,5.42,3.712,3],[23,-8.1,4,3],[6,0,3,3],[-12,-15,4,3],[-1.45,-6.42,3,3]]){
   daub(x,z,r,r,0,.81,k);daub(x,z,r*.51,r*.52,0,.82,2)
 }
 const tex=new T.DataTexture(data,n,n);tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex
}
export const litSnow=`
 vec4 lum=texture2D(glacier,vec2(.5)+wPosition.xz/116.);
 float snowshine=lum.r*lum.r;
 vec3 trace=normalize(cameraPosition-wPosition);
 float slope=1.-abs(trace.y);
 vec3 lowSun=vec3(1.,.42,.086);
 outgoingLight*=vec3(.622,.719,.961)*(1.-.73*lum.b);
 outgoingLight+=vec3(.083,.354,.63)*lum.a;
 outgoingLight+=lowSun*(.19*lum.r+.126*snowshine)*(.97+1.07*slope)*(1.-.677*lum.b);
 outgoingLight+=vec3(1.,.653,.265)*lum.g*.162;
 outgoingLight+=(vec3(.48,.727,1.)*.116+lowSun*.363*lum.r)*slope*slope*(.552+.654*dust.r);
 vec2 grit=fract(uvSnow*vec2(6.,7.7));
 float dustglint=pow(max(.0,dust.g*.767+dust.b*.623),6.)*.072;
 outgoingLight+=vec3(.551,.758,.99)*dustglint*(1.-smoothstep(8.,18.,length(cameraPosition-wPosition)));
`;
export const litShop=`
 vec4 lum=texture2D(glacier,.5+wPosition.xz/116.);
 float edgeSun=.32+.68*max(.0,dot(wn,normalize(vec3(-.542,.61,-.694))));
 float bleed=max(lum.g,lum.r*.47)*(1.-smoothstep(2.4,5.,wPosition.y));
 vec3 rimlight=vec3(.211,.489,.97)*edgeSun;
 outgoingLight*=vec3(.812,.879,1.035)*(1.-.707*lum.b*(1.-smoothstep(0.,1.471,wPosition.y)));
 outgoingLight+=vec3(.902,.312,.06)*bleed*(.73*base+.11+rim*.158)*(1.-.883*smoothstep(.42,.917,wn.y));
 outgoingLight+=rimlight*(rim*.281+cream*.197+bevel*.083);
 outgoingLight+=brass*vec3(.959,.643,.213)*pow(max(0.,dot(halfR,normalize(vec3(.653,.73,.473)))),29.)*1.123;
 outgoingLight+=vec3(.371,.124,.021)*warm*warm*(.5+.5*wn.y);
 outgoingLight*=1.+(fiber.r-.5)*.089+(fiber.g-.5)*.142*warm;
`;
