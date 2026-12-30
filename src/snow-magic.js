import * as T from './three.module.min.js';
const saturate=x=>Math.max(0,Math.min(1,x)),ease=t=>{t=saturate(t);return t*t*(3-2*t)};
const tau=Math.PI*2;
function gleam(c,x,y,r,gold){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'#fffde6');g.addColorStop(.08,gold?'#fff5a3':'#eafaff');
 g.addColorStop(.28,gold?'#ffb25088':'#6dfff773');g.addColorStop(1,'transparent');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
// One seed breaks off the Milky Way. Two tails unwind around the rising fir.
export function threads(s,c,age){
 if(s.reduced||age<3.6||age>32)return;
 const {w,h,unit}=s.g,t=age-12;
 c.save();c.globalCompositeOperation='lighter';
 if(t<0){
   const life=ease((age-3.6)/1.22)*(1-ease((age-8.15)/2));
   if(life>0)for(let j=0;j<6;j++){
     const a=age*.24+j*2.4,r=(.32-.213*ease((age-5)/4))*(1+.13*j);
     const x=w*(.51+Math.cos(a)*r),y=h*(.48+Math.sin(a)*r*.57+.08*Math.cos(2*a));
     c.globalAlpha=life*(.48+.46*Math.cos(2.4*age+j));
     gleam(c,x,y,h*.026,j%2);c.fillStyle='#fff8d1';c.fillRect(x-h*.02,y-.41,h*.04,.92);c.fillRect(x-.35,y-h*.013,.75,h*.026)
   }
 }else{
   const life=ease(t/.71)*(1-ease((t-12.66)/1.46));
   if(life>0){
     for(let strand=0;strand<2;strand++){
       let prev;
       for(let i=0;i<104;i++){
         const r=i/104,u=ease((t-1.74*r)/13.4),a=t*2.256-5.53*r+strand*Math.PI;
         const y=.844-1.827*u+.041*Math.sin(a*3)*Math.sin(Math.PI*u),radius=.041+.997*Math.pow(1-u,.79)+.111*r;
         const [x,b,z]=s.project(Math.sin(a)*radius,y,Math.cos(a)*radius);
         const light=life*(1-r)**1.6*(.61+.39*Math.cos(a));
         if(i===0){
           c.globalAlpha=light;gleam(c,x,b,h*.129,!strand);gleam(c,x,b,h*.048,!strand);
           c.fillStyle='#ffe7ae';c.fillRect(x-h*.051,b-.47,h*.102,1);c.fillRect(x-.45,b-h*.027,.94,h*.054)
         }else{
           c.globalAlpha=light*.82;c.strokeStyle=strand?'#93e6fd':'#ffdb83';c.lineWidth=.41+1.77*(1-r);
           c.beginPath();c.moveTo(...prev);c.lineTo(x,b);c.stroke()
         }
         prev=[x,b];c.globalAlpha=light;
         for(let j=1;j<=3;j++){
           const spread=(.003+r*.102)*unit,px=x+spread*Math.cos(j*3.6+i*4.4+t*2),py=b+spread*Math.sin(j*4.46+i+t);
           c.fillStyle=strand?'#c7ffff':'#ffe2a2';c.fillRect(px,py,1.42+r*.65,1.42+r*.65)
         }
       }
     }
   }
   const glow=ease(t/3.5)*(1-ease((age-29)/3));
   if(glow>0){
     const [x,y]=s.project(0,.915,0);
     c.save();c.translate(x,y);c.scale(1,.098);c.globalAlpha=glow*.41;
     gleam(c,0,0,unit*1.247,true);
     for(let j=0;j<4;j++){
       const rad=unit*(.48+((age*.45+j*.25)%1)*1.344);
       c.globalAlpha=.48*glow*(1-(age*.45+j*.25)%1);c.strokeStyle='#fbce8e';c.lineWidth=1.7;
       c.beginPath();c.ellipse(0,0,rad,rad,0,0,tau);c.stroke()
     }
     c.restore()
   }
   if(age>29.5){
     const q=ease((age-29.5)/2.45);c.globalAlpha=Math.sin(Math.PI*q);
     const [x,y]=s.project(0,-.956,0);const cx=x+(w*.5-x)*q,cy=y+(h*.47-y)*q;
     gleam(c,cx,cy,h*(.12+1.55*q*q),true);c.fillStyle='#fffce9';
     for(let i=0;i<90;i++){
       const a=i*2.399,r=(1.01-q)*(i%14+3)*h*.061;
       c.fillRect(cx+r*Math.cos(a),cy+r*Math.sin(a),1.74,1.74)
     }
   }
 }
 c.restore()
}
// The last shot renders inside the playable room. Only the tree's materials
// receive this transformation. Static baked lighting and textures stay shared.
export function growInRoom(set){
 const stage={value:0},cache=new Map(),root=set.tree;
 const open=`
 uniform float spring;
 vec3 sprout(vec3 v){
   float f=clamp(v.y/6.62,0.,1.);
   float u=smoothstep(0.,.263,spring*1.275-f);
   float a=(1.-u)*1.213;
   v.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*v.xz*(.002+.998*u);
   float height=min(v.y,6.62*max(0.,spring*1.19-.032));
   v.y=height*(.97+.03*u)+.034*sin(17.*f)*sin(3.14159*u);
   return v;
 }`;
 set.branches.traverse(o=>{
   const m=o.material;if(!m?.isShaderMaterial)return;
   if(!cache.has(m)){
     const shader=new T.ShaderMaterial({uniforms:{...m.uniforms,spring:stage},defines:{...m.defines},side:m.side,vertexColors:m.vertexColors,
      vertexShader:open+m.vertexShader.replace('modelMatrix*vec4(position,1.)','modelMatrix*vec4(sprout(position),1.)'),fragmentShader:m.fragmentShader});
     set.materials.add(shader);cache.set(m,shader)
   }
   o.material=cache.get(m)
 });
 const points=new Float32Array((set.tablet?630:1380)*3);
 for(let i=0;i<points.length;i++)points[i]=.5+.5*Math.sin(32*i+6.38*Math.cos(6.1*i));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(points,3));
 const m=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{spring:stage},
 vertexShader:`uniform float spring;varying float glow,tint;
 void main(){
  float k=clamp((spring-.164*position.z)*1.14,0.,1.);
  float a=32.*k+3.14159*step(.5,position.x)+position.z*2.76;
  float r=(3.16-2.86*k)*(.23+.921*position.x);
  vec4 p=modelViewMatrix*vec4(r*sin(a),.09+6.56*k+position.y*.54,r*cos(a),1.);
  gl_Position=projectionMatrix*p;gl_PointSize=clamp((5.+81.*position.y)/max(-p.z,.1),1.,15.);
  glow=smoothstep(0.,.1,spring)*(1.-smoothstep(.889,1.,spring));tint=position.x;
 }`,
 fragmentShader:`varying float glow,tint;void main(){
   float d=length(gl_PointCoord-.5);
   gl_FragColor=vec4(mix(vec3(.26,.74,1.),vec3(1.,.68,.125),step(.5,tint)),glow*pow(max(0.,1.-d*2.),2.));
 }`});
 set.materials.add(m);const spark=new T.Points(g,m);root.add(spark);spark.frustumCulled=false;
 return q=>{
    stage.value=q;set.branches.visible=q>.017;
    set.branches.rotation.y=-.89*(1-ease(q));
    for(const o of root.children)if(o!==spark&&o!==set.branches)o.visible=q>.872;
    spark.visible=q<1;
    if(q>=1){spark.removeFromParent();g.dispose();m.dispose();set.materials.delete(m);
      set.branches.traverse(o=>{if(o.material)for(const [before,after] of cache)if(o.material===after)o.material=before});
      cache.forEach(m=>{m.dispose();set.materials.delete(m)})
    }
 }
}
