import {group,bead,box,oval,drum,ring,cord,rod,star,halo,mark,tone,palette,critter,pine,ribbon,teal,wine,wood,coal,cacao,milk,brass,honey,tau,bake} from './maker-kit.js';

// A little stage beside the bench. Moving parts stay on their own pivots.
export function scenery(room,st,rig,display,hue,side){
  const {theme,i}=room,wind=[];
  if(theme==='sea'){
    const capstan=group(rig,3.56,1.29,-.47);
    for(const r of [.73,.83])ring(capstan,0,0,0,r,.059,r<.8?brass:cacao);
    for(let n=0;n<8;n++){
      const arm=group(capstan);arm.rotation.z=n*tau/8;
      drum(arm,0,.53,0,.037,.059,.96,wood);
      oval(arm,0,1.088,0,.072,.172,.08,brass)
    }
    drum(capstan,0,0,0,.227,.246,.151,brass,'z');
    star(capstan,0,0,.101,.133);bake(capstan,false);
    wind.push(t=>capstan.rotation.z=Math.sin(.86*t)*.63);
    const mast=group(st,3.56,0,-.63);
    box(mast,0,.681,0,.197,1.47,.16,wood);box(mast,0,.12,0,1.486,.194,.49,cacao);
    const a=group(st,-3.21,2.53,-1.75);
    rod(a,[0,1.9,0],[0,.46,0],.018,honey);ring(a,0,.414,0,.139,.047,brass);
    box(a,0,.155,0,.712,.073,.07,honey);box(a,0,-.141,0,.077,.944,.071,honey);
    cord(a,[[-.55,-.31,0],[0,-.66,0],[.55,-.31,0]],.071,honey);
    for(let s of [-1,1])drum(a,s*.55,-.29,0,.019,.148,.264,honey).rotation.z=-.413*s
  }else if(theme==='sky'){
    for(let j=0;j<3;j++){
      const sat=group(rig,(j===1?-1:1)*(2.39+.911*(j%2)),4.36,-1.79-j*.33),h=j===2?2.32:1.48+.18*(i%3);
      if(j===2)sat.position.x+=1.47;
      const globe=group(sat,0,-h,0),r=.35+j*.073;
      rod(sat,[0,0,0],[0,-h,0],.009,honey);
      bead(globe,0,0,0,r,[0x87c2ee,0xffb469,0xec8493][j]);
      ring(globe,0,0,0,r*1.61,.04,honey,true).rotation.z=-.38;
      ring(globe,0,0,0,r*1.622,.025,honey,true).rotation.x+=.37;
      halo(globe,0,0,0,r*4,0xffbc70,.44);
      bake(sat,false);wind.push(t=>sat.rotation.z=.105*Math.sin((.83+.13*j)*t+j*1.53))
    }
    pine(display,.26,.042,.23,1.127,teal)
  }else if(theme==='music'){
    const organ=group(st,3.92,.026,-.664);organ.rotation.y=-.392;
    box(organ,0,.646,0,2.027,1.216,.958,0x792f29);
    box(organ,0,.947,.676,2.094,.29,.546,cacao);
    for(let j=-6;j<=6;j++){
      const h=1.065+Math.cos(j*.51)*.384;
      drum(organ,j*.14,1.18+h/2,0,.066,.072,h,brass);
      ring(organ,j*.14,1.18+h,0,.067,.019,honey,true);
      box(organ,j*.14,1.086,.733,.127,.103,.471,milk);
      if(![0,3].includes((6+j)%7))box(organ,j*.14-.067,1.15,.653,.078,.072,.319,coal)
    }
    star(organ,0,.582,.493,.238);
    for(let s=0;s<3;s++){
      const bell=group(rig,-4.18+s*.768,4.28,-1.73);
      const y=-1.47+.347*Math.cos(s*4.3);
      rod(bell,[0,0,0],[0,y,0],.015,honey);
      drum(bell,0,y,0,.139,.33,.473,brass);ring(bell,0,y-.247,0,.33,.042,honey,true);bead(bell,0,y-.297,0,.084,honey);
      ribbon(bell,0,y+.23,.071,.291,wine);bake(bell,false);wind.push(t=>bell.rotation.z=.132*Math.sin(t*2.67+s))
    }
  }else if(theme==='rail'){
    const signal=group(st,3.722,0,-.442);
    drum(signal,0,.18,0,.248,.435,.33,teal);drum(signal,0,1.23,0,.067,.067,2.096,coal);
    box(signal,0,1.769,0,.643,1.39,.18,coal);
    for(let j=0;j<3;j++){
      const y=2.19-.414*j,c=[0xff5654,0xffcd5c,0x65ffb2][j];
      ring(signal,0,y,.121,.17,.028,brass);
      bead(signal,0,y,.124,.146,j===2?c:tone(c,.361),j===2?'lamp':'wood');
      if(j===2)halo(signal,0,y,.282,.873,c,.71)
    }
    mark(signal,0,.788,.204,1.047,.322,['DEPOT','Nº 26','EXPRESS'][i%3],'#ffe9c3','#21423f');
    for(let j=0;j<3;j++){
      const a=group(display,j===2?.541:.777,.425+j*.332,.48);a.rotation.y=.16-j*.19;
      box(a,0,0,0,.936,.43,.691,j%2?teal:wine);
      for(const x of [-.318,.318])box(a,x,0,0,.091,.472,.738,brass);
      star(a,0,0,.362,.101)
    }
  }else if(theme==='sew'){
    for(let j=0;j<3;j++){
      const r=.471-j*.068,c=palette[(i+j)%6];
      const p=group(display,j===1?.42:-.394,r+(j===2?.74:0),j*.035);p.rotation.z=j*.72;
      bead(p,0,0,0,r,c);
      for(let k=0;k<15;k++){
        const a=k*.145-.995;
        ring(p,0,Math.sin(a)*r,0,r*Math.cos(a),.025,tone(c,k%3?.76:1.2),true,'wood')
      }
      if(j===2)for(let x of [-1,1]){
        rod(p,[0,0,0],[x*.287,.884,0],.028,wood);bead(p,x*.287,.884,0,.073,honey)
      }
    }
    cord(display,[[-.39,.377,.051],[-.655,.017,.54],[.318,.037,.713],[0,.031,1.41],[-.696,.032,1.6]],.032,hue)
  }else if(theme==='sleep'){
    for(let k=0;k<5;k++){
      const p=group(display,0,.128+.246*k,0);p.rotation.y=-.38+.097*k;
      box(p,0,0,0,1.668,.188,1.1,milk);
      for(const y of [-.114,.114])box(p,0,y,0,1.716,.046,1.13,palette[k]);
      box(p,0,0,.558,1.71,.23,.077,palette[k]);
      for(const x of [-.669,.669])box(p,x,0,.606,.048,.217,.015,brass)
    }
    critter(display,i===2?'fox':'cat',0,1.249,0,.596,hue).rotation.y=-.416;
  }else return {tick() {},distinct:false};
  return {distinct:true,tick(t){for(const move of wind)move(t)}}
}
