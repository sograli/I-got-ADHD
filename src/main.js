import soundtrackUrl from '../Adventure_Seamless_Loop_Full_Mix.wav?url';
'use strict';
const rows = [
  '纸上吹来一阵风，吹开了沉睡的墨迹。',
  '旅人沿着字迹走到尽头，听见书脊低语。',
  '书页藏着一条小路一直通向远方，风起。',
  '字里行间的光慢慢亮起照见一枚旧书签。'
];
const pageCount=25;
let bookPage=1, turn=1, turnDirection=1;
const alternatives=[
  rows,
  ['窗前落下一束光，照亮了摊开的书本。','故事沿着纸面走到河岸，水面映出天光。','小人穿过原野找到了河边的石桥，风来。','他把刚拾到的那一枚黄叶夹在书的末尾。'],
  ['云从山的背后起，绕过安静的小村庄。','旅人听见一只鸟在林里，便停步侧耳听。','他循着鸟声找到了山坡上的小屋，天晴。','屋内的一盏小灯照亮了他回家的那条路。'],
  ['雨沿着窗台落下，打湿了早晨的小路。','行人把外衣轻轻披肩上，踩过青石小路。','桥头有一间亮着暖灯的旧书铺子，灯暖。','他推开木门拾起了一本已经褪色的旧书。'],
  ['桌上的影子拉长，太阳走到了山西面。','旅人沿着一行清楚的字，看见远处群山。','风把山间的故事吹到了他的耳边，声轻。','他坐下来把这一整段故事一笔笔地写完。'],
  ...[["远方的树把影子轻轻投在了石阶上","旅人拾起了一片落在旧井旁边的叶","他把叶片放进了贴身携带的布口袋","一只白鸟从山谷尽头飞向晴朗天空"],["窗外的晚风吹动墙角那一串银风铃","钟摆一下一下地数着剩下来的时间","长长的影子在墙纸上慢慢叠在一起","灯下的旅人默默记住了这一刻光亮"],["渡船离开码头滑进了泛着银光的河","船夫把一盏小灯挂在船头照亮水波","沿岸的小屋逐一亮起橘黄色的窗灯","那个熟悉的屋顶渐渐退到夜色里面"],["旅人循着泥土上的足印走进了丛林","低矮的树枝挂住了旅人身后的披风","天上稠密的云层之间漏下一点月光","路口的石碑刻着一串看不清的名字"],["一阵很轻的回声在空旷的山洞回荡","石上的水珠折射出一小块碧绿光斑","远方传来的声响惊醒了沉睡的群鸟","灰色的羽毛穿过洞口落在他的掌心"],["小舟穿过了长满芦苇的水湾和浅滩","蓝色雾气从露水浸湿的河岸上升起","挂在桅杆边的红布慢慢浸透了晨露","晨光里看得见沿着堤岸绵延的树林"],["沙粒从高耸的砖墙一粒粒落进指间","长满苔藓的台阶伸进了更深的夜里","旅人摸到了石门上一个浅浅的凹痕","一枚铜币刚好贴合那道奇怪的痕迹"],["背后的木门缓缓合上只剩一道细光","屋内的镜面藏着整条长廊的倒影","桌角那块玉石安静地散出淡青光辉","隔着玻璃有些低语若隐若现地传来"],["小城正中央矗立着一座倾斜的钟楼","打着补丁的旗帜被大风卷到了半空","几只灰鸽从悬铃和石梁之间飞出去","冷清的广场上堆满被雨淋湿的信封"],["石壁深处的花纹逐渐裂开了一道缝","金色尘埃沿着石缝飘散在宽广空中","旅人眼见书脊中央透出一片陌生光","最后一个句号碎在了空旷的回声里"],["铁砧余温与薄霜同时从石台上浮起","水流绕过田埂沉进了淹没的老地窖","火星沿着碎瓦一路闪到高耸的屋脊","赤红披风迎着晚风掩住了勇者肩头"],["青石深井倒映着云端上很亮的星河","一把长剑横在生满青苔的泉眼旁边","两排松树静立在无人踏过的雪野上","披风边缘落满了一夜悄悄凝结的霜"],["海风卷着贝壳掠过残破的灯塔窗台","纸船穿过潮水冲开的第二道堤岸线","甲板木纹接连浮现起一圈圈金光来","一盏青色灯火点亮无人守望的港口"],["在高塔的南面有一片很深的杉树林","木头搭起的小桥晃进了雨后的薄雾","泛着红光的落日把远峰染成深紫色","一条长长的绳索垂在岩石边的裂口"],["飞过高墙的乌鸦把阴影投在了地面","铁锁坠下时传来一声短促的清鸣声","城墙东边已然出现了一条发光窄路","旅人拾起划在空中的剑光向前奔去"],["黑影沿着断掉的石梁追进蓝色走廊","散落在地上的残页卷入黄昏的风里","前方那片天光一明一灭照亮了路口","漆黑的双角掠过了一排低低的门楣"],["尖塔旁的小窗像风铃一样震动几下","风声把背后沉重的脚步声夹在当中","铜灯下只剩伸向东边的一串新足印","一道雪白的光从前方的拱桥间升起"],["墨浪顺着石壁涌向了摇晃的木栈道","旅人在高高的踏板上轻巧地跳过去","脚下碎屑落进了深井里看不见尽头","远处竟还有一扇虚掩着的红铜大门"],["无风的夜晚却卷起了一阵黑色纸雨","墙面残留的图案开始慢慢向下流淌","剑尖的反光从碎裂的镜面扫到脚边","旅人循着最后一缕光爬上了小山丘"],["群山尽头升起的一线晨光格外清晰","深渊传来一声叹息随后便沉进寂静","星辰退回了泛着淡金的天空另一边","旅人终于触到了书页尽头的那枚光"]]
];
function wordPlatform(page,row,letters) {
  const source=Array.from(alternatives[page-1][row]).filter(c=>c!=='，');
  if(page>5) for(let i=source.length-1;i>0;i--){
    const j=(page*29+row*17+i*11)%(i+1);
    [source[i],source[j]]=[source[j],source[i]];
  }
  let pos=0;
  return letters.map(letter=>{
    if(page===15) return '';
    if(letter==='，') return page>=15?'':letter;
    const i=pos++;
    if(page>15){
      const character=source[i]??source[0];
      const radicals='氵扌亻忄艹宀讠纟犭衤冫辶彳阝廴礻钅灬刂攵';
      return radicals[(character.charCodeAt(0)+page*7+i*3)%radicals.length];
    }
    return page>=11&&(i%4===1||(i+page)%7===0)?'':source[i]??'';
  });
}
const origin = 35;
const cell = 27;
const platforms = rows.map((text, index) => ({
  y: 112 + index * 87,
  letters: Array.from(text)
}));
let glyphs=platforms.map(({letters},row)=>wordPlatform(bookPage,row,letters));
const start = {x: origin + cell / 2, y: platforms[0].y, vy: 0, row: 0, facing: 1, won: false};
const player = {...start};
let pageDistance = 0;
const awakeningDistance = 430;
function worldProgress() {
  return Math.min(1,(bookPage-1+Math.min(.98,pageDistance/awakeningDistance))/14);
}
const clamp01 = value => Math.max(0,Math.min(1,value));
function rise(from,to,value) {
  const t = clamp01((value-from)/(to-from));
  return t*t*(3-2*t);
}
function recordMovement(previousX, respawned) {
  if (!respawned) pageDistance = Math.min(awakeningDistance,pageDistance+Math.abs(player.x-previousX));
}
let monsterTime=0;
let hitNotice=0;
let bossX=-34,bossY=start.y;
function moveBoss(dt){
  if(bookPage<21) return;
  const limit=111+(bookPage-21)*5;
  bossX+=Math.max(-limit*dt,Math.min(limit*dt,player.x-bossX));
  bossY+=Math.max(-130*dt,Math.min(130*dt,player.y-bossY));
}
function bossCaught(p){
  return bookPage>=21&&Math.abs(p.x-bossX)<22&&Math.abs(p.y-bossY)<27;
}
function resetBoss(){
  bossX=-34;
  bossY=start.y;
}
const patrols=[
  {row:0,x:130,range:11,rate:2.1},
  {row:1,x:184,range:16,rate:1.8},
  {row:2,x:255,range:20,rate:1.6}
];
function activeMonsters() {
  if(bookPage<=15) return [];
  const count=bookPage>=19?3:bookPage>=17?2:1;
  return patrols.slice(0,count).map(({row,x,range,rate},index)=>({
    x:x+Math.sin(monsterTime*rate+index)*range,
    y:platforms[row].y
  }));
}
function hitsMonster(p) {
  return activeMonsters().some(m=>Math.abs(p.x-m.x)<15&&p.y>m.y-17&&p.y-31<m.y);
}
const finish = origin + (platforms.at(-1).letters.length - 1.5) * cell;
function supports(platform, x) {
  const letter = platform.letters[Math.floor((x - origin) / cell)];
  return Boolean(letter && letter !== '，');
}
function step(p, direction, jump, dt) {
  if (p.won) return;
  const previousY = p.y;
  if (jump && p.row >= 0) {
    p.vy = -332;
    p.row = -1;
  }
  if (direction) p.facing = direction;
  p.x = Math.max(14, Math.min(562, p.x + direction * 148 * dt));
  if (p.row >= 0 && supports(platforms[p.row], p.x)) {
    p.won = p.row === platforms.length - 1 && p.x >= finish;
    return;
  }
  p.row = -1;
  p.vy += 920 * dt;
  p.y += p.vy * dt;
  if (p.vy >= 0) {
    const row = platforms.findIndex(platform =>
      previousY <= platform.y && p.y >= platform.y && supports(platform, p.x));
    if (row >= 0) {
      p.y = platforms[row].y;
      p.row = row;
      p.vy = 0;
    }
  }
  if (p.y > 482) Object.assign(p, start);
}

const viewWidth = 360;
const viewHeight = 250;
const pageWidth = 576;
const pageHeight = 450;
function focus(p) {
  return {
    x: Math.max(0, Math.min(pageWidth - viewWidth, p.x - viewWidth * .44)),
    y: Math.max(0, Math.min(pageHeight - viewHeight, p.y - viewHeight * .48))
  };
}
const camera = focus(player);
function follow(camera, player, dt) {
  const target = focus(player);
  const blend = 1 - Math.exp(-12 * dt);
  camera.x += (target.x - camera.x) * blend;
  camera.y += (target.y - camera.y) * blend;
}

const canvas = document.getElementById('page');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const prevPage=document.getElementById('prevPage');
const nextPage=document.getElementById('nextPage');
const pageNumber=document.getElementById('pageNumber');
function refreshPages(){
  prevPage.disabled=bookPage===1;
  nextPage.disabled=bookPage===pageCount;
  pageNumber.textContent='第 '+bookPage+' / '+pageCount+' 页';
}
function enterPage(page,reset=false){
  if(page<1 || page>pageCount || (!reset&&page===bookPage)) return;
  turnDirection=page>=bookPage?1:-1;
  bookPage=page;
  glyphs=platforms.map(({letters},row)=>wordPlatform(page,row,letters));
  turn=reset||reduced.matches?1:0;
  pageDistance=0;
  monsterTime=0;
  resetBoss();
  hitNotice=0;
  Object.assign(player,start);
  Object.assign(camera,focus(player));
  jumpRequested=false;
  refreshPages();
}
prevPage.addEventListener('click',()=>enterPage(bookPage-1));
nextPage.addEventListener('click',()=>enterPage(bookPage+1));
refreshPages();

const screen = document.getElementById('study');
const scene = screen.getContext('2d');
const inspect = document.getElementById('inspect');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const seated = {height:1.43, z:.8, pitch:.23, x:0};
const reading = {height:1.65, z:1.58, pitch:.76, x:.31};
const eye = {...seated,tilt:0,zoom:1};
let close = false;
let corners = [];
function changeView() {
  if (!scene) return;
  close = !close;
  inspect.textContent = close ? '抬头看书房' : '低头看书';
}
inspect.addEventListener('click', changeView);
screen.addEventListener('click', event => {
  const rect = screen.getBoundingClientRect();
  const x = (event.clientX-rect.left)*screen.width/rect.width;
  const y = (event.clientY-rect.top)*screen.height/rect.height;
  if (corners.length && y>=corners[0][1] && y<=corners[3][1] &&
      x>=Math.min(corners[0][0],corners[3][0]) && x<=Math.max(corners[1][0],corners[2][0])) changeView();
});
const paper = {left:.02,right:.91,near:2.11,far:3.12,height:.842};
const wood = ['#a16c4b','#70412e','#4e2c28'];
const covers = [['#b77b51','#815140','#543933'],['#718577','#4d665c','#33483f'],['#9c5650','#713c41','#4d2c33'],['#7f83a4','#555b7c','#353953']];
const meshes = [];
function quad(color, points) { meshes.push({color,points,layer}); }
function box(x,y,z,w,h,d,colors) {
  const r=x+w,t=y+h,b=z+d;
  quad(colors[0],[[x,t,z],[r,t,z],[r,t,b],[x,t,b]]);
  quad(colors[1],[[x,y,z],[r,y,z],[r,t,z],[x,t,z]]);
  quad(colors[2],[[x,y,z],[x,t,z],[x,t,b],[x,y,b]]);
  quad(colors[2],[[r,y,z],[r,t,z],[r,t,b],[r,y,b]]);
}

const trim = ['#b48055','#875b40','#68432f'];
const shadowWood = ['#6e4636','#56352e','#39282a'];
const brass = ['#ce9d5a','#9e6d40','#6a4931'];
const leather = ['#864d43','#66352f','#462426'];
const paperEdge = ['#e9d6a7','#ceb989','#ac9269'];
// Large surfaces draw before inset trim and furniture details.
let layer = 0;
function strip(x,z,wide,depth,height,color) {
  quad(color,[[x,height,z],[x+wide,height,z],[x+wide,height,z+depth],[x,height,z+depth]]);
}
function shade() {
  const foot=[1.21,3.10];
  const rings=[[.172,.117,1.255],[.15,.101,1.28],[.089,.064,1.421]];
  const points=rings.map(([rx,rz,y])=>Array.from({length:8},(_,i)=>{
    const a=(i+.5)*Math.PI/4;
    return [foot[0]+Math.cos(a)*rx,y,foot[1]+Math.sin(a)*rz];
  }));
  const amber=['#dfbc78','#f3d497','#e4bb79','#b98653','#9a6847','#ad7a50','#cc9d61','#ebca88'];
  for(let ring=0;ring<points.length-1;ring++) {
    for(let i=0;i<8;i++) {
      const j=(i+1)%8;
      quad(amber[i],[points[ring][i],points[ring][j],points[ring+1][j],points[ring+1][i]]);
    }
  }
  box(1.19,1.42,3.079,.04,.028,.042,brass);
}

function roundedProp(x,z,rings,palette,segments=24) {
  const point=(ring,i)=>[x+ring[1]*Math.cos(i*2*Math.PI/segments),ring[0],z+ring[1]*Math.sin(i*2*Math.PI/segments)];
  for(let j=1;j<rings.length;j++) for(let i=0;i<segments;i++){
    const light=(1+Math.cos((i+.5)*2*Math.PI/segments+.8))/2;
    quad(palette[Math.round(light*(palette.length-1))],[point(rings[j-1],i),point(rings[j-1],i+1),point(rings[j],i+1),point(rings[j],i)]);
  }
}
const gold=['#774927','#a56a32','#cf924c','#edb767','#ffe0a0'];
const cream=['#ab8060','#c99f7c','#e3bb98','#ffe0ba'];
function drape(side) {
  const point=(u,v)=>{
    const tie=Math.exp(-Math.pow((v-.55)*6,2));
    return [side*(.87+u*(.57-.25*tie)+tie*.14),3.13-v*2.0+.022*Math.sin(u*26)*v,5.59+.052*Math.cos(u*35)*(1-.65*tie)];
  };
  const shades=['#b79883','#c8a790','#dcc0a6','#f2d7b9','#f9dfc0'];
  for(let j=0;j<12;j++) for(let i=0;i<30;i++){
    const a=i/30,b=(i+1)/30,c=j/12,d=(j+1)/12;
    const shade=Math.round((1+Math.sin((i+.5)*35/30))*2);
    quad(shades[shade],[point(a,c),point(b,c),point(b,d),point(a,d)]);
  }
  box(side>0?1.02:-1.34,1.99,5.50,.32,.064,.06,cream);
}
function leaf(x,y,z,w,h,lean,color) {
  quad(color,[[x,y,z],[x+w*.55+lean,y+h*.48,z-.019],[x+lean,y+h,z],[x-w*.49+lean,y+h*.46,z+.021]]);
}
function pageY(u) {
  return paper.height+.064*Math.sin(Math.PI*Math.pow(u,.72))+.012*u;
}

quad('#d6a988',[[-8,0,6],[8,0,6],[8,6,6],[-8,6,6]]);
quad('#b98b6c',[[-3.8,0,2.02],[-3.8,0,6],[-3.8,6,6],[-3.8,6,2.02]]);
for(let x=-6;x<6;x+=.38) strip(x,1.97,.364,4.03,0,Math.round(x/.38)%2?'#4b3d39':'#54443b');
layer=1;
box(-3.8,0,5.88,11.8,.75,.12,shadowWood);
box(-3.8,.74,5.81,11.8,.075,.18,trim);
box(-3.8,0,5.79,11.8,.10,.20,trim);
for(let x=-3.65;x<7.7;x+=.56) box(x,.11,5.78,.027,.62,.035,trim);
box(-1.16,1.25,5.86,2.08,1.78,.12,shadowWood);
box(-1.065,1.34,5.82,1.89,1.58,.06,['#cce4ec','#bfdce3','#b6ccd0']);
for(let i=0;i<28;i++){
  const x=-1.04+i*.064;
  leaf(x,1.36,5.810-i*.00013,.11,.30+(i%7)*.05,.015,['#7e8c55','#9ba265','#b4b477','#a4ad70'][i%4]);
}
for(let i=0;i<16;i++){
  const x=-.87+Math.sin(i*7)*.20,y=2.49+Math.cos(i*4)*.31;
  leaf(x,y,5.798-i*.00011,.15,.07+(i%3)*.04,.04,['#7e8b50','#a3a967','#8a9557'][i%3]);
}

box(-.15,1.32,5.75,.08,1.62,.105,trim);
box(-1.07,2.11,5.75,1.90,.08,.105,trim);
box(-1.23,1.22,5.66,2.22,.095,.23,trim);
box(-1.28,3.05,5.70,2.32,.06,.13,brass);
drape(-1);
drape(1);
box(-2.32,1.65,5.83,.65,.79,.06,trim);
box(-2.27,1.70,5.79,.55,.69,.04,['#e5caa5','#ebd4b4','#b49072']);
quad('#aaa46d',[[-2.19,1.79,5.779],[-1.80,1.79,5.779],[-1.80,2.30,5.779],[-2.19,2.30,5.779]]);
quad('#797d54',[[-2.19,1.79,5.776],[-1.80,1.79,5.776],[-1.80,2.09,5.776],[-2.19,1.97,5.776]]);
for(let i=0;i<13;i++){
  const x=-2.68+Math.sin(i*.54)*.15;
  leaf(x,1.62+i*.139,5.62,.18,.23,i%2?.11:-.09,['#5e713f','#798b4e','#8c9656'][i%3]);
}
box(2.000,.03,5.48,1.40,2.75,.10,shadowWood);
box(1.960,.03,5.05,.075,2.75,.47,wood);
box(3.330,.03,5.05,.075,2.75,.47,wood);
box(1.930,2.76,5.02,1.53,.10,.56,trim);
for(let level=0;level<5;level++){
  const y=.18+level*.52;
  box(2.000,y,5.045,1.37,.069,.48,wood);
  box(1.980,y+.003,5.018,1.41,.039,.038,trim);
  for(let i=0;i<9;i++){
    if((i+level*2)%11===7) continue;
    const x=2.08+i*.128,z=5.102+(i%3)*.018,h=.23+(i*17%20)/100;
    box(x,y+.07,z,.102,h,.24,covers[(i+level)%4]);
    if((i+level)%2===0) box(x+.012,y+.123,z-.003,.077,.025,.003,brass);
  }
}
layer=2;
strip(-1.63,2.08,3.37,1.57,.004,'#3b312d');
for(const x of [-1.48,1.29]) for(const z of [2.05,3.27]){
  box(x,0,z,.13,.72,.13,shadowWood);
  box(x-.012,.012,z-.01,.155,.072,.15,wood);
}
box(-1.51,.56,2.018,2.96,.15,.075,wood);
box(-1.44,.565,2.008,.64,.116,.026,shadowWood);
box(.75,.565,2.008,.64,.116,.026,shadowWood);
for(const x of [-1.13,1.045]) box(x,.61,1.974,.10,.023,.035,brass);
box(-1.544,.70,1.99,3.088,.09,1.52,wood);
box(-1.575,.735,2.008,3.15,.054,1.484,trim);
box(-1.562,.784,1.987,3.124,.013,1.526,trim);
box(-1.55,.797,1.992,3.10,.004,1.51,trim);
layer=3;
for(let i=0;i<7;i++){
  const z=1.99+i*.215;
  strip(-1.56,z,3.12,.205,.801,i%2?'#b78058':'#c18a61');
  for(let j=0;j<12;j++) strip(-1.5+(j*37+i*19)%66/24,z+.035+(j%5)*.033,.14+(j*7+i*3)%11/33,.006,.802,i%2?'#895b45':'#92634a');
}
strip(-1.053,2.05,2.10,1.16,.803,'#77503e');
strip(-1.02,2.06,2.04,1.13,.804,'#59423b');
layer=4;
box(-.958,.805,2.08,1.913,.011,1.07,leather);
box(-.908,.816,2.11,1.818,.022,1.01,paperEdge);
for(const [x,width] of [[-.908,.888],[.02,.89]]){
  quad('#bda679',[[x,.823,2.109],[x+width,.823,2.109],[x+width,.826,2.109],[x,.826,2.109]]);
  quad('#dccb9f',[[x,.83,2.108],[x+width,.83,2.108],[x+width,.833,2.108],[x,.833,2.108]]);
}
for(let i=0;i<24;i++){
  const u=i/24,v=(i+1)/24, y=pageY(u), high=pageY(v);
  for(const side of [-1,1]){
    const x=side*(.02+.89*u),to=side*(.02+.89*v);
    quad(i<4?'#dec49c':i>20?'#edd5b0':'#f6e1bc',[[x,y,2.11],[to,high,2.11],[to,high,3.12],[x,y,3.12]]);
    quad('#c9a87c',[[x,.821,2.107],[to,.821,2.107],[to,high,2.107],[x,y,2.107]]);
    quad('#e0c296',[[x,y-.015,2.105],[to,high-.015,2.105],[to,high-.011,2.105],[x,y-.011,2.105]]);
  }
}
strip(-.022,2.11,.043,1.01,.841,'#9d805c');
layer=4.12;
function illustration(x,z,w,d,color) {
  const a=pageY((-x-.02)/.89)+.003,b=pageY((-x-w-.02)/.89)+.003;
  quad(color,[[x,a,z],[x+w,b,z],[x+w,b,z+d],[x,a,z+d]]);
}
illustration(-.71,2.73,.40,.027,'#927659');
for(let i=0;i<7;i++){
  const x=-.75+i*.071;
  illustration(x,2.30,.073,.30,['#ae9e62','#baaa6e','#b9a36b','#a6a068'][i%4]);
  illustration(x,2.48+Math.sin(i)*.036,.073,.06,'#84875a');
}
strip(-.68,2.055,.052,.08,.815,'#a33e3b');
layer=4.3;
roundedProp(1.23,2.89,[[.802,0],[.802,.193],[.813,.211],[.84,.211],[.854,.193],[.854,0]],gold);
roundedProp(1.23,2.89,[[.851,.049],[.875,.05],[.899,.033],[1.228,.028],[1.242,.046],[1.279,.046],[1.289,0]],gold);
quad('#ca9558',[[1.21,1.26,2.888],[1.253,1.28,2.888],[1.098,1.47,2.888],[1.061,1.448,2.888]]);
roundedProp(1.02,2.89,[[1.337,0],[1.337,.199],[1.350,.203],[1.374,.189],[1.423,.171],[1.469,.124],[1.498,.075],[1.54,.059],[1.555,0]],gold,32);
roundedProp(1.02,2.89,[[1.327,0],[1.327,.033],[1.344,.050],[1.373,0]],['#ffebac','#fff7cf']);
roundedProp(.53,3.28,[[.802,0],[.802,.108],[.813,.111],[.825,.104],[.825,0]],trim);
roundedProp(.53,3.28,[[.825,.057],[.834,.073],[.870,.077],[.98,.088],[.99,.086],[.99,.075],[.98,.074],[.958,.071],[.958,0]],cream);
roundedProp(.53,3.28,[[.960,0],[.960,.073]],['#ba7848','#d59556']);
for(let i=0;i<14;i++){
  const a=i*Math.PI/7,b=(i+1)*Math.PI/7;
  const handle=(angle,r)=>[.61+r*Math.cos(angle),.914+r*Math.sin(angle),3.263];
  quad(cream[3],[handle(a,.040),handle(b,.040),handle(b,.051),handle(a,.051)]);
}
roundedProp(-1.18,3.25,[[.803,.054],[.816,.094],[.854,.115],[.92,.117],[.976,.085],[1.019,.053],[1.04,.062],[1.048,.052]],cream,32);
for(let i=0;i<12;i++){
  const x=-1.18+Math.sin(i*4.13)*.112,y=1.09+Math.cos(i*5.6)*.075,z=3.24+Math.sin(i*6.63)*.071;
  leaf(x,y-.12,z,.084,.11,Math.sign(x+1.18)*.052,'#758052');
  roundedProp(x,z,[[y,0],[y,.033],[y+.022,.038],[y+.049,.029],[y+.058,0]],['#cbb18a','#e8cda6','#f4dfb7','#fff0cd'],8);
}
for(let i=0;i<3;i++){
  const x=-1.47+i*.023,y=.802+i*.068,z=3.06+i*.015;
  box(x,y,z,.37-i*.03,.066,.28-i*.03,covers[i]);
  box(x+.01,y+.012,z-.002,.34-i*.03,.039,.004,paperEdge);
}
function projectBook(x,y,z){
  const a=eye.tilt, height=y-.805, depth=z-2.08;
  return project(x,.805+height*Math.cos(a)+depth*Math.sin(a),2.08+depth*Math.cos(a)-height*Math.sin(a));
}
let framing={scale:1,x:0,y:0};
function project(x,y,z) {
  const up=y-eye.height, ahead=z-eye.z;
  const sine=Math.sin(eye.pitch), cosine=Math.cos(eye.pitch);
  const depth=ahead*cosine-up*sine;
  const focal=screen.height*(screen.width<400?.77:1.01)*eye.zoom;
  return [framing.x+(screen.width/2+(x-eye.x)*focal/depth)*framing.scale,framing.y+(screen.height*.47-(up*cosine+ahead*sine)*focal/depth)*framing.scale,depth];
}
const roomBackdrop = document.createElement('canvas');
const backdrop = roomBackdrop.getContext('2d');
let viewpoint = '';
function drawRoom(dt) {
  if(!scene) return;
  const base=close?reading:seated;
  const unfold=Math.min(1,(bookPage-1)/(pageCount-1));
  const target={height:base.height+.17*unfold,z:base.z+(close?-.08:.35)*unfold,
    pitch:base.pitch+(close?-.10:.10)*unfold,x:base.x+(close?-.04:.13)*unfold,
    tilt:.69*unfold,zoom:1+(close?.025:.21)*unfold};
  for(const key of ['height','z','pitch','x','tilt','zoom']) {
    const delta=target[key]-eye[key];
    eye[key]=Math.abs(delta)<.0001||reduced.matches?target[key]:eye[key]+delta*(1-Math.exp(-8*dt));
  }
  const key = [screen.width,screen.height,...Object.values(eye)].join(',');
  if (key !== viewpoint) {
    viewpoint = key;
    framing={scale:1,x:0,y:0};
    const bounds=[0,.25,.5,.75,1].flatMap(u=>[paper.near,paper.far].map(z=>projectBook(paper.left+(paper.right-paper.left)*u,pageY(u),z)));
    const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1]);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
    framing.scale=Math.min(1,(screen.width-16)/(maxX-minX),(screen.height-16)/(maxY-minY));
    const centerX=(screen.width-(minX+maxX)*framing.scale)/2*unfold;
    framing.x=Math.max(8-minX*framing.scale,Math.min(centerX,screen.width-8-maxX*framing.scale));
    framing.y=Math.max(8-minY*framing.scale,Math.min(0,screen.height-8-maxY*framing.scale));
    roomBackdrop.width=screen.width;
    roomBackdrop.height=screen.height;
    backdrop.fillStyle='#c69d7f';
    backdrop.fillRect(0,0,screen.width,screen.height);
    const projectedFaces=meshes.map(({color,points,layer})=>{
    const pixels=points.map(point=>(layer>=4&&layer<4.3?projectBook:project)(...point));
    return {color,pixels,layer,depth:pixels.reduce((sum,p)=>sum+p[2],0)/4};
  }).filter(face=>face.pixels.every(p=>p[2]>.04)).sort((a,b)=>a.layer-b.layer||b.depth-a.depth);
    for(const {color,pixels} of projectedFaces) {
      backdrop.fillStyle=color;
      backdrop.beginPath();
      pixels.forEach(([x,y],i)=>i?backdrop.lineTo(x,y):backdrop.moveTo(x,y));
      backdrop.closePath();
      backdrop.fill();
    }
  }
  scene.drawImage(roomBackdrop,0,0);
  const dim = rise(.02,1,worldProgress());
  if (dim > 0) {
    const bookEdge = [
      projectBook(-.96,.86,3.15),projectBook(.95,.86,3.15),
      projectBook(.95,.81,2.08),projectBook(-.96,.81,2.08)
    ];
    scene.save();
    scene.beginPath();
    scene.rect(0,0,screen.width,screen.height);
    bookEdge.forEach(([x,y],i)=>i ? scene.lineTo(x,y) : scene.moveTo(x,y));
    scene.closePath();
    scene.fillStyle = 'rgba(19,15,27,'+(dim*.73)+')';
    scene.fill('evenodd');
    scene.restore();
  }
  const {left,right,far,near,height}=paper;
  corners=[projectBook(left,height,far),projectBook(right,pageY(1),far),projectBook(right,pageY(1),near),projectBook(left,height,near)];
  scene.imageSmoothingEnabled=true;
  const columns=8;
  for(let col=0;col<columns;col++){
    const u=col/columns,v=(col+1)/columns;
    const x=left+(right-left)*u,nextX=left+(right-left)*v;
    const y=pageY(u)+.002,nextY=pageY(v)+.002;
    for(let line=0;line<viewHeight;line+=5){
      const z=far+(near-far)*line/viewHeight,nextZ=far+(near-far)*(line+5)/viewHeight;
      const a=projectBook(x,y,z),b=projectBook(nextX,nextY,z),c=projectBook(x,y,nextZ);
      scene.setTransform(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1]);
      scene.drawImage(canvas,u*viewWidth,line,(v-u)*viewWidth,5,0,0,1.035,1.12);
    }
  }
  scene.setTransform(1,0,0,1,0,0);
}
function setViewport() {
  const narrow = screen.clientWidth < 580;
  screen.width = narrow ? 360 : 640;
  screen.height = narrow ? 330 : 360;
}
if (scene) {
  setViewport();
  window.addEventListener('resize',setViewport);
} else {
  screen.hidden=true;
  canvas.classList.add('fallback');
  inspect.hidden=true;
}
const keys = new Set();
const pointers = new Map();
let jumpRequested = false;
const left = ['ArrowLeft','KeyA'];
const right = ['ArrowRight','KeyD'];
const jumps = ['Space','ArrowUp','KeyW'];
window.addEventListener('keydown', event => {
  const code = event.code;
  if (![...left,...right,...jumps].includes(code) || event.target.closest?.('button')) return;
  event.preventDefault();
  keys.add(code);
  if (jumps.includes(code) && !event.repeat) jumpRequested = true;
});
window.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', () => { keys.clear(); pointers.clear(); jumpRequested = false; });
for (const button of document.querySelectorAll('[data-move]')) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, button.dataset.move);
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) {
    button.addEventListener(name, event => pointers.delete(event.pointerId));
  }
}
document.getElementById('jump').addEventListener('click', () => { jumpRequested = true; });
document.getElementById('restart').addEventListener('click', event => {
  enterPage(1,true);
  event.currentTarget.blur();
});
function drawStick(stride) {
  ctx.strokeStyle = '#392c21';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(1,-28,4.8,0,Math.PI*2);
  ctx.moveTo(1,-23);
  ctx.lineTo(0,-11);
  ctx.lineTo(-5-stride,0);
  ctx.moveTo(0,-11);
  ctx.lineTo(5+stride,0);
  ctx.moveTo(-6+stride,-15);
  ctx.lineTo(1,-20);
  ctx.lineTo(7-stride,-14);
  ctx.stroke();
}
function pixels(blocks){
  for(const [color,x,y,w,h] of blocks){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
}
function drawDemon(){
  ctx.save();
  ctx.translate(Math.round(bossX),Math.round(bossY));
  pixels([
    ['#211833',-23,-41,37,38],['#211833',-31,-30,16,25],['#261c3a',-36,-22,14,11],
    ['#38284f',-19,-36,30,29],['#39294e',8,-26,15,18],['#261b38',15,-24,12,8],
    ['#4c3261',-12,-46,28,28],['#49305c',-9,-51,22,8],
    ['#382648',-16,-55,7,14],['#382648',12,-57,7,16],
    ['#966181',-19,-58,6,10],['#b17892',16,-61,5,12],
    ['#f0918d',-4,-36,6,3],['#ffd7ae',8,-36,6,3],
    ['#211833',-15,-8,11,8],['#211833',4,-8,13,8]
  ]);
  ctx.restore();
}
function drawHero(stride){
  pixels([
    ['#2a1d23',-18,-23,17,14],['#50202f',-20,-19,19,9],['#ab2435',-18,-20,15,9],
    ['#db4148',-15,-21,14,5],['#8f2538',-19,-12,10,4],
    ['#29222a',-8,-23,17,17],['#224675',-5,-21,13,12],['#3766a2',-3,-18,10,8],
    ['#e4ad4a',-4,-11,10,2],['#563a30',-5,-13,13,3],['#e6b354',3,-13,4,3],
    ['#432b26',-8,-37,19,15],['#603829',-8,-35,18,9],['#9a5938',-6,-37,13,5],
    ['#b16c45',-3,-35,11,3],['#5f392d',-9,-30,8,7],
    ['#e5a66c',0,-30,10,9],['#ffdaad',3,-29,7,7],['#402b2c',6,-28,2,4],
    ['#a6293a',-4,-23,14,4],['#d94348',0,-22,10,2],
    ['#4b4b59',-8,-22,7,8],['#aeb2bc',-7,-21,6,6],['#e6e3df',-6,-20,4,3],
    ['#442d29',-7,-8,6,8-stride],['#754733',-8,-4-stride,7,4],
    ['#4d3028',2,-8,6,8+Math.min(0,stride)],['#845438',3,-4+Math.min(0,stride),7,4],
    ['#b9bec4',-7,-8,5,3],['#b9bec4',2,-8,5,3],
    ['#32272f',7,-16,18,6],['#b2b9c4',11,-15,13,4],['#f3efdf',12,-15,12,2],
    ['#e2ac46',9,-17,3,8],['#576ea0',9,-14,3,2]
  ]);
}
function drawPage(time, direction) {
  ctx.fillStyle = '#f3dfb8';
  ctx.fillRect(0,0,viewWidth,viewHeight);
  const progress = worldProgress();
  const sky = rise(.08,1,progress);
  ctx.globalAlpha = sky;
  const atmosphere = ctx.createLinearGradient(0,0,0,viewHeight);
  atmosphere.addColorStop(0,'#74b6df');
  atmosphere.addColorStop(1,'#d1efec');
  ctx.fillStyle = atmosphere;
  ctx.fillRect(0,0,viewWidth,viewHeight);
  ctx.fillStyle = '#f9f7e8';
  for (const [x,y,size] of [[48,51,32],[195,23,39],[349,72,34],[472,42,29]]) {
    const px = Math.round(x-camera.x*.55);
    const py = Math.round(y-camera.y*.08);
    ctx.fillRect(px,py,size,6);
    ctx.fillRect(px+6,py-5,size-11,5);
    ctx.fillRect(px+12,py-9,size-22,4);
  }
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(-Math.round(camera.x),-Math.round(camera.y));
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#614634';
  ctx.font = '16px serif';
  ctx.globalAlpha = (1-sky)*(bookPage<=5?1:0);
  ctx.fillText('第一章 · 掉进字里行间', origin, 28);
  ctx.globalAlpha = 1;
  for (const [row,{y,letters}] of platforms.entries()) {
    ctx.font = '24px "Songti SC", SimSun, serif';
    ctx.textAlign = 'center';
    letters.forEach((letter, index) => {
      const x = origin + index * cell;
      const solid = supports({letters},x+cell/2);
      ctx.globalAlpha = solid ? 1 : 1-sky*.56;
      ctx.fillStyle = bookPage>15?'#365c7e':letter==='，'?'#a33221':'#34281f';
      if(bookPage>15&&solid){
        ctx.fillRect(x,y,cell,2);
        ctx.fillStyle=(index+row)%2?'#54436d':'#294761';
      }
      ctx.fillText(glyphs[row][index],x+cell/2,y);
      if(bookPage>=11&&solid&&!glyphs[row][index]){
        ctx.globalAlpha=bookPage>=15?.88:.51;
        ctx.fillStyle=['#465c76','#715b83','#956c70','#507686'][(index+row*3)%4];
        const height=4+(index*7+row)%8;
        ctx.beginPath();
        ctx.moveTo(x,y+4);
        ctx.lineTo(x+10,y-height);
        ctx.lineTo(x+cell,y+3);
        ctx.lineTo(x+cell,y+7);
        ctx.lineTo(x,y+7);
        ctx.closePath();
        ctx.fill();
      }
      if (letter === '，' && bookPage<15) {
        ctx.fillRect(x + 12,y + 32,3,8);
        ctx.fillRect(x + 9,y + 37,9,2);
        ctx.fillRect(x + 11,y + 39,5,2);
      }
      ctx.globalAlpha = 1;
    });
  }
  ctx.fillStyle = '#9c3b28';
  ctx.fillRect(finish - 7, 339, 14, 20);
  ctx.fillStyle = '#f3dfb8';
  ctx.fillRect(finish - 2, 355, 4, 4);
  if(bookPage>=21) drawDemon();
  for(const {x,y} of activeMonsters()) {
    const hop=Math.round(Math.abs(Math.sin(monsterTime*5+x))*3);
    const left=Math.round(x)-11, top=y-15-hop;
    ctx.fillStyle='#503c60';
    ctx.fillRect(left,top+5,22,10);
    ctx.fillRect(left+3,top+2,16,5);
    ctx.fillRect(left+5,top,12,3);
    ctx.fillStyle='#8e6baa';
    ctx.fillRect(left+4,top+4,14,5);
    ctx.fillStyle='#fff0b6';
    ctx.fillRect(left+6,top+7,3,3);
    ctx.fillRect(left+14,top+7,3,3);
    ctx.fillStyle='#503c60';
    ctx.fillRect(left+2,top+14,5,2);
    ctx.fillRect(left+15,top+14,5,2);
  }
  ctx.save();
  ctx.translate(Math.round(player.x),Math.round(player.y));
  ctx.scale(player.facing,1);
  const stride = direction && player.row >= 0 ? Math.sin(time / 65) * 3 : 0;
  const armor = rise(.04,1,progress);
  ctx.globalAlpha = 1-armor;
  if (armor < 1) drawStick(stride);
  const hero = rise(16,20,bookPage+Math.min(1,pageDistance/awakeningDistance));
  ctx.globalAlpha = armor*(1-hero);
  ctx.fillStyle = '#a84339';
  ctx.fillRect(-12,-21,5,16);
  ctx.fillRect(-14,-10,6,5);
  ctx.fillStyle = '#2b3d42';
  ctx.fillRect(-8,-8,6,8 - stride);
  ctx.fillRect(2,-8,6,8 + Math.min(0,stride));
  ctx.fillStyle = '#5b7887';
  ctx.fillRect(-9,-20,17,12);
  ctx.fillRect(-11,-21,6,13);
  ctx.fillStyle = '#a9c0c9';
  ctx.fillRect(-6,-34,13,4);
  ctx.fillRect(-9,-30,18,7);
  ctx.fillStyle = '#718f9c';
  ctx.fillRect(-9,-29,4,10);
  ctx.fillStyle = '#d8a879';
  ctx.fillRect(-4,-29,13,9);
  ctx.fillStyle = '#2b2420';
  ctx.fillRect(5,-27,2,3);
  ctx.fillStyle = '#b64a32';
  ctx.fillRect(-10,-21,18,3);
  ctx.fillStyle = '#c8dae1';
  ctx.fillRect(-6,-16,11,3);
  ctx.fillStyle = '#d6a354';
  ctx.fillRect(-2,-11,4,4);
  ctx.globalAlpha = hero;
  if(hero>0) drawHero(stride);
  ctx.restore();
  ctx.restore();
  if(turn<1){
    const width=viewWidth*(1-turn);
    const x=turnDirection>0?0:viewWidth-width;
    const edge=turnDirection>0?x+width:x;
    const shade=ctx.createLinearGradient(turnDirection>0?Math.max(0,edge-30):edge,0,turnDirection>0?edge:Math.min(viewWidth,edge+30),0);
    shade.addColorStop(0,turnDirection>0?'#f5dfbb':'#9b704d');
    shade.addColorStop(1,turnDirection>0?'#9b704d':'#f5dfbb');
    ctx.fillStyle=shade;
    ctx.fillRect(x,0,width,viewHeight);
  }
}
const musicToggle = document.getElementById('music');
const soundtrack = new Audio(soundtrackUrl);
soundtrack.loop = true;
soundtrack.preload = 'auto';
soundtrack.volume = 0;
let audioContext, gain;
let muted = false, requesting = false, startedChapter = false, lastLevel = -1;
function musicLevel(page){
  if(page <= 10) return 0;
  return .06 + .64 * Math.min(1,(page-11)/14);
}
function unlockMusic(){
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if(!audioContext && AudioContextClass && location.protocol !== 'file:'){
    audioContext = new AudioContextClass();
    gain = audioContext.createGain();
    gain.gain.value = 0;
    audioContext.createMediaElementSource(soundtrack).connect(gain);
    gain.connect(audioContext.destination);
    soundtrack.volume = 1;
    lastLevel = -1;
  }
  if(audioContext?.state === 'suspended') audioContext.resume().catch(()=>{});
  if(requesting || !soundtrack.paused) return;
  requesting = true;
  soundtrack.play().catch(()=>{}).finally(()=>{requesting=false;});
}
window.addEventListener('pointerdown',unlockMusic,{passive:true});
window.addEventListener('keydown',unlockMusic);
musicToggle.addEventListener('click',()=>{
  muted = !muted;
  musicToggle.setAttribute('aria-pressed',String(muted));
  musicToggle.textContent = muted ? '取消静音' : '静音';
  unlockMusic();
  updateMusic();
});
function updateMusic(){
  if(bookPage <= 10) startedChapter = false;
  else if(!startedChapter && !soundtrack.paused && soundtrack.readyState >= 2){
    soundtrack.currentTime = 0;
    startedChapter = true;
  }
  const level = muted || document.hidden || !startedChapter ? 0 : musicLevel(bookPage);
  if(level === lastLevel) return;
  lastLevel = level;
  if(gain) gain.gain.setTargetAtTime(level,audioContext.currentTime,level===0?.025:.8);
  else soundtrack.volume = level;
}
document.addEventListener('visibilitychange',updateMusic);
const tick = 1 / 120;
let last;
let elapsed = 0;
function frame(time) {
  const frameDelta = last === undefined ? 0 : (time - last) / 1000;
  elapsed += Math.min(0.05, frameDelta);
  last = time;
  const touch = [...pointers.values()];
  const direction = Number(right.some(key => keys.has(key)) || touch.includes('right'))
    - Number(left.some(key => keys.has(key)) || touch.includes('left'));
  while (elapsed >= tick) {
    const previousY = player.y;
    const previousX = player.x;
    if(turn>=1&&!player.won) {
      monsterTime+=tick;
      hitNotice=Math.max(0,hitNotice-tick);
      step(player,direction,jumpRequested,tick);
      moveBoss(tick);
    }
    turn=Math.min(1,turn+tick/.65);
    const caught=!player.won&&bossCaught(player);
    const hit=!player.won&&(hitsMonster(player)||caught);
    const respawned = previousY > pageHeight && player.y === start.y;
    recordMovement(previousX,respawned);
    if(hit){
      Object.assign(player,start);
      hitNotice=caught?2.2:1.6;
      resetBoss();
    }
    if (hit||respawned) Object.assign(camera,focus(player));
    if (respawned) resetBoss();
    if(player.won&&bookPage<pageCount) enterPage(bookPage+1);
    follow(camera,player,tick);
    jumpRequested = false;
    elapsed -= tick;
  }
  const message = player.won ? '读到最后一页了。' : hitNotice>0?(bookPage>=21?'回到这页开头，继续向书签跑！':'碰到怪物，已回到这页开头。'):player.row >= 0 ? '第 ' + (player.row + 1) + ' / 4 行' : status.textContent;
  if (message !== status.textContent) status.textContent = message;
  updateMusic();
  drawPage(time,direction);
  drawRoom(Math.min(0.05, frameDelta));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

