import {winterTree,firLight,bulbHalos} from './fir-craft.js';
import {glasswork, silkSeeds} from './evergreen.js';
import {ease} from './overture.js?v=carillon';

const base=`#version 300 es
precision highp float;
uniform vec2 uView,uCenter;
uniform vec4 uBrush; // fingertip in screen pixels, strength, radius
uniform vec4 uLens; // unit, pixel ratio, azimuth, time
uniform vec4 uTree; // leading edge, tilt of the tree, squashing, warm interior
uniform vec4 uSky;  // scale, inclination, rotation on screen, gathering on the ground
uniform vec4 uLight; // coronation, wave, interacting, reduced motion
const float PI=3.14159265359;
const float TAU=6.28318530718;
float sat(float a){return clamp(a,0.,1.);}
vec2 spin(vec2 p,float a){return mat2(cos(a),-sin(a),sin(a),cos(a))*p;}
float heightOf(float y){return sat((.847-y)/1.802);}
float arrival(float y){return uTree.x*1.35-heightOf(y);}
float lens(float depth){return uLens.x*(1.+depth*.055);}
vec4 projected(vec3 p){
  vec2 xy=vec2(p.x,p.y*uTree.z-p.z*uTree.y);
  vec2 px=uCenter+xy*lens(p.z);
  return vec4(px/uView*vec2(2.,-2.)+vec2(-1.,1.),-p.z*.30,1.);
}
vec3 rotateTree(vec3 p){vec2 q=spin(p.xz,uLens.z);return vec3(q.x,p.y,q.y);}
vec3 gold=vec3(1.,.618,.22),champagne=vec3(1.,.841,.56),aqua=vec3(.34,.829,.96);
`;
const opaque=`#version 300 es
precision highp float;
in vec4 shade;
out vec4 outColor;
void main(){if(shade.a<.012)discard;outColor=vec4(shade.rgb*shade.a,shade.a);}
`;
const bough=base+`
in vec3 pos,color;
in float variation;
out vec4 shade;
void main(){
  vec3 p=rotateTree(pos);
  float r=length(p.xz),f=arrival(p.y);
  float open=smoothstep(.064,.325,f-.018*(variation-.8));
  float wave=exp(-pow(abs((p.y-uLight.y)*5.),2.));
  float front=sat(.53+p.z*.98);
  float outer=sat(r/(.055+.676*pow(1.-heightOf(p.y),.8)));
  float light=(.58+.57*front+.20*outer)*variation;
  float window=sat(.66+p.x*1.55);
  float warmth=uTree.w*(1.-window*.64);
  vec3 hue=mix(vec3(.74,1.00,1.10),vec3(1.24,1.02,.76),warmth);
  vec3 leaf=hue*color*light;
  float facing=dot(normalize(pos.xz+vec2(.0001)),vec2(-.68,.731));
  leaf+=vec3(.047,.081,.106)*outer*window*window;
  leaf+=vec3(.099,.048,.008)*outer*warmth*(.65+.34*facing);
  leaf+=mix(aqua,champagne,uTree.w)*(.046*wave+.035*uLight.x);
  // The tips open after their own tier's particle front has passed.
  p.xz*=.815*(.51+.49*open);p.y+=.035*(1.-open);
  shade=vec4(leaf,open);gl_Position=projected(p);
}
`;
const pointFragment=`#version 300 es
precision highp float;
in vec4 tint;
in vec2 optic;
out vec4 outColor;
void main(){
  vec2 uv=(gl_PointCoord-.5)*2.;
  float rr=dot(uv,uv);
  if(rr>1.||tint.a<.002)discard;
  float wide=optic.x,star=optic.y;
  float fine=exp(-rr*5.)*(1.-smoothstep(.68,1.,rr));
  float light=exp(-rr*4.)*.054+exp(-rr*26.)*.145+exp(-rr*162.)*.65+exp(-rr*490.)*.83;
  if(star>.001){
    vec2 axes=abs(uv);
    float crossLight=exp(-min(axes.x,axes.y)*94.)*pow(max(0.,1.-max(axes.x,axes.y)),2.2);
    light+=star*crossLight*.69;
  }
  float a=mix(fine,light,wide)*tint.a;
  outColor=vec4(tint.rgb*a,clamp(a*(.71-.62*wide),0.,1.));
}
`;
const stars=base+`
in vec3 pos,orbit,color;
in vec2 params;
out vec4 tint;
out vec2 optic;
void main(){
  float seed=params.y,grain=params.x,phase=uLens.w;
  float h=heightOf(pos.y),band=uTree.x*1.35-h;
  float local=band+.042*sin(seed*11.)+.026*(grain-.9);
  float flight=smoothstep(-.28,.115,local)*smoothstep(.0,.106,uTree.x);
  float rest=smoothstep(-.003,.306,local)*smoothstep(.0,.093,uTree.x);
  float ripple=sin(seed*7.3+phase*.84);
  float lift=smoothstep(-.47,.10,local),unfurl=uSky.w;
  float angle=uLens.z+unfurl*((1.-lift)*2.62+sin(h*3.3+seed*.024)*.83);
  vec2 ring=spin(orbit.xz,angle);
  float x=ring.x*uSky.x,z=ring.y;
  float y=(orbit.y+z*uSky.y)*uSky.x-x*uSky.z;
  y=mix(y,.856+y*.185,unfurl);
  float delay=sin(seed*5.51);
  float helix=1.-h;
  float route=helix*20.7345115+.72-uLens.z;
  float turn=(1.-flight)*(3.2+.31*delay);
  float phi=route+turn+delay*.20+.095*ripple;
  float rad=.036+.794*pow(helix,.845);
  float arc=sin(flight*PI);
  float width=.031+.08*arc;
  float radius=rad+cos(seed*5.)*width;
  float cx=cos(phi)*radius,cz=sin(phi)*radius;
  vec3 target=rotateTree(pos);
  float liftY=pos.y*uTree.z-cz*uTree.y+.034*delay+.056*arc*sin(seed);
  vec3 cur=mix(mix(vec3(x,y,z),vec3(cx,liftY,cz),flight),
               vec3(target.x,target.y*uTree.z-target.z*uTree.y,target.z),rest);
  vec2 pixel=uCenter+cur.xy*uLens.x*(1.+cur.z*.055*flight);
  // A slow vortex lifts selected needle sparks towards the visitor's finger.
  // Its displacement is continuous as the hand leaves, so each spark can settle back.
  float touch=0.;
  if(uBrush.z>.002){
    vec2 d=pixel-uBrush.xy;
    float f=length(d)/uBrush.w;
    touch=(1.-smoothstep(.10,1.,f))*uBrush.z*smoothstep(.68,1.16,grain);
    vec2 swirl=spin(d,2.1*touch+.72*sin(phase*2.7+seed));
    float theta=seed*6.1+phase*(1.41+grain*1.16);
    vec2 centre=vec2(cos(theta),sin(theta))*(.21+.11*sin(seed*3.));
    pixel+=touch*(.73*swirl-d+centre*uBrush.w-vec2(0.,.15*uBrush.w));
    cur.z+=touch*1.24;
  }
  gl_Position=vec4(pixel/uView*vec2(2.,-2.)+vec2(-1.,1.),-cur.z*.30-.0004,1.);
  float spark=pow(.5+.5*sin(phase*(1.19+grain)+seed*11.1),8.);
  float nearLight=sat(.5+cur.z*.92);
  float snow=smoothstep(.70,.99,color.b);
  float wake=exp(-abs(local-.078)*10.)*smoothstep(.0,.057,uTree.x);
  float wave=exp(-abs(pos.y-uLight.y)*6.);
  vec3 cold=mix(vec3(.32,.67,1.),vec3(.85,.99,1.),.4+.4*delay);
  vec3 fire=mix(gold,vec3(1.,.957,.80),seed/TAU);
  vec3 path=mix(cold,fire,smoothstep(-.65,.38,sin(route*1.78+seed*.37+phase*.34)+uTree.w*.68));
  vec3 sky=mix(vec3(.67,.812,1.),vec3(1.,.811,.644),seed/TAU);
  vec3 landed=mix(color*vec3(.74,1.08,1.01),color*vec3(1.30,1.05,.78),uTree.w);
  landed*=.57+.58*nearLight+.84*spark;
  landed+=snow*(.5*wave+.37*uLight.x)*champagne;
  float intensity=grain*(.5+.57*spark);
  float loose=mix(.68,.047+.24*lift,unfurl);
  float open=mix(loose,.35+.35*wake,flight);
  float settled=(.29+.32*snow+.16*spark)*(.47+.65*nearLight);
  float a=mix(open,settled,rest)*intensity;
  float diameter=mix(mix(.94,2.21,unfurl),1.61,rest);
  float scale=mix(min(1.62,uLens.x/575.),clamp(uLens.x/314.,.59,2.40),unfurl);
  gl_PointSize=clamp((diameter+.85*spark+.35*wake)*(.54+.62*grain)*uLens.y*scale,.88,8.0);
  vec3 rgb=mix(mix(sky,path,unfurl),landed,rest);
  vec3 brushed=mix(champagne,aqua,step(4.94,seed));
  tint=vec4(mix(rgb*(1.+wake*.38),brushed,touch),a*(1.-.54*smoothstep(.34,1.,uTree.x))+touch*(.29+.36*spark));
  gl_PointSize+=touch*uLens.y*1.76;
  optic=vec2(0.);
  if(touch>.055&&seed<.33){
    gl_PointSize*=1.+5.6*touch;optic=vec2(1.,spark);tint.a+=.55*touch;
  }
}
`;
const silk=base+`
in vec4 seed;
out vec4 tint;
out vec2 optic;
void main(){
  float time=uLens.w,front=uTree.x;
  float id=floor(seed.w*3.);
  float h=seed.x;
  float beat=front*1.35-h;
  float flow=.037*time*(1.-uLight.w);
  float k=fract(seed.z-flow*.59+.05*id);
  float width=(.003+.02*pow(seed.z,3.))*(.4+.8*(1.-h));
  float y=(.849-1.812*h);
  float age=smoothstep(.008,.311,beat);
  float target=1.-h;
  float phi=target*20.7345115+.72-uLens.z;
  float theta=phi;
  float radius=.027+.793*pow(target,.844);
  float tail=seed.y*(1.+seed.z);
  float spiral=front*1.29;
  float travelling=step(.34,seed.w);
  if(travelling>.5){
    // Two long braids feed the lit edge. The wake corkscrews, then sheds sparks.
    float u=seed.x,dist=u*u;
    float head=sat(spiral-.113);
    float wing=id<1.5?1.:-1.;
    float path=max(0.,head-dist*(.43+.20*front));
    float angle=(1.-head)*20.7345115+.72-uLens.z+dist*(7.98+id*1.24);
    float offset=.065+dist*.29;
    float flutter=sin(dist*14.+time*1.31+wing*1.8);
    theta=angle+wing*offset+.029*tail*(1.+6.*dist);
    radius=.056+.793*pow(1.-path,.844)+sin(dist*PI)*(.34+.097*wing);
    radius+=tail*(.018+.087*dist)+.066*flutter*dist;
    y=.847-1.812*path+wing*offset*.29+tail*(.017+.087*dist);
    float fly=smoothstep(.0,.195,head);
    y-=fly*sin(dist*PI)*(.24+.33*wing);
    y+=.032*flutter;
    float echo=(1.-u)*(1.-u);
    vec3 hue=wing>0.?mix(gold,champagne,seed.z):mix(aqua,vec3(.90,.95,1.),seed.z);
    float twinkle=.4+.6*pow(.5+.5*sin(6.283*k+time*1.7+seed.x*380.),4.);
    float alpha=(.28+.53*twinkle)*(.25+echo)*(.42+.58*(1.-abs(seed.y)));
    alpha*=smoothstep(.001,.061,front)*(1.-smoothstep(.82,.998,front));
    alpha*=.93+.07*sin(dist*TAU+time);
    // Let the outer arcs break into scattered light before they turn edge-on.
    float fringe=smoothstep(.60,1.14,abs(radius*cos(theta)));
    alpha*=1.-fringe*(.78-.29*seed.z);
    y+=fringe*.038*tail*sin(78.*dist+seed.z*23.+time*.43);
    tint=vec4(hue,alpha);optic=vec2(0.);
    gl_PointSize=uLens.y*clamp((.71+seed.z*1.25+twinkle*.66)*uLens.x/337.,1.,4.8);
    if(seed.z>.97){
      optic=vec2(1.,.49);gl_PointSize*=7.;tint.a*=1.08;
    }
  }else{
    // A fine spun-gold lace with two twisted edges and tiny suspended seed pearls.
    float fold=target*49.+.58*sin(target*31.)+.51*time;
    float strand=seed.z<.5?-1.:1.;
    float bead=step(.958,seed.z);
    float offset=width*tail+.011*strand*sin(fold);
    y+=.026*sin(phi*1.4+uLens.z*1.4)+offset;
    radius+=.014*strand*cos(fold)+seed.y*.006;
    float flash=pow(.5+.5*sin(target*35.-time*1.11),6.);
    float a=(.47+.29*flash+.49*bead)*age;
    vec3 color=mix(vec3(.58,.89,.98),champagne,.52+.40*strand+.37*uTree.w);
    tint=vec4(color*(1.+.36*flash),a);optic=vec2(0.);
    gl_PointSize=clamp((1.62+.74*seed.w+1.32*bead)*uLens.x/333.,1.,5.5)*uLens.y;
  }
  vec3 p=vec3(radius*cos(theta),y,radius*sin(theta));
  gl_Position=projected(p);
}
`;
const fairy=base+`
in vec3 pos,params;
out vec4 tint;
out vec2 optic;
void main(){
  vec3 p=rotateTree(pos);
  float age=smoothstep(.096,.312,arrival(p.y));
  float sparkle=pow(.50+.50*sin(uLens.w*(1.07+params.x*.82)+params.y*4.3),6.);
  float front=sat(.64+.98*p.z);
  float wave=exp(-abs(p.y-uLight.y)*5.);
  float glint=step(.72,params.x)*(.09+.68*sparkle+.4*wave);
  float size=clamp(lens(p.z)/315.,.51,2.34);
  gl_PointSize=uLens.y*size*(11.+32.*params.x)*(1.+.55*sparkle+.37*uLight.x);
  vec3 c=mix(vec3(1.,.584,.19),vec3(1.,.84,.464),params.x);
  if(params.z>.82)c=vec3(.651,.916,1.);
  tint=vec4(c*vec3(1.42,1.22,1.03),age*.77*(.57+.51*front)*(.68+sparkle*.66+wave*.76));
  optic=vec2(1.,glint);
  if(params.z<-.5){
    float spread=smoothstep(.046,.319,arrival(p.y)-.018*length(p.xz));
    p.xz*=.37+.63*spread;p.y+=.13*(1.-spread);
    tint=vec4(1.42,.72,.23,age*(.74+.21*sparkle)*front);
    gl_PointSize=uLens.y*size*(32.+params.x*21.)*(.95+.32*sparkle);
    optic.y=.114*sparkle;
  }
  gl_Position=projected(p);gl_Position.z-=params.z<-.5?.0046:.001;
}
`;
// The centreline unwinds out of the same locus as the particle head. Each band
// has its own curvature and preserves its depth as it passes behind the tree.
const veilVertex=base+`
in vec3 coord;
out vec3 yarn;
out float envelope;
void main(){
  float u=coord.x,v=coord.y,lane=coord.z,t=uLens.w;
  float head=sat(uTree.x*1.29-.113);
  float coil=sin(uTree.x*PI);
  bool staple=lane<0.;
  float h=staple?u:max(0.,head-u*.786);
  float th=(1.-h)*20.7345115+.72-uLens.z;
  float radius=.041+.826*pow(1.-h,.844);
  float y=.849-h*1.812;
  float width=.0034+.020*(1.-h);
  float folded=sin(h*46.+t*.43);
  if(staple){
    envelope=smoothstep(.081,.315,uTree.x*1.35-h)*(.73+.26*sin(th*2.84));
    radius+=.022+.009*folded+v*width*cos(h*38.+.51*t);
    y+=.024*sin((th+uLens.z)*1.4)+v*width*(.34+.86*abs(folded));
  }else{
    float side=lane-.50;
    float arc=sin(PI*u);
    float flutter=sin(u*17.-t*.82+lane*2.);
    th=(1.-head)*20.7345115+.72-uLens.z+u*(12.+lane*2.01)+side*.21;
    radius+=arc*(.29+.135*lane)+.025*flutter;
    float turn=sin(u*10.+t*.65+lane*2.);
    width=(.019+.103*arc)*(.60+.44*coil);
    y-=arc*(.24+.29*side);
    y+=.084*sin(u*12.+lane*2.)+.042*arc*flutter;
    y+=v*width*(.27+.81*turn);
    radius+=width*v*cos(u*10.+t*.65+lane*2.);
    float start=smoothstep(.002,.098,uTree.x);
    envelope=start*(1.-smoothstep(.76,.991,uTree.x))*pow(1.-u,1.26);
    envelope*=smoothstep(.0,.06,u)+.26;
    float edge=smoothstep(.49,1.00,abs(cos(th)*radius));
    float grazing=smoothstep(.06,.50,abs(sin(th)));
    envelope*=mix(1.,.15+.85*grazing,edge)*(1.-.86*edge);
    envelope*=.46+.54*smoothstep(.006,.16,abs(.27+.81*turn));
  }
  vec3 p=vec3(cos(th)*radius,y,sin(th)*radius);
  gl_Position=projected(p);
  yarn=vec3(u,v,lane);
}
`;
const veilFragment=`#version 300 es
precision highp float;
in vec3 yarn;
in float envelope;
uniform vec4 uLens,uTree;
out vec4 outColor;
void main(){
  float u=yarn.x,v=yarn.y,lane=yarn.z;
  float a=abs(v),t=uLens.w;
  vec3 honey=vec3(1.,.658,.216),mist=vec3(.24,.79,.93);
  float hi=pow(.5+.5*sin(67.*u-1.26*t+lane),5.);
  float energy=0.;
  vec3 hue;
  if(lane<0.){
    float sel=.5+.5*cos(24.*u+.38*t);
    hue=mix(vec3(.59,.93,1.),vec3(1.,.762,.338),.21+.62*uTree.w+.17*sel);
    energy=.085+.13*hi+.75*exp(-abs(a-.72)*21.)+.45*exp(-a*17.);
  }else{
    hue=mix(mist,honey,smoothstep(-.65,.92,.45*sin(7.*u-t)+lane+.38*uTree.w));
    float comb=pow(max(0.,.5+.5*cos(67.*v+5.*sin(36.*u+3.*v-t))),7.);
    energy=(.12+.15*comb+.69*exp(-abs(v-.10)*26.)+.31*exp(-abs(v+.43)*35.))*(1.-a*a);
    energy*=.67+.42*hi;
  }
  float power=energy*envelope;
  outColor=vec4(hue*power,.18*power);
}
`;
function silkLoom(){
  const data=[],indices=[];
  for(let lane=-1;lane<2;lane++){
    for(let i=0;i<=340;i++){
      const start=data.length/3;
      for(const side of [-1,1])data.push(i/340,side,lane);
      if(i)indices.push(start-2,start-1,start,start-1,start+1,start);
    }
  }
  return {data:new Float32Array(data),indices:new Uint32Array(indices)};
}

const gem=base+`
in vec3 pos,normal;
in vec4 center;
in vec2 pattern;
out vec3 surface,viewNormal,localPos;
out float design,open,phase;
void main(){
  float progress=smoothstep(.108,.325,arrival(center.y));
  float sway=.044*sin(uLens.w*1.57+center.x*48.)+.30*(1.-progress);
  vec3 local=pos*center.w;
  local.x+=sway*(local.y+center.w);
  vec3 p=rotateTree(center.xyz+local*progress);
  gl_Position=projected(p);surface=p;viewNormal=rotateTree(normal);
  localPos=pos;design=pattern.x;phase=pattern.y;open=progress;
}
`;
const mirror=`#version 300 es
precision highp float;
uniform sampler2D uRoom,uGalaxy;
uniform vec4 uTree,uLens;
in vec3 surface,viewNormal,localPos;
in float design,open,phase;
out vec4 outColor;
const float PI=3.14159265;
void main(){
  if(open<.015)discard;
  vec3 n=normalize(viewNormal);
  if(dot(n,n)<.1)discard;
  vec3 eye=normalize(vec3(-surface.x*.055,-.048,1.));
  vec3 r=reflect(-eye,n);
  float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  vec2 uv=vec2(fract(.50+atan(r.x,r.z)/6.28318),.5+asin(clamp(r.y,-1.,1.))/PI);
  vec3 env=mix(texture(uGalaxy,uv).rgb,texture(uRoom,uv).rgb,uTree.w);
  float overhead=max(-n.y,0.);
  vec3 base=vec3(.73,.371,.085);
  if(design<3.)base=vec3(.56,.038,.057);
  if(design>6.5)base=vec3(.041,.314,.313);
  if(design>8.5)base=vec3(.74,.765,.694);
  if(design>10.5)base=vec3(.79,.52,.162);
  float h=localPos.y;
  if(design<10.5){
    float motif=abs(h-.082*sin(phase*8.));
    float engraving=1.-smoothstep(.018,.055,abs(motif-.152));
    float thread=1.-smoothstep(.009,.040,abs(abs(h)-.316));
    float speck=step(.48,cos(phase*16.))*(1.-smoothstep(.01,.068,abs(h)));
    float pattern=clamp(engraving+thread+speck,0.,1.);
    if(mod(design,3.)>.5)base=mix(base,vec3(.94,.67,.310),pattern*.93);
  }
  vec3 light=normalize(vec3(-.47,-.72,.39)),edge=normalize(vec3(.80,-.22,.27));
  vec3 halfVec=normalize(light+eye);
  float sun=max(0.,dot(n,light)),fill=max(0.,dot(n,edge));
  vec3 c=base*(.32+.58*sun+.29*fill);
  c+=env*(.22+.58*rim+.56*sun);
  c+=vec3(1.,.846,.58)*pow(max(0.,dot(n,halfVec)),74.)*1.56;
  c+=vec3(.56,.85,1.)*pow(max(0.,dot(n,normalize(edge+eye))),88.)*.98;
  c+=vec3(1.,.767,.40)*rim*.594;
  c+=vec3(.85,.91,.963)*pow(max(0.,1.-abs(r.y+.08)*3.),6.)*.174;
  c+=vec3(.88,.39,.09)*max(0.,n.y)*max(0.,.42-uTree.w*.16)*.42;
  outColor=vec4(c*open,open);
}
`;

function compile(gl,vertex,fragment){
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  return program;
}
function texture(gl,url,slot){
  const tex=gl.createTexture();
  function bind(){
    gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,tex);
  }
  bind();
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([134,119,97,255]));
  const im=new Image();im.onload=()=>{
    bind();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  };im.src=url;
}
export function pineRenderer(canvas,pine){
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,depth:true,premultipliedAlpha:true,powerPreference:'high-performance'});
  if(!gl)return null;
  function pass(vertex,fragment,data,fields,mode,indices){
    const program=compile(gl,vertex,fragment),vao=gl.createVertexArray();
    gl.bindVertexArray(vao);gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    const stride=Object.values(fields).reduce((a,b)=>a+b,0);
    let offset=0;
    for(const [name,count] of Object.entries(fields)){
      const id=gl.getAttribLocation(program,name);
      if(id>=0){gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,count,gl.FLOAT,false,stride*4,offset*4)}
      offset+=count;
    }
    if(indices){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)}
    const loc=name=>gl.getUniformLocation(program,'u'+name);
    const brush=loc('Brush');
    const view=loc('View'),center=loc('Center'),lens=loc('Lens'),tree=loc('Tree'),sky=loc('Sky'),light=loc('Light');
    if(fragment===mirror){gl.uniform1i(loc('Room'),0);gl.uniform1i(loc('Galaxy'),1)}
    return (g,t,pulse,wave)=>{
      gl.useProgram(program);gl.bindVertexArray(vao);
      gl.uniform2f(view,g.w,g.h);gl.uniform2f(center,g.x,g.y);
      gl.uniform4f(lens,g.unit,g.dpr,g.angle,t%3600);
      gl.uniform4f(tree,g.land,g.pitch,g.vertical,g.hearth);
      gl.uniform4f(sky,g.galaxyScale,g.tilt,g.skew,g.coil);
      gl.uniform4f(light,pulse,wave,g.spool,g.quiet?1:0);
      if(brush)gl.uniform4f(brush,g.touch.x,g.touch.y,g.touch.level,Math.min(g.unit*.349,g.h*.19));
      if(indices)gl.drawElements(mode,indices.length,gl.UNSIGNED_INT,0);else gl.drawArrays(mode,0,data.length/stride);
    };
  }
  const frost=pass(stars,pointFragment,pine.points,{pos:3,orbit:3,color:3,params:2},gl.POINTS);
  const solid=winterTree();
  const carved=pass(base+firLight,opaque,solid.data,{pos:3,normal:3,color:3,craft:1},gl.TRIANGLES,solid.indices);
  const branch=pass(bough,opaque,pine.needles,{pos:3,color:3,variation:1},gl.TRIANGLES);
  const chain=pass(silk,pointFragment,silkSeeds(16100),{seed:4},gl.POINTS);
  const candles=pass(fairy,pointFragment,bulbHalos(pine.fairyLights),{pos:3,params:3},gl.POINTS);
  const lace=silkLoom();
  const veil=pass(veilVertex,veilFragment,lace.data,{coord:3},gl.TRIANGLES,lace.indices);
  const spheres=glasswork(pine.baubles);
  const glass=pass(gem,mirror,spheres.data,{pos:3,normal:3,center:4,pattern:2},gl.TRIANGLES,spheres.indices);
  texture(gl,'./room/workshop.webp',0);texture(gl,'./galaxy-dust.webp',1);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0,0,0,0);
  return (g,t,pulse,wave)=>{
    gl.viewport(0,0,canvas.width,canvas.height);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(g.land>.041){carved(g,t,pulse,wave);branch(g,t,pulse,wave);glass(g,t,pulse,wave)}
    gl.depthMask(false);frost(g,t,pulse,wave);
    if(g.land>.001){veil(g,t,pulse,wave);chain(g,t,pulse,wave);candles(g,t,pulse,wave)}
    gl.bindVertexArray(null);
  };
}

