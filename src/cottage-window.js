// World coordinates shared by the house frontage, the opening dolly and the paper plane.
const wall={x:-5.10,top:2.15,z:-.64,width:5.95,height:1.90};
const pixelX=x=>wall.x+((x-483)/704-.5)*wall.width;
const pixelY=y=>wall.top-(y-426)/216*wall.height;
export const cottageWindow={x:pixelX(926),y:pixelY(534),z:wall.z,
  left:pixelX(756),right:pixelX(1096),top:pixelY(479),bottom:pixelY(587)};
