import * as T from './three.module.min.js';
// Fade only geometry between the camera and the traveller. Use the same pass
// for opaque and masked batches, without a depth pre-pass or frame copy.
const axis={value:new T.Vector4(0,0,0,-1)}, params={value:new T.Vector2(0,0)};
function prepare(o){
  const m=o.material;
  if(!o.isMesh||!m||m.isShaderMaterial||m.isSpriteMaterial||Array.isArray(m)||m.userData.quietLens)return;
  m.userData.quietLens=true;
  const add=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'.snowlane2';
  m.onBeforeCompile=function(s,r){
    add.call(this,s,r);
    if(!s.vertexShader.includes('#include <project_vertex>'))return;
    s.uniforms.walkSight=axis;s.uniforms.snowPath=params;
    s.vertexShader='varying vec3 ptsEye;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n ptsEye=mvPosition.xyz;');
    s.fragmentShader='varying vec3 ptsEye;uniform vec4 walkSight;uniform vec2 snowPath;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if(walkSight.w>0.){
        float along=dot(ptsEye,walkSight.xyz);
        if(along < walkSight.w-.62){
          float f=length(ptsEye-along*walkSight.xyz);
          float rad=mix(snowPath.x,1.21,smoothstep(.05,1.,along/walkSight.w));
          float hole=smoothstep(rad*1.32,rad*.63,f);
          float threshold=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005837))));
          if(hole>threshold)discard;
        }
      }
    `.replace('smoothstep(rad*1.32,rad*.63,f)','1.-smoothstep(rad*.63,rad*1.32,f)'))
  };
  m.needsUpdate=true
}
const pt=new T.Vector3();
export function frameWalk(v,active){
  if(!v.maskReady){v.scene.traverse(prepare);v.maskReady=true}
  if(!active){axis.value.w=-1;return}
  const w=v.explorer;
  pt.set(w.x,w.land.pip.root.position.y+1.01,w.z).applyMatrix4(v.camera.matrixWorldInverse);
  const d=pt.length();pt.normalize();axis.value.set(pt.x,pt.y,pt.z,d);params.value.set(Math.min(2.95,Math.max(1.35,d*.18)),0)
}
export function resetSight(){axis.value.w=-1}
