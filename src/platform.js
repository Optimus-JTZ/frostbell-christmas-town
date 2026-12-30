import {tau,v,group,ball,block,band,tube,rod,star,garland,rand,bake,label,halo,palette} from './town-kit.js';
import {wreath,bow,lump,soft} from './alpine-row.js';
const {wood,leaf,red,gold,cream,slate,snow,dark}=palette;

export function stationDetails(depot,lights){
  const cabin=group(depot);
  const iron=0x27404d;
  for(const side of [-1,1]){
    const end=group(cabin,0,0,0);if(side<0)end.rotation.y=Math.PI;
    for(const s of [-1,1]){
      const x=s*1.47;
      for(let i=0;i<10;i++){
        const y=.172+i*.281;
        block(end,s*2.221,y,1.091,.41,.024,.073,0x733129);
        block(end,s*.619,y,1.091,.259,.024,.073,0x733129)
      }
      for(const k of [-1,1]){
        block(end,x+.387*k,1.485,1.284,.046,1.115,.079,wood);
        soft(end,x+.644*k,1.5,1.209,.103,1.416,.099,leaf);
      }
      soft(end,x,.855,1.262,1.53,.14,.297,leaf);
      soft(end,x,2.162,1.224,1.535,.155,.306,cream);
      for(let i=0;i<9;i++)lump(end,x-.625+.147*i,.952,1.35,.163,.06+.047*rand(i),.136,snow);
      const post=group(end,2.711*s,0,2.336);
      soft(post,0,1.686,0,.194,2.971,.197,leaf);
      soft(post,0,.37,0,.313,.764,.329,iron);
      for(const y of [.71,2.65,2.911])soft(post,0,y,0,.262,.11,.258,gold);
      rod(post,[0,2.231,0],[-s*.72,2.984,0],.084,leaf,6);
      wreath(post,0,1.954,.123,.309);
      for(const i of [0,1,2]){
        const a=group(end,s*(1.367+.398*i),.463,2.044-i*.271);a.rotation.y=side*.69;
        const shade=[0x245052,0x96402b,0xbd7638][i],w=.614-.061*i,h=.399+.046*i;
        soft(a,0,h*.51,0,w,h,.348,shade);soft(a,0,h*.863,0,w+.018,.047,.359,0x5d3024);
        for(const b of [-1,1])soft(a,w*.328*b,h*.51,0,.05,h+.015,.365,gold);
        band(a,0,h+.021,0,.079,.023,wood,true,false,14)
      }
      for(let j=0;j<10;j++){
        const u=s*(.036+j*.285);
        lump(end,u,3.034,2.008,.235,.124+.046*rand(j),.213);
        const h=.092+rand(j+17)*.224;
        tube(end,u,2.948-h*.5,2.093,.048,.001,h,0xcee7fd,7)
      }
    }
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      lump(end,Math.sin(a)*.313,3.15+.313*Math.cos(a),2.115,.019,.023,.018,wood)
    }
    soft(end,0,1.405,1.135,.838,2.068,.121,leaf);
    soft(end,0,1.745,1.201,.602,.732,.05,cream);
    block(end,0,1.745,1.239,.504,.603,.041,0xffc364,true);
    block(end,0,1.745,1.269,.039,.604,.049,wood);
    block(end,0,1.745,1.282,.524,.044,.036,wood);
    wreath(end,0,1.24,1.25,.256);
    soft(end,0,2.985,2.109,5.929,.164,.217,leaf);
    for(const s of [-1,1]){
      for(let j=0;j<12;j++){
        const x=s*(.47+.211*j),y=2.91-.212*Math.sin(j*.291);
        lump(end,x,y,2.232,.195,.086,.125,j%2?leaf:0x15674d).rotation.z=s*.51;
        if(j%2===0)lump(end,x,y-.049,2.331,.056,.061,.052,red)
      }
      bow(end,s*1.63,2.709,2.271,.191);
      rod(end,[s*2.113,2.931,2.193],[s*2.113,2.564,2.193],.019,wood);
      tube(end,s*2.113,2.438,2.193,.108,.111,.253,0xffda88,8,true);
      for(const k of [-1,1])tube(end,s*2.113,2.428+k*.163,2.193,.136,.158,.071,iron,8)
    }
    rod(end,[0,3.472,1.931],[0,4.17,1.931],.063,leaf);
    for(const s of [-1,1])rod(end,[0,4.207,1.961],[1.121*s,3.182,1.961],.084,wood);
    star(end,0,4.139,2.004,.19)
  }
  soft(cabin,0,3.931,0,6.108,.191,.351,snow)
}
export function carTrimmings(body,i){
  const g=group(body);
  if(!i){
    wreath(g,.508,.471,0,.12,false).rotation.y=Math.PI*.5;
    for(const s of [-1,1]){
      const plaque=group(g,.152,.454,.179*s);if(s<0)plaque.rotation.y=Math.PI;
      block(plaque,0,0,0,.15,.098,.018,red);
      star(plaque,0,0,.017,.043);
      for(let j=0;j<7;j++)lump(plaque,-.307+.088*j,-.106,.015,.008,.008,.008,gold);
      bow(g,-.371,.717,.215*s,.041).rotation.y=s<0?Math.PI:0;
      for(const x of [-.508,-.236])lump(g,x,.715,.221*s,.016,.016,.016,cream)
    }
    band(g,.26,.812,0,.099,.009,gold);tube(g,.009,.731,0,.063,.064,.022,gold,16)
  }else{
    const n=i===1?11:7;
    for(const s of [-1,1]){
      const h=i===1?.751:i===2?.452:.628;
      for(let j=0;j<n;j++){
        const x=(j-(n-1)*.5)*.09,y=h-.033*Math.sin(2*tau*j/(n-1))**2;
        lump(g,x,y,.212*s,.063,.027,.018,leaf).rotation.z=.52*Math.sin(tau*j/n);
        if(j%2===0)ball(g,x,y-.012,s*.231,.012,.013,.014,j%4?0xffe18d:0xff7850,true)
      }
      bow(g,0,h-.021,.24*s,.04).rotation.y=s<0?Math.PI:0
    }
  }
  bake(g,false)
}
