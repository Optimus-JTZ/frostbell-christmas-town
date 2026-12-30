// The indices 0–33 are persistent craft inventory IDs. Keep them stable.
export const academy=[
 ['松风棋院','Pine Chess','中国象棋','xiangqi','wood',0xac3333,0x174f4f,'帥'],
 ['白塔棋社','Ivory Castle','国际象棋','chess','sky',0x244069,0x8c3961,'♞'],
 ['极光琴房','Aurora Keys','极光小夜曲','keys','music',0x694079,0x127777,'♫'],
 ['万花画廊','Mosaic Gallery','拼回冬日','puzzle','sew',0xb44555,0x37638f,'◩'],
 ['月兔灯会','Moon Lanterns','月下猜灯谜','riddle','cook',0x8d2345,0xc05225,'灯'],
 ['墨香书屋','Ink & Paper','雪笺拾字记','han','green',0x1b695c,0x334070,'文'],
 ['星珠算坊','Counting Stars','星轨小算师','math','sea',0x255b90,0xa1422a,'＋'],
 ['小熊邮局','Bear Mail','北极星来信','eng','rail',0xb6322d,0x236251,'Aa']
].map(([zh,en,title,kind,theme,wall,trim,icon],j)=>({i:34+j,zh,en,title,kind,theme,wall,trim,icon,subject:['中国象棋','国际象棋','滑动弹琴','场景拼图','猜谜语','二年级语文','二年级数学','二年级英语'][j],game:'arcade',tip:title,english:en,arcade:true}));
// Clockwise from the north-west, with two avenues around the original town.
export const spread=1.4;
export const outward=([x,z,...rest])=>[x*spread,z*spread,...rest];
export const university=[
 [-19,-30.3,1.19,.217],[-6.7,-31.5,1.19,.105],[6.7,-31.5,1.19,-.105],[19,-30.3,1.19,-.217],
 [-34.2,-13,1.2,1.36],[-34.4,5.6,1.19,1.735],[34.2,-13,1.2,-1.36],[34.4,5.6,1.19,-1.735]
].map(outward);
export const avenues=[
 [[-30,16],[-29,8],[-29,-9],[-29,-18],[-25,-24],[-18,-25.3],[-9,-25.8],[0,-26],[10,-25.8],[19,-25.3],[25,-24],[29,-18],[29,-9],[29,8],[30,16]],
 [[-22,14],[-25,15.5],[-30,16]],[[22,15],[26,15.5],[30,16]],
 [[-20,0],[-25,-.62],[-30,-.56]],[[22,2],[26,1.95],[30,2.16]],
 [[-22,-7],[-25,-7],[-29,-7]],[[20,-8.4],[25,-8.7],[29,-9.6]],
 [[-22,-14],[-26,-15],[-29,-15]],[[21,-14],[25,-16],[29,-16]],
 [[-15,-14],[-15.6,-20.7],[-14,-25.7]],[[15,-14],[14.63,-19],[14.31,-25.4]],
 [[-2,-14.43],[-2.64,-19.88],[-.59,-23.39],[0,-26]]
];
