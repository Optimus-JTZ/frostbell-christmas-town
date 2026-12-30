// Original review cards. A deck is exhausted before a question can return.
// Store compact indices of used prompts, independently for each subject.
const keys=['han','math','eng'],rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)];
export const topics={
 han:['自然观察','场景识字','生活与星空','山河风光','寓言故事','人物与生活','雪与想象','朋友之间'],
 math:['分类与整理','1～6 的乘法','平均分与除法','方向与长度','7～9 的乘除法'],
 eng:['打招呼与家人','文具和颜色','动物与外形','西湖与四季','食物和数量']
};
export const courses=['语文','数学','英语'];
const decks={},store='north-review-2a';
let book={};
try{book=JSON.parse(localStorage.getItem(store))||{}}catch{}
function save(){try{localStorage.setItem(store,JSON.stringify(book))}catch{}}
export const scope=k=>book[k]?.filter?.(i=>topics[k][i])||topics[k].map((_,i)=>i);
export function choose(k,a){if(a.length){book[k]=a;save()}}
function build(k){
 const a=[],id=new Set();
 function add(t,q,answer,b,c,hint){
   if(id.has(q)||new Set([answer,b,c].map(String)).size<3)return;
   id.add(q);a.push({t,card:[q,answer,b,c,hint].map(String)})
 }
 if(k==='math'){
   const num=(t,q,z,hint)=>{
     const w=[z+1,z+2,z-1,z-2,z+3,z-3].filter(n=>n>=0&&n<=100);
     add(t,q,z,w.splice(rand(w.length),1)[0],pick(w),hint)
   };
   const goods=['颗糖','朵花','张贴纸','只铃铛','本书','个松果','个面包','支笔','颗星星'];
   for(let i=1;i<=9;i++)for(let j=1;j<=9;j++){
     const p=i*j,s=goods[(i+2*j)%9],rule=i+' × '+j+' ＝ '+p,t=Math.max(i,j)>6?4:1,d=t===4?4:2;
     const objects=['红灯','绿灯','黄灯','红旗','绿旗','黄旗','红花','绿花','黄花'];
     const row=[objects[i-1],objects[j-1],objects[(i*3+j+1)%9],objects[(i+2*j)%9]];
     const cat=(i+j)%2?'颜色':'种类',grouped=new Set(row.map(x=>x[cat==='颜色'?0:1]));
     num(0,row.join('、')+'，按'+cat+'分有几类？',grouped.size,'按'+cat+'分，别把相同的重复计算。');
     num(0,'有 '+i+' 个苹果、'+j+' 个梨和一支笔。水果有几个？',i+j,'笔是文具，只把两种水果加起来。');
     if(i>j)num(0,'红帽 '+i+' 顶，蓝帽 '+j+' 顶。红帽比蓝帽多几顶？',i-j,'可把红帽和蓝帽一一配对。');
     num(t,i+' × '+j+' ＝ ？',p,'算一算 '+i+' 个 '+j+' 的和。');
     num(t,'每盒有 '+i+' '+s+'，'+j+' 盒共有多少？',p,'每盒同样多，可以用乘法。');
     num(t,i+' × '+j+' ＋ '+j+' ＝ ？',p+j,'先算乘法，再加上 '+j+'。');
     num(t,i+' × '+j+' − '+i+' ＝ ？',p-i,'先算 '+i+' 和 '+j+' 的积。');
     num(d,p+' ÷ '+i+' ＝ ？',j,'想一想，'+i+' 乘几是 '+p+'？');
     num(d,p+' '+s+' 平均分给 '+i+' 人，每人分到多少？',j,'每人分得同样多。想一想 '+rule+'。');
     num(d,'每袋装 '+i+' '+s+'，'+p+' '+s+' 能装几袋？',j,'看看总数里有几个 '+i+'。');
     num(d,i+' × □ ＝ '+p+'，方框里填几？',j,'用乘法口诀或除法。');
     if(i>j)num(3,'铅笔从直尺刻度 '+j+' 到 '+i+'，长多少厘米？',i-j,'用终点刻度减去起点刻度。');
     num(3,'一米长的丝带剪掉 '+(i*10+j)+' 厘米，还剩多少厘米？',100-i*10-j,'1 米等于 100 厘米。')
   }
   const ds=['东','南','西','北'];
   ds.forEach((s,j)=>['左边','右边','后面'].forEach((side,l)=>{
     for(const name of ['企鹅','小鹿','雪人','小熊']){
       const m=(j+[3,1,2][l])%4;
       add(3,name+'面向'+s+'方，'+side+'是哪一方？',ds[m],ds[(m+1)%4],ds[(m+3)%4],'按东、南、西、北的顺序转一转。')
     }
   }));
   for(const [x,n] of [['门高',2],['黑板长',3],['教室宽',6],['操场跑道长',200]])add(3,x+'约 '+n+'（　）。','米','厘米','分','想象一下米尺有多长。')
 }
 if(k==='han'){
   const words=[
    '蝌蚪 kē|池塘 táng|肚皮 dù|迎接 yíng|海洋 yáng|傍晚 bàng|极小 jí|娃娃 wá|办法 bàn|旅行 lǚ|变化 biàn|知识 zhī',
    '沙滩 tān|群山 qún|小桥 qiáo|队旗 qí|铜号 tóng|梧桐 wú|枫树 fēng|松柏 bǎi|孔雀 què|朋友 péng|农事 nóng|辛苦 xīn',
    '彩虹 hóng|浇花 jiāo|提水 tí|外婆 pó|夜晚 yè|院子 yuàn|珍珠 zhū|天鹅 é|距离 jù|星星 xīng|孩子 hái|窗前 chuāng',
    '黄河 huáng|瀑布 pù|炉火 lú|尽头 jìn|山峰 fēng|奇石 qí|仙人 xiān|风景 jǐng|水潭 tán|群岛 dǎo|葡萄 pú|城市 chéng',
    '水井 jǐng|青蛙 wā|回答 dá|口渴 kě|边际 jì|喜鹊 què|晴朗 lǎng|寒冷 hán|将来 jiāng|葫芦 hú|邻居 lín|治病 zhì',
    '洪水 hóng|灾难 zāi|道路 dào|河道 hé|土地 tǔ|人民 mín|带领 lǐng|山路 lù|担子 dàn|战士 zhàn|难忘 wàng|祝福 zhù',
    '高楼 lóu|危险 wēi|田野 yě|苍天 cāng|大雾 wù|海岸 àn|消失 xiāo|玩耍 wán|雪地 xuě|唱歌 chàng|赶快 gǎn|救火 jiù',
    '称赞 zàn|板凳 bǎn|清晨 chén|刺猬 cì|纸船 chuán|松鼠 shǔ|屋顶 dǐng|快乐 kuài|漂流 piāo|小河 hé|友好 yǒu|幸福 fú'
   ];
   const syll='āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ';
   const sounds=['蝌塘肚迎洋傍极娃办旅变知','滩群桥旗铜梧枫柏雀朋农辛','虹浇提婆夜院珠鹅距星孩窗','黄瀑炉尽峰奇仙景潭岛葡城','井蛙答渴际鹊朗寒将葫邻治','洪灾道河土民领路担战忘祝','楼危野苍雾岸消玩雪唱赶救','赞板晨刺船鼠顶快漂河友幸'];
   words.forEach((str,t)=>{
     const list=str.split('|').map(s=>s.split(' '));
     list.forEach(([w,p],i)=>{
       const x=sounds[t][i],mark=[...p].find(s=>syll.includes(s)),n=syll.indexOf(mark);
       if(!w.includes(x)||n<0)throw Error('校对生字 '+w);
       const distract=b=>p.replace(mark,syll[n-n%4+(n+b)%4]);
       add(t,'“'+w+'”中的“'+x+'”怎么读？',p,distract(1),distract(3),'轻声读一读整个词，再辨别声调。');
       const alt=[...new Set(list.filter((e,j)=>j!==i&&e[1]!==p&&e[0][w.indexOf(x)]!==x).map(e=>e[0][w.indexOf(x)]))].filter(z=>z);
       add(t,'根据拼音补全词语　'+w.replace(x,'（'+p+'）'),x,...alt.slice(0,2),'先读准拼音，再看看哪个字能组成词。');
     })
   });
   const pairs=['池塘 口|蝌蚪 只|大雨 场|乌云 朵|小溪 条|种子 粒','帆船 艘|石桥 座|鱼塘 方|翠竹 丛|铜号 把|队旗 面|稻田 块','星星 颗|彩虹 道|镜子 面|扇子 把|裙子 条|水壶 把','山峰 座|石头 块|葡萄 串|瀑布 道|湖泊 个|大树 棵','水井 口|青蛙 只|小鸟 只|绿叶 片|葫芦 个|石缝 道','扁担 根|道路 条|村子 个|鲜花 朵|龙船 艘|大象 头','白云 朵|高楼 座|大雪 场|木柴 根|帽子 顶|小兔 只','纸船 艘|松鼠 只|小河 条|风筝 只|松果 颗|椅子 把'];
   pairs.forEach((s,t)=>s.split('|').forEach(p=>{
     const [w,x]=p.split(' '),wrong=['辆','匹','册'].filter(z=>z!==x);
     add(t,'选量词　　一（　）'+w,x,wrong[0],wrong[1],'想一想，平时会怎样数'+w+'。')
   }));
   const texts=[
    ['蝌蚪长大后会变成什么？','青蛙','小鱼','乌龟','想一想它慢慢长出四条腿后的样子。'],
    ['蒲公英的种子常常靠什么旅行？','风','地铁','闪电','种子上的绒毛像一把小伞。'],
    ['雪落在温暖的手心，会先变成什么？','水','冰块','石头','手心的热量会让雪融化。'],
    ['哪个词写的是秋天的农活？','收稻谷','堆雪人','放风筝','想想稻谷成熟的季节。'],
    ['下面哪种树到了冬天仍绿着？','松树','银杏','枫树','冬天的小镇里哪种树还穿着绿衣？'],
    ['哪种动物身上的斑纹像条条带子？','老虎','大象','熊猫','它生活在森林里，会捕猎。'],
    ['《数星星的孩子》中爱观察星星的是谁？','张衡','李白','大禹','他长大后成了天文学家。'],
    ['彩虹弯弯的，最像什么？','一座拱桥','一张方桌','一个圆球','从一头弯向另一头。'],
    ['妈妈的妈妈，我叫她什么？','外婆','姑姑','舅妈','想想你是从爸爸还是妈妈那边叫的。'],
    ['《望庐山瀑布》写的是哪种景象？','飞流而下的水','飘落的雪花','平静的湖面','从题目中找线索。'],
    ['日月潭的名字和什么有关？','湖面的形状','湖水的温度','游船的数量','小岛两边的湖水形状不同。'],
    ['《登鹳雀楼》告诉我们怎样看得更远？','登得更高','闭上眼睛','走到楼下','站在楼顶和楼下，哪里看到的地方更多？'],
    ['井底的青蛙为什么觉得天很小？','只看见井口的天空','天变小了','太阳挡住了天','想象你从纸筒里看天空。'],
    ['喜鹊在冬天到来前做了什么？','搭窝','游泳','栽花','冬天的住所要提前准备。'],
    ['想让小葫芦长得好，叶子生虫怎么办？','赶快治虫','只数葫芦','从来不管','叶子也能帮果实长大。'],
    ['“带领大家”中哪个词意思相近？','率领','离开','等待','想一想，谁走在队伍前面？'],
    ['“清清的河水”中“清”为什么有三点水？','和水有关','和太阳有关','和心情有关','形声字的偏旁常能提示意思。'],
    ['“难忘”的意思是什么？','很难忘记','马上忘了','从未见过','想想最难忘的一件事。'],
    ['雪孩子去救了谁？','小白兔','小狐狸','小松鼠','想一想失火的小屋里睡着谁。'],
    ['起大雾了，远处的桥怎么了？','看不清了','真的消失了','变成了水','雾散了，桥还在那里。'],
    ['《江雪》里，老翁在做什么？','钓鱼','放牛','种树','想想小船上的人手里拿着什么。'],
    ['哪一句是在称赞伙伴？','你折得真好！','你去哪里？','快点儿走！','找一句肯定别人的话。'],
    ['纸船顺着小溪往哪里漂？','下游','山顶','云朵里','小溪里的水从高处往低处流。'],
    ['哪一句写出了小河的快乐？','小河唱着歌跑来。','小河低声哭了。','小河生气地吼叫。','找找表示开心的动作。']
   ];
   texts.forEach((d,i)=>add(Math.floor(i/3),...d));
 }
 if(k==='eng'){
   const family=['mother 妈妈','father 爸爸','brother 兄弟','sister 姐妹','grandpa 爷爷','grandma 奶奶','friend 朋友','teacher 老师'];
   const lines=(t,s)=>s.split('|').forEach(row=>add(t,...row.split('/')));
   lines(0,'Good morning!/早上好/晚安/谢谢/Good morning, May!|Good night!/晚安/早上好/请坐/Good night, Dad!|How are you?/你好吗/你几岁/你在哪/How are you today?|Thank you!/谢谢/对不起/再见/Thank you for the gift!|See you!/再见/早上好/请坐/See you tomorrow!|What’s your name?/你叫什么名字/你几岁/你喜欢什么/What’s your name, please?');
   const colors=['red 红色','green 绿色','yellow 黄色','blue 蓝色','white 白色','black 黑色','pink 粉色'];
   const tools=['book 书','pen 钢笔','pencil 铅笔','ruler 尺子','bag 书包','box 盒子','kite 风筝','ball 球','chair 椅子','boat 船'];
   const animals=['dog 狗','cat 猫','bird 鸟','frog 青蛙','rabbit 兔子','duck 鸭子','fish 鱼','panda 熊猫','tiger 老虎','monkey 猴子','bear 熊','pig 猪'];
   const food=['apples 苹果','oranges 橙子','pears 梨','eggs 鸡蛋','cakes 蛋糕','bananas 香蕉','peaches 桃子','carrots 胡萝卜'];
   const pairs=a=>a.map(z=>[z.slice(0,z.lastIndexOf(' ')),z.slice(z.lastIndexOf(' ')+1)]),digits='one two three four five six seven eight nine ten'.split(' ');
   function combine(t,a,b,make){
     const x=pairs(a),y=pairs(b);
     x.forEach(([w,h],i)=>y.forEach(([v,g],j)=>{
       const [q,fn]=make(w,v);
       add(t,q,fn(h,g),fn(x[(i+1)%x.length][1],g),fn(h,y[(j+1)%y.length][1]),q)
     }))
   }
   pairs(family).forEach(([w,h],i,x)=>['This is my ','Hello, ','I love my '].forEach((z,j)=>{
     const fn=a=>['这是我的'+a,'你好，'+a,'我爱我的'+a][j];
     const q=z+w+(j===1?'!':'.');add(0,q,fn(h),fn(x[(i+1)%x.length][1]),fn(x[(i+2)%x.length][1]),q)
   }));
   combine(1,colors,tools,(x,y)=>['Look at the '+x+' '+y+'!',(a,b)=>'看'+a+'的'+b]);
   combine(2,['big 大大','small 小小','cute 可爱','fat 胖胖','happy 开心'],animals,(x,y)=>['I see a '+x+' '+y+'.',(a,b)=>'我看见'+a+'的'+b]);
   combine(2,['eyes 眼睛','ears 耳朵','nose 鼻子','mouth 嘴巴','head 头','body 身体'],['big 大','small 小'],(x,y)=>['My '+x+(['eyes','ears'].includes(x)?' are ':' is ')+y+'.',(a,b)=>'我的'+a+'很'+b]);
   combine(3,['spring 春天','summer 夏天','autumn 秋天','winter 冬天'],['West Lake 西湖','the park 公园','Hangzhou 杭州','the zoo 动物园','my school 我的学校'],(x,y)=>['I love '+y+' in '+x+'.',(a,b)=>'我喜欢'+a+'的'+b]);
   lines(3,'It is cold today./今天很冷/今天很热/今天有雾/It is cold today.|The snow is white./雪是白色的/雪是红色的/雨是白色的/The snow is white.|It is hot in summer./夏天很热/冬天很冷/春天很暖/It is hot in summer.|I can see the moon./我能看见月亮/我能看见太阳/我能看见花/I can see the moon.');
   combine(4,digits.slice(1).map((x,i)=>x+' '+(i+2)),food,(x,y)=>['I have '+x+' '+y+'.',(a,b)=>'我有 '+a+' 个'+b]);
   combine(4,['like 喜欢','want 想要','have 有'],food,(x,y)=>['I '+x+' '+y+'.',(a,b)=>'我'+a+b]);
 }
 return a
}
export function nextTask(k){
 const cards=decks[k]??=build(k),allowed=scope(k),used=book[k+'Done']??=[];
 let free=[],pool=new Set(used),complete=[];
 cards.forEach(({t},i)=>{if(allowed.includes(t)){complete.push(i);if(!pool.has(i))free.push(i)}});
 if(!free.length){
   for(const i of complete)pool.delete(i);
   book[k+'Done']=[...pool];free=complete.filter(i=>!used.slice(-Math.min(12,complete.length-1)).includes(i));
   if(!free.length)free=complete
 }
 const j=pick(free);
 book[k+'Done'].push(j);save();return cards[j].card
}
export function mixedTask(){
 const queue=book.route??=[];
 if(!queue.length){
   const first=pick(keys.filter(k=>k!==book.last)),second=pick(keys.filter(k=>k!==first));
   queue.push(first,second,keys.find(k=>k!==first&&k!==second))
 }
 const k=book.last=queue.shift();return [k,nextTask(k)]
}
