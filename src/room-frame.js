const ratio=1672/941;
let station=.5,from=.5,changed=-2000;
let following=false,followAmount=0,previous=0,engineX=.47,engineY=.85;
export function followEngine(on){following=on}
let pilot=null;
export function followPaper(shot){pilot=shot}
export function trainAt(x,y){engineX=x/1672;engineY=y/941}
function position(now){
  const t=Math.min(1,Math.max(0,(now-changed)/600));
  return from+(station-from)*t*t*(3-2*t);
}
export function lookAt(x){
  const now=performance.now();from=position(now);station=Math.max(0,Math.min(1,x));changed=now;
}
export function roomFrame(w,h,now=performance.now()){
  const tall=w/h<1.18;
  const height=tall?Math.max(w*.79,Math.min(h*.76,w*1.57)):Math.min(w/ratio,h);
  const width=height*ratio;
  const pan=tall?position(now):.5;
  const left=(w-width)*pan+(tall?.018*width*Math.sin(pan*Math.PI):0),top=tall?(h-height)*.46:(h-height)*.50;
  if(pilot){
    const zoom=pilot.zoom,ww=width*zoom,hh=height*zoom;
    const amount=Math.min(1,(zoom-1)*2.8);
    const tx=Math.max(w-ww,Math.min(0,w*.50-ww*pilot.pivotX)),ty=Math.max(h-hh,Math.min(0,h*.49-hh*pilot.pivotY));
    return {left:left+(tx-left)*amount,top:top+(ty-top)*amount,width:ww,height:hh,tall};
  }
  const dt=Math.max(0,Math.min(.12,(now-previous)/1000));previous=now;
  followAmount+=((following?1:0)-followAmount)*(1-Math.exp(-dt*2.8));
  if(followAmount<.0001)return {left,top,width,height,tall};
  const zoom=tall?1.43:2.12,newW=width*zoom,newH=height*zoom;
  const aimedX=Math.max(w-newW,Math.min(0,w*.46-engineX*newW));
  const aimedY=Math.min(top,Math.max(h-newH,h*.62-engineY*newH));
  return {left:left+(aimedX-left)*followAmount,top:top+(aimedY-top)*followAmount,
    width:width+(newW-width)*followAmount,height:height+(newH-height)*followAmount,tall};
}
