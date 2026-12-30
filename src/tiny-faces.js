// Hand drawn emblems shared by the street, game menus and challenge cards.
export const cast=[
 ['松果','Pip','deer','#ce8348','#a7292b','梅花深处等你落子。','雪地接球'],
 ['奥利','Ollie','owl','#826243','#245979','城堡里藏着一步好棋。','跟我拍手'],
 ['小调','Melody','cat','#8791b3','#844988','你也来弹一首吧！','听音找铃'],
 ['圆圆','Dot','panda','#fff3dd','#19766d','来把小镇拼完整吧。','猜猜哪一杯'],
 ['团团','Moon','rabbit','#fff3e3','#ab2c42','哪盏灯里藏着答案？','点亮花灯'],
 ['栗子','Maple','fox','#ed7331','#2c6950','收集一枚冬日小印。','雪夜记忆'],
 ['阿星','Nova','penguin','#324465','#2a6299','拨拨算珠，试着数一数。','连出星座'],
 ['可可','Coco','bear','#b86939','#af2a2a','今天也有一封新来信。','寄出礼物']
];
let count=0;
export function portrait(i){
 const [,,k,fur,coat]=cast[i],id='fur'+(++count),panda=k==='panda',beak=k==='owl'||k==='penguin',slim=k==='fox'||k==='cat';
 const pair=fn=>[-1,1].map(d=>'<g transform="scale('+d+' 1)">'+fn(d)+'</g>').join('');
 const round=(x,y,w,h,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+f+'"/>';
 const path=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>';
 const cream='#fff1d5',eye='#2a1a2b',body='url(#'+id+')';
 const ears=pair(()=>{
   if(k==='rabbit')return '<g transform="rotate(15 20 47)">'+round(20,30,12,28,body)+round(20,28,6.6,19,'#f8a799')+'</g>';
   if(k==='penguin')return '';
   if(slim||k==='owl')return path('M12 39 Q43 2 41 24 L42 61Z',body)+path('M21 37L36 22L36 48Z','#e99079');
   if(k==='deer')return '<path d="M19 39Q18 29 27 23L31 9M26 23L41 17" stroke="#714027" stroke-width="7" stroke-linecap="round" fill="none"/><g transform="rotate(36 36 45)">'+round(36,45,16,10,fur)+round(37,46,10,5,'#f4a278')+'</g>';
   return round(32,39,15,16,panda?eye:body)+round(32,39,9,10,panda?'#594347':'#f19473')
 });
 return '<svg class="teddy" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="'+id+'" cx="43%" cy="25%" r="80%"><stop stop-color="'+fur+'"/><stop offset=".61" stop-color="'+fur+'"/><stop offset="1" stop-color="'+(panda||i===4?'#ecb291':'#582837')+'"/></radialGradient></defs><g transform="translate(60 0)">'+
 round(0,113,46,5,'#25132638')+round(0,93,31,23,coat)+path('M-29 88 Q-17 94 25 84L22 101Q-9 108 -24 99Z','#560b293d')+
 ears+round(0,64,44,34,body)+
 (beak||k==='fox'?pair(()=>round(15,67,21,24,cream)):'')+
 (panda?pair(()=>round(18,65,13,14,eye)):'')+
 (k==='cat'?pair(()=>'<path d="M32 71L51 69M32 76L50 79" stroke="#473244" stroke-width="1.6" stroke-linecap="round"/>'):'')+
 (beak?'':round(0,78,17,13,cream))+pair(()=>round(27,76,7,3.6,'#ed8878')+round(17,64,6.1,8.2,panda?'#100b13':eye)+round(15,61,2.5,2.7,'white')+round(19,67,1,1,'#fff9cb'))+
 (beak?path('M-8 74 Q0 68 8 74L0 82Z','#ed912b'):'<path d="M-7 79 Q-4 84 0 78Q4 84 7 79" stroke="#663637" fill="none" stroke-width="1.7" stroke-linecap="round"/>'+round(0,74,k==='deer'?6.8:4.5,k==='deer'?5.8:3.5,k==='deer'?'#ac1222':eye)+round(-1,73,1.6,.9,'#ffc9a4'))+
 (k==='penguin'||k==='bear'||k==='fox'?path('M-32 42Q-26 1 15 18L32 36L20 31L26 43Z',coat)+round(32,36,9,9,cream)+path('M-34 38Q0 26 29 39Q35 48 25 48Q0 40 -33 49Q-41 45 -34 38',cream):'')+
 path('M-29 89 Q0 98 29 89 L24 101 Q-4 108 -25 100Z',coat)+round(0,100,5,6,'#f3b243')+round(0,98,2,1,'#fff1bb')+pair(()=>round(30,103,12,10,panda?eye:body)+round(29,99,7,2,'#ffffff2a'))+'</g></svg>'
}
export function lamps(){
 let garland='<path d="M0 0 Q110 91 220 0Q330 91 440 0" fill="none" stroke="#977141" stroke-width="3"/>';
 for(let j=0;j<16;j++){
  const x=13+(j%8)*27.6,y=x/220,len=j%4===1?15:6,f=['#ffaf3b','#ef5845','#ffa320','#50bea0'][j%4];
  garland+='<g transform="translate('+(x+220*(j>>3))+' '+182*y*(1-y)+')"><path stroke="#c5995c" stroke-width="2" d="M0 0V'+len+'"/><circle cy="'+(len+6)+'" fill="'+f+'" r="7"/><circle cx="-1" cy="'+(len+4)+'" fill="#fff4b9" r="3"/></g>'
 }
 return '<svg class="garlandLine" viewBox="0 0 440 80" aria-hidden="true">'+garland+'</svg>'
}
export function partner(i,host=i){
 return '<div class="palCard"><div>'+portrait(i)+'</div><span><b>'+cast[i][0]+'　<small>'+cast[i][1]+'</small></b>'+((i===host)?cast[i][5]:host<2?'我坐对面。轮到你啦！':'我陪你一起玩！')+'</span></div>'
}
