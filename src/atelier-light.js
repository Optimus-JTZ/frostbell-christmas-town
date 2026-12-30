// One shared programme for all market interiors, with per-stage colours. Light positions in room space,
// texture coordinates in object space, so grain stays on the moving toys.
import * as T from './three.module.min.js';
let detail;
export function cloth(){
  if(detail)return detail;
  const N=256,p=new Uint8Array(N*N*4),tau=2*Math.PI;
  const fract=x=>x-Math.floor(x),hash=(i,j,n)=>fract(Math.sin((i%n+n)%n*147.13+(j%n+n)%n*91.87)*43457.721);
  function tex(u,v,n){
    const i=Math.floor(u*n),j=Math.floor(v*n);
    let x=u*n-i,y=v*n-j;x=x*x*(3-2*x);y=y*y*(3-2*y);
    return (1-y)*(hash(i,j,n)*(1-x)+hash(i+1,j,n)*x)+y*(hash(i,j+1,n)*(1-x)+hash(i+1,j+1,n)*x)
  }
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    let u=i/N,v=j/N,k=(i+j*N)*4;
    let f=.42*tex(u,v,8)+.26*tex(u,v,16)+.17*tex(u,v,32)+.15*tex(u,v,65);
    let t=tex(u,v*7,4)+.47*tex(u*2,v*16,8);
    let cotton=Math.cos(tau*16*u),stitch=Math.cos(tau*v*16+3.4*Math.abs(Math.sin(tau*u*8)));
    p[k]=Math.round(255*(.47*hash(i,j,N)+.31*tex(u,v,94)+.22*f));
    p[k+1]=Math.max(1,Math.min(255,117+39*Math.sin(tau*(v*41+t*.9))+117*(t-.62)+18*Math.cos(tau*(v*83+t))));
    p[k+2]=Math.floor(127+49*cotton+51*stitch+21*(hash(i,j,N)-.5));
    p[k+3]=Math.max(1,Math.min(255,128+356*(f-.5)))
  }
  const t=detail=new T.DataTexture(p,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
}
export const studioVertex=`
uniform vec3 ember,moon;
attribute float finish;
varying vec3 at,nw,local,fibre,pig,fill;
varying vec2 tc;varying float family;
float spill(vec3 p,vec3 n){
 float r=dot(p,p);
 return (.18+.82*max(0.,dot(p*inversesqrt(r+.01),n)))/(1.+.377*r);
}
void main(){
 vec4 v=modelMatrix*vec4(position,1.);
 at=v.xyz;local=position;tc=uv;
 nw=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
 fibre=normal;family=finish;
 #ifdef USE_COLOR
 pig=color;
 #else
 pig=vec3(1.);
 #endif
 vec3 gold=vec3(1.,.511,.172),blue=vec3(.129,.454,1.);
 vec3 k=vec3(4.51,4.46,2.48);
 vec3 b=vec3(7.61,3.39,3.947);
 fill=blue*(spill(b-at,nw)+spill(vec3(-b.x,b.yz)-at,nw))*3.3;
 fill+=gold*(spill(k-at,nw)+spill(vec3(-k.x,k.yz)-at,nw))*3.47;
 fill+=gold*spill(vec3(0.,3.722,7.324)-at,nw)*3.22;
 gl_Position=projectionMatrix*viewMatrix*v;
}`;
export const studioFragment=shadow=>`
uniform mat4 lens;uniform sampler2D lightMap,fibers,printTex,transfer;
uniform vec3 stageKey,wash,twilight,pool;uniform float cue,motif;
uniform vec3 ember,moon,hero;uniform float time,toneGain,fire,cool;
varying vec3 at,nw,local,fibre,pig,fill;
varying vec2 tc;varying float family;
${shadow}
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float pulse(float x,float p){return exp2(p*(sat(x)-1.));}
float wrap(vec3 n,vec3 l){return sat(.2+.8*dot(n,l));}
float power(vec3 p,float decay){return 1./(1.+decay*dot(p,p));}

float kind(float id){return 1.-step(.45,abs(family-id));}
void main(){
 vec3 vd=cameraPosition-at;
 float dist=length(vd);
 #ifndef CHARACTER
 if(dist<.56&&at.y>.21)discard;
 #endif
 vec3 n=normalize(nw),V=vd/max(dist,.0001);
 vec3 c=pig;
 #ifdef PRINTED
 vec4 base=texture2D(printTex,tc);
 #ifdef NEEDLES
 if(base.a<.442)discard;
 #endif
 c*=base.rgb;
 #ifdef INLAY
 #if ROOM==0
 vec2 hem=min(tc,1.-tc)*vec2(2.,1.);
 float thread=min(hem.x,hem.y);
 c*=.49+.51*smoothstep(.0,.012,thread)+.298*exp(-abs(thread-.011)*370.);
 #endif
 #endif
 #endif
 #ifdef BRIGHT
 // Soft shoulder preserves the pale cores in stained glass and blown bulbs.
 vec3 col=c*1.97+vec3(.027,.008,.002);
 if(c.b>c.r*1.5&&c.b>.03)col=c*1.7+vec3(.006,.025,.067);
 #else
 float metal=kind(9.),pile=kind(10.)+kind(11.),glass=kind(12.),ceramic=kind(13.);
 float bread=kind(14.),lac=kind(15.);
 float isGold=smoothstep(.315,.616,c.r)*smoothstep(.12,.29,c.g)*(1.-smoothstep(.078,.242,c.b));
 float autoMat=1.-step(.51,family);
 metal=max(metal,autoMat*isGold);
 float woods=kind(8.)+autoMat*(1.-isGold)*smoothstep(.024,.139,c.r-c.g)*(1.-smoothstep(.186,.4,c.g))*(1.-smoothstep(.57,.95,c.r));
 float green=smoothstep(.014,.072,c.g-c.r)*(1.-smoothstep(.5,.788,c.b));
 #if ROOM==29
 bread=max(bread,autoMat*smoothstep(.31,.67,c.r)*(1.-smoothstep(.042,.186,c.b))*step(.111,c.g));
 metal*=1.-bread*.96;
 #endif
 #ifdef CHARACTER
 pile=1.-metal;woods=0.;
 #endif
 #ifdef FLOOR
 woods=1.;metal=0.;pile=step(.012,at.y);bread=0.;
 #if ROOM==29
 ceramic=1.;woods=0.;
 #endif
 #endif
 #ifdef NEEDLES
 pile=0.;green=1.;metal=0.;
 #endif
 vec3 axis=abs(fibre);
 vec2 st=vec2(local.x+.781*local.z,local.y-.569*local.z);
 if(axis.y>.72)st=local.xz+.21*local.y;
 #ifdef FLOOR
 st=at.xz;
 #endif
 // Two decorrelated layers share mipmaps, including the relief channels.
 vec4 d=texture2D(fibers,st*vec2(.842,1.121))-.5;
 vec4 f=texture2D(fibers,st*.383+vec2(.163,.377))-.5;
 float grain=.225*d.g+.188*f.g+.255*f.a;
 c*=max(.468,1.+d.r*(.126+pile*.231+bread*.417)+grain*woods+d.b*pile*.414+d.a*bread*.438+(.123+green*.54)*f.a);
 float sky=sat(abs(dot(V,n)));
 float edge=sq(1.-sky);
 float jitter=.021+.059*woods+.082*pile+.117*bread+.065*ceramic;
 n=normalize(n+vec3(d.r,d.a,d.g)*jitter);
 vec3 R=reflect(-V,n);
 #ifdef INLAY
 #if ROOM==19
 pile=.0;
 #endif
 #endif
 #ifdef CHARACTER
 float occ=.02;
 #else
 float occ=occlusion(n,at);
 #endif
 vec3 beamPos=moon;
 #if ROOM==0
 beamPos=vec3(.22,3.758,-5.256);
 #endif
 vec3 lamp=ember-at,moonDir=beamPos-at;
 float flash=fire*(.979+.035*sin(time*7.98)+.027*sin(time*12.41));
 vec3 L=normalize(lamp),M=normalize(moonDir);
 vec3 K=normalize(vec3(-.614,.82,.54));
 vec3 honey=vec3(1.,.563,.227),ice=vec3(.179,.482,1.);
 vec3 amber=vec3(1.,.284,.047);
 float wall=smoothstep(.0,1.67,min(8.43-abs(at.x),min(6.73+at.z,8.712-at.z)));
 float height=smoothstep(.0,.431,at.y);
 float ceiling=1.-.48*smoothstep(5.37,7.6,at.y);
 vec3 hemi=mix(vec3(.106,.04,.041),vec3(.125,.145,.238),.5+.5*n.y);
 float keyLight=sat(.11+.89*dot(n,K));
 float moonLight=power(moonDir,.273)*6.44*cool;
 float lantern=flash*power(lamp,.458);
 vec3 bounce=vec3(.062,.031,.05)+hemi;
 vec3 scene=fill*.861+vec3(.347,.244,.153)*keyLight;
 vec3 accent=vec3(0.);
 #if ROOM==0
 // Warm pool just outside the cone of the fir, including a reflection on each bauble.
 float polar=length(at.xz+vec2(0.,.198));
 float shell=.31+max(6.18-at.y,.0)*.471;
 float cluster=power(vec3((polar-shell)*1.36,max(0.,.61-at.y)+max(0.,at.y-6.1),0.),.731);
 vec3 glimmerPos=vec3(0.,3.5,-.199)-at;
 float closeFir=cluster*(.419+.331*wrap(n,normalize(glimmerPos)));
 accent=honey*closeFir*1.71;
 float sprig=step(polar,shell+.378)*step(.72,at.y);
 accent+=sprig*(ice*max(0.,n.y)*.348+vec3(.093,.149,.087));
 accent+=honey*4.16*power(vec3(abs(at.x+5.34)-1.876,at.y-4.236,at.z+3.586),3.8);
 scene+=vec3(.435,.297,.184)*wrap(n,K);
 #elif ROOM==19
 vec3 electric=vec3(-.712,4.21,-5.416)-at;
 accent=ice*power(electric,.141)*2.75*(.281+.84*wrap(n,normalize(electric)));
 vec3 accentDir=vec3(sign(at.x)*5.74,4.279,-3.634)-at;
 accent+=honey*power(accentDir,.589)*3.44*wrap(n,normalize(accentDir));
 accent+=honey*.567*keyLight;
 vec3 watch=vec3(abs(at.x)-7.4,at.y-3.6,at.z-3.);
 accent+=honey*power(watch,.664)*2.72;
 scene+=vec3(.186,.142,.20);
 #elif ROOM==29
 // Shelf strip lighting and warm reflection from the copper hood.
 float rackY=fract((at.y/(at.x>0.?1.162:.974)-.54)/.793);
 vec3 shelf=vec3(-6.76,2.034,-.647)-at;
 vec3 tray=vec3(5.812,2.249,-4.263)-at;
 float casement=max(power(shelf,.399),power(tray,.399));
 accent=honey*casement*(.872+2.6*rackY*rackY)*(.79+.435*n.y);
 accent+=ice*power(vec3(-6.197,3.227,-5.468)-at,.541)*3.129;
 scene+=honey*keyLight*.284;
 #else
 // The prop casts a coloured pool, a softbox lights the counter and two
 // narrow lamps graze the carved shop fittings in front of the far wall.
 vec3 show=stageKey-at,aisle=pool-at;
 float p=power(show,.204);
 ice=mix(ice,twilight,.64);honey=mix(honey,wash,.29);
 accent=wash*(.86+.68*wrap(n,normalize(show)))*p*(1.695+1.46*cue);
 accent+=vec3(1.,.624,.318)*power(aisle,.409)*2.57*wrap(n,normalize(aisle));
 vec3 trim=vec3(abs(at.x)-5.83,at.y-4.38,at.z+4.48);
 accent+=honey*power(trim,.281)*3.07*(.47+.59*n.y);
 scene+=keyLight*vec3(.426,.367,.324)+vec3(.097,.078,.114);
 // Caustics, leafy shadows and aurora occupy the lit region of the set.
 vec2 q=vec2(at.x+.383*at.z,at.y-.699*at.z);
 float m=0.;
 if(motif==1.){
   float a=sin(q.y*7.9+1.6*sin(q.x*2.84+time*.96)+time*.7);
   float b=sin(5.2*q.y+q.x*1.72+2.15*sin(q.x*1.9-time)-time*.6);
   m=.48*sq(sq(1.-abs(a*.58+b*.42)));
 }else if(motif==2.){
   float k=smoothstep(.31,.65,texture2D(fibers,q*.086+vec2(.005*sin(time),0.)).a);
   m=k*.58;scene*=.838+k*.172;
 }else if(motif==3.){
   m=.63*sq(sat(.5+.5*sin(.95*q.y+1.326*sin(q.x*1.3+time*.33)+time*.51)));
 }else{
   m=.19*sq(cos(.79*at.x-.263*at.y));
 }
 accent+=twilight*m*(.23+moonLight*.73+p*.38);
 #ifdef CHARACTER
 accent*=.62;
 #endif
 #endif
 #ifdef CHARACTER
 scene+=vec3(.378,.309,.291)*sat(n.y+.31);
 accent+=honey*.199;
 #endif
 vec3 whiteKey=scene*mix(vec3(1.),vec3(.26,.251,.33),occ);
 vec3 light=whiteKey+bounce*(1.-.35*occ)+accent*(1.-.26*occ);
 light+=ice*moonLight*wrap(n,M);
 light+=amber*lantern*(.086+.714*wrap(n,L));
 vec3 spec=vec3(0.);
 float shine=.027+metal*.911+glass+ceramic*.47+lac*.539;
 float rough=clamp(.63-.226*metal-.365*glass-.238*ceramic-.201*lac+.178*pile+.073*d.a,.212,.969);
 #if ROOM==19
 shine+=.327*green;
 #endif
 #ifdef FLOOR
 light*=.289+.671*wall;
 float gloss=1.-pile;
 light+=amber*lantern*.446+ice*moonLight*.489;
 // Window mullions and long reflections in the brushed floor finish.
 float paneX=(at.x-moon.x)-(at.z-moon.z)*.371;
 float pane=exp(-.226*sq(paneX)-.031*sq(at.z+3.));
 float paneLines=smoothstep(.01,.11,abs(fract(paneX*.873)-.5))*smoothstep(.00,.146,abs(fract(at.z*.57)-.5));
 light+=ice*pane*(.317+.716*paneLines)*cool;
 spec+=ice*gloss*moonLight*(.573*pulse(dot(R,M),27.)+.089*pane);
 spec+=gloss*vec3(1.,.337,.068)*lantern*(.86*pulse(dot(R,L),32.)+.087);
 spec+=gloss*honey*.29*pulse(dot(R,normalize(vec3(sign(at.x)*4.4,4.46,2.5)-at)),23.);
 #if ROOM==0
 spec+=honey*power(vec3(at.x,0.,at.z-3.62),.33)*pulse(dot(R,normalize(vec3(.18,2.37,.03)-at)),18.)*.828*gloss;
 #endif
 vec2 addr=(at.xz+vec2(8.5,7.5))/17.;
 vec4 pass=texture2D(transfer,addr);
 vec4 blur=(texture2D(transfer,addr+.00341)+texture2D(transfer,addr-.00341)+texture2D(transfer,addr+vec2(-.00341,.00341))+texture2D(transfer,addr+vec2(.00341,-.00341)))*.25;
 pass=mix(pass,blur,.476);
 float soak=smoothstep(.123,.959,pass.x);
 float fc=smoothstep(.1,1.,pass.b);
 float moonVisibility=smoothstep(.12,.886,pass.g);
 float warmVisibility=smoothstep(.093,1.,pass.a);
 float total=sat(.203+.28*fc+.316*moonVisibility+.286*warmVisibility);
 light*=mix(vec3(.173,.109,.165),vec3(.566,.497,.558),total)*(.196+.804*soak);
 light+=ice*.69*pane*paneLines*moonVisibility;
 light+=amber*.388*lantern*warmVisibility;
 spec*=vec3(.77,.597,.627)*soak*total*wall;
 #if ROOM==0
 light+=vec3(1.36,.658,.214)*smoothstep(.11,.991,soak)*power(vec3(at.x+1.,0.,at.z-4.7),.25)*.657;
 spec+=honey*.458*power(vec3(at.x+4.,0.,at.z+.134),.244)*soak*gloss;
 #elif ROOM==19
 spec+=vec3(.223,.412,.913)*smoothstep(.371,.994,soak)*power(vec3(at.x+.71,0.,at.z+.776),.269)*.431*moonVisibility*gloss;
 #elif ROOM==88
 spec+=wash*.434*p*soak*warmVisibility*gloss*(.21+pulse(dot(R,normalize(show)),19.));
 light+=honey*.357*soak*power(vec3(at.x,0.,at.z-5.33),.231);
 #else
 spec+=vec3(.995,.426,.123)*power(vec3(at.x+2.188,0.,at.z-.23),.382)*.546*soak*warmVisibility;
 #endif
 light*=1.-.514*exp(-3.8*dot(at.xz-hero.xz,at.xz-hero.xz));
 height=1.;
 #endif
 float powerSpec=10./sq(rough);
 vec3 reflected=honey*pulse(dot(R,K),powerSpec)*1.214+amber*lantern*pulse(dot(L,R),powerSpec)*.453+ice*moonLight*pulse(dot(M,R),powerSpec)*.821;
 float windowLight=smoothstep(.24,.79,R.y)*smoothstep(.49,.831,-R.z);
 vec3 rimLight=ice*(.199+.389*moonLight)*wrap(n,M)+honey*(.52+.342*lantern)*wrap(n,L);
 vec3 skySpec=ice*(.383*sat(R.y)+windowLight)+honey*(.11+.081*sin(12.*R.y))*(1.-sat(R.y));
 float strip=smoothstep(.64,.861,R.y)*(1.-smoothstep(.87,.944,R.y));
 vec3 env=skySpec+strip*honey*1.41;
 env+=vec3(1.,.813,.58)*pulse(dot(R,normalize(vec3(-.763,.516,.482))),67.)*3.51;
 spec+=(shine*(reflected+env*.632)+.028*reflected)*(1.-occ*.626)*mix(vec3(1.),c,metal*.76);
 spec+=edge*rimLight*(.339+.598*pile+.641*shine);
 spec+=edge*vec3(.113,.159,.246)*sat(.31+n.y)*(.228+pile+green*.644);
 #ifdef CHARACTER
 spec+=vec3(1.,.642,.288)*sq(1.-sky)*sat(n.y+.361)*.395;
 #endif
 #ifndef FLOOR
 light*=.673+.162*keyLight;
 #if ROOM==0
 light*=.809+sprig*.198;
 #endif
 #endif
 vec3 col=(light*c*(1.-.32*metal)+spec)*ceiling*(.57+.43*height);
 #endif
 // Gentle highlight compression by luminance with a lifted plum toe.
 col=max(col*vec3(1.07,1.015,1.027)*toneGain*.917,vec3(0.));
 col=col*(.522+col*2.146)/(.91+col*(1.052+col*1.826));
 col+=vec3(.004,.003,.009);
 float depth=smoothstep(5.1,19.8,dist);
 col=mix(col,vec3(.071,.056,.109),depth*.094);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}`;
