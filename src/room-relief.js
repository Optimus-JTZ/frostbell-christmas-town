// The near chair, the mantel and the recessed window occupy separate depths in one painted set.
const vert=`
attribute vec2 aUv;
uniform vec2 uEye;
varying vec2 vUv;
float depthRegion(vec2 p,vec2 a,vec2 b){
  vec2 inside=smoothstep(a,a+vec2(.018),p)*(1.-smoothstep(b-vec2(.018),b,p));
  return inside.x*inside.y;
}
void main(){
  vUv=aUv;vec2 p=aUv;
  float floorDepth=smoothstep(.68,.975,p.y);
  float d=.22+.59*floorDepth;
  d+=.23*depthRegion(p,vec2(-.08,.08),vec2(.330,.78));
  d-=.28*depthRegion(p,vec2(.791,.06),vec2(.985,.46));
  d+=.30*depthRegion(p,vec2(.772,.50),vec2(1.05,.91));
  d+=.29*depthRegion(p,vec2(.941,.47),vec2(1.08,.95));
  d+=.31*depthRegion(p,vec2(-.08,.61),vec2(.147,.90));
  float edge=smoothstep(0.,.06,p.x)*smoothstep(0.,.06,1.-p.x)*smoothstep(0.,.06,p.y)*smoothstep(0.,.06,1.-p.y);
  p+=uEye*(d-.22)*edge;
  gl_Position=vec4(p*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;
const frag=`
precision mediump float;
uniform sampler2D uPlate;
uniform float uT,uMotion;
varying vec2 vUv;
void main(){
  vec2 uv=vUv;
  vec2 hearth=(uv-vec2(.160,.626))*vec2(23.,16.);
  float heat=exp(-dot(hearth,hearth)*1.15);
  uv.x+=heat*uMotion*(sin(uv.y*117.+uT*4.1)*.0010+sin(uv.y*203.-uT*2.7)*.00053);
  uv.y+=heat*uMotion*sin(uT*2.6+uv.x*49.)*.00046;
  vec3 col=texture2D(uPlate,uv).rgb;
  vec2 spill=(uv-vec2(.158,.685))*vec2(4.2,3.1);
  float ambient=exp(-dot(spill,spill)*4.);
  float glow=(.5*sin(uT*3.3)+.24*sin(uT*5.7+.8)+.13*sin(uT*8.2+2.1))*uMotion;
  col+=vec3(.064,.026,.008)*glow*(heat+.38*ambient);
  gl_FragColor=vec4(col,1.);
}`;

export class ParlourRelief{
  constructor(canvas,quiet){
    this.canvas=canvas;this.quiet=quiet;this.time=-1;
    try{
      const gl=canvas.getContext('webgl',{alpha:false,depth:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
      this.gl=gl;const prog=gl.createProgram();
      for(const [kind,code] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
        const shader=gl.createShader(kind);gl.shaderSource(shader,code);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(prog,shader);
      }
      gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);this.uniform=Object.fromEntries(['uEye','uT','uMotion'].map(k=>[k,gl.getUniformLocation(prog,k)]));
      const cols=72,rows=42,uv=[],indices=[];
      for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){uv.push(x/cols,y/rows);if(x&&y){
        const b=y*(cols+1)+x;indices.push(b-cols-2,b-1,b,b-cols-2,b,b-cols-1);
      }}
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(prog,'aUv');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);this.count=indices.length;
      const im=new Image();im.src='./room/workshop.webp';
      im.onload=()=>{
        gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
        for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
        for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
        this.ready=true;
      };
      canvas.addEventListener('webglcontextlost',()=>{this.ready=false;canvas.hidden=true});
    }catch(error){canvas.hidden=true;console.warn('Parlour relief',String(error))}
  }
  paint(room,journey,light,t){
    if(!this.ready||light<.01||t-this.time<1/30)return;
    this.time=t;const cv=this.canvas,gl=this.gl;
    const width=Math.max(360,Math.min(1820,Math.round(room.width*Math.min(1.45,devicePixelRatio||1))));
    if(cv.hidden||Math.abs(cv.width-width)>Math.max(20,width*.065)){
      cv.width=width;cv.height=Math.round(width*941/1672);gl.viewport(0,0,cv.width,cv.height);
    }
    gl.uniform2f(this.uniform.uEye,this.quiet?0:Math.sin(Math.PI*journey)*.004,(1-journey)*.016);
    gl.uniform1f(this.uniform.uT,t%1440);gl.uniform1f(this.uniform.uMotion,this.quiet?0:1);
    gl.drawElements(gl.TRIANGLES,this.count,gl.UNSIGNED_SHORT,0);cv.hidden=false;
  }
}
