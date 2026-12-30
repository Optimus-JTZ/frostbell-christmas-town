const frequency=n=>440*2**((n-69)/12);
const colors={
  glass:[[1,1],[2.75,.13],[4.18,.12],[6.8,.04]],
  wood:[[1,1],[2.98,.18],[5.1,.07]],
  string:[[1,1],[2,.34],[3,.15],[4,.055]],
  bell:[[1,1],[2,.40],[2.47,.17],[4.03,.08]]
};
export class ToyOrchestra{
  constructor(concert){this.music=concert}
  voice(note,when,decay,kind,pan,level=.083){
    const ctx=this.music.ctx,master=this.music.effectsGain;if(!ctx||!master||!this.music.effectsOn)return;
    if(level>=.046&&!this.tapping)this.music.accentFor((when+decay*.86+.36)*1000);
    const mix=ctx.createGain(),stereo=ctx.createStereoPanner(),start=ctx.currentTime+when;
    stereo.pan.value=Math.max(-.88,Math.min(.88,pan));mix.connect(stereo);stereo.connect(master);
    const rise=kind==='string'?.038:.007;
    mix.gain.setValueAtTime(.0001,start);mix.gain.exponentialRampToValueAtTime(level,start+rise);
    mix.gain.exponentialRampToValueAtTime(.00012,start+rise+decay);
    const voices=colors[kind];
    voices.forEach(([partial,weight],i)=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain();gain.gain.value=weight;
      osc.frequency.value=frequency(note)*partial;osc.detune.value=kind==='string'?i*.9:0;
      osc.connect(gain).connect(mix);osc.start(start);osc.stop(start+rise+decay+.025);
      osc.onended=()=>{osc.disconnect();gain.disconnect();if(i===voices.length-1){mix.disconnect();stereo.disconnect()}};
    });
  }
  breath(duration,volume,pan,cutoff){
    const ctx=this.music.ctx;if(!ctx||!this.music.effectsOn)return;
    const n=Math.round(ctx.sampleRate*duration),buf=ctx.createBuffer(1,n,ctx.sampleRate),raw=buf.getChannelData(0);
    for(let i=0;i<n;i++){const p=i/n;raw[i]=(Math.random()-.5)*Math.sin(Math.min(1,p*12)*Math.PI/2)*Math.exp(-p*4)*volume}
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),stereo=ctx.createStereoPanner();
    src.buffer=buf;filter.type='lowpass';filter.frequency.value=cutoff;stereo.pan.value=pan*.72;
    src.connect(filter).connect(stereo).connect(this.music.effectsGain);src.start();
    src.onended=()=>{src.disconnect();filter.disconnect();stereo.disconnect()};
  }
  whistle(pan,soft=false){
    const ctx=this.music.ctx,master=this.music.effectsGain;if(!ctx||!master||!this.music.effectsOn)return;
    if(!soft)this.music.accentFor(1760);
    if(this.valve){this.valve.gain.cancelAndHoldAtTime(ctx.currentTime);this.valve.gain.linearRampToValueAtTime(0,ctx.currentTime+.032)}
    const valve=this.valve=ctx.createGain();valve.gain.value=soft?.235:1;valve.connect(master);
    setTimeout(()=>{valve.disconnect();if(this.valve===valve)this.valve=null},1800);
    const position=Math.max(-.75,Math.min(.75,pan||0));
    for(const [delay,length] of [[0,.39],[.53,.91]]){
      const t=ctx.currentTime+.012+delay,stereo=ctx.createStereoPanner(),pressure=ctx.createGain();
      stereo.pan.value=position;pressure.connect(stereo).connect(valve);
      const envelope=pressure.gain;
      envelope.setValueAtTime(0,t);envelope.linearRampToValueAtTime(.84,t+.035);
      envelope.linearRampToValueAtTime(1,t+.13);envelope.setValueAtTime(.94,t+length-.11);
      envelope.exponentialRampToValueAtTime(.001,t+length+.095);
      const horn=[[493.88,.160],[626,.109],[739.99,.075],[988,.047],[1252,.024],[1485,.016]];
      for(const [f,level] of horn){
        const o=ctx.createOscillator(),v=ctx.createGain();o.type='sine';v.gain.value=level;
        o.frequency.setValueAtTime(f*.81,t);o.frequency.exponentialRampToValueAtTime(f*1.009,t+.092);
        o.frequency.linearRampToValueAtTime(f,t+length-.12);o.frequency.exponentialRampToValueAtTime(f*.83,t+length+.085);
        o.connect(v).connect(pressure);o.start(t);o.stop(t+length+.11);o.onended=()=>{o.disconnect();v.disconnect()};
      }
      const n=Math.ceil((length+.15)*ctx.sampleRate),air=ctx.createBuffer(1,n,ctx.sampleRate),a=air.getChannelData(0);
      for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(.083+.11*Math.exp(-i/(ctx.sampleRate*.052)));
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=2180;filter.Q.value=.78;
      src.buffer=air;src.connect(filter).connect(pressure);src.start(t);
      src.onended=()=>{src.disconnect();filter.disconnect();pressure.disconnect();stereo.disconnect()};
    }
  }
  play(id,notes,x){
    const pan=x/836-1;
    if(id==='train'){this.whistle(pan);return}
    if(id==='horse'){
      for(let i=0;i<5;i++)this.voice(i%2?55:59,.34+i*.75,.14,'wood',pan+(i%2-.5)*.05,.050*Math.exp(-i*.34));
      return;
    }
    if(id==='gram'){
      for(const [i,beat] of [0,1,2,4,5,6].entries())this.voice(71,.02+beat*.26,i%3===2?.48:.21,'string',pan,.068);
      return;
    }
    notes=notes.map(n=>n+5);
    const wood=['blocks','soldier','cookies','house','bear','clock','post'];
    const glass=['snow','moon','bauble','cocoa','window','berries','marshmallow'];
    const kind=wood.includes(id)?'wood':glass.includes(id)?'glass':['wreath','bell','star','lanternCar','bridge'].includes(id)?'bell':'string';
    const tempos={soldier:.17,cookies:.20,clock:.31,star:.17,runner:.14,duet:.28},step=tempos[id]||.16;
    const len=kind==='wood'?.42:kind==='string'?.69:1.02;
    notes.forEach((n,i)=>this.voice(n,.018+i*step,len,kind,pan+(i%2-.5)*.085,.067));
    if(id==='cocoa')this.breath(.67,.090,pan,1150);
    if(id==='soldier'||id==='blocks')this.voice(id==='soldier'?46:51,.025,.12,'wood',pan,.098);
    if(id==='snow'||id==='runner')this.breath(.6,.085,pan,id==='snow'?4900:2500);
    if(id==='cookies'||id==='candy')this.breath(.12,.09,pan,5100);
    if(id==='clock'||id==='duet')this.voice(notes[0]-7,.91,.48,'wood',pan-.30,.055);
    if(id==='fire')this.breath(.53,.11,pan,1180);
    if(id==='letter'||id==='books')this.breath(.24,.080,pan,3900);
  }
}
