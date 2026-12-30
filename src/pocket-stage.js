import * as T from './three.module.min.js';

export const pocket=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>1&&/Mobile|Android|Macintosh|iPad|iPhone/.test(navigator.userAgent);
// WebKit composites a layer against the element it was created in. Keep
// the street surface in place when moving into a native dialog on iPad.
export const bridgeRooms=pocket&&/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent);
let stage=null,street=null;
export function studio(){
 if(stage)return stage;
 const canvas=document.createElement('canvas');
 stage=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power',stencil:false});
 stage.outputColorSpace=T.SRGBColorSpace;
 stage.shadowMap.type=T.PCFSoftShadowMap;
 canvas.addEventListener('webglcontextlost',event=>{
   event.preventDefault();
   const note=document.getElementById('graphicsNote');
   if(note){note.hidden=false;note.textContent='正在恢复画面，请稍等…'}
 });
 canvas.addEventListener('webglcontextrestored',()=>{
   const note=document.getElementById('graphicsNote');if(note)note.hidden=true;
   if(street){street.w=0;street.extent=0}
   stage.shadowMap.needsUpdate=true;
   window.dispatchEvent(new Event('resize'))
 });
 return stage
}
export function attachStreet(world){
 const gl=studio();street=world;
 const canvas=gl.domElement;
 if(bridgeRooms){
   // Keep the street layer attached, including while the native room dialog is open.
   // The indoor 2D presentation is only used on WebKit, never on the street.
   world.fixedSurface=false;
   // A resized WebKit compositor may retain a cleared buffer. Switch once, before
   // the first resize / encounter with a dialog, keeping native output until then.
   world.bridge=()=>{
     if(world.paper)return;
     const panel=document.createElement('canvas');
     world.canvas.replaceWith(panel);world.canvas=panel;
     world.paper=panel.getContext('2d',{alpha:false});
   };
 }
 world.canvas.replaceWith(canvas);world.canvas=world.surface=canvas;canvas.className='';
 return gl
}
// Only one of these scenes is visible. Reparent the surface instead of allocating
// new depth buffers and copying a full-screen texture into a 2D canvas each frame.
export function borrow(host,overlay){
 const r=studio(),cv=r.domElement;street?.bridge?.();
 if(!r.userDataAtStreet&&street)r.userDataAtStreet={auto:r.shadowMap.autoUpdate};
 r.setRenderTarget(null);r.setScissorTest(false);
 r.shadowMap.autoUpdate=true;r.shadowMap.enabled=false;r.shadowMap.needsUpdate=true;
 r.setClearColor(0x12212d,1);r.renderLists.dispose();
 cv.style.cssText='';cv.className='pocketSurface';
 if(host&&!bridgeRooms)host.insertBefore(cv,overlay||host.firstChild);
 return r
}
export function giveBack(){
 if(!stage)return;
 const r=stage,cv=r.domElement;
 r.setRenderTarget(null);r.setScissorTest(false);r.renderLists.dispose();cv.style.cssText='';cv.className='';
 if(street){
  if(!bridgeRooms&&cv.parentElement!==street.host)street.host.insertBefore(cv,street.fx);street.w=0;street.extent=0;
  r.shadowMap.enabled=true;r.shadowMap.autoUpdate=r.userDataAtStreet?.auto??true;
  r.shadowMap.needsUpdate=!street.winterSun?.shadow.map||r.shadowMap.autoUpdate;r.setClearColor(0,0);
 }else{cv.remove();r.setDrawingBufferSize(1,1,1)}
 r.userDataAtStreet=null
}
export function sizeFrame(r,w,h,scale,limit=1460){
 const ratio=Math.min(scale,limit/Math.max(w,h),Math.sqrt(1512000/(w*h)));
 const x=Math.round(w*ratio),y=Math.round(h*ratio);
 if(r.domElement.width!==x||r.domElement.height!==y||r.getPixelRatio()!==1)r.setDrawingBufferSize(x,y,1)
}
