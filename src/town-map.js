import {restoreGrid} from './street-grid.js';
import {university,academy} from './school-names.js';
import {roads,houses,railway,lampSites} from './town-blocks.js';
import {stops} from './winter-words.js';
import {brookPoint} from './winter-landscape.js';
import {tau,rand} from './town-kit.js';

export const sites=[
  {id:'ever',zh:'星光大广场',en:'Star Square',anchor:[0,4.6,12.5],stop:[0,16.4],do:'放烟花',verb:'Fireworks'},
  {id:'rail',zh:'环镇小火车',en:'Starlight Rail',anchor:[-16.12,3.3,28.15],stop:[-16,24.93],do:'坐小火车',verb:'All aboard'},
  {id:'carol',zh:'星铃木马',en:'Star Carousel',anchor:[-22.6,4,9],stop:[-18.45,9],do:'骑上木马',verb:'Ride'},
  {id:'balloon',zh:'北风热气球',en:'Sky Harbour',anchor:[-22,4,-13.2],stop:[-21,-10.2],do:'乘热气球',verb:'Lift off'},
  {id:'tune',zh:'八音音乐厅',en:'Carol Hall',anchor:[2,3.6,-17.72],stop:[2,-14.5],do:'弹奏风琴',verb:'Play'},
  {id:'snow',zh:'雪人乐园',en:'Snowman Park',anchor:[23,3,-8.1],stop:[23,-5.6],do:'堆雪人',verb:'Build'},
  {id:'cocoa',zh:'热可可市集',en:'Cocoa Market',anchor:[22.6,3,9.5],stop:[22.6,12],do:'做热可可',verb:'Make cocoa'}
];
const arrivals=[[-6,3.5],[1.5,6.5],[6,.1],[4,-2.5],[-1.5,-5],[-9,-3],[8.5,-4]];
export const laneStops=[
  {id:'robin',zh:'知更鸟小屋',en:'Red Robin',anchor:[-3.98,2.62,18.425],stop:[-2.5,17.5],do:'伸出小手',verb:'Hold out a hand'},
  {id:'ducks',zh:'小鸭滑冰队',en:'Skating Ducks',anchor:[3.65,1.132,5.45],stop:[4.5,6],do:'撒面包屑',verb:'Feed the ducks'},
  {id:'trio',zh:'雪人乐队',en:'Snow Band',anchor:[-21.684,2.327,2.136],stop:[-19.4,4],do:'指挥乐队',verb:'Conduct'},
  {id:'deer',zh:'驯鹿快递',en:'Reindeer Post',anchor:[8.538,2.08,-12.96],stop:[8.5,-10.5],do:'收包裹',verb:'Open the parcel'}
].map(q=>({...q,lane:true}));
export const all=[...sites,...stops.map((s,i)=>({...s,old:i,stop:arrivals[i],do:s.zh,verb:'Explore'})),{id:'home',zh:'星星的家',en:'Home',anchor:[-5.1,3.4,-2.8],stop:[-5,.8],do:'回家',verb:'Home'},...laneStops];
export const dist=(x,z,a,b)=>Math.hypot(x-a,z-b);
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pitch=.5,cols=225,rows=175,N=cols*rows,steps=[1,-1,cols,-cols,cols+1,cols-1,1-cols,-cols-1];
const encode=(x,z)=>clamp(Math.round((x+56)*2),0,cols-1)+cols*clamp(Math.round((z+52.5)*2),0,rows-1);
const point=k=>[k%cols*pitch-56,Math.floor(k/cols)*pitch-52.5];
export function ground(x,z){
  if(Math.abs(z-.1)<.69&&Math.abs(x-6.1)<2.92){
    const r=Math.abs(x-6.1);return r<2.35?.42+.49*Math.cos(r/2.35*Math.PI/2):.06+.36*(2.92-r)/.57
  }
  return ((x-2)/2.47)**2+((z-4.55)/1.78)**2<1?.155:.052
}
// The railway is the town boundary. Keep a margin for the carriages on curves.
export class Paths{
  constructor(land){
    this.solids=[...[...houses,...university].map(([x,z,s,y])=>[x,z,1.98*s+.29,1.53*s+.32,4.6*s,y]),
      [-5.06,-2.6,3.23,2.14,4.31],[-4.1,1.7,.74,.26,.66,-.18],[-1.9,1.8,.74,.26,.66,-.18],[-.25,-2.5,.74,.26,.66,-.18],[4.1,1.7,.74,.26,.66,-.18],[-9.2,-5.24,1.41,1.42,3.61],
      [8,-6.31,1.46,1.51,3.3],[3.8,-4.6,1.07,1.14,5.9],[-1.49,-6.91,1.14,1.35,3.21],
      [-16.12,28.15,2.90,1.68,4.23],[5.12,-12.49,1.74,1.48,4.16,-.593],[-15.72,-14.28,1.57,1.19,3.39,-.18],[-14.2,-2.8,1.59,1.347,3.415,.464],[2,-17.72,3.58,1.77,4.8],[22.6,9,1.88,1.43,3.46],
      [19.51,10.42,1.7,1.28,3.4,.894],[24.25,6.84,1.71,1.28,3.4,-.602],[8.538,-12.96,2.22,.716,2.395]];
    this.circles=[[0,-21.48,1.94,4.3],[0,12.5,2.57,7.8],[-21.684,2.136,2.116,2.36],[-3.983,18.42,1.069,2.987],...[[0,28.7,0],[-18.4,15.53,.057],[15.491,13.36,.106],[12.193,-.146,1.42]].flatMap(([x,z,a])=>[-1,1].map(s=>[x+s*2.64*Math.cos(a),z-s*2.64*Math.sin(a),.41,3.28])),[-22.6,9,3.38,5.72],[-22,-13.2,2.36,8.7],[23,-8.1,1.35,3.72],[-7.1,3.5,.55,2.3],
      ...[...land.grove,...land.village.grove].map(([x,z,h])=>[x,z,h*.162+.13,h]),...lampSites.map(([x,z])=>[x,z,.38,3.03])];
    this.bins=Array.from({length:1024},()=>[]);
    for(const list of [this.solids,this.circles])for(const [x,z,w,d,h,yaw=0] of list){
      const disc=list===this.circles;
      const obj={x,z,w,d,disc,h:disc?d:h,co:Math.cos(yaw),si:Math.sin(yaw)};
      const r=(disc?w:Math.hypot(w,d))+.76;
      for(let j=(z-r+64)>>2;j<=((z+r+64)>>2);j++)
        for(let i=(x-r+64)>>2;i<=((x+r+64)>>2);i++)this.bins[i+j*32]?.push(obj)
    }
    const path=land.train;
    this.ring=Array.from({length:262},(_,i)=>{const p=path.at(i*path.length/262);return [p.x,p.z]});
    if(restoreGrid(this,N))return;
    this.ok=new Uint8Array(N);
    for(let i=0;i<N;i++){
      const [x,z]=point(i);
      this.ok[i]=this.free(x,z)&&this.inRing(x,z)?1:0;
    }
    // Preflight transitions between cell centres, including the narrow bridge approaches.
    this.edges=new Uint8Array(N);
    const todo=[encode(0,16.5)],connected=new Uint8Array(N);connected[todo[0]]=1;
    for(let j=0;j<todo.length;j++){
      const i=todo[j],[x,z]=point(i);
      for(let n=0;n<steps.length;n++){
        const delta=steps[n],k=i+delta;if(!this.ok[k])continue;
        if(n>=4){const u=delta>0?cols:-cols;if(!this.ok[i+u]||!this.ok[k-u])continue}
        if(!this.clear(x,z,...point(k)))continue;
        this.edges[i]|=1<<n;
        if(!connected[k]){connected[k]=1;todo.push(k)}
      }
    }
    this.ok=connected;
  }
  inRing(x,z){
    let inside=false;
    for(let i=0,j=this.ring.length-1;i<this.ring.length;j=i++){
      const [a,b]=this.ring[i],[c,d]=this.ring[j];
      if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
      if((a-x)**2+(b-z)**2<1.51)return false;
    }
    return inside;
  }
  // Every shape is inserted into the bins touched by its padded silhouette.
  height(x,z,pad=0,camera=false){
    const items=this.bins[(x+64>>2)+32*(z+64>>2)];
    if(!items)return 0;
    let top=0;
    for(const o of items){
      const u=x-o.x,v=z-o.z;
      if(o.disc?u*u+v*v<(o.w+pad)**2:Math.abs(u*o.co-v*o.si)<o.w+pad&&Math.abs(u*o.si+v*o.co)<o.d+pad){
        if(!camera)return o.h;
        top=Math.max(top,o.h)
      }
    }
    return top
  }
  // Constrain the final camera after interpolation and portrait framing. Approach
  // a wall quickly, ease back out, and use a high view in very tight corners.
  protect(w,eye,look,dt){
    // A fixed boom eliminates the sudden jump when a lamp enters the sightline.
    this.clearance=eye.distanceTo(look);
  }
  free(x,z){
    if(x<-53.6||x>53.6||z<-49.6||z>31.06||this.height(x,z))return false;
    if(z<3.08&&z>-7.5&&x>2&&x<9){
      const [a,,w]=brookPoint((4.38-z)/12.1);
      if(Math.abs(z-.1)>.55&&(Math.abs(x-a)<w*.89||Math.abs(x-6.1)<2.21&&Math.abs(z-.1)<.89))return false;
    }
    return true;
  }
  walkable(x,z){
    if(!this.free(x,z))return false;
    const i=encode(x,z);
    if(this.ok[i])return true;
    // Narrow corners are smooth for free walking. The route planner still uses its connected grid.
    return (this.ok[i+1]||this.ok[i-1]||this.ok[i+cols]||this.ok[i-cols])&&this.inRing(x,z)
  }
  valid(x,z){return this.ok[encode(x,z)]&&this.free(x,z)}
  nearest(x,z){
    const closest=encode(x,z);if(this.ok[closest])return point(closest);
    let score=Infinity,key=-1;
    for(let i=0;i<N;i++)if(this.ok[i]){
      const [a,b]=point(i),d=(x-a)**2+(z-b)**2;
      if(d<score){score=d;key=i;if(d<.01)break}
    }
    return point(key)
  }
  clear(x,z,a,b){
    const n=Math.ceil(dist(x,z,a,b)/.21);
    for(let j=1;j<=n;j++)if(!this.valid(x+(a-x)*j/n,z+(b-z)*j/n))return false;
    return true
  }
  route(x,z,a,b){
    const start=encode(...this.nearest(x,z)),end=encode(...this.nearest(a,b));
    const from=(this.parentCells??=new Int32Array(N)).fill(-1),q=this.queue??=new Uint16Array(N);let n=0,last=1;
    from[start]=start;q[0]=start;
    while(n<last&&from[end]<0){
      const cur=q[n++];
      for(let n=0;n<steps.length;n++){
        if(!(this.edges[cur]&(1<<n)))continue;
        const k=cur+steps[n];if(from[k]!==-1)continue;
        from[k]=cur;q[last++]=k
      }
    }
    if(from[end]<0)return [];
    const path=[];for(let k=end;k!==start;k=from[k])path.push(point(k));
    if(!path.length)return [point(end)];
    const result=[];let px=x,pz=z;
    while(path.length){
      let j=0;while(j<path.length-1&&!this.clear(px,pz,...path[j]))j++;
      [px,pz]=path[j];result.push(path[j]);path.length=j;
    }
    return result
  }
}

// North-up paper map, with exactly the same road, track and building coordinates as the scene.
export function mapArt(game,canvas,mini=false){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,s=w/(mini?138:119);
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#172f3b';c.fillRect(0,0,w,h);
  c.translate(w/2,h/2+9.5*s);c.scale(s,s);
  const dot=(x,z,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,tau);c.fill()};
  const line=(points,width,tint,closed=false)=>{
    c.beginPath();for(const [x,z] of points)c.lineTo(x,z);
    if(closed)c.closePath();c.lineWidth=width;c.strokeStyle=tint;c.stroke()
  };
  c.lineCap='round';c.lineJoin='round';
  const background=canvas.baseChart;
  if(background&&background.width===w&&background.height===h&&background.mini===mini){
    c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(background,0,0);c.restore()
  }else{
  const track=game.paths?.ring||railway;
  line(track,1,'#37505a',true);c.fillStyle='#23414b';c.fill();
  for(let i=0;i<220;i++){
    const x=rand(i+32)*90-45,z=rand(i+734)*69-41;
    dot(x,z,rand(i)*.081+.016,'#a5b2b388');
    if(Math.abs(x)>27.5||Math.abs(z-1)>23.6){
      c.fillStyle='#3b5a5f';c.beginPath();c.moveTo(x,z-.68);c.lineTo(x+.42,z+.45);c.lineTo(x-.42,z+.45);c.fill()
    }
  }
  const creek=Array.from({length:40},(_,i)=>brookPoint(i/39));
  line(creek,1.29,'#528698');dot(2,4.55,2.18,'#5d9cae');
  for(const road of roads)line(road,mini?.76:1.02,'#a2b2a74d');
  line(track,.49,'#a58560',true);c.setLineDash([.5,.6]);line(track,.2,'#edd4a6',true);c.setLineDash([]);
  for(const [x,z,r,a] of houses){
    c.save();c.translate(x,z);c.rotate(-a);c.fillStyle='#79a09a88';c.fillRect(-1.65*r,-r,3.3*r,2*r);
    c.fillStyle='#9db0a988';c.fillRect(-1.65*r,-r,3.3*r,r);c.restore()
  }
    const tile=canvas.baseChart=document.createElement('canvas');
    tile.width=w;tile.height=h;tile.mini=mini;tile.getContext('2d').drawImage(canvas,0,0);
  }
  if(game.path.length){c.setLineDash([.43,.57]);line([[game.x,game.z],...game.path],mini?.61:.28,'#ffe2a6');c.setLineDash([])}
  for(const item of all){
    const [x,,z]=item.anchor,on=game.stamps.includes(item.id),old=item.old!=null;
    const r=mini?(old?.87:1.38):1.37;
    dot(x,z,r+.22,'#183137');dot(x,z,r,on?'#ffc960':old?'#99c9c6':item.lane?'#fd9985':item.id==='home'?'#f4bb8b':'#fff2d4');
    if(!mini){
      c.textAlign='center';c.textBaseline='middle';c.font='bold 1.54px Georgia';c.fillStyle='#16383a';c.fillText(item.id==='home'?'⌂':String(all.indexOf(item)+1),x,z+.08);
    }
  }
  for(const [i,[x,z]] of university.entries()){
    dot(x,z,mini?1.7:2.37,'#48243b');dot(x,z,mini?1.36:2.1,'#ffd18a');
    if(!mini){c.textAlign='center';c.textBaseline='middle';c.fillStyle='#142638';c.font='bold 1.47px system-ui';c.fillText(['象棋','国际','琴','拼图','谜','语','数','英'][i],x,z)}
  }
  const train=game.land.train,pos=train.at(train.d);
  dot(pos.x,pos.z,mini?1.22:.86,'#f9b97c');dot(pos.x,pos.z,mini?.88:.59,'#bb4036');
  const mail=game.night?.data;
  if(mail?.ready&&!game.night.live)mail.stops?.forEach(([a,b],i)=>{
    if(mail.won.includes(i))return;
    dot(a,b,mini?2.544:1.562,'#ffe49a');dot(a,b,mini?1.63:1.06,['#c52737','#087b66','#6c32af'][i])
  });
  const [x,z]=game.marker||[game.x,game.z];
  c.translate(x,z);c.scale(mini?1.42:.92,mini?1.42:.92);
  // Map north is negative Z. The camera sits behind the look vector, so yaw and map rotation have opposite signs.
  const yaw=game.mode==='walk'?(game.pilot?.yaw??game.yaw):game.yaw;
  const moving=game.path.length||Math.hypot(game.pilot?.vx||0,game.pilot?.vz||0)>.09;
  c.save();c.rotate(-yaw);
  const spread=c.createRadialGradient(0,0,.48,0,0,4.16);
  spread.addColorStop(0,'#ffe099ba');spread.addColorStop(1,'#ffc86b0b');
  c.fillStyle=spread;c.beginPath();c.moveTo(0,0);c.arc(0,0,4.16,-2.21,-.931);c.fill();c.restore();
  c.rotate(moving?Math.PI-game.facing:-yaw);
  dot(0,0,1.68,'#ffc26f44');
  c.fillStyle='#fff9da';c.beginPath();c.moveTo(0,-2.21);c.lineTo(1.21,1);c.lineTo(0,.53);c.lineTo(-1.21,1);c.closePath();c.strokeStyle='#0c2027';c.lineWidth=.37;c.stroke();c.fill();
}
