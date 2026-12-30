// Measurements are in half-heights of the tree, with the trunk at (0, y, 0).
// Each needle tip is also a destination for one particle arriving from the galaxy.
const tau = 2 * Math.PI;
const polar = (r,a,y) => [r * Math.cos(a), y, r * Math.sin(a)];
function between(p,q,u){
  return [p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u];
}
function stream(seed){
  return () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296);
}

export function dressFir(random,galaxyPoint,branchPoint) {
  const compact=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&/Mobile|Android|Macintosh|iPad|iPhone/.test(navigator.userAgent);
  let sample=0;
  const leaves=[],stars=[],hangers=[],lights=[],baubles=[];
  const range=(a,b)=>a+(b-a)*random();
  const wood=[.235,.14,.085],ember=[.91,.665,.305],ice=[.81,.96,1];
  function seed(p,energy){
    const hue=random();
    const rgb=hue>.90?ice:hue>.83?ember:[.22+.13*energy,.52+.16*energy,.44+.21*energy];
    stars.push(...p,...galaxyPoint(),...rgb,energy,range(0,tau));
  }
  function stem(p,q,w,color,tip,shade){
    if(compact&&w<.0052&&++sample%3)return;
    const dx=q[0]-p[0],dz=q[2]-p[2],offset=w/Math.max(.001,Math.hypot(dx,dz));
    const x=dz*offset,z=-dx*offset;
    const vertex=(v,rgb)=>leaves.push(...v,...rgb,shade);
    const a=[p[0]+x,p[1]+w*.38,p[2]+z],b=[p[0]-x,p[1]-w*.38,p[2]-z];
    vertex(a,color);vertex(b,color);vertex(q,tip);
    // A second facet makes the spine readable even when seen edge-on.
    if(w>.0039){
      vertex([p[0],p[1]-w,p[2]],color);vertex([p[0],p[1]+w,p[2]],color);vertex(q,tip);
    }
  }
  function spray(p,az,len,level,outer,shade){
    const pitch=range(-.49,.39),c=Math.cos(az),s=Math.sin(az);
    const end=[p[0]+c*len,p[1]-len*(pitch+.12),p[2]+s*len];
    const color=[.03,.125,.102];
    stem(p,end,.0048,color,[.124,.257,.185],shade);
    const tips=5+Math.round(level*2);
    const frost=random()>.84&&outer>.50;
    for(let k=0;k<tips;k++){
      const a=(k+random()*.42)/tips;
      const root=between(p,end,a);root[1]+=len*.11*Math.sin(a*Math.PI);
      for(let dir=-1;dir<=1;dir++){
        const length=(.024+level*.042)*range(.69,1.35)*(1-a*.31);
        const theta=az+dir*range(.37,1.08);
        const lift=dir===0?range(.50,1.04):range(-.07,.53);
        const tip=[root[0]+Math.cos(theta)*length,root[1]-length*lift,root[2]+Math.sin(theta)*length];
        const value=(.54+.44*outer+.26*a)*range(.64,1.18);
        const blue=dir===0&&frost;
        const fresh=blue?[.56*value,.714*value,.74*value]:
          [.095*value,.34*value,.252*value];
        const width=range(.0018,.0045)*(.71+level*.55);
        stem(root,tip,width,color,fresh,shade);
        seed(tip,range(.52,1.25)*(blue?1.52:1));
        if(k===tips-1&&dir===0&&random()<.083){
          lights.push(...tip,range(.41,1.03),range(0,tau),random());
        }
      }
    }
  }
  for(let layer=0;layer<16;layer++){
    const level=(layer+.65)/16,count=6+Math.round(level*11);
    for(let j=0;j<count;j++){
      const az=layer*2.39996+j*tau/count+range(-.085,.085);
      const branch={azimuth:az,length:(.019+.711*level**.85)*range(.89,1.075),
        height:-.968+1.631*level+range(-.024,.024),bend:range(-.32,.32),
        drop:(.030+.167*level)*range(.77,1.22),lift:range(.018,.084)*(.50+.44*level)};
      const shade=range(.66,1.1);
      let previous=[0,branch.height,0];
      const segments=7+Math.round(level*6);
      for(let k=0;k<=segments;k++){
        const a=k/segments,p=branchPoint(branch,a);
        stem(previous,p,.003+.012*(1-a)*level,wood,[.147,.174,.095],shade);
        previous=p;
        const azimuth=az+branch.bend*a;
        for(const dir of [-1,1]){
          const len=(.047+.191*level)*(.94-.61*a)*range(.86,1.24);
          spray(p,azimuth+dir*(.77-.31*a+range(-.18,.18)),len,level,a,shade);
        }
      }
      // Hang below an actual branch, not an arbitrary point in the cone.
      const position=branchPoint(branch,range(.83,.978));
      hangers.push({position,layer});
      if(layer>0 && layer<15 && (j+layer)%2===0){
        const radius=(.014+.019*level)*range(.72,1.21);
        const drop=range(.007,.025);
        const [x,y,z]=position;
        baubles.push({x,y:y+drop+radius*1.27,z,radius,drop,kind:(j*3+layer*7)%11});
      }
    }
  }
  return {points:new Float32Array(stars),needles:new Float32Array(leaves),hangers,
    fairyLights:new Float32Array(lights),baubles};
}

// Turn a profile on a lathe. Glass, caps and suspension loops share the same depth buffer.
export function glasswork(baubles){
  const data=[],indices=[],rand=stream(2745);
  const vertex=(p,n,b,style,angle)=>data.push(...p,...n,b.x,b.y,b.z,b.radius,style,angle);
  function stitch(p,q,n){
    for(let j=0;j<n;j++)indices.push(p+j,q+j,p+j+1,p+j+1,q+j,q+j+1);
  }
  function lathe(b,profile,sides,style){
    let old=0;
    for(const [i,[r,h,nr,ny]] of profile.entries()){
      const start=data.length/12;
      for(let j=0;j<=sides;j++){
        const a=j*tau/sides,x=Math.cos(a),z=Math.sin(a);
        const radius=style===11?r*(j%2?.93:1.05):r;
        vertex([x*radius,h,z*radius],[x*nr,ny,z*nr],b,style,a);
      }
      if(i)stitch(old,start,sides);
      old=start;
    }
  }
  for(const b of baubles){
    const ribbed=b.kind===8||b.kind===9;
    const profile=[];
    for(let j=0;j<=14;j++){
      const a=(j+.04)/14.08*Math.PI,c=Math.cos(a),s=Math.sin(a);
      profile.push([s*(ribbed?1-.053*Math.cos(a*11):1),-c*(ribbed?1.18:1),s,-c]);
    }
    lathe(b,profile,22,b.kind);
    const y=ribbed?-1.12:-.96;
    lathe(b,[[.25,y,.97,.2],[.224,y-.19,.98,0],[.162,y-.241,.25,-.96],[0,y-.241,0,-1]],16,11);
    const twist=rand()*tau;
    for(let j=0;j<=10;j++){
      const a=j*tau/10,x=Math.cos(a),h=Math.sin(a);
      const start=data.length/12;
      for(const radius of [.093,.131])vertex([x*radius*Math.cos(twist),y-.34+h*radius,x*radius*Math.sin(twist)],[0,-.7,.71],b,11,a);
      if(j)stitch(start-2,start,1);
    }
    const top=-1.27-b.drop/b.radius;
    const base=data.length/12;
    for(const h of [top,y-.435])for(const x of [-.017,.017])vertex([x,h,0],[0,-.4,.91],b,11,0);
    stitch(base,base+2,1);
  }
  return {data:new Float32Array(data),indices:new Uint32Array(indices)};
}

export function silkSeeds(count){
  const rand=stream(3226),out=new Float32Array(count*4);
  for(let i=0;i<count;i++){
    // Triangular transverse density leaves a bright thread with softer, frayed edges.
    out[4*i]=rand();out[4*i+1]=rand()-rand();out[4*i+2]=rand();out[4*i+3]=rand();
  }
  return out;
}

