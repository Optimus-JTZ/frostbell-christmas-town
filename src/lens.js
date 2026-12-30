import {picture} from './winter-options.js';
import * as T from './three.module.min.js';
// Screen-space contact darkening for moving props, a broad diffusion lobe on
// highlights, and a small edge resolve. Shared between actual play and captures.
// The low-tier path skips offscreen passes entirely. No readback or canvas copies.
const vertexShader=`
varying vec2 tc;
void main(){gl_Position=vec4(position.xy,0.,1.);tc=uv;}`;
const gather=`
varying vec2 tc;
uniform sampler2D frame,depth;
uniform vec2 pixel,planes;
float distanceAt(vec2 p){
 float z=texture2D(depth,p).x;
 return planes.x*planes.y/(planes.y-z*(planes.y-planes.x));
}
float horizon(float z,float c){
 float d=c-z;
 return smoothstep(.015,.111,d)*(1.-smoothstep(.152,.524,d));
}
vec3 bloom(vec2 q){
 vec3 c=texture2D(frame,q).rgb;
 float y=dot(c,vec3(.32,.569,.111));
 return c*smoothstep(.364,.844,y);
}
void main(){
 float z=distanceAt(tc);
 vec2 q=pixel*min(19.,max(3.,pixel.x<.001?111./z:87./z));
 float f=fract(dot(gl_FragCoord.xy,vec2(.75487766,.56984029)));
 vec2 d=.157*vec2(cos(f*3.14159265),sin(f*3.14159265));
 float oc=0.;
 for(int i=0;i<STEPS;i++){
   float u=distanceAt(tc+d*q),v=distanceAt(tc-d*q);
   oc+=max(horizon(u,z)+horizon(v,z)-min(.9,max(0.,max(u,v)-z)*8.),0.);
   d=mat2(.473,.881,-.881,.473)*d*STEP_SCALE;
 }
 vec2 p=pixel*1.19;
 vec3 b=bloom(tc+vec2(-p.x,p.y))+bloom(tc+vec2(p.x,-p.y))+bloom(tc+p)+bloom(tc-p);
 gl_FragColor=vec4(b*.25,clamp(1.-oc*(.847/float(STEPS)),.57,1.));
}`;
const diffusion=`
varying vec2 tc;uniform sampler2D packedLight;
uniform vec2 stride;
void main(){
 vec3 b=texture2D(packedLight,tc).rgb*.182;
 vec2 d=stride*1.392;
 b+=(texture2D(packedLight,tc+d).rgb+texture2D(packedLight,tc-d).rgb)*.177;
 d=stride*3.231;
 b+=(texture2D(packedLight,tc+d).rgb+texture2D(packedLight,tc-d).rgb)*.142;
 d=stride*5.321;
 b+=(texture2D(packedLight,tc+d).rgb+texture2D(packedLight,tc-d).rgb)*.09;
 gl_FragColor=vec4(b,1.);
}`;
const finish=`
varying vec2 tc;
uniform vec2 pixel;
uniform sampler2D frame,packedLight,soft;
float y(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
 vec3 c=texture2D(frame,tc).rgb;
 vec2 uv=tc-.5;
 #ifdef AA
 // Edge-aware two-tap reconstruction. No blurring on uniform regions.
 float a=y(texture2D(frame,tc+pixel*vec2(-.74,.74)).rgb);
 float b=y(texture2D(frame,tc+pixel*.74).rgb);
 float e=y(texture2D(frame,tc+pixel*vec2(.74,-.74)).rgb);
 float f=y(texture2D(frame,tc-pixel*.74).rgb);
 vec2 grad=vec2(f+e-a-b,b+e-a-f);
 vec2 along=pixel*grad/max(.026,max(abs(grad.x),abs(grad.y)));
 float w=smoothstep(.036,.24,length(grad));
 c=mix(c,(texture2D(frame,tc-.528*along).rgb+texture2D(frame,tc+.528*along).rgb)*.5,w*.19);
 // Restore fine line contrast with the four luminances already fetched.
 c+=vec3(clamp(y(c)-.25*(a+b+e+f),-.088,.088)*.22);
 #endif
 vec4 tap=texture2D(packedLight,tc);
 vec3 haze=texture2D(soft,tc).rgb;
 vec2 off=pixel*1.797;
 float contact=tap.a*.28+.18*(texture2D(packedLight,tc+off).a+texture2D(packedLight,tc-off).a+texture2D(packedLight,tc+vec2(off.x,-off.y)).a+texture2D(packedLight,tc+vec2(-off.x,off.y)).a);
 c*=mix(vec3(.066,.038,.12),vec3(1.),contact*sqrt(contact));
 c=mix(vec3(y(c)),c,1.089);
 c=max(vec3(.0),c-.003);
 c=pow(c,vec3(1.056,1.069,1.057));
 c+=vec3(.0029,.0021,.0057);
 #ifdef OUTSIDE
 c+=haze*vec3(.224,.199,.14)+tap.rgb*.02;
 #else
 c+=haze*vec3(.362,.336,.309)+tap.rgb*.055;
 #endif
 c*=1.043-.65*dot(uv,uv);
 #ifdef OUTSIDE
 float alpha=texture2D(frame,tc).a;
 gl_FragColor=vec4(c,alpha);
 #else
 gl_FragColor=vec4(c,1.);
 #endif
 #include <colorspace_fragment>
}`;
function renderKit(s){
  const tablet=s.tablet;
  const primary=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
  primary.texture.colorSpace=T.SRGBColorSpace;
  if(!tablet)primary.samples=s.outside?2:4;
  const target=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false});
  const packed=target(),h=target(),v=target();
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const pix=new T.Vector2(),planes=new T.Vector2(),stride=new T.Vector2();
  const uniforms={pixel:{value:pix},planes:{value:planes},frame:{value:primary.texture},depth:{value:primary.depthTexture},
    packedLight:{value:packed.texture},stride:{value:stride},soft:{value:v.texture}};
  const stage=(fragmentShader,defines={},u=uniforms)=>new T.ShaderMaterial({vertexShader,fragmentShader,defines,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
  const gatherM=stage(gather,{STEPS:tablet?4:7,STEP_SCALE:tablet?'1.67':'1.342'});
  const across=stage(diffusion),down=stage(diffusion,{}, {...uniforms,packedLight:{value:h.texture}});
  const finalM=stage(finish,{...(tablet?{AA:1}:{}),...(s.outside?{OUTSIDE:1}:{})});
  const fs=new T.Mesh(new T.PlaneGeometry(2,2),gatherM);fs.frustumCulled=false;scene.add(fs);
  function pass(r,target,m){fs.material=m;r.setRenderTarget(target);r.render(scene,camera)}
  return {
    render(r,c){
      const w=r.domElement.width,h0=r.domElement.height;
      if(primary.width!==w||primary.height!==h0){
        primary.setSize(w,h0);
        packed.setSize(Math.ceil(w/(tablet?3:2)),Math.ceil(h0/(tablet?3:2)));
        for(const dst of [h,v])dst.setSize(Math.ceil(w/5),Math.ceil(h0/5));
        pix.set(1/w,1/h0)
      }
      planes.set(c.near,c.far);
      const save=r.getRenderTarget(),auto=r.info.autoReset;
      r.info.autoReset=false;r.info.reset();
      try{
        r.setRenderTarget(primary);r.render(s.scene,c);
        pass(r,packed,gatherM);
        stride.set(.0034,0);pass(r,h,across);
        stride.set(0,.00537);pass(r,v,down);
        pass(r,save,finalM)
      }finally{r.setRenderTarget(save);r.info.autoReset=auto}
    },
    dispose(){for(const obj of [fs.geometry,gatherM,across,down,finalM,primary,packed,h,v])obj.dispose()}
  }
}
export function showRoom(set,renderer,camera,scale){
  const skip=!picture.bloom||!set.premiere||!renderer.capabilities.isWebGL2||set.tablet;
  if(skip){
    if(set.lens){set.lens.dispose();set.lens=null}
    renderer.render(set.scene,camera)
  }else{
    if(!set.lens)set.lens=renderKit(set);
    set.lens.render(renderer,camera)
  }
}
