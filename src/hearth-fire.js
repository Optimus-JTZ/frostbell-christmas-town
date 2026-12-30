import * as T from './three.module.min.js';
import {group,tube,band,ball,rod,bake,halo,rand,tau} from './town-kit.js';
export function layFire(set,hearth){
  const bed=group(hearth,0,.247,.776),logs=group(bed),fresh=group(bed);
  for(let i=0;i<4;i++){
    const beam=group(i===3?fresh:logs,0,.057+i*.078,(i-1)*.049);
    beam.rotation.y=(i%2?1:-1)*.38;
    beam.rotation.z=1.57+.083*Math.sin(i*7.3);
    tube(beam,0,0,0,.115,.124,1.52-i*.082,0x4c2318,13);
    for(const side of [-1,1]){
      const y=(.763-i*.041)*side;
      tube(beam,0,y,0,.106,.106,.012,0xa05b31);
      band(beam,0,y+side*.009,0,.064,.008,0x67341e);
      tube(beam,0,y*.72,0,.122,.122,.035,0xff6322,13,true)
    }
  }
  for(let i=0;i<19;i++)ball(logs,rand(i)*1.57-.78,.215,rand(i+42)*.47-.19,.056,.051,.053,i%3?0xff5818:0xffcf54,true);
  bake(logs,false);bake(fresh,false);set.dress(logs);set.dress(fresh);
  // Two forked golden antlers emerge from the coals when the wood catches.
  const fawn=group(bed),gold=0xffc64e,cream=0xffefb9,coat=0xcb5524;
  ball(fawn,0,0,0,.304,.172,.145,coat,true);
  ball(fawn,-.251,.11,0,.097,.047,.075,cream,true);
  rod(fawn,[.15,0,0],[.275,.312,0],.095,coat);
  ball(fawn,.319,.297,0,.156,.15,.139,coat,true);
  ball(fawn,.442,.268,0,.115,.082,.097,cream,true);
  ball(fawn,.553,.287,0,.041,.042,.042,0xfe2421,true);
  for(const f of [-1,1]){
    ball(fawn,.368,.32,.128*f,.022,.028,.018,0x23171a);
    ball(fawn,.225,.398,.117*f,.079,.039,.054,cream,true);
    rod(fawn,[.265,.382,.059*f],[.12,.656,.138*f],.02,gold);
    rod(fawn,[.207,.5,.098*f],[.266,.641,.129*f],.017,gold);
    rod(fawn,[.159,.58,.112*f],[.04,.613,.13*f],.017,gold);
    for(const side of [-1,1])rod(fawn,[.152*side,-.07,f*.06],[(.348+.117*f)*side,-.219+.04*f,f*.147],.036,gold);
    for(let i=0;i<3;i++)ball(fawn,-.16+i*.09,.062+i%2*.043,.118*f,.025,.024,.022,cream,true)
  }
  bake(fawn,false);
  const clock={value:0},fuel={value:0};
  const mat=new T.ShaderMaterial({uniforms:{clock,fuel},side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
  uniform float clock,fuel;
  attribute vec3 centre;attribute float flick;
  varying float ht;varying float warm;
  void main(){
    float t=clock*2.7+flick;float h=position.y;ht=h;
    float tongue=sin(t*1.72)+.66*cos(t*3.4+1.7);
    vec3 p=position;
    p.y*=centre.y*(1.+fuel*.48+.152*tongue);
    p.x+=(.137*sin(h*6.-t*1.86)+.096*cos(t+h*2.))*h;
    p.z+=.074*sin(t+4.*h)*h;
    warm=sin(flick*7.71);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p+vec3(centre.x,.178,centre.z),1.);
  }`,fragmentShader:`
  varying float ht; varying float warm;
  void main(){
    vec3 glow=mix(vec3(1.,.73,.148),vec3(1.,.159,.018),smoothstep(.14,.71,ht+warm*.14));
    glow=mix(glow,vec3(.97,.046,.001),smoothstep(.52,.95,ht));
    gl_FragColor=vec4(glow,(.39-.169*ht)*(1.-smoothstep(.67,1.,ht)));
  }`});
  const g=new T.BufferGeometry(),coords=[],centres=[],flags=[],idx=[];
  for(let i=0;i<14;i++){
    const a=rand(i+88)*tau,x=(i%7-3)*.197,ht=.53+rand(i+39)*.602+.272*(1-Math.abs(x));
    for(let u=0;u<=12;u++)for(let j=0;j<9;j++){
      const h=u/12,r=(.178+.043*Math.sin(i))*(1-h)**.75*(.712+.4*Math.sin(h*5));
      const n=coords.length/3;coords.push(r*Math.cos(j*tau/9),h,r*Math.sin(j*tau/9));centres.push(x,ht,(i>=7?.119:-.09)+.038*Math.sin(a));flags.push(a);
      if(u<12){const next=j===8?n-8:n+1;idx.push(n,n+9,next,next,n+9,next+9)}
    }
  }
  for(const [name,x] of Object.entries({position:coords,centre:centres,flick:flags}))g.setAttribute(name,new T.Float32BufferAttribute(x,name==='flick'?1:3));
  g.setIndex(idx);const flame=new T.Mesh(g,mat);flame.frustumCulled=false;flame.renderOrder=4;set.materials.add(mat);bed.add(flame);
  const glow=halo(bed,0,.554,.348,3.815,0xff7617,.7);
  const sparks=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(56*3),3);
  sparks.setAttribute('position',points);
  const m=new T.PointsMaterial({size:.033,color:0xffba62,blending:T.AdditiveBlending,depthWrite:false,transparent:true});
  set.materials.add(m);
  const embers=new T.Points(sparks,m);embers.frustumCulled=false;bed.add(embers);
  set.actions.push(t=>{
    const age=t-(set.events.fire??-99),p=Math.max(0,1-age/6.2);
    const k=Math.max(0,1-age/.79)**2;
    const arc=Math.min(1,Math.max(0,(age-1.39)/3.36)),leap=Math.sin(Math.PI*arc);
    fawn.visible=arc>0&&arc<1;
    if(fawn.visible){
      fawn.scale.setScalar(.957*Math.min(1,leap*4));
      fawn.position.set(1.411*(arc-.54),.634+.835*leap,.698+.47*leap);
      fawn.rotation.z=.372*Math.cos(Math.PI*arc);fawn.rotation.y=-.235-.31*leap
    }
    fresh.visible=age<10;fresh.position.set(.78*k,.74*k,1.32*k);fresh.rotation.y=1.624*k;
    clock.value=t;fuel.value=p*Math.min(1,age*2);
    glow.material.opacity=.386+.265*p+.065*Math.sin(t*9.4);
    set.uni.fire.value=6.82+7.81*p+.789*Math.sin(5*t);
    sparks.setDrawRange(0,12+Math.floor(43*p));
    for(let i=0;i<56;i++){
      const u=(t*(.48+.4*rand(i+22))+rand(i+32))%1;
      points.setXYZ(i,(rand(i+75)-.5)*1.46+.131*Math.sin(4*t+i)*u,.41+(1.21+.59*p)*u,.139+.14*Math.cos(i)+u*.253)
    }
    points.needsUpdate=true
  })
}
