import {dressFir} from './evergreen.js';
const TAU = Math.PI * 2;

// A shoot grows out from the trunk, bows under the snow and curls up at its tip.
export function branchPoint(branch, along) {
  const angle = branch.azimuth + branch.bend * along;
  const radius = branch.length * (.035 + .965 * along);
  const height = branch.height + branch.drop * Math.sin(along * 1.53)
    - branch.lift * along ** 4;
  return [radius * Math.cos(angle), height, radius * Math.sin(angle)];
}

// Both the flying light and the finished garland follow this same curve.
export function ribbonPoint(level) {
  const twist = level * TAU * 3.30 + .72;
  const radius = .028 + .845 * level ** .85;
  const height = -.963 + 1.80 * level + .028 * Math.sin(twist * 1.4);
  return [radius * Math.cos(twist), height, radius * Math.sin(twist)];
}

export function growFir(random,galaxyPoint){
  return dressFir(random,galaxyPoint,branchPoint);
}

// Render a polished sphere with a reflected snowy horizon, sky and two softboxes.
export function glassOrnament(kind,plate) {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=144;
  const ctx=canvas.getContext('2d'),cx=72,cy=80,r=54;
  const colors={
    honey:['#fff5ce','#f4c56d','#c39446','#6f4520','#3c2b22','#e7c188'],
    glacier:['#e5feff','#8cdbd7','#4d9caa','#225669','#173747','#b4e8eb'],
    pearl:['#ffffff','#dce8ef','#b9c7da','#65788a','#3f4e65','#f9f4f2']
  }[kind];
  ctx.strokeStyle='#bda984';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(cx,20,4.8,0,TAU);ctx.stroke();
  ctx.fillStyle=colors[3];ctx.fillRect(cx-9,24,18,7);
  ctx.fillStyle='#eddebb';for(let i=0;i<5;i++)ctx.fillRect(cx-8+i*3.4,24,1.4,6);
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.clip();
  const body=ctx.createRadialGradient(48,48,1,76,84,62);
  [0,.21,.46,.72,.94,1].forEach((p,i)=>body.addColorStop(p,colors[i]));
  ctx.fillStyle=body;ctx.fillRect(0,0,144,144);
  if(plate){
    // Sample the photographed-looking surface from the opening insert.
    // The wide shot consequently has the same snow line and window reflection.
    ctx.filter=kind==='glacier'?'grayscale(.2) sepia(.35) hue-rotate(134deg) saturate(.95) brightness(1.2)':
      kind==='pearl'?'grayscale(.94) brightness(1.35)':'brightness(1.12) saturate(1.06)';
    ctx.drawImage(plate,913,267,380,366,cx-r,cy-r,r*2,r*2);ctx.filter='none';
  }else{
    ctx.save();ctx.translate(53,53);ctx.rotate(-.64);ctx.fillStyle='#fff9e3ba';
    ctx.beginPath();ctx.ellipse(0,0,15,4.8,0,0,TAU);ctx.fill();ctx.restore();
  }
  ctx.strokeStyle='#faffff80';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,r-3,.47,1.33);ctx.stroke();
  ctx.restore();return canvas;
}

export function iceCrystal() {
  const c=document.createElement('canvas');c.width=c.height=100;
  const ctx=c.getContext('2d');ctx.translate(50,50);ctx.lineCap='round';
  for(let arm=0;arm<6;arm++){
    ctx.save();ctx.rotate(arm*Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-41);
    for(const side of [-1,1])for(const [base,length] of [[12,11],[21,10],[30,6]]){
      ctx.moveTo(0,-base);ctx.lineTo(side*length,-base-length);
    }
    ctx.lineWidth=4;ctx.strokeStyle='#83c7db98';ctx.stroke();
    ctx.lineWidth=1.6;ctx.strokeStyle='#eeffff';ctx.stroke();ctx.restore();
  }
  return c;
}
