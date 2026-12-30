import {put} from './sugarloaf.js';
const placements={
  horse:['Steed',1174,725,0,-.155],
  bear:['Bear',492,704,0,.16],
  soldier:['Guard',493,353,3.53,.06]
};
// Object-space bounds are measured on the 1672 × 941 plate.
const actors=[
  {id:'horse',src:'./room/actor-horse.webp',x:1056,y:519,w:240,h:215,ox:116,oy:44,omega:4.18,amplitude:.143},
  {id:'soldier',src:'./room/actor-soldier.webp',x:448,y:161,w:101,h:206,ox:52,oy:198,omega:8.65,amplitude:.055},
  {id:'bear',src:'./room/actor-bear.webp',x:418,y:553,w:141,h:157,ox:69,oy:147,omega:3.25,amplitude:.067}
];
function swing(a,t){
  if(a.start===null||t-a.start>=5.3)return [0,0];
  const dt=Math.max(0,t-a.start),q=a.omega*dt,damper=Math.exp(-.50*dt);
  const tail=Math.min(1,(5.3-dt)/.65),b=(a.speed+.50*a.angle)/a.omega;
  const pos=damper*(a.angle*Math.cos(q)+b*Math.sin(q));
  const vel=damper*a.omega*(-a.angle*Math.sin(q)+b*Math.cos(q))-.50*pos;
  return [pos*tail,vel*tail-(tail<1?pos/.65:0)];
}
export class CarvedToys{
  constructor(host,quiet,rail){
    this.rail=rail;
    this.quiet=quiet;this.toys=new Map();
    for(const a of actors){
      if(rail?.gl&&!rail.fallback){
        const [name,cx,floor,y,yaw]=placements[a.id],x=(cx-806)/100;
        const mesh=put(rail.world,name,null,x,y,(floor-788+95.59*y)/29.36);
        mesh.rotation.y=yaw;rail.dirty=true;
        this.toys.set(a.id,{...a,mesh,x0:x,y0:y,yaw,start:null});continue
      }
      const el=document.createElement('img');el.alt='';el.draggable=false;el.src=a.src;
      el.dataset.toy=a.id;
      Object.assign(el.style,{left:a.x/1672*100+'%',top:a.y/941*100+'%',width:a.w/1672*100+'%',
        height:a.h/941*100+'%',transformOrigin:a.ox/a.w*100+'% '+a.oy/a.h*100+'%'});
      host.append(el);this.toys.set(a.id,{...a,el,start:null});
    }
  }
  play(id,t){
    const a=this.toys.get(id);if(!a)return;
    const [angle,speed]=swing(a,t),push=a.amplitude*a.omega*(this.quiet?.16:1);
    a.start=t;a.angle=angle;
    // Another push adds momentum at the current angle without resetting the pose.
    a.speed=Math.max(-push*1.28,Math.min(push*1.28,speed+(speed<0?-push:push)));
  }
  reset(a){
    a.start=null;
    if(a.mesh){a.mesh.rotation.set(0,a.yaw,0);a.mesh.position.x=a.x0;a.mesh.position.y=a.y0;this.rail.dirty=true}
    else a.el.style.transform=''
  }
  stop(){for(const a of this.toys.values()){this.reset(a)}}
  tick(t){
    for(const a of this.toys.values()){
      if(a.start===null)continue;const dt=t-a.start;
      if(dt>=5.3){this.reset(a);continue}
      const [angle]=swing(a,t);let dx=0,dy=0;
      if(a.id==='horse'){
        // Roll the curved runner on its contact tangent. Its radius is 157 plate pixels.
        dx=157*angle;
      }else if(a.id==='soldier'){
        dy=-3*Math.min(1.3,Math.abs(angle)/a.amplitude)**2;
      }
      if(a.mesh){
        a.mesh.position.x=a.x0+dx*.01;
        a.mesh.position.y=a.y0-dy*.0105+(a.id==='horse'?.67*angle*angle:0);
        a.mesh.rotation.set(0,a.yaw+(a.id==='bear'?angle*3.5:0),-angle);
        this.rail.dirty=true;continue
      }
      a.el.style.transform='translate('+dx/a.w*100+'%,'+dy/a.h*100+'%) rotate('+angle+'rad)';
    }
  }
}
