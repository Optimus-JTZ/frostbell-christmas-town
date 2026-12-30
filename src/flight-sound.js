import {ToyOrchestra} from './room-sound.js';
import {voiceCues} from './voice-cues.js';

export class FlightSound extends ToyOrchestra{
  constructor(concert){super(concert);this.serial=0}
  cue(id,side=0,variant=0){
    if(!this.music.effectsOn||!this.music.ctx)return;
    const note=(n,d=0,len=.38,type='wood',v=.060)=>this.voice(n,d,len,type,side,v);
    this.tapping=id==='tap';if(!this.tapping)this.music.accentFor(830);
    switch(id){
      case 'launch':case 'window':this.breath(.67,.19,side,4400);note(67,.04,.45,'string');note(79,.22,.65,'glass');break;
      case 'land':this.breath(.31,.15,side,2100);note(72);note(67,.13,.55,'wood');break;
      case 'mail':case 'hang':this.breath(.28,.17,side,4200);note(58,.06,.12);note(83,.25,.72,'glass');break;
      case 'pond':this.breath(.62,.15,side,5100);[79,83,86].forEach((n,i)=>note(n,.17*i,.48,'glass',.045));break;
      case 'lamps':(variant?[88,86,83,81,79,76,74]:[74,76,79,81,83,86,88]).forEach((n,i)=>note(n,i*.36,.62,'bell',.050));break;
      case 'bells':for(let i=0;i<(variant?3:2);i++){note(i%2?62:67,i*.54,1.5,'bell',.11);note(i%2?50:55,i*.54,1.25,'bell',.055)}break;
      case 'mill':for(let j=0;j<8;j++){const gap=variant?.18:.33;note(j%2?54:49,j*gap,.11,'wood',.065)}this.breath(.9,.081,side,1380);break;
      case 'bakery':this.breath(.44,.11,side,2150);note(52,.02,.13);[79,83,86].forEach((p,j)=>note(p,.36+j*.12,.55,'glass',.039));break;
      case 'stars':[74,81,86,90,93].forEach((n,i)=>note(n,i*.23,.95,'glass',.048));break;
      case 'place':note(64,0,.15);note(79,.10,.50,'glass');break;
      case 'turn':this.breath(.29,.075,side,2300);break;
      case 'view':note(76,0,.10);note(81,.065,.18,'glass',.037);break;
      case 'paper':this.breath(.18,.10,side,4100);break;
      default:note(78,0,.13,'wood',.038);
    }
    this.tapping=false;
  }
  wind(on,speed=1,turn=0){
    const a=this.music.ctx;if(!a)return;
    if(!on||!this.music.effectsOn){
      if(this.windNodes){const {source,gain,pan,filter}=this.windNodes;gain.gain.setTargetAtTime(0,a.currentTime,.06);source.stop(a.currentTime+.34);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();pan.disconnect()};this.windNodes=null}
      return;
    }
    if(!this.windNodes){
      const size=a.sampleRate*2,buffer=a.createBuffer(1,size,a.sampleRate),data=buffer.getChannelData(0);
      let brown=0;for(let i=0;i<size;i++){brown=(brown+(Math.random()-.5)*.24)/1.035;data[i]=brown}
      const source=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain(),pan=a.createStereoPanner();
      source.buffer=buffer;source.loop=true;filter.type='bandpass';filter.Q.value=.6;gain.gain.value=0;
      source.connect(filter).connect(gain).connect(pan).connect(this.music.effectsGain);source.start();this.windNodes={source,filter,gain,pan};
    }
    const {filter,gain,pan}=this.windNodes;
    gain.gain.setTargetAtTime(.048+.065*speed,a.currentTime,.25);
    filter.frequency.setTargetAtTime(600+540*speed+270*Math.abs(turn),a.currentTime,.27);pan.pan.setTargetAtTime(turn*.64,a.currentTime,.2);
  }
  gift(i){
    const phrases=[
      ['glass',95,.28,6200],['wood',53,.57,790],['wood',80,.22,5400],['glass',87,.27,3200],
      ['bell',62,.58,1200],['wood',69,.13,3900],['string',43,.88,640],['glass',96,.40,5700],
      ['bell',66,.40,2200],['wood',59,.19,1500],['bell',87,.36,4600],['wood',57,.31,3700],['glass',92,.65,4200]
    ];
    const [kind,n,air,filter]=phrases[i];this.breath(air,.086,(i%3-1)*.41,filter);this.voice(n,.03,air,kind,0,.055);
  }
  talk(...lines){
    this.hush();
    if(lines.length>1){
      const captions=this.captions??=document.createElement('div');
      captions.id='friendLines';captions.lang='en';captions.setAttribute('role','status');
      captions.replaceChildren(...lines.map(t=>{const b=document.createElement('span');b.textContent=t;return b}));
      const lodge=document.getElementById('lodge');
      (lodge?.open?lodge:document.getElementById('townHUD')).append(captions);
      this.hideAfter=setTimeout(()=>captions.remove(),6900)
    }
    return this.playLines(lines)
  }
  hush(){
    this.serial++;clearTimeout(this.hideAfter);this.captions?.remove();
    this.stopClip?.();
    const node=this.talking;this.talking=null;
    if(node){try{node.stop()}catch{}}
    this.music.narrating=false;this.music.mixMusic();
  }
  speak(...keys){this.hush();return this.playLines(keys)}
  async playLines(keys){
    const token=this.serial,clock=this.music;
    if(!clock.effectsOn||document.hidden)return false;
    const clips=keys.map(k=>voiceCues[k]).filter(Boolean);
    if(!clips.length)return false;
    // The bank contains independent MP3 streams. Decode only one sentence, never the full book.
    const current=()=>token===this.serial&&clock.effectsOn&&!document.hidden;
    const finish=()=>{if(token===this.serial){this.talking=null;clock.narrating=false;clock.mixMusic()}return false};
    try{
      await clock.unlock();if(!current())return false;
      if(!this.book)this.book=fetch('./voicebook.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).catch(e=>{this.book=null;throw e});
      const bank=await this.book;if(!current())return finish();
      const play=async i=>{
        if(i===clips.length||!current())return finish();
        const [at,n]=clips[i],bytes=bank.slice(at,at+n);
        if(!clock.ctx){
          const url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})),player=this.player??=new Audio();
          const clear=this.stopClip=()=>{player.onended=player.onerror=null;player.pause();player.removeAttribute('src');URL.revokeObjectURL(url);this.stopClip=null};
          player.onended=()=>{clear();if(current())play(i+1).catch(finish);else finish()};
          player.onerror=()=>{clear();finish()};player.src=url;clock.narrating=true;clock.mixMusic();
          try{await player.play();return true}catch{if(this.stopClip===clear)clear();return finish()}
        }
        const buf=await clock.readAudio(bytes);
        if(!current())return finish();
        const node=clock.ctx.createBufferSource();
        node.buffer=buf;node.connect(clock.effectsGain);this.talking=node;
        clock.narrating=true;clock.mixMusic();
        node.onended=()=>{node.disconnect();if(token===this.serial){this.talking=null;play(i+1).catch(finish)}};
        node.start(clock.ctx.currentTime+.04);
        return true
      };
      return await play(0)
    }catch{return finish()}
  }
}
