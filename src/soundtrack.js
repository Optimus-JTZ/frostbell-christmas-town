import {pocket} from './pocket-stage.js';
const tracks={
  carol:{zh:'壁炉边的铃儿响叮当',en:'Jingle Bells',url:'./jingle-bells.mp3',start:56,end:120},
  first:{zh:'第一夜的星光',en:'First Starlight',url:'./score.mp3'},
  nocturne:{zh:'银河夜曲',en:'Milky Way Nocturne',url:'./nocturne.mp3'},
  aurora:{zh:'极光下的第一封信',en:'A Letter in the Northern Lights',url:'./aurora.mp3'},
  carousel:{zh:'玻璃雪花圆舞曲',en:'Snow Globe Waltz',url:'./carousel.mp3'},
  sleeper:{zh:'云朵卧铺车',en:'The Cloud Sleeper',url:'./sleeper.mp3'},
  courier:{zh:'飞越钟楼的信',en:'Clocktower Air Mail',url:'./courier.mp3'}
};
const places={
  home:['暖屋客厅','Cottage','carol'],yard:['霜铃圣诞镇','Frostbell','first'],
  flight:['纸飞机','Air mail','first'],galaxy:['银河','Galaxy','nocturne'],vault:['星光宝库','Treasury','nocturne']
};
const libraryKey='winter-record-shelf-v1',film='./time-overture.mp3',foley='./film-foley.mp3';
function read(key){try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}}
function silence(part,at,fade=.045){
  if(!part)return;
  const g=part.fade.gain;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(at);else{const current=g.value;g.cancelScheduledValues(at);g.setValueAtTime(current,at)}g.linearRampToValueAtTime(0,at+fade);
  try{part.node.stop(at+fade+.01)}catch{}
}
export class Overture{
  constructor(change,report){
    this.change=change;this.report=report;this.phase='idle';this.token=0;this.trackToken=0;
    this.scene='home';this.choices=read(libraryKey);this.mixtapes={};this.clips=new Map();
    const p=read('winter-audio-prefs');this.muted=p.music===false;this.effectsOn=p.effects!==false;
  }
  setPhase(v){this.phase=v;this.change(v);this.showSelection?.()}
  unlock(){
    if(!this.ctx){
      this.ctx=new AudioContext();this.gain=this.ctx.createGain();this.effectsGain=this.ctx.createGain();
      this.gain.gain.value=this.muted?0:1;this.effectsGain.gain.value=this.effectsOn?1:0;
      this.gain.connect(this.ctx.destination);this.effectsGain.connect(this.ctx.destination);
      this.meter=this.ctx.createAnalyser();this.meter.fftSize=256;this.gain.connect(this.meter);
    }
    return this.ctx.state==='suspended'?this.ctx.resume():Promise.resolve();
  }
  readAudio(bytes){
    // Decode the tablet library at its playback bandwidth without allocating
    // a whole second, full-rate copy in the live audio graph.
    if(pocket&&typeof OfflineAudioContext==='function'){
      try{
        this.reader??=new OfflineAudioContext(2,1,24000);
        return this.reader.decodeAudioData(bytes)
      }catch{}
    }
    return this.ctx.decodeAudioData(bytes)
  }
  decode(url){
    if(!this.clips.has(url))this.clips.set(url,fetch(url).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()})
      .then(b=>this.readAudio(b)).catch(e=>{this.clips.delete(url);throw e}));
    return this.clips.get(url);
  }
  play(buffer,bus,at,offset=0,loopEnd=0,fade=0){
    const node=this.ctx.createBufferSource(),gain=this.ctx.createGain();
    gain.gain.setValueAtTime(fade?0:1,at);
    if(fade)gain.gain.linearRampToValueAtTime(1,at+fade);
    node.buffer=buffer;node.connect(gain).connect(bus);
    if(loopEnd){node.loop=true;node.loopStart=offset;node.loopEnd=loopEnd}
    node.onended=()=>{node.disconnect();gain.disconnect()};node.start(at,offset);
    return {node,fade:gain};
  }
  async start(direct=false){
    const token=++this.token;++this.trackToken;this.want=null;this.cutAt=null;
    if(this.ctx){for(const part of [this.disc,this.film,this.foley])silence(part,this.ctx.currentTime)}
    this.disc=this.film=this.foley=null;this.playingId=null;this.setPhase('loading');
    try{
      await this.unlock();
      if(direct){
        if(token!==this.token)return;
        this.origin=this.now();this.setPhase('playing');return
      }
      const [score,effects]=await Promise.allSettled([this.decode(film),this.decode(foley)]);
      if(token!==this.token)return;
      const at=this.ctx.currentTime+.065;this.origin=at;
      if(score.status==='fulfilled')this.film=this.play(score.value,this.gain,at);
      if(effects.status==='fulfilled')this.foley=this.play(effects.value,this.effectsGain,at);
      if(!this.film||!this.foley)this.report('部分开场音轨载入失败，可用重播重新载入。');
      if(!pocket)this.decode(tracks[this.selected('home')].url).catch(()=>{});
    }catch{if(token!==this.token)return;this.origin=this.ctx?.currentTime??performance.now()/1000;this.report('浏览器未能播放开场声音。')}
    this.setPhase('playing');
  }
  now(){return this.ctx?.currentTime??performance.now()/1000}
  time(){
    if(this.phase==='idle'||this.phase==='loading')return -1;
    const t=this.now()-this.origin;if(this.phase==='playing'&&t>=56)this.live(false);
    return Math.max(0,t);
  }
  live(skipped){
    if(this.phase!=='playing')return;
    this.cutAt=skipped?Math.max(0,this.now()-this.origin):56;
    if(skipped){if(this.ctx){silence(this.film,this.ctx.currentTime);silence(this.foley,this.ctx.currentTime)}this.origin=this.now()-56}
    this.film=this.foley=null;
    if(pocket){this.clips.delete(film);this.clips.delete(foley)}
    this.setPhase('live');
    if(pocket)requestAnimationFrame(()=>this.spin());else this.spin();
  }
  skip(){this.live(true)}
  mode(scene){
    const id=this.choices[scene];
    return id==='auto'||id==='shuffle'||Object.hasOwn(tracks,id)?id:scene==='yard'?'shuffle':'auto'
  }
  selected(scene){
    const id=this.mode(scene);
    if(id!=='shuffle')return id==='auto'?places[scene][2]:id;
    if(!this.mixtapes[scene])this.advance(scene,scene==='yard'?'nocturne':places[scene][2]);
    return this.mixtapes[scene].id
  }
  advance(scene,first){
    const mix=this.mixtapes[scene]??={bag:[],id:null};
    if(!mix.bag.length){
      mix.bag=Object.keys(tracks);
      for(let i=mix.bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[mix.bag[i],mix.bag[j]]=[mix.bag[j],mix.bag[i]]}
      if(mix.bag[0]===mix.id)mix.bag.reverse()
    }
    mix.id=mix.bag.splice(first?mix.bag.indexOf(first):0,1)[0]
  }
  next(scene=this.scene){
    this.selected(scene);this.advance(scene);
    if(this.mixtapes[scene].id===this.playingId)this.advance(scene);
    this.choose(scene,'shuffle')
  }
  setScene(scene){
    if(!Object.hasOwn(places,scene)||this.scene===scene)return;
    this.scene=scene;this.showSelection?.();if(this.phase==='live')this.spin();
  }
  choose(scene,id){
    if(id==='auto'||id==='shuffle'||Object.hasOwn(tracks,id))this.choices[scene]=id;
    try{localStorage.setItem(libraryKey,JSON.stringify(this.choices))}catch{}
    this.showSelection?.();if(this.phase==='live'&&scene===this.scene)this.spin();
  }
  async spin(){
    if(!this.ctx||this.phase!=='live')return;
    const id=this.selected(this.scene),shuffle=this.mode(this.scene)==='shuffle',key=id+shuffle;if(this.want===key)return;
    const token=++this.trackToken;this.want=key;
    try{
      const entry=tracks[id];
      for(const key of this.clips.keys())if(key!==entry.url)this.clips.delete(key);
      const buffer=await this.decode(entry.url);
      if(token!==this.trackToken||this.phase!=='live')return;
      const at=this.ctx.currentTime+.035;
      silence(this.disc,at,.95);this.disc=this.play(buffer,this.gain,at,entry.start||0,shuffle?0:entry.end||buffer.duration,.95);
      if(shuffle)this.disc.node.addEventListener('ended',()=>{
        if(token===this.trackToken&&this.phase==='live'&&this.mode(this.scene)==='shuffle')this.next()
      },{once:true});
      this.playingId=id;this.showSelection?.();
    }catch{if(token===this.trackToken){this.want=null;this.report('唱片未能载入，请再选一次。')}}
  }
  mixMusic(){if(this.gain)this.gain.gain.setTargetAtTime(this.muted?0:this.narrating?.085:this.playingKeys?.075:this.accent?.205:1,this.ctx.currentTime,this.narrating||this.accent?.043:.33)}
  accentFor(ms){
    if(!this.effectsOn||this.phase==='playing')return;
    const end=performance.now()+ms;
    if(this.accent&&this.holdTo>=end)return;
    this.holdTo=end;if(!this.accent){this.accent=true;this.mixMusic()}
    clearTimeout(this.accentEnd);this.accentEnd=setTimeout(()=>{this.accent=false;this.mixMusic()},ms)
  }
  saveAudio(){try{localStorage.setItem('winter-audio-prefs',JSON.stringify({music:!this.muted,effects:this.effectsOn}))}catch{}}
  toggleMusic(){this.muted=!this.muted;this.mixMusic();this.saveAudio();if(!this.muted)this.ctx?.resume().catch(()=>{});this.showSelection?.();return !this.muted}
  toggleEffects(){this.effectsOn=!this.effectsOn;if(this.effectsGain)this.effectsGain.gain.setTargetAtTime(this.effectsOn?1:0,this.ctx.currentTime,.012);this.saveAudio();return this.effectsOn}
}
export function recordCabinet(music){
  const $=id=>document.getElementById(id),dlg=$('recordsDlg'),place=$('recordPlace'),list=$('recordList');
  for(const [id,[name,en]] of Object.entries(places)){const opt=new Option(name+' · '+en,id);place.add(opt)}
  const next=document.createElement('button');next.id='nextRecord';next.textContent='随机下一首  ♫';next.onclick=()=>music.next(place.value);$('recordNow').after(next);
  const buttons=Object.entries({shuffle:{zh:'随机漫游',en:'Shuffle · 7 tracks'},auto:{zh:'随场景自动播放',en:'Scene score'},...tracks}).map(([id,track])=>{
    const b=document.createElement('button');b.type='button';b.dataset.record=id;
    const label=document.createElement('strong'),en=document.createElement('small');
    label.textContent=track.zh;en.textContent=track.en;b.append(label,en);b.onclick=()=>music.choose(place.value,id);list.append(b);return b;
  });
  const draw=()=>{
    const chosen=music.mode(place.value);next.hidden=music.phase!=='live'||place.value!==music.scene;
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.record===chosen));
    const label=music.phase==='playing'||music.phase==='loading'?'开场专曲 · 时光序曲':music.phase==='idle'?'开场将播放《时光序曲》':places[music.scene][0]+' · '+tracks[music.playingId||music.selected(music.scene)].zh;
    $('recordNow').textContent=label+(music.muted?'　／　音乐已关':'');
    $('recordDefault').textContent=chosen==='shuffle'?'七首循环随机播放，每首听完再换下一首。':'此处的默认唱片是《'+tracks[places[place.value][2]].zh+'》。';
  };
  place.value=music.scene;music.showSelection=draw;place.onchange=draw;
  for(const b of document.querySelectorAll('[data-record-cabinet]'))b.onclick=()=>{place.value=music.scene;draw();dlg.showModal()};
  draw();
}
