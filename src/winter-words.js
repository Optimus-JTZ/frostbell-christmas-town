export const roomWords={
  fire:['Fireplace','A little deer leapt out of the fire!'],
  wreath:['Wreath','Follow the lights around the wreath.'],
  lantern:['Lantern','Look! A golden moth found the light.'],
  soldier:['Nutcracker','Left foot, right foot. March with me!'],
  candy:['Candy stocking','Can you catch the peppermint?'],
  snow:['Snowy stocking','Here comes a snowman in a scarf.'],
  letter:['Holly stocking','There is a letter for next year inside.'],
  bear:['Sleepy bear','Where will the bear go in his dream?'],
  blocks:['Wooden blocks','Two, zero, two, six. We built the year!'],
  present:['Ribbon parcel','Shall we open a present together?'],
  star:['Treetop star','You lit up the highest star.'],
  train:['Clockwork train','All aboard! The Christmas train is leaving.'],
  gram:['Gramophone','Jingle bells! Do you know this tune?'],
  horse:['Rocking horse','Rock with me, back and forth.'],
  clock:['Cuckoo clock','Cuckoo! What time is it?'],
  window:['Snowy window','Snow is falling outside our window.'],
  moon:['Moon','Look up! A shooting star!'],
  cocoa:['Hot cocoa','Can you see a heart in the steam?'],
  cookies:['Gingerbread cookies','The gingerbread man wants to dance.'],
  house:['Gingerbread cottage','Who is awake in the little house?'],
  runner:['Table runner','A golden snowflake is taking shape.'],
  berries:['Holly berries','Count the little red hearts.'],
  village:['Window lights','Say good night to the village.'],
  books:['Storybooks','A butterfly flew out of the story.'],
  bauble:['Glass bauble','There is a tiny winter inside.'],
  coach:['Passenger coach','A little rabbit is waving at you.'],
  post:['Mail van','The mail train has a letter for you.'],
  lanternCar:['Guard’s van','Follow the red light on the last carriage.'],
  marshmallow:['Marshmallow weather','It is raining marshmallows!'],
  duet:['Cuckoo duet','The little bird is singing along.'],
  bridge:['Starlight letter','The moon and the star have made a bridge.']
};
export const giftWords=[
  ['First Snow','Shake the globe and watch the snow fall.'],['Moon Ferry','Shall we sail across the lake?'],
  ['Paper Crane','Spread your wings, little crane.'],['Firefly Lantern','Guide the fireflies with your finger.'],
  ['Saturn’s Rings','Send the little moons around their planet.'],['Midnight Music Box','Wind the key and listen.'],
  ['Star Whale','Follow the whale through the Milky Way.'],['Meteor Compass','Make a wish on a shooting star.'],
  ['Moon Dial','Turn the dial to find the full moon.'],['Little Village','Light the windows, one by one.'],
  ['Midnight Sleigh','Listen for the sleigh bells.'],['A Letter to 2027','What is your wish for next year?'],
  ['Twelve Stars','You found all twelve stars!']
];
// Eye and target are expressed in the same metres as the toy village and flight path.
export const stops=[
  {id:'mail',zh:'知更鸟邮局',en:'Robin Post',anchor:[-7.1,1.9,3.5],eye:[-4.0,2.9,8.0],look:[-7,1.2,3.5],
    question:'Who is this letter for?',translation:'这封信想寄给谁？',answers:[
      ['For my family.','给我的家人','Your family will love your letter.','家人收到一定很开心。'],
      ['For Santa.','给圣诞老人','Off to the North Pole!','送往北极的信出发了！']]},
  {id:'pond',zh:'狐狸溜冰场',en:'Foxglove Pond',anchor:[2,1.0,5.3],eye:[4.6,3.2,11],look:[1.6,.55,4.1],
    question:'How shall we skate?',translation:'我们怎么滑冰？',answers:[
      ['In a circle!','绕一个圈','Round and round we go!','小狐狸开始转圈啦。'],
      ['In a figure eight!','滑一个八字','Watch me draw an eight on the ice.','看我在冰上写个八。']]},
  {id:'lamps',zh:'七盏灯的小桥',en:'Seven Lantern Bridge',anchor:[6.1,1.55,.1],eye:[9.4,3.5,6.6],look:[5.9,1,.2],
    question:'Which end shall we light first?',translation:'先点亮小桥的哪一头？',answers:[
      ['The left end.','从左边开始','One, two, three. Follow the light!','一、二、三，跟着灯走！'],
      ['The right end.','从右边开始','The lights are coming back to you.','灯光沿着桥回来了。']]},
  {id:'bells',zh:'霜铃钟楼',en:'Frostbell Tower',anchor:[3.8,4.15,-4.5],eye:[7.4,4.9,2.6],look:[3.7,3.1,-4.5],
    question:'How many bells shall we ring?',translation:'让钟声响几下？',answers:[
      ['Two bells, please.','请敲两下','Ding, dong. Two bells!','叮，咚。两声钟响。'],
      ['Three bells, please.','请敲三下','One, two, three. Merry Christmas!','一、二、三，圣诞快乐！']]},
  {id:'stars',zh:'松梢观星台',en:'Pinecone Observatory',anchor:[-1.45,2.25,-6.8],eye:[1.7,3.7,-.6],look:[-1.5,1.9,-6.8],
    question:'What can you see in the stars?',translation:'你在星星里看到了什么？',answers:[
      ['A little bear.','一只小熊','There is the Little Bear. Can you find its tail?','小熊出现了。找到它的尾巴了吗？'],
      ['A paper plane.','一架纸飞机','A paper plane made of starlight!','是星光折成的纸飞机！']]},
  {id:'mill',zh:'溪畔水磨坊',en:'Snowbrook Mill',anchor:[-9.26,1.9,-4.6],eye:[-11.07,2.08,-2.03],look:[-9.22,1.16,-4.65],
    question:'How fast shall the wheel turn?',translation:'水车要转多快？',answers:[
      ['Nice and slow.','慢慢转','Slowly it turns. Listen to the water.','水车慢慢转，听听溪水声。'],
      ['A little faster!','再快一点','Here comes the water. Watch the wheel spin!','水流来了，看轮子转起来！']]},
  {id:'bakery',zh:'肉桂饼干铺',en:'Cinnamon Bakery',anchor:[8.0,1.36,-5.42],eye:[9.20,2.48,-.98],look:[7.98,1.02,-5.59],
    question:'Which cookie shall we bake?',translation:'我们来烤哪种形状的饼干？',answers:[
      ['A star, please.','烤一颗星星','A star for you, fresh from the oven!','刚出炉的星星，送给你！'],
      ['A heart, please.','烤一颗爱心','A little heart, warm and sweet.','小小的爱心，温暖又香甜。']]}
];
export const logbook=[
  ["跟圣诞老人出发", "跟圣诞老人出发", "Ho, ho, ho! Come fly with me, little pilot!"],
  ["星光大广场", "星光大广场", "Our Christmas tree keeps a star for every child."],
  ["星铃木马", "星铃木马", "Round and round go the little wooden horses!"],
  ["南站的汽笛", "南站的汽笛", "Can you spot the train on the snowy tracks?"],
  ["小熊邮局", "小熊邮局", "A little bear sorts letters here. One is for you!"],
  ["月兔灯会", "月兔灯会", "Look for the lanterns. Each one holds a riddle."],
  ["北风热气球", "北风热气球", "Up goes the big balloon. Wave to the captain!"],
  ["松风棋院", "松风棋院", "In the chess house, two little armies guard a river."],
  ["白塔棋社", "白塔棋社", "See that white tower? A knight can jump over it!"],
  ["极光琴房", "极光琴房", "Slide your fingers over the keys. Make the stars sing!"],
  ["万花画廊", "万花画廊", "In the gallery, a picture is missing a piece."],
  ["雪人乐园", "雪人乐园", "A carrot nose and two bright eyes. Hello, snowman!"],
  ["墨香书屋", "墨香书屋", "In the bookshop, every story starts with a word."],
  ["数字的小秘密", "数字的小秘密", "Count the windows with me. One, two, three!"],
  ["热可可市集", "热可可市集", "Mmm! I can smell hot chocolate in the market."],
  ["肉桂面包店", "肉桂面包店", "The bakers made a tiny gingerbread friend for us!"],
  ["钟楼和星星", "钟楼和星星", "Above the rooftops, the bells ring out for Christmas."],
  ["灯桥与冰场", "灯桥与冰场", "Follow the little lights. The ducks are skating on ice!"],
  ["雪夜归航", "雪夜归航", "There’s our warm little window. Welcome home, my friend!"]
];
export function spokenLines(){
  const lines={hang:'Your wish is on the Christmas tree.',outside:'Welcome to Frostbell Yard.'};
  for(const [id,entry] of Object.entries(roomWords))lines['room-'+id]=entry[1];
  giftWords.forEach((entry,i)=>lines['gift-'+i]=entry[1]);
  logbook.forEach((entry,i)=>lines['flight-'+i]=entry[2]);
  for(const stop of stops){
    lines[stop.id+'-q']=stop.question;
    stop.answers.forEach((a,i)=>{lines[stop.id+'-a'+i]=a[0];lines[stop.id+'-r'+i]=a[2]});
  }
  return lines;
}
