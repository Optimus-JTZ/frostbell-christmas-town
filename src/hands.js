const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const connections = [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]];
export function classifyHand(lm, previous) {
  const palm=Math.max(distance(lm[5],lm[17]),distance(lm[0],lm[9])*.84,.025);
  const fingers=[8,12,16,20].map(i=>{
    const v=[lm[i].x-lm[i-2].x,lm[i].y-lm[i-2].y],w=[lm[i-2].x-lm[i-3].x,lm[i-2].y-lm[i-3].y];
    const alignment=(v[0]*w[0]+v[1]*w[1])/(Math.hypot(...v)*Math.hypot(...w)+.000001);
    return alignment>.42 && distance(lm[i],lm[0])>distance(lm[i-2],lm[0])+palm*.13;
  });
  const pinched=distance(lm[4],lm[8])/palm<(previous==='pinch'?.41:.29);
  const extended=fingers.filter(Boolean).length;
  if(pinched && (extended>=1 || distance(lm[8],lm[0])>palm*1.14))return 'pinch';
  if(extended>=4)return 'open';
  if(extended===0 && distance(lm[8],lm[0])<palm*1.55)return 'fist';
  return 'point';
}
export class HandControl {
  constructor({state,gesture,point,signal}) {
    this.state=state;this.gesture=gesture;this.point=point;this.signal=signal;
    this.video=document.querySelector('#video');this.canvas=document.querySelector('#bones');
    this.seq=0;this.active=false;this.starting=false;
  }
  async model(){
    const {FilesetResolver,HandLandmarker}=await import('./vision/vision_bundle.mjs');
    const wasm=await FilesetResolver.forVisionTasks('./vision/wasm');
    return HandLandmarker.createFromOptions(wasm,{baseOptions:{modelAssetPath:'./vision/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.55,minTrackingConfidence:.55});
  }
  async start(){
    if(this.active||this.starting)return;
    const seq=++this.seq;this.starting=true;this.state('loading');
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('请用本机启动器在本地地址打开网页。');
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
      if(seq!==this.seq){stream.getTracks().forEach(t=>t.stop());return}
      this.stream=stream;this.video.srcObject=stream;
      stream.getVideoTracks()[0].onended=()=>{if(seq===this.seq){this.stop();this.signal('摄像头已断开，可以重新开启。')}};
      await this.video.play();
      if(!this.modelPromise)this.modelPromise=this.model().catch(e=>{this.modelPromise=null;throw e});
      this.detector=await this.modelPromise;
      if(seq!==this.seq)return;
      this.active=true;this.starting=false;this.candidate='';this.latched='';this.lastSeen=0;this.lastFrame=-1;this.lastTime=-1;
      this.state('on');this.tick(seq);
    }catch(e){
      if(seq!==this.seq)return;
      this.stop();
      const messages={NotAllowedError:'摄像头权限未开启。可在浏览器地址栏允许摄像头，再点「开启手势」。',NotFoundError:'没有检测到摄像头。连接后可再试，也可以用鼠标体验。',NotReadableError:'摄像头可能正被其他程序使用。释放后可再试。'};
      this.signal(messages[e.name]||('启动手势失败。'+(e.message||'请重新开启。')));
    }
  }
  stop(){
    this.seq++;this.active=false;this.starting=false;cancelAnimationFrame(this.raf);
    if(this.stream){for(const track of this.stream.getTracks()){track.onended=null;track.stop()}}
    this.stream=null;this.video.srcObject=null;this.point(null);this.state('off');
  }
  tick(seq){
    if(!this.active||seq!==this.seq)return;
    const now=performance.now();
    if(this.video.readyState>=2 && this.video.currentTime!==this.lastFrame && now-this.lastTime>=65){
      this.lastFrame=this.video.currentTime;this.lastTime=now;
      try{
        const lm=this.detector.detectForVideo(this.video,now).landmarks[0];
        const ctx=this.canvas.getContext('2d');ctx.clearRect(0,0,320,240);
        if(lm){
          ctx.strokeStyle='#e6ca82';ctx.lineWidth=2;
          for(const chain of connections){ctx.beginPath();chain.forEach((index,i)=>{const p=lm[index];ctx[i?'lineTo':'moveTo'](p.x*320,p.y*240)});ctx.stroke()}
          for(const p of lm){ctx.fillStyle='#fff4d5';ctx.beginPath();ctx.arc(p.x*320,p.y*240,2.6,0,2*Math.PI);ctx.fill()}
          this.lastSeen=now;
          const kind=classifyHand(lm,this.candidate);
          this.point({x:1-lm[8].x,y:lm[8].y},kind);
          if(kind!==this.candidate){this.candidate=kind;this.since=now}
          if(now-this.since>=(kind==='point'?110:210) && this.latched!==kind){
            this.latched=kind;this.gesture(kind);
          }
        }else if(now-this.lastSeen>270){
          this.candidate='';this.latched='';this.point(null);
        }
      }catch(e){console.warn(e);this.stop();this.signal('手部识别中断，请重新开启手势。');return}
    }
    this.raf=requestAnimationFrame(()=>this.tick(seq));
  }
}
