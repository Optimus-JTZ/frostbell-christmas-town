import {layFire} from './hearth-fire.js';
import {pocket} from './pocket-stage.js';
import {homeStudio} from './christmas-studio.js';
import {littleModel} from './sugarloaf.js';
import {teddy,parlourScenes} from './cuddle.js';
import {buildShop} from './chapters.js';
import * as T from './three.module.min.js';
import {library as lightMeshes} from './lodge-tablet.js';
import {put} from './sugarloaf.js';
import {makePip} from './woolly.js';
import {group,bake,rod,star,block,tube,ball,band,v,halo,label,tau,rand} from './town-kit.js';
import {retire,palette} from './maker-kit.js';
import {lightHouse} from './cosy-light.js';
import {starlamps,glass,underTree,keepsakes} from './lodge-trim.js';
import {trainSet,decorateFir} from './lodge-toys.js';

const tones={
  wood:[0x23544a,0xad3630,0x78432b],rail:[0x124746,0xa92b33,0x34685a],
  green:[0x1d503c,0xbf4e35,0x476c42],sky:[0x152943,0x792941,0x21486a],
  sleep:[0x283150,0x663349,0x384066],sew:[0x66344d,0x7e2643,0x982f43],
  music:[0x452135,0x912736,0x993843],cook:[0x783932,0x9e1929,0xaa5434],
  sea:[0x1a4152,0x963527,0x236578]
};
const oak=0x864320,walnut=0x53281c,gold=0xd59a49;
export class LodgeSet{
  constructor(site,doors){
    this.tablet=pocket||!!doors.bench.view||matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&/Mobile|Android|Macintosh/.test(navigator.userAgent);this.site=site;this.doors=doors;this.home=!site;
    this.scene=new T.Scene();this.scene.background=new T.Color(0x23151d);
    this.seats={};this.hits=[];this.walls=[];this.occluders=[];this.materials=new Set();this.events={};this.actions=[];this.solids=[];this.circles=[];
    this.theme=site?.theme||'wood';const n=site?.i||0;
    this.coat=site?tones[this.theme]:[0x173f41,0x89192e,0xaf372f];
    this.coat=[...this.coat,palette[(n+1)%6]];
    Object.assign(this,lightHouse(this,this.home,this.coat[1]));
    if(this.home){this.makeShell();this.parlour()}else buildShop(this);
    const pip=this.pip=makePip(this.scene,this.tablet&&this.premiere);pip.sled.visible=false;this.materials.add(pip.shadow.material);
    this.dress(pip.root,true);this.knit();
    this.clouds();
    this.scene.updateMatrixWorld(true);
    for(const object of this.scene.children){
      if(!object.isGroup||!this.dynamicBounds?.includes(object)&&!['Armoire','Books','Gram','OakBench','Dinner','Clock','FrontDoor','Shopwood','Shoprail','Shopcook','Shopsky','Shopsea','Shopmusic','Shopsew','Shopgreen','Shopsleep','Fireplace','Gallery'].includes(object.name))continue;
      const box=new T.Box3().setFromObject(object);
      box.max.x+=.22;box.min.x-=.22;box.min.z-=.24;box.max.z+=.24;box.max.y+=.05;
      this.occluders.push([object,box])
    }
    this.eyeRay=new T.Ray();this.contact=v();
  }
  knit(){
    const q=this.doors.display.map(id=>this.doors.items.find(t=>t.id===id)).find(z=>z?.i===1);
    this.pip.wear(q?.data.a.map(i=>palette[i]))
  }
  part(name,x,y,z,ang=0,scale=1,parent=this.scene,tint=this.coat){
    const lite='Lite'+name;
    const o=put(parent,this.premiere&&this.tablet?littleModel(name):this.tablet&&lightMeshes[lite]?lite:name,tint,x,y,z);
    o.name=name;o.rotation.y=ang;o.scale.setScalar(scale);return this.dress(o)
  }
  brass(parent,x,y,z,word,width,color){
    const p=label(parent,x,y,z,word,width,color);p.userData.sheet=true;return p
  }
  box(x,z,w,d){
    this.solids.push([x,z,w*.5+.37,d*.5+.37]);this.shade(x,z,w*1.53+1,d*1.63+1.1)
  }
  dot(x,z,r){this.circles.push([x,z,r+.352]);this.shade(x,z,3*r+.61,2.4*r+.72)}
  walkable(x,z){
    return x>=-7.868&&x<=7.868&&z>=-5.938&&z<=7.931&&
      this.solids.every(([a,b,rx,rz])=>Math.abs(x-a)>=rx||Math.abs(z-b)>=rz)&&
      this.circles.every(([a,b,r])=>(x-a)**2+(z-b)**2>=r*r)
  }
  spot(id,zh,en,at,stop,r,objects=[]){
    const a={id,zh,en,at:v(...at),stop,r,objects};
    for(const o of objects)if(o)o.userData.spot=a;
    this.hits.push(a);return a
  }
  makeShell(){
    const {scene,coat}=this;
    // Four independent cuts along the walls. No cardboard panorama follows the camera.
    for(const [i,x,z,yaw,width] of [[0,0,-6.59,0,16.83],[1,-8.33,1.01,Math.PI/2,15.32],[2,8.33,1.01,-Math.PI/2,15.32],[3,0,8.54,Math.PI,16.84]]){
      const side=group(scene,x,0,z);side.rotation.y=yaw;this.walls.push(side);
      const f=group(side);
      block(f,0,3.7,-.145,width+.11,7.65,.24,0x28181b);
      const count=28,w=width/count;
      for(let j=0;j<count;j++){
        const xx=-width*.5+w*(j+.5);
        block(f,xx,3.955,0,w-.014,7.186,.112,new T.Color(coat[0]).multiplyScalar(.841+.24*rand(i*71+j)));
        block(f,xx,.8,.071,w-.019,1.61,.172,j%3?walnut:0x602f24);
        if(j%2===i%2)for(let m=0;m<6;m++)block(f,xx,2.034+m*.636,.066,.059,.059,.012,gold).rotation.z=.785;
      }
      for(const [h,a,d,c] of [[.18,.311,.309,walnut],[.354,.046,.284,oak],[1.49,.209,.287,oak],[1.64,.088,.312,walnut],[1.707,.031,.348,gold],[5.68,.182,.28,walnut],[5.82,.03,.308,gold],[6.071,.36,.451,oak],[7.162,.43,.464,walnut]]){
        block(f,0,h,d*.45,width,a,d,c)
      }
      for(const k of [-1,1]){
        const a=(width*.5-.23)*k;
        for(const x of [a,a*.405]){
          block(f,x,3.661,.18,.271,7.369,.343,walnut);
          for(const y of [1.68,5.038,5.361,5.484])block(f,x,y,.171,.356,.088,.444,y===5.038?gold:oak);
          for(const d of [-1,1])if(Math.abs(x+d*1.28)<width/2)block(f,x+d*.61,5.209,.162,.167,1.824,.222,walnut).rotation.z=-d*.787
        }
      }
      bake(f,false);this.dress(f);
      const garland=group(side);garland.name='Swag';this.garlands??=[];this.garlands.push(garland);
      for(const x of [-5.1,0,5.1])this.part('Swag',x,-.143,.546,0,1,garland);
      starlamps(this,side);this.shade(x,z,i===0||i===3?29:3.73,i===0||i===3?3.73:27,.94)
    }
    const roof=group(scene);
    for(let j=-1;j<=3;j++){
      const z=j*3.761-2;
      block(roof,0,7.031,z,16.818,.36,.371,walnut);
      for(const x of [-7.62,7.62])block(roof,x,6.71,z,.289,1.733,.268,oak).rotation.z=Math.sign(x)*.763
    }
    block(roof,0,7.521,1.004,17.13,.196,15.77,0x603526);
    bake(roof,false);this.roof=this.dress(roof);
    const door=this.part('FrontDoor',0,0,.301,0,1.069,this.walls[3]);
    this.brass(this.walls[3],0,4.49,.372,'FROSTBELL',2.44);
    this.spot('door','出门去小镇','Outside',[0,2,7.625],[0,6.929],1.364,[door]);
    this.box(0,8.297,2.981,.868);
    for(const side of [-1,1]){
      const g=group(scene,side*4.107,4.61,2.814);
      this.part('Pendant',0,0,0,0,1,g,[coat[1]]);
      halo(g,0,-.54,0,2.667,0xffac46,.66);
      this.actions.push((t,c)=>{g.rotation.z=.022*Math.sin(.9*t+side);g.visible=c.position.distanceToSquared(g.position)>4.26});
      glass(this,this.part('BayWindow',-side*4.754,0,.075,0,.879,this.walls[3]));
    }
    const couchX=this.home?7.284:-7.137,couchZ=this.home?4.08:3.051;
    const couch=this.part('Couch',couchX,0,couchZ,Math.sign(couchX)*-Math.PI/2,1,this.walls[this.home?2:1].parent,[coat[1],coat[2]]);
    this.box(couchX,couchZ,1.825,3.931);
    this.spot('couch','坐下歇一歇','Take a seat',[couchX,1.61,couchZ],[Math.sign(couchX)*(Math.abs(couchX)-1.57),couchZ],1.27,[couch]);
    this.couch=couch;
    const side=this.home?-1:1,xx=5.505*side,zz=this.home?4.54:5.042;
    this.chest=this.part('Chest',xx,0,zz,Math.PI*.5);
    this.chest.rotation.y=Math.PI+.366*side;
    this.lid=this.part('ChestTop',0,.783,-.56,0,1,this.chest);
    this.box(xx,zz,2.122,1.389);
    this.spot('chest','打开百宝箱','Open the chest',[xx,1.17,zz],[xx-side*.504,zz-1.56],1.354,[this.chest]);
    this.actions.push(t=>{const u=t-(this.events.chest??-18);this.lid.rotation.x=-1.827*Math.min(1,u*2.6,Math.max(0,(4.617-u)*2.5))});
    this.windowGlass=[];
    for(const s of [-1,1]){
      const panel=this.walls[s<0?1:2],win=this.part('BayWindow',s>0?(this.home?2.912:-3.024):2.98,0,.081,0,.947,panel);
      if(s<0)this.box(-7.674,4.02,1.052,3.886);
      else if(!this.home)this.box(7.674,-1.887,1.052,3.885);
      this.windowGlass.push(win);glass(this,win)
    }
  }
  parlour(){
    const {scene}=this;
    const hearth=group(scene,-5.345,0,-4.198);hearth.name="Fireplace";
    this.part('Hearth',0,0,0,0,1,hearth);
    this.part('Holly',0,0,0,0,1,hearth);
    layFire(this,hearth);
    this.box(-5.56,-4.794,5.136,3.285);
    this.spot('fire','添一把柴','Stoke the fire',[-5.345,1.93,-3.01],[-5.39,-2.134],1.768,[hearth]);
    const guard=this.part('Guard',1.942,3.512,.484,-.296,.908,hearth);
    this.spot('soldier','敲响小鼓','Drum roll',[-3.356,4.69,-3.318],[-3.243,-2.215],1.038,[guard]);
    this.actions.push(t=>{const age=t-(this.events.soldier??-6);guard.position.y=3.512+.216*Math.abs(Math.sin(10.4*age))*Math.max(0,1-age/4)});
    const win=this.part('BayWindow',.23,0,.038,0,1.094,this.walls[0]);
    glass(this,win);this.box(.241,-5.804,4.791,1.38);
    this.spot('window','让雪落下来','Let it snow',[.173,2.38,-5.123],[.271,-4.395],1.526,[win]);
    const gram=this.part('Gram',4.18,0,-5.539,.053,.981);
    this.box(4.174,-5.456,1.641,1.452);
    const clock=this.part('Clock',4.18,4.78,-5.84,0,.947);
    this.spot('gram','转动留声机','Play a record',[4.18,2.369,-4.907],[4.18,-4.11],1.431,[gram]);
    this.spot('clock','敲响布谷钟','Cuckoo clock',[4.18,4.834,-5.606],[4.728,-3.712],1.158,[clock]);
    this.actions.push(t=>{const a=t-(this.events.clock??-5);clock.rotation.z=.081*Math.sin(a*11)*Math.max(0,1-a*.26)});
    const dinner=this.part('Dinner',6.431,0,-1.147,-.307,.846);
    this.box(6.253,-1.113,3.576,2.878);
    this.spot('cocoa','煮一杯可可','Hot chocolate',[5.953,2.54,.022],[5.658,1.014],1.782,[dinner]);
    const pony=this.part('Steed',4.413,.044,2.733,-.527,1);
    this.dot(4.413,2.733,1.01);
    this.spot('horse','骑上小木马','Ride the pony',[4.417,1.528,2.755],[4.029,4.355],1.301,[pony]);
    this.actions.push(t=>{const a=t-(this.events.horse??-10),k=.257*Math.sin(4.603*a)*Math.min(1,Math.max(0,a-.496)*1.69,Math.max(0,8.16-a));pony.rotation.z=k;pony.position.x=4.413-1.36*k;pony.position.z=2.733-.77*k;pony.position.y=.044+.72*k*k});
    this.seats.horse={kind:'rock',obj:pony,anchor:[-.096,1.111,0]};
    this.seats.bear=teddy(this,scene,-4.243,0,1.326,.796,1.065);const bear=this.seats.bear.obj;
    this.dot(-4.243,1.326,.546);
    this.spot('bear','抱抱小熊','Bear hug',[-4.114,1.566,1.488],[-3.969,2.532],1.547,[bear]);
    parlourScenes(this,clock,hearth,gram,guard);
    const books=this.part('Books',-7.847,.032,-.605,Math.PI/2,.924);
    this.box(-7.686,-.499,1.29,3.071);
    this.spot('shelf','看看我的作品','My collection',[-7.148,2.369,-.511],[-6.41,-.416],1.44,[books]);
    const post=group(scene,6.67,1.283,-4.872);
    this.part('OakBench',6.724,0,-4.943,-.29,.693);
    this.box(6.832,-4.993,2.463,1.876);
    const paper=new T.BufferGeometry();
    paper.setAttribute('position',new T.Float32BufferAttribute([0,0,.843,-.527,.103,-.57,-.069,0,-.371,0,-.181,-.381,.069,0,-.371,.527,.103,-.57],3));
    paper.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);paper.computeVertexNormals();
    const m=new T.MeshLambertMaterial({color:0xffe9c1,side:T.DoubleSide});this.materials.add(m);post.add(new T.Mesh(paper,m));post.rotation.y=-.812;this.paper=post;
    this.actions.push(t=>{post.position.y=1.267+.126*Math.sin(2*t);post.rotation.z=.119*Math.cos(t)});
    this.spot('plane','放飞纸飞机','Paper plane',[6.6,1.723,-4.815],[5.87,-3.16],1.47,[post]);
    this.dot(0,0,2.945);
    decorateFir(this);underTree(this);keepsakes(this);trainSet(this);
    homeStudio(this,hearth,pony);
  }
  clouds(){
    const pts=[],cols=[];
    for(let j=0;j<112;j++){
      pts.push(7*(rand(j*312)-.5),rand(j*452+1)*4.66,3.541*(rand(j*81+2)-.5));
      cols.push(.99,.44+rand(j)*.455,.25+.526*rand(j*1.3))
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    const m=new T.PointsMaterial({size:.032,transparent:true,opacity:.64,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false});this.materials.add(m);
    const p=new T.Points(g,m);this.scene.add(p);
    this.actions.push(t=>{p.position.y=.33+.227*Math.sin(.73*t);p.rotation.y=-t*.122});
  }
  update(t,c,x,z,dt){
    this.camera=c;this.uni.time.value=t;this.uni.hero.value.set(x,this.pip.root.position.y+.784,z);
    this.sight(c,this.uni.hero.value);
    for(const f of this.actions)f(t,c,dt)
  }
  sight(c,hero,train=false){
    const p=c.position;
    this.walls[0].visible=p.z>-(this.site?5.87:5.164);this.walls[1].visible=p.x>-6.921;
    this.walls[2].visible=p.x<6.921;this.walls[3].visible=p.z<7.152;this.roof.visible=p.y<6.6;
    const ray=this.eyeRay;
    ray.origin.copy(p);ray.direction.subVectors(hero,p);
    const max=ray.direction.length()-.56;
    ray.direction.normalize();
    for(const [object,box] of this.occluders){
      const hit=ray.intersectBox(box,this.contact);
      // An angled sofa or tray can surround the feet with its AABB even
      // when the object is in front of the child. Only cut away near scenery.
      const d=object.position;
      const inView=this.site&&((d.x-hero.x)*(p.x-hero.x)+(d.z-hero.z)*(p.z-hero.z)<=0);
      object.visible=!box.containsPoint(p)&&(inView||!hit||hit.distanceTo(p)>max)
    }
    if(train){this.walls.forEach((g,j)=>{if(j===0&&p.z>-6.134||j===1&&p.x>-7.77||j===2&&p.x<7.77||j===3&&p.z<8.027)g.visible=true});this.roof.visible=p.y<6.918}
  }
  dispose(){
    this.disposed=true;this.shadowBuffer?.dispose();this.lens?.dispose();this.bounce?.dispose();this.guildMat?.dispose();
    for(const m of this.materials)m.dispose();
    retire(this.scene)
  }
}
