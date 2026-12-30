// A rectilinear normal lens. Keep diagonal coverage stable through rotations,
// with a vertical limit in portrait. A blocked sightline never changes optics.
export const aperture=aspect=>Math.min(.409,.554/Math.hypot(1,aspect));
export function setLens(c,aspect){
  c.aspect=aspect;c.fov=360/Math.PI*Math.atan(aperture(aspect));c.updateProjectionMatrix()
}
export const roomDolly=a=>Math.min(2.52,(a<1?.634:.573)/aperture(a));
export function frameSubject(eye,target,aspect){
  return eye.sub(target).multiplyScalar(.485/aperture(aspect)).add(target)
}
