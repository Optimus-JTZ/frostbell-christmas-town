import {StarRoute} from './star-route.js';
import {pass} from './north-pass.js';
import {picture} from './winter-options.js';
import {pocket,studio,attachStreet,borrow,giveBack,sizeFrame} from './pocket-stage.js';
import {list as townStops} from './maker-names.js';
import {StarTicket,ShootingPost} from './magic.js';
import {WinterScene} from './scene.js?v=carillon';
import {HandControl} from './hands.js';
import {Overture,recordCabinet} from './soundtrack.js';
import {ChristmasRoom} from './room-play.js';
import {ChristmasGifts} from './gifts.js';
import {FlightSound} from './flight-sound.js';
import {KeepsakeShelf} from './keepsake-shelf.js';
import {AirPost} from './air-post.js';

const $=id=>document.getElementById(id);
const photos=[],samples=[];
const gallery=()=>photos.length?photos:samples;
async function showWinterPrint(){
  // Read the six windows of the original contact print. Only personal photos go into IndexedDB.
  const sheet=new Image();sheet.src='./room/contact-print.webp';await sheet.decode();
  const tiles=['星光列车','小狐狸','圣诞雪屋','雪人','纸飞机','小熊'];
  const w=sheet.naturalWidth/3,h=sheet.naturalHeight/2,footage=[];
  for(const [i,label] of tiles.entries()){
    const cell=document.createElement('canvas');cell.width=cell.height=508;
    cell.getContext('2d').drawImage(sheet,w*(i%3)+3,h*Math.floor(i/3)+3,w-6,h-6,0,0,508,508);
    const url=URL.createObjectURL(await new Promise(resolve=>cell.toBlob(resolve,'image/webp',.95)));
    footage.push({url,label,sample:true});
  }
  samples.push(...footage);
}
const albumReady=showWinterPrint().catch(()=>{});
let current=0, toastTimer, nearest=null, cursor=null, uploading=false, db=null;
const concert=new Overture(updateShow,notify);
const scene=new WinterScene(openPhoto,concert);
const hands=new HandControl({state:cameraState,gesture:doGesture,point:moveHand,signal:notify});
const gifts=new ChristmasGifts(concert,notify);
const room=new ChristmasRoom(concert,gifts,()=>mode('tree'));
const sound=new FlightSound(concert);
scene.chime=(note,pan)=>room.orchestra.voice(note,0,1.16,'glass',pan,.020);
gifts.onFoley=i=>sound.gift(i);
const shelf=new KeepsakeShelf(gifts,scene,sound,notify,(where,slot)=>where==='yard'?travel.yard(slot):travel.exit());
const travel=new AirPost(room,gifts,shelf,sound,()=>mode('tree'),()=>hands.active||hands.starting?hands.stop():hands.start(),notify);
pass.bind(travel);new StarRoute(travel);
scene.toCabin=()=>{
  if(scene.comingInside)return;scene.comingInside=true;
  queueMicrotask(()=>{
    const l=travel.walk.doors.lodge;
    if(concert.phase!=='playing'||l.active)return;
    l.intro={grow:scene.firstArrival&&!scene.reduced};l.home()
  })
};
const magic=new StarTicket(scene,room,sound,mode,()=>hands.active||hands.starting?hands.stop():hands.start());
const post=new ShootingPost(scene,room);
scene.placeIce=()=>magic.place();
scene.getWorld=()=>travel.loadWorld();scene.worldTime=()=>travel.clock;
// Prime both the mirror and main render targets before the camera crosses the snow line.
// Linking a shader alone omits the shadow and reflection passes on several drivers.
async function prepareYard(){
  const train=room.show.railway;
  if(train.gl&&!train.width){
    train.grow(1);
    train.tick(performance.now()/1000);
  }
  const world=travel.loadWorld();if(!world.renderer)return;
  try{
    if(world.renderer.compileAsync)await world.renderer.compileAsync(world.scene,world.camera);
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(travel.mode==='home'&&!world.w&&concert.time()<30){
      world.render(0,travel.clock,world.approach(0));
      await new Promise(resolve=>requestAnimationFrame(resolve));
      if(travel.mode==='home'&&concert.time()<30){
        world.render(0,travel.clock,world.approach(0));
        world.overview(true);
        if(scene.relief.ready)scene.relief.paint({width:600},0,1,performance.now()/1000);
        // Upload the courtyard to the transition canvas while it is still hidden.
        scene.village.ctx.drawImage(world.canvas,0,0,2,2);
        scene.village.ctx.clearRect(0,0,2,2);
      }
    }
  }catch(e){console.warn('Yard warm-up',e)}
}
if(!pocket){
 if(window.requestIdleCallback)requestIdleCallback(prepareYard,{timeout:900});
 else setTimeout(prepareYard,130)
}else{
 window.addEventListener('pageshow',()=>{if(!document.hidden)scene.resize()});
}
document.body.insertAdjacentHTML('beforeend','<div id="graphicsNote" role="status" hidden></div>');
recordCabinet(concert);picture.init();
function syncMusic(){
  if(travel.mode!=='home')scene.liveGrowth=null;
  const place=document.querySelector('#treasureDlg[open]')?'vault':
    travel.mode==='flight'?'flight':travel.mode==='yard'?'yard':scene.target?'galaxy':'home';
  concert.setScene(place);
}
const musicWatch=new MutationObserver(syncMusic);
musicWatch.observe($('stage'),{attributes:true,attributeFilter:['data-trip']});
for(const dlg of [$('treasureDlg')])musicWatch.observe(dlg,{attributes:true,attributeFilter:['open']});
let arriveTown=false,arriveHome=false;
// Local comparison album links select a room, keeping the normal user gesture
// for audio and the ordinary entrance available for the full opening sequence.
const previewRoom=location.hash==='#workshop'?19:location.hash==='#bakery'?29:/^#room(\d|[123]\d|4[01])$/.test(location.hash)?Number(location.hash.slice(5)):null;
const shopCard=/^#front([0-9]|[123][0-9]|4[01])$/.exec(location.hash);
if(shopCard){
  const text=$('townStart').querySelector('span'),place=townStops[Number(shopCard[1])];
  text.firstChild.nodeValue='到'+place.zh+'门口';
  text.querySelector('small').textContent='Visit '+place.en
}
function arriveAtShop(){
  const w=travel.walk;
  if(!shopCard||!w.active)return;
  const d=w.doors.rooms[+shopCard[1]];
  if(!d)return;
  const step=1.61*d.s+1.34;
  const [x,z]=w.paths.nearest(d.cx+d.sn*step,d.cz+d.co*step);
  w.x=x;w.z=z;w.yaw=d.yaw;w.facing=w.yaw+Math.PI;w.pitch=.248;w.range=7.21;w.hop=true;w.pilot.snap();w.until=0;
}
if(previewRoom!==null){
  const text=$('homeStart').querySelector('span');
  text.firstChild.nodeValue='去'+townStops[previewRoom].zh;
  text.querySelector('small').textContent='Visit '+townStops[previewRoom].en
}
function updateShow(phase){
  $('townStart').disabled=$('homeStart').disabled=phase!=='idle';
  if(phase==='playing'&&arriveHome){
    arriveHome=false;
    queueMicrotask(()=>{concert.skip();clearTimeout(room.stroll);scene.liveGrowth=null;
      if(previewRoom!==null){
        travel.yard();
        const doors=travel.walk.doors;
        doors.mount();
        doors.lodge.open(doors.rooms[previewRoom])
      }else travel.walk.doors.lodge.home()})
  }
  if(phase==='playing'&&arriveTown){
    arriveTown=false;
    const intoTown=()=>{concert.skip();clearTimeout(room.stroll);scene.liveGrowth=null;if(pocket)travel.alpha=1;travel.yard();arriveAtShop();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{$('graphicsNote').hidden=true;delete $('stage').dataset.gate}))
    };
    if(pocket)requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!travel.world){
        travel.loadWorld();$('graphicsNote').textContent='正在铺好雪地和铁轨…';
        requestAnimationFrame(intoTown)
      }else intoTown()
    }));else queueMicrotask(intoTown)
  }
  $('stage').dataset.show=phase;
  const live=phase==='live';
  clearTimeout(room.departure);
  if(phase==='playing')room.departure=setTimeout(()=>{if(concert.phase==='playing')room.orchestra.whistle(.35,true)},530);
  gifts.setEnabled(live);room.setEnabled(live);
  $('stage').querySelector('footer').inert=!live;$('ornaments').inert=!live;
  $('curtain').inert=phase!=='idle';$('ignite').disabled=phase==='loading';
  $('ignite').querySelector('span').textContent=phase==='loading'?'正在准备音乐…':'登上星光列车';
  $('skip').hidden=phase!=='playing';$('replay').hidden=!live;
  $('cameraView').hidden=!live||!hands.active;
  clearTimeout(room.stroll);
  if(live){
    scene.arriveLive(concert.cutAt);syncMusic();
    const lodge=travel.walk.doors.lodge;
    room.stroll=setTimeout(()=>{
      if(concert.phase==='live'&&travel.mode==='home'&&!scene.target&&!magic.active&&!hands.active&&!document.querySelector('dialog[open]')&&!lodge.active)lodge.home()
    },scene.liveGrowth?Math.max(0,53.85-scene.liveGrowth.start)*1000+420:590)
  }
  if(live && document.activeElement===document.body)$('camera').focus({preventScroll:true});
}
function openShow(){
  if(magic.active)magic.exit();
  if(travel.mode!=='home')travel.exit();sound.hush();
  mode('tree');scene.mix=0;scene.angle=.25;scene.paused=false;
  moveHand(null);scene.comingInside=false;scene.beginVisit();concert.start(arriveHome||arriveTown);
}
function enterGate(label){
 if(!pocket)return;
 $('stage').dataset.gate='loading';$('graphicsNote').textContent=label;$('graphicsNote').hidden=false
}
$('homeStart').onclick=()=>{enterGate('正在点亮小屋…');arriveHome=true;arriveTown=false;openShow()};
$('townStart').onclick=()=>{
 enterGate('正在打开小镇的灯…');
 arriveTown=true;arriveHome=false;openShow()
};
$('ignite').onclick=openShow;$('replay').onclick=openShow;
$('skip').onclick=()=>{mode('tree');scene.mix=0;concert.skip();clearTimeout(room.stroll);scene.liveGrowth=null;travel.walk.doors.lodge.home()};
function audioButtons(){
  const on=!concert.muted;$('music').setAttribute('aria-pressed',String(on));
  $('music').setAttribute('aria-label',on?'关闭音乐':'开启音乐');$('musicLabel').textContent=on?'音乐开':'音乐关';
  $('effects').setAttribute('aria-pressed',String(concert.effectsOn));$('effects').setAttribute('aria-label',concert.effectsOn?'关闭互动音效 · Mute effects':'开启互动音效 · Enable effects');
  $('effects').querySelector('span').textContent=concert.effectsOn?'音效开':'音效关';
}
$('music').onclick=()=>{concert.toggleMusic();audioButtons()};
$('effects').onclick=async()=>{const on=concert.toggleEffects();audioButtons();if(!on){sound.hush();sound.wind(false);gifts.silence()}else{try{await concert.unlock();sound.cue('view')}catch{}}};
audioButtons();
updateShow('idle');
function notify(message){
  $('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').hidden=true,5500);
}
function mode(name){
  if(name==='galaxy'){room.follow(false);clearTimeout(room.vaultTimer)}
  if(concert.phase==='live'&&scene.target!==(name==='galaxy'?1:0))sound.cue(name==='galaxy'?'stars':'land');
  const changed=!scene.target;
  scene.setMode(name);syncMusic();
  clearTimeout(post.explain);
  $('postHint').hidden=true;
  if(name==='galaxy'&&changed&&!magic.active){
    post.explain=setTimeout(()=>{
      if(post.allowed()){
        $('postHint').hidden=false;
        post.explain=setTimeout(()=>$('postHint').hidden=true,6000);
      }
    },3600);
  }
  $('tree').setAttribute('aria-pressed',String(name==='tree'));
  $('galaxy').setAttribute('aria-pressed',String(name==='galaxy'));
}
function cameraState(s){
  $('cameraView').hidden=s!=='on';
  $('camStatus').classList.toggle('on',s==='on');
  $('camStatus').lastElementChild.textContent=({on:'手势识别中',loading:'正在开启摄像头',off:'摄像头未开启'})[s];
  $('camera').querySelector('span').textContent=({on:'关闭手势',loading:'取消开启',off:'开启手势'})[s];
  $('magicHand').textContent=$('camera').querySelector('span').textContent;
  for(const id of ['pilotCamera','yardCamera']){
    const btn=$(id);btn.firstChild.textContent=s==='on'?'关手势 ':s==='loading'?'取消 ':'手势 ';
    btn.setAttribute('aria-pressed',String(s==='on'));btn.querySelector('small').textContent=s==='on'?'Camera on':'Camera';
  }
  if(s!=='on')$('handStatus').textContent='等待手掌进入画面';
}
function moveHand(p,kind){
  const modal=document.querySelector('dialog[open]');
  if(magic.active){
    const x=p?Math.min(innerWidth-3,Math.max(3,(p.x-.5)*innerWidth*1.67+innerWidth*.5)):0;
    const y=p?Math.min(innerHeight-3,Math.max(3,(p.y-.5)*innerHeight*1.58+innerHeight*.5)):0;
    $('reticle').hidden=!p||!!modal||!['point','pinch'].includes(kind);
    $('reticle').style.left=x+'px';$('reticle').style.top=y+'px';
    $('handStatus').textContent='指尖停留 · 捏合确认 · 握拳退出';
    magic.point(x,y,p&&!modal?kind:'');return;
  }
  if(!modal&&travel.hand(p,kind))return;
  if(!p){nearest=null;cursor=null;travel.clearAim();room.clearAim();$('reticle').hidden=true;scene.aim(-9999,-9999);$('handStatus').textContent='等待手掌进入画面';return}
  if($('treasureDlg').open)gifts.point(p.x*innerWidth,p.y*innerHeight);
  if(concert.phase!=='live' || document.querySelector('dialog[open]')){$('reticle').hidden=true;return}
  const {x,y,unit,w,h}=scene.g;
  // Map the central webcam area to the entire tree, including its outer orbit.
  const dx=p.x-.5,dy=p.y-.5;
  const xx=Math.max(12,Math.min(w-12,Math.min(w*.62,Math.max(w*.38,x))+dx*unit*3.9+Math.sign(dx)*Math.max(0,Math.abs(dx)-.22)*w*.75));
  const yy=Math.max(12,Math.min(h-12,Math.min(h*.58,Math.max(h*.4,y))+dy*unit*3.25+Math.sign(dy)*Math.max(0,Math.abs(dy)-.25)*h*.22));
  if(!cursor)cursor={x:xx,y:yy};
  cursor.x+=(xx-cursor.x)*.48;cursor.y+=(yy-cursor.y)*.48;
  const canAim=kind==='point'||kind==='pinch';
  if(canAim)scene.comb(cursor.x,cursor.y);
  $('reticle').hidden=!canAim;$('reticle').style.left=cursor.x+'px';$('reticle').style.top=cursor.y+'px';
  const extra=canAim?document.elementFromPoint(cursor.x,cursor.y)?.closest('#foldedPlane,#wishOrnament,#iceWish,#magic,.locket,#homeKeepsakes button,#workShelf button,#homePack'):null;
  travel.clearAim();if(extra){travel.aimed=extra;extra.classList.add('hand-aim')}
  const parcel=canAim&&!extra?room.hit(cursor.x,cursor.y):null;
  if(!canAim)room.clearAim();
  nearest=canAim&&parcel===null?scene.aim(cursor.x,cursor.y):scene.aim(-9999,-9999);
  $('handStatus').textContent=({open:'张掌 · 星河',fist:'握拳 · 圣诞树',point:extra?'已瞄准 · 捏合打开':post.allowed()?'捏合三次 · 召唤流星雨':parcel!==null?'已瞄准物件 · 捏合触发':nearest===null?'移动指尖瞄准':'已瞄准照片 · 捏合放大',pinch:'捏合指尖'})[kind];
}
function doGesture(kind){
  if(concert.phase!=='live'||$('albumDlg').open||$('guideDlg').open)return;
  if($('workScene').open||$('craftBag').open||$('makerBook').open){if(kind==='fist'){if($('craftBag').open)$('craftBag').close();else if($('makerBook').open)$('makerBook').close();else travel.walk.doors.bench.close()}return}
  if($('townBook').open){if(kind==='fist')$('townBook').close();return}
  if($('recordsDlg').open||$('resetDlg').open)return;
  if($('magicBook').open){if(kind==='fist')$('magicBook').close();else if(kind==='pinch'){const next=magic.saved.stamps.findIndex(x=>!x);magic.play(next<0?3:next)}return}
  if(magic.active){magic.gesture(kind);return}
  if($('treasureDlg').open){if(kind==='fist')$('treasureDlg').close();else if(kind==='pinch')gifts.activate();return}
  if($('roomGuide').open){if(kind==='fist')$('roomGuide').close();return}
  if(travel.gesture(kind))return;
  if(kind==='fist'){if($('viewer').open)$('viewer').close();mode('tree');return}
  if($('viewer').open)return;
  if(kind==='open')mode('galaxy');
  if(kind==='pinch'){
    if(travel.aimed)travel.aimed.click();
    else if(room.aimed!==null)room.pick();
    else if(nearest!==null)openPhoto(nearest);
    else if(post.allowed()&&cursor)post.send(cursor.x,cursor.y);
    else notify('把指尖光圈移到客厅物件或照片上，再捏合。');
  }
}
function openPhoto(i){
  if(!gallery()[i])return;
  sound.cue('paper');
  current=i;renderBigPhoto();
  if(!$('viewer').open)$('viewer').showModal();
  scene.paused=true;$('reticle').hidden=true;
}
function renderBigPhoto(){
  const photos=gallery();if(!photos.length)return;
  current%=photos.length;
  $('bigPhoto').src=photos[current].url;
  $('bigPhoto').alt=photos[current].label||'我的年度照片';
  $('sampleNote').hidden=!photos[current].sample;
  $('position').textContent=String(current+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
  $('prev').disabled=$('next').disabled=photos.length<2;
}
function shiftPhoto(delta){const photos=gallery();if(!photos.length)return;current=(current+delta+photos.length)%photos.length;renderBigPhoto();sound.cue('paper')}
function refresh(){
  const items=gallery(),isDemo=!photos.length&&samples.length>0;
  scene.setPhotos(items);
  const home=travel.walk.doors.lodge;
  if(home.active&&!home.site&&!home.intro&&!home.airTour){
    if(home.playing)home.playing=null;
    home.spotlight=null;home.refreshGoods()
  }
  $('count').textContent=isDemo?'样片':String(photos.length).padStart(2,'0');
  $('sceneTip').textContent='拖动旋转 · 点击照片放大';
  $('albumTitle').textContent=isDemo?'星光列车的旅行照':'我的照片夹';
  $('albumNote').textContent=isDemo?'导入第一张照片后，树上的六张样片会自动收起。':photos.length?(photos.length>18?'树上展示前 18 张，在这里可以浏览全部 '+photos.length+' 张照片。':'共 '+photos.length+' 张照片。点选一张即可放大。'):'选择你的 2026 照片，它们会挂到树上。';
  $('albumImport').textContent=isDemo?'换成我的照片':'添加照片';
  if($('viewer').open)renderBigPhoto();
  $('grid').replaceChildren();
  items.forEach((p,i)=>{
    const btn=document.createElement('button');btn.setAttribute('aria-label','查看第 '+(i+1)+' 张照片');
    const img=document.createElement('img');img.src=p.url;img.alt='';img.loading='lazy';
    btn.append(img);btn.onclick=()=>{$('albumDlg').close();openPhoto(i)};$('grid').append(btn);
  });
}
function openDb(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('winter-archive-2026',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'key'});
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
function records(){
  return new Promise((resolve,reject)=>{
    const req=db.transaction('photos').objectStore('photos').getAll();
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
function persist(record){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('photos','readwrite');tx.objectStore('photos').put(record);
    tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error);
  });
}
async function prepare(file){
  const url=URL.createObjectURL(file),img=new Image();
  try{
    img.src=url;await img.decode();
    const scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
    const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(img.naturalWidth*scale));cv.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=cv.getContext('2d');ctx.fillStyle='#f4ebdc';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);
    return await new Promise((resolve,reject)=>cv.toBlob(b=>b?resolve(b):reject(Error('图片无法读取')),'image/jpeg',.9));
  }finally{URL.revokeObjectURL(url)}
}
async function importFiles(files){
  await ready;
  if(uploading||!files.length)return;
  uploading=true;$('import').disabled=$('albumImport').disabled=true;
  let added=0,skipped=0,unreadable=0,temporary=0;
  try{
    for(const file of files){
      const key=[file.name,file.size,file.lastModified].join('|');
      if(photos.some(p=>p.key===key)){skipped++;continue}
      try{
        const blob=await prepare(file),record={key,blob,added:Date.now(),order:photos.length};
        try{if(!db)throw Error();await persist(record)}catch{temporary++}
        photos.push({key,url:URL.createObjectURL(blob)});added++;
      }catch{unreadable++}
    }
    refresh();
    notify([added?'已挂上 '+added+' 张照片':'',skipped?'已跳过 '+skipped+' 张重复照片':'',unreadable?unreadable+' 张图片无法读取，可换成 JPG 或 PNG':'',temporary?temporary+' 张仅在本次打开期间可见':''].filter(Boolean).join('。'));
  }finally{uploading=false;$('import').disabled=$('albumImport').disabled=false;$('files').value=''}
}
async function loadPhotos(){
  try{
    const resp=await fetch('./album.json',{cache:'no-store'});
    if(resp.ok){const list=await resp.json();for(const path of list)photos.push({key:path,url:path})}
  }catch{/* The browser album also works when hosted as a static site. */}
  try{
    db=await openDb();const saved=await records();
    saved.sort((a,b)=>a.added-b.added||a.order-b.order);
    for(const p of saved)photos.push({key:p.key,url:URL.createObjectURL(p.blob)});
  }catch{notify('浏览器未开放本地存储，添加的照片仅在本次打开期间可见。')}
  if(!photos.length)await albumReady;
  refresh();
}
const ready=loadPhotos();
$('tree').onclick=()=>mode('tree');$('galaxy').onclick=()=>mode('galaxy');
$('camera').onclick=()=>hands.active||hands.starting?hands.stop():hands.start();
for(const id of ['import','albumImport','replaceSamples'])$(id).onclick=()=>$('files').click();
$('files').onchange=async()=>{
  const before=photos.length;
  await importFiles([...$('files').files]);
  if(photos.length>before){
    if($('viewer').open)$('viewer').close();
    if($('albumDlg').open)$('albumDlg').close();
    if(scene.target)mode('tree');
  }
};
$('help').onclick=()=>$('guideDlg').showModal();$('album').onclick=()=>$('albumDlg').showModal();
for(const dlg of document.querySelectorAll('dialog')){
  dlg.querySelector('.dismiss')?.addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{
    if(e.target!==dlg)return;
    const r=dlg.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
  });
}
$('viewer').addEventListener('close',()=>{scene.paused=false;sound.cue('paper')});
$('treasureDlg').addEventListener('close',()=>sound.hush());
$('closeView').onclick=()=>$('viewer').close();$('prev').onclick=()=>shiftPhoto(-1);$('next').onclick=()=>shiftPhoto(1);
document.addEventListener('keydown',e=>{
  if($('viewer').open && ['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();shiftPhoto(e.key==='ArrowLeft'?-1:1)}
});
$('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{notify('当前浏览器未开放全屏显示。')}
};
document.addEventListener('fullscreenchange',()=>{
  const label=document.fullscreenElement?'退出全屏':'进入全屏';$('fullscreen').setAttribute('aria-label',label);$('fullscreen').title=label;
});
window.addEventListener('pagehide',()=>hands.stop());
$('resetPlay').onclick=()=>{$('resetPhotos').checked=false;$('resetStatus').textContent='';$('resetDlg').showModal()};
$('cancelReset').onclick=()=>$('resetDlg').close();
$('confirmReset').onclick=async()=>{
  if(uploading){$('resetStatus').textContent='照片正在导入，请稍后再重置。';return}
  const b=$('confirmReset');b.disabled=true;
  try{
    if($('resetPhotos').checked){
      await ready;
      if(db)await new Promise((resolve,reject)=>{
        const tx=db.transaction('photos','readwrite');tx.objectStore('photos').clear();tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error);
      });
    }
    for(const key of ['frostbell-star-route','north-pass-26','north-review-2a','frostbell-air-mail','galaxy-home-discoveries-v1','galaxy-2026-opened','galaxy-2026-letter','winter-post-displays-v1','winter-post-fieldnotes-v1','frostbell-stars-v1','frostbell-letters-v1','frostbell-makers-v1','frostbell-secrets-v1','winter-fir-bloomed-v1','winter-record-shelf-v1','north-magic-2026-v1','frostbell-school-awards','frostbell-pals','small-books-han','small-books-eng','small-books-riddle'])localStorage.removeItem(key);
    for(const site of townStops)if(site.arcade)localStorage.removeItem('frostbell-round-v1-'+site.kind);
    hands.stop();sound.hush();sound.wind(false);location.reload();
  }catch{$('resetStatus').textContent='浏览器未能清除本地存档，可以再试一次。';b.disabled=false}
};
// Give controls a small mechanical sound. Props with their own score bypass this click.
document.addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b||b.disabled||!concert.effectsOn||b.id==='effects')return;
  if(b.closest('#magicBook,#spellTargets,#roomHits,#yardHits,#giftField,#treasureObject,#talkAnswers,.ornament')||['tree','galaxy','prev','next','closeView','ignite','replay','giftAction','pilotLand','pilotView','foldedPlane','paperTrip','yardFly','trainWhistle','pilotPause','wishOrnament','flightListen','talkListen','giftListen','roomRead'].includes(b.id))return;
  if(concert.ctx)sound.cue(b.closest('#displayList,#roomIndex,#giftGrid')||b.id==='album'||b.id==='roomBook'?'paper':'tap');
},true);
