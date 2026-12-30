import * as T from './three.module.min.js';
import {cottageWindow} from './cottage-window.js';
const windowPoint=[cottageWindow.x,cottageWindow.y,cottageWindow.z+.025];
export const desk=[.803,.453];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const blend=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// Camera headings are unwrapped around north so that a pan never flips at 180°.
// Each beat has a sight line to the subject, including all eight school facades.
const knots=[
 [...windowPoint,0],[-3.84,4.7,1.22,3],[-.95,8.5,4.35,7],
 [-11.5,10.4,7.9,-79],[-12.7,10.8,19,-36],[-35,11.6,13,-113],
 [-38,11.2,-8,-137],[-29.8,11.5,-6,-221],[-28,11.3,-32,-188],
 [-15,11.4,-34,-210],[3.3,11.5,-35,-214],[19,11.2,-36,-226],
 [38,11,-25,-302],[44,11,-4,-343],[34,11,-12,-430],
 [32,11.2,6,-430],[18,11.6,-3,-466],[7.4,11.4,-13.32,-382],
 [11.6,9.4,6.3,-484],[3.6,7.5,4.6,-477], [...windowPoint,-458]
];
const route=new T.CatmullRomCurve3(knots.map(([x,y,z])=>vec(x,y,z)),false,'centripetal');
function angleAt(u){
 const j=Math.min(19,Math.floor(u)),a=knots[j][3],b=knots[j+1][3];
 return (a+(b-a)*ease(u-j))*Math.PI/180
}
const inside=new T.CatmullRomCurve3([
  [...desk,1],[.72,.41,1.25],[.45,.47,1.32],[.21,.45,1.58],[.23,.28,1.60],
  [.41,.20,1.49],[.50,.13,1.46],[.63,.21,1.52],[.78,.315,1.71],[.854,.284,2.26],[.865,.269,3.25]
].map(p=>vec(...p)),false,'centripetal');
const homecoming=new T.CatmullRomCurve3([[.865,.269,3.25],[.836,.325,2.24],[.702,.39,1.69],[.648,.47,1.50],[.739,.56,1.37],[...desk,1]].map(p=>vec(...p)));
export const flightLength=132.96;
export const chapters=Array.from({length:19},(_,i)=>15.16+i*6.2);
export function flightChapter(t){return clamp(Math.floor((t-15.16)/6.2+.00001),0,chapters.length-1)}
export function yardOpacity(){return 1}
export function cabinShot(t,steer,look){
  const returning=t>40,progress=returning?clamp((t-48.4)/10.2,0,1):clamp(t/14.95,0,1);
  const path=returning?homecoming:inside,p=path.getPoint(progress),dir=path.getTangent(progress);
  const free=ease(progress*6)*ease((1-progress)*5);
  const x=p.x+steer.x*.067*free,y=p.y+steer.y*.062*free;
  return {x,y,pivotX:clamp(x+look.x*.068,.075,.94),pivotY:clamp(y+look.y*.079,.1,.87),zoom:p.z,
    heading:Math.atan2(dir.y,dir.x)+Math.PI/2,bank:steer.x*.57+dir.x*.28,free};
}
export function yardShot(t,steer,look,view){
  const beat=clamp((t-15.16)/6.2,0,19);
  const u=beat+.61+.39*ease((beat-18.3)/.7)-.61*(1-ease(beat/.39)),f=u/20;
  const p=route.getPoint(f),d=route.getTangent(f);
  const out=ease(u/1.86)*ease((20-u)/1.88),right=vec(-d.z,0,d.x).normalize();
  p.addScaledVector(right,steer.x*2.24*out);p.y-=steer.y*1.83*out;
  // Arc across the local points of interest without swinging the camera at each subtitle.
  const bearing=angleAt(u)+.24*out,dir=vec(Math.sin(bearing),0,Math.cos(bearing));
  const orbit=look.x*1.08+(view===1?.78:0);
  const back=dir.clone().multiplyScalar(view===1?-5.2:-4.15).applyAxisAngle(vec(0,1,0),orbit);
  const eye=p.clone().add(back);eye.y=p.y+3.04+.77*out+1.58*look.y+(view===1?.86:0);
  const aim=p.clone().addScaledVector(dir,1.58);aim.y=p.y-.37-.55*look.y-.79*out;
  aim.x-=dir.z*.486*out;aim.z+=dir.x*.486*out;
  const edge=1-ease(Math.min(u,20-u)/1.23);
  if(edge){
    eye.lerp(vec(cottageWindow.x+2.25,cottageWindow.y+1.63,cottageWindow.z+4.28),edge);
    aim.lerp(p,edge)
  }
  const lead=route.getTangent(Math.min(f+.011,1)),bend=d.x*lead.z-d.z*lead.x;
  return {eye,look:aim,p,ahead:p.clone().addScaledVector(d,.56),bank:clamp(bend*1.55+steer.x*.53,-.68,.68),f};
}
// Each facet is folded from the same sheet. All printed marks are drawn in its local coordinates.
const nose=[0,.10,-1.30],spine=[0,.17,.56],keel=[0,-.26,.79],left=[-.96,-.038,.76],right=[.96,-.038,.76],lf=[-.19,.085,.59],rf=[.19,.085,.59];
const faces=[
  [nose,left,lf,'#f2dfb8'],[nose,lf,spine,'#fff2d4'],[nose,spine,rf,'#b89472'],[nose,rf,right,'#f9ebcc'],
  [nose,keel,lf,'#b08b6c'],[nose,rf,keel,'#cfad83']
];
export function drawAirframe(c,x,y,size,heading,bank=0,tilt=.35,rest=false){
  if(size<1)return;
  c.save();c.translate(x,y);c.rotate(heading);c.scale(size,size);
  const co=Math.cos(bank),si=Math.sin(bank);
  const project=p=>{const xx=p[0]*co-p[1]*si,yy=p[0]*si+p[1]*co;return [xx,(p[2]*tilt-yy*.83)]};
  const interp=(a,b,t)=>a.map((n,i)=>blend(n,b[i],t));
  const point=(span,along)=>{const wing=span<0?left:right,root=span<0?lf:rf;return interp(nose,interp(root,wing,Math.abs(span)),along)};
  const polygon=(verts,color,edge=false)=>{c.fillStyle=color;c.beginPath();verts.forEach((p,i)=>c[i?'lineTo':'moveTo'](...project(p)));c.closePath();c.fill();if(edge){c.strokeStyle='#8b674c';c.lineWidth=.008;c.stroke()}};
  for(const i of (bank<0?[4,5,3,2,1,0]:[4,5,0,1,2,3]))polygon(faces[i].slice(0,3),faces[i][3],true);
  for(const sign of [-1,1])for(const [a,b,color] of [[.82,.86,'#a34945'],[.89,.909,'#35575e']]){
    polygon([point(sign*.15,a),point(sign*.91,a),point(sign*.91,b),point(sign*.15,b)],color);
  }
  const stamp=project(point(.55,.69));c.save();c.translate(...stamp);c.fillStyle='#a84d42';c.rotate(-.18);
  c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.026:.059;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fill();c.restore();
  if(size>51&&(rest||tilt>.45)){const mark=project(point(-.47,.73));c.save();c.translate(...mark);c.rotate(-.13);c.fillStyle='#6c6556';c.font='bold .056px Georgia';c.textAlign='center';c.fillText('AIR POST',0,0);c.restore()}
  c.restore();
}
