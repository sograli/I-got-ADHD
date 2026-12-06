import {GameState,scenes,config,escapePermission} from './core/game-state.js';
import {story} from './data/story.js';
import {platformText} from './systems/text-mutation.js';
const soundtrackUrl = new URL('../Adventure_Seamless_Loop_Full_Mix.wav', import.meta.url).href;
'use strict';
const rows = [
  '纸上吹来一阵风，吹开了沉睡的墨迹。',
  '旅人沿着字迹走到尽头，听见书脊低语。',
  '书页藏着一条小路一直通向远方，风起。',
  '字里行间的光慢慢亮起照见一枚旧书签。'
];
const game=new GameState();
let turn=1, turnDirection=1;
const is2D=()=>game.scene===scenes.PLATFORM||game.scene===scenes.RUNNER||(game.scene===scenes.WORLD_3D&&worldFailed);
const isFlight=()=>game.scene===scenes.TEXT_FLIGHT||game.scene===scenes.BREATHING;
const origin = 35;
const cell = 27;
const platforms = rows.map((text, index) => ({
  y: 112 + index * 87,
  letters: Array.from(text)
}));
let glyphs;
const start = {x: origin + cell / 2, y: platforms[0].y, vy: 0, row: 0, facing: 1, won: false};
const player = {...start};
let pageDistance = 0;
const awakeningDistance = 430;
function worldProgress(){return Math.min(1,game.hiddenProgress/50);}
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
  if(game.hiddenProgress<15||stun>0) return;
  const limit=Math.min(133,106+game.hiddenProgress*.55);
  bossX+=Math.max(-limit*dt,Math.min(limit*dt,player.x-bossX));
  bossY+=Math.max(-130*dt,Math.min(130*dt,player.y-bossY));
}
function bossCaught(p){
  return game.hiddenProgress>=15&&Math.abs(p.x-bossX)<22&&Math.abs(p.y-bossY)<27;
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
  if(game.hiddenProgress<2) return [];
  const count=game.hiddenProgress>=22?3:game.hiddenProgress>=12?2:1;
  return enemies.slice(0,count);
}
let enemies=[];
function updateEnemies(dt){
 for(const enemy of activeMonsters()){
  const target=player.row===enemy.row?Math.sign(player.x-enemy.x):enemy.direction;
  const next=enemy.x+(target||enemy.direction)*dt*(22+Math.min(game.hiddenProgress,45));
  if(supports(platforms[enemy.row],next-6)&&supports(platforms[enemy.row],next+6)){
   enemy.x=next;enemy.direction=target||enemy.direction;
  }else{
   enemy.direction=-(target||enemy.direction);
   const retreat=enemy.x+enemy.direction*dt*25;
   if(supports(platforms[enemy.row],retreat-6)&&supports(platforms[enemy.row],retreat+6))enemy.x=retreat;
  }
 }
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
  p.x = Math.max(14, Math.min(562, p.x + direction * (game.scene===scenes.RUNNER?166:148) * (game.slow>0?.6:1) * (boost>0?1.18:1) * dt));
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
const byId=id=>document.getElementById(id);
let stun=0,boost=0;
let gifts=[];
function resetPlatform(animate=false){
 glyphs=platformText(story[game.readingPage-1],platforms.map(p=>p.letters),game.loopCount,game.textCorruptionLevel);
 Object.assign(player,start);
 Object.assign(camera,focus(player));
 monsterTime=0;hitNotice=0;resetBoss();
 enemies=patrols.map(({row,x})=>({row,x,y:platforms[row].y,direction:1}));
 turn=animate&&!reduced.matches?0:1;
 gifts=[{x:175,row:0,type:'coin'},{x:293,row:1,type:'trap'},{x:353,row:2,type:'shield'},{x:445,row:3,type:'boost'},{x:470,row:3,type:'coin'}];
}
function collect(){
 if(game.hiddenProgress<15)return;
 gifts=gifts.filter(({x,row,type})=>{
  if(Math.abs(player.x-x)>14||Math.abs(player.y-platforms[row].y)>21)return true;
  if(type==='coin')game.coins++;
  if(type==='trap')stun=4;
  if(type==='shield')game.invulnerability=4;
  if(type==='boost')boost=3;
  return false;
 });
}
const screen = document.getElementById('study');
const scene = screen.getContext('2d');
const inspect = document.getElementById('inspect');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const seated = {height:1.43, z:.8, pitch:.23, x:0};
const reading = {height:1.65, z:1.58, pitch:.76, x:.31};
const eye = {...seated,tilt:0,zoom:1};
let close = false;
let coverOpen=0;
let corners = [];
function changeView() {
  if(game.scene===scenes.ROOM)game.open();
  else if(!game.lookUp()&&is2D())showEscapeFailure();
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
  const unfold=Math.min(1,game.hiddenProgress/50);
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
  drawRoomTime();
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
  if(!close&&!is2D()&&coverOpen<.01){drawBookCover(dt);return;}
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
  drawBookCover(dt);
}
function drawBookCover(dt){
 const target=close?1:0;
 const delta=target-coverOpen;
 coverOpen=reduced.matches||Math.abs(delta)<.001?target:coverOpen+delta*(1-Math.exp(-7*dt));
 if(coverOpen>=.995)return;
 const angle=coverOpen*Math.PI*.96;
 const width=1.85-.90*coverOpen;
 const pivot=-.94+.94*coverOpen;
 const edge=pivot+Math.cos(angle)*width;
 const height=.878+Math.sin(angle)*width*.76;
 const corners=[
  projectBook(pivot,.878,3.15),projectBook(edge,height,3.15),
  projectBook(edge,height,2.08),projectBook(pivot,.878,2.08)
 ];
 if(corners.some(p=>p[2]<.04))return;
 scene.save();
 scene.beginPath();
 corners.forEach(([x,y],i)=>i?scene.lineTo(x,y):scene.moveTo(x,y));
 scene.closePath();scene.fillStyle=coverOpen<.52?'#704638':'#c09873';scene.fill();
 scene.strokeStyle='#ac7753';scene.lineWidth=1.4;scene.stroke();scene.restore();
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
  if(code==='KeyF'&&!event.repeat){escapeAction();return;}
  if(code==='Space'&&game.scene===scenes.CLOCK_CHALLENGE){
    event.preventDefault();
    if(!event.repeat)game.challengePress();
    return;
  }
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
byId('jump').addEventListener('click',()=>{if(game.scene===scenes.CLOCK_CHALLENGE)game.challengePress();else jumpRequested=true;});
document.getElementById('restart').addEventListener('click', event => {
  restart();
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
  ctx.globalAlpha = 0;
  ctx.fillText('第一章 · 掉进字里行间', origin, 28);
  ctx.globalAlpha = 1;
  for (const [row,{y,letters}] of platforms.entries()) {
    ctx.font = '24px "Songti SC", SimSun, serif';
    ctx.textAlign = 'center';
    letters.forEach((letter, index) => {
      const x = origin + index * cell;
      const solid = supports({letters},x+cell/2);
      ctx.globalAlpha = solid ? 1 : 1-sky*.56;
      ctx.fillStyle = letter==='，'?'#a33221':worldProgress()>.4?'#294761':'#34281f';
      const glyph=glyphs?.[row]?.[index]??'';
      const warp=reduced.matches?0:game.textCorruptionLevel;
      ctx.save();
      ctx.translate(x+cell/2,y);
      ctx.rotate(Math.sin(index*.7+row)*warp*.36);
      ctx.scale(1-warp*.2,1+warp*.28);
      ctx.fillText(glyph,0,0);
      ctx.restore();
      if (letter === '，' && game.hiddenProgress<25) {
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
  if(game.hiddenProgress>=15)drawDemon();
  if(game.hiddenProgress>=15)for(const {x,row,type} of gifts){
    const y=platforms[row].y-14;
    ctx.fillStyle={coin:'#edbd50',trap:'#b46ac9',shield:'#68bfdd',boost:'#f28d61'}[type];
    const size=game.hiddenProgress>=25?10:6;
    ctx.fillRect(x-size/2,y,size,size);
  }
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
  const lettering=1-rise(1,5,game.hiddenProgress);
  ctx.globalAlpha=(1-armor)*(1-lettering);
  if(armor<1)drawStick(stride);
  if(lettering>0){
   ctx.globalAlpha=lettering;
   ctx.font='9px serif';ctx.fillStyle='#513c33';ctx.textAlign='center';
   const source=story[game.readingPage-1];
   const drift=reduced.matches?0:Math.sin(time*.008)*lettering;
   [[0,-32],[0,-24],[-7,-17],[6,-18],[0,-14],[-5,-7],[5,-7],[-6,0],[7,0]].forEach(([x,y],i)=>{
    ctx.fillText(source[i],x+Math.sin(i*2)*drift*3,y+drift*2);
   });
  }
  const hero = rise(.28,.78,progress);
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
let muted = false, requesting = false, lastLevel = -1, unlockedAudio=false, fadeStop=0;
function musicLevel(progress){return .7*Math.max(0,Math.min(1,(progress-10)/15));}
function unlockMusic(){
  unlockedAudio=true;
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
  if(musicLevel(game.hiddenProgress)>0)playSoundtrack();
}
function playSoundtrack(){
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
  const progress=musicLevel(game.hiddenProgress);
  const playing=progress>0&&game.scene!==scenes.ENDING&&game.scene!==scenes.ROOM&&!document.hidden;
  const level=muted||!playing?0:progress;
  if(playing && unlockedAudio && soundtrack.paused && lastLevel!==level)playSoundtrack();
  if(playing)fadeStop=0;
  else if(soundtrack.paused===false){
    fadeStop||=performance.now()+400;
    if(performance.now()>=fadeStop){soundtrack.pause();fadeStop=0;}
  }
  if(level === lastLevel) return;
  lastLevel = level;
  if(gain) gain.gain.setTargetAtTime(level,audioContext.currentTime,level===0?.11:.8);
  else soundtrack.volume = level;
}
document.addEventListener('visibilitychange',updateMusic);

const panel=byId('narrative');
const storyText=byId('story');
const clock=byId('clock');
const readingLabel=byId('readingLabel');
const breathButton=byId('breath');
const meter=byId('breathMeter');
const escapeButton=byId('escape');
const statusText=byId('stageStatus');
let previousScene=null,previousPage=0,previousMutation=-1,escapeNotice=0,flightTime=0;
function showEscapeFailure(){escapeNotice=1.3;}
function escapeAction(){
 if(is2D()||game.scene===scenes.WORLD_3D){
  if(!game.escape())showEscapeFailure();
 }
}
function restart(){
 game.reset();
 closeWorld();worldFailed=false;worldNotice.textContent='';
 soundtrack.pause();
 soundtrack.currentTime=0;
 stun=0;boost=0;escapeNotice=0;
 keys.clear();pointers.clear();jumpRequested=false;
 resetPlatform();
}
byId('begin').onclick=()=>game.start();
byId('readNext').onclick=()=>game.readNext();
byId('giveIn').onclick=()=>game.release();
escapeButton.onclick=escapeAction;
breathButton.addEventListener('pointerdown',event=>{
 event.preventDefault();breathButton.setPointerCapture(event.pointerId);game.breathStart();
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])breathButton.addEventListener(event,()=>game.breathCancel());
breathButton.addEventListener('keydown',event=>{
 if(!['Space','Enter'].includes(event.code))return;
 event.preventDefault();if(!event.repeat)game.breathStart();
});
breathButton.addEventListener('keyup',event=>{if(['Space','Enter'].includes(event.code))game.breathCancel();});
window.addEventListener('blur',()=>game.breathCancel());
document.addEventListener('visibilitychange',()=>{if(document.hidden)game.breathCancel();});
const endings={
 wasted:['恭喜你又浪费了一天','时钟撞碎了空中的最后一个字，房间一点点暗了下去。'],
 reading:['好结局？','阿澄合上书，端着它走进厨房，把渡口那一段讲给妈妈听。'],
 sleep:['这是一场豪赌','你在读到下一页之前睡着了。再抬起头时，时钟已经指向午夜。'],
 legend:['烂柯人','勇者把公主带离高塔。回到书房时，藤蔓已攀过墙角，蛛网挂在窗边。']
};
function syncUI(){
 const kind=game.scene;
 if(previousScene!==kind||previousPage!==game.readingPage){
  if(kind===scenes.WORLD_3D){
   if(world){worldHost.hidden=false;document.body.classList.add('world-active');}
   else openWorld();
  }else if(kind===scenes.CLOCK_CHALLENGE&&world){
   worldHost.hidden=true;document.body.classList.remove('world-active');
  }else if(world||worldLoading)closeWorld();
  close=![scenes.INTRO,scenes.ROOM,scenes.ENDING].includes(kind);
  inspect.textContent=kind===scenes.READING?'合上书':close?'抬头看书房':'低头看书';
  inspect.hidden=![scenes.ROOM,scenes.READING,scenes.TEXT_FLIGHT,scenes.PLATFORM,scenes.RUNNER].includes(kind)||(is2D()&&escapePermission(game.hiddenProgress)!=='normal');
  panel.hidden=!(kind===scenes.INTRO||kind===scenes.READING||kind===scenes.ENDING||kind===scenes.CLOCK_CHALLENGE||isFlight());
  panel.dataset.scene=kind;
  if(kind===scenes.CLOCK_CHALLENGE)clockHeroX=viewWidth*.49;
  if(previousScene===scenes.CLOCK_CHALLENGE&&game.extension>0)clockBurst=.95;
  byId('begin').hidden=kind!==scenes.INTRO;
  byId('readNext').hidden=kind!==scenes.READING;
  byId('readNext').textContent=game.readingPage===config.pages?'读完并合上书':game.readingPage===game.unlocked?'读完这段并合上书':'读下一页';
  breathButton.hidden=!isFlight();
  byId('giveIn').hidden=kind!==scenes.TEXT_FLIGHT;
  meter.hidden=!isFlight();
  storyText.textContent=kind===scenes.READING?story[game.readingPage-1] : kind===scenes.INTRO?'妈妈：「今天把这本书看完。」　你：「哦。」' : isFlight()?'文字正在离开纸面。按住按钮三秒，等它们安静下来。' : kind===scenes.CLOCK_CHALLENGE?'时钟正在逼近。用空格或跳跃按钮击碎它。' : kind===scenes.ENDING?endings[game.ending][1]:'';
  byId('endingTitle').textContent=kind===scenes.ENDING?endings[game.ending][0]:'';
  if(kind===scenes.ROOM){stun=0;boost=0;flightTime=0;resetPlatform();}
  if(is2D()&&previousScene!==scenes.PLATFORM&&previousScene!==scenes.RUNNER)resetPlatform();
  readingLabel.textContent=is2D()||kind===scenes.WORLD_3D?'第 '+game.gamePageLabel+' 页':'实体书 '+game.readingPage+' / '+config.pages;
  previousScene=kind;previousPage=game.readingPage;
 }
 byId('worldHud').hidden=!world||kind!==scenes.WORLD_3D;
 skillButton.disabled=!game.skills.length;
 skillButton.textContent=game.skills.length?'E · '+game.skills[0]:'E · 技能';
 if(world)byId('worldHealth').textContent='♥'.repeat(game.health);
 const permission=escapePermission(game.hiddenProgress);
 if(is2D())inspect.hidden=permission!=='normal'||game.extension>0;
 escapeButton.hidden=!is2D()||permission!=='urgent'||game.extension>0;
 escapeButton.style.setProperty('--urgency',Math.min(1,(game.hiddenProgress-10)/5));
 const minutes=Math.floor(game.gameClock)%1440;
 const display=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
 if(clock.textContent!==display)clock.textContent=display;
 meter.value=game.breath;
 byId('controls').hidden=!(is2D()||kind===scenes.WORLD_3D||kind===scenes.CLOCK_CHALLENGE);
 for(const button of document.querySelectorAll('[data-move]'))button.hidden=kind!==scenes.PLATFORM;
 const message=kind===scenes.CLOCK_CHALLENGE?Math.ceil(game.challenge.remaining)+' 秒　'+game.challenge.presses+'/100':
 escapeNotice>0?'脱离失败':game.extension>0?'延长时间 '+Math.ceil(game.extension)+' 秒':
 kind===scenes.ROOM&&game.pendingMutation?'重新打开书，看看文字发生了什么。':
 is2D()?(game.hiddenProgress>=25?'♥'.repeat(game.health)+'　金币 '+game.coins+'　':'')+(hitNotice>0?'小心追兵':''):'';
 if(statusText.textContent!==message)statusText.textContent=message;
}
function drawRoomTime(){
 const m=game.gameClock;
 const daylight=1-rise(900,1260,m)*.66;
 scene.fillStyle='rgba(23,31,51,'+(1-daylight)+')';
 scene.fillRect(0,0,screen.width,screen.height);
 if(m>=1080&&m<1440){
  const [x,y]=project(1.02,1.38,2.89);
  if(Number.isFinite(x+y)){
   const glow=scene.createRadialGradient(x,y,2,x,y,screen.height*.35);
   glow.addColorStop(0,'rgba(255,220,150,.55)');glow.addColorStop(1,'rgba(255,200,120,0)');
   scene.fillStyle=glow;scene.fillRect(0,0,screen.width,screen.height);
  }
 }
 if(game.ending==='legend'){
  scene.save();
  scene.strokeStyle='#798947';scene.lineWidth=3;
  scene.beginPath();scene.moveTo(24,screen.height*.82);scene.bezierCurveTo(77,screen.height*.37,26,screen.height*.28,88,12);scene.stroke();
  scene.fillStyle='#87954f';
  for(let i=0;i<11;i++){scene.beginPath();scene.ellipse(35+i*4,screen.height*.77-i*screen.height*.058,12,5,i%2?.7:-.7,0,Math.PI*2);scene.fill();}
  scene.strokeStyle='#d6cab3';scene.lineWidth=.65;
  const x=screen.width-17,y=16;
  for(let i=0;i<6;i++){
   const a=.25+i*.29;scene.beginPath();scene.moveTo(x,y);scene.lineTo(x-Math.sin(a)*73,y+Math.cos(a)*73);scene.stroke();
  }
  for(let r=12;r<73;r+=13){scene.beginPath();scene.arc(x,y,r,Math.PI*.51,Math.PI*.99);scene.stroke();}
  scene.restore();
 }
 const [x,y]=project(.95,2.75,5.82);
 const r=screen.height*.038;
 if(!Number.isFinite(x+y))return;
 scene.save();scene.translate(x,y);
 scene.fillStyle='#ead2a5';scene.strokeStyle='#684f38';scene.lineWidth=3;
 scene.beginPath();scene.arc(0,0,r,0,2*Math.PI);scene.fill();scene.stroke();
 for(const [fraction,length] of [[m/720,.55],[m/60,.79]]){
  const a=fraction*Math.PI*2;
  scene.beginPath();scene.moveTo(0,0);scene.lineTo(Math.sin(a)*r*length,-Math.cos(a)*r*length);scene.stroke();
 }
 scene.restore();
}
let world=null,worldFailed=false,worldTicket=0,worldLoading=false;
const worldHost=byId('world');
const worldNotice=byId('worldNotice');
const skillButton=byId('skill');
const energyMeter=byId('energy');
function closeWorld(){
 worldTicket++;worldLoading=false;
 world?.dispose();world=null;worldHost.hidden=true;document.body.classList.remove('world-active');
}
async function openWorld(){
 if(world||worldLoading||worldFailed)return;
 const ticket=++worldTicket;
 worldLoading=true;
 worldNotice.textContent='正在打开书中世界…';
 try{
  const {createWorld}=await import('./scenes/world-3d.js');
  if(ticket!==worldTicket||game.scene!==scenes.WORLD_3D)return;
  worldHost.hidden=false;document.body.classList.add('world-active');
  world=createWorld(worldHost,energyMeter,game);
  worldNotice.textContent='';
 }catch(error){
  if(ticket!==worldTicket)return;
  console.warn('The 3D scene could not start',error);
  closeWorld();worldFailed=true;
  worldNotice.textContent='此设备无法启动 3D，已切回书页跑酷。';
  resetPlatform();
 }finally{if(ticket===worldTicket)worldLoading=false;}
}
skillButton.onclick=()=>{if(game.scene===scenes.WORLD_3D)world?.useSkill();};
window.addEventListener('keydown',event=>{if(game.scene===scenes.WORLD_3D&&event.code==='KeyE'&&!event.repeat)world?.useSkill();});
function drawReading(time){
 ctx.fillStyle='#f5e2bf';ctx.fillRect(0,0,viewWidth,viewHeight);
 if(game.scene===scenes.CLOCK_CHALLENGE){drawClockChallenge(time);return;}
 const text=story[game.readingPage-1];
 ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle='#443124';ctx.font='17px serif';
 if(isFlight()||(game.scene===scenes.ROOM&&game.pendingMutation&&coverOpen>.02)){
  const flow=reduced.matches?0:flightTime;
  const strength=(1-game.breath/config.breathSeconds)**2;
  Array.from(text).reverse().forEach((ch,i)=>{
   const x=25+i%17*18,y=35+Math.floor(i/17)*27;
   ctx.save();ctx.translate(x+Math.sin(i*.9+flow*(.5+i%8*.16))*strength*20,y+Math.cos(i*.51+flow*(.7+i%5*.18))*strength*23);
   ctx.rotate(Math.sin(i+flow)*strength*.35);ctx.fillText(ch,0,0);ctx.restore();
  });
  return;
 }
 for(let i=0;i<text.length;i+=17)ctx.fillText(text.slice(i,i+17),25,22+Math.floor(i/17)*23);
 if(game.scene===scenes.READING){
  const phase=(time/3800)%2;
  const x=reduced.matches?54:54+252*(phase<=1?phase:2-phase);
  ctx.save();
  ctx.translate(x,Math.max(104,Math.min(248,Math.ceil(text.length/17)*23+47)));
  drawStick(reduced.matches?0:Math.sin(time/85)*2.5);
  ctx.restore();
 }
}

let endingStarted=0,shownEnding=null,clockHeroX=viewWidth*.49,clockBurst=0;
function drawClockChallenge(time){
 const remaining=game.challenge.remaining/config.challengeSeconds;
 const x=clockHeroX*(1-remaining)+viewWidth*.93*remaining;
 const y=viewHeight*.58-remaining*84;
 ctx.fillStyle='#1a243b';ctx.fillRect(0,0,viewWidth,viewHeight);
 ctx.save();ctx.translate(clockHeroX,viewHeight*.66);drawHero(0);ctx.restore();
 ctx.save();ctx.translate(x,y);ctx.rotate(reduced.matches?0:time*.0015);
 ctx.fillStyle='#563658';ctx.strokeStyle='#e7a7c0';ctx.lineWidth=3;
 ctx.beginPath();ctx.arc(0,0,25+(1-remaining)*16,0,Math.PI*2);ctx.fill();ctx.stroke();
 for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.beginPath();ctx.moveTo(Math.sin(a)*19,Math.cos(a)*19);ctx.lineTo(Math.sin(a)*23,Math.cos(a)*23);ctx.stroke();}
 ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(0,0);ctx.lineTo(10,8);ctx.stroke();ctx.restore();
}
function drawEnding(time){
 if(shownEnding!==game.ending){shownEnding=game.ending;endingStarted=time;}
 const t=reduced.matches?1:Math.min(1,(time-endingStarted)/2800);
 if(game.ending==='legend'&&t<1){
  scene.fillStyle='#1a2236';scene.fillRect(0,0,screen.width,screen.height);
  scene.fillStyle='#44475d';scene.fillRect(screen.width*.65,screen.height*.14,39,screen.height*.71);
  scene.strokeStyle='#b79a6e';scene.beginPath();
  scene.moveTo(screen.width*.66,screen.height*.40);scene.lineTo(screen.width*.66,screen.height*.82);scene.stroke();
  scene.fillStyle='#d9b2c5';scene.fillRect(screen.width*.65-22*t,screen.height*(.40+.39*Math.min(1,t*1.8)),13,19);
  scene.fillStyle='#bf4254';scene.fillRect(screen.width*(.15+.45*t),screen.height*.79,16,22);
  return;
 }
 const shades={wasted:[9,11,19,.84],sleep:[25,29,54,.64],reading:[204,145,78,.15],legend:[69,63,38,.16]};
 const [r,g,b,alpha]=shades[game.ending];
 scene.fillStyle='rgba('+[r,g,b,alpha*t].join(',')+')';
 scene.fillRect(0,0,screen.width,screen.height);
}
function updateClockBurst(){
 const burst=byId('clockBurst');
 burst.hidden=clockBurst<=0;
 if(clockBurst>0)burst.style.setProperty('--burst',clockBurst);
}
const tick = 1 / 120;
let last;
let elapsed = 0;
function frame(time){
 const frameDelta=last===undefined?0:Math.max(0,(time-last)/1000);
 last=time;
 if(!document.hidden)game.update(Math.min(frameDelta,1));
 flightTime+=Math.min(frameDelta,.05);
 escapeNotice=Math.max(0,escapeNotice-frameDelta);
 syncUI();
 elapsed+=Math.min(frameDelta,.05);
 const touch=[...pointers.values()];
 const direction=game.scene===scenes.RUNNER||worldFailed&&game.scene===scenes.WORLD_3D?1:Number(right.some(key=>keys.has(key))||touch.includes('right'))-Number(left.some(key=>keys.has(key))||touch.includes('left'));
 if(game.scene===scenes.CLOCK_CHALLENGE)clockHeroX=Math.max(36,Math.min(viewWidth-36,clockHeroX+direction*95*Math.min(frameDelta,.05)));
 clockBurst=Math.max(0,clockBurst-frameDelta);
 updateClockBurst();
 while(elapsed>=tick){
  if(is2D()&&turn>=1){
   const oldY=player.y;
   stun=Math.max(0,stun-tick);boost=Math.max(0,boost-tick);
   monsterTime+=tick;hitNotice=Math.max(0,hitNotice-tick);
   step(player,direction,jumpRequested,tick);updateEnemies(tick);moveBoss(tick);collect();
   const hit=!player.won&&(hitsMonster(player)||bossCaught(player));
   if(hit&&game.hiddenProgress<25){resetPlatform();hitNotice=1.6;}
   else if(hit&&game.hurt()){resetBoss();hitNotice=1.6;}
   if(oldY>pageHeight&&player.y===start.y){if(game.hiddenProgress>=25)game.hurt();resetBoss();}
   if(player.won){game.loop();resetPlatform(game.scene===scenes.PLATFORM);}
   follow(camera,player,tick);
  }
  if(game.scene===scenes.WORLD_3D&&world)world.step(tick,jumpRequested);
  turn=Math.min(1,turn+tick/.65);
  jumpRequested=false;elapsed-=tick;
 }
 const mutation=Math.floor(game.textCorruptionLevel*12);
 if(is2D()&&mutation!==previousMutation){
  glyphs=platformText(story[game.readingPage-1],platforms.map(p=>p.letters),game.loopCount,game.textCorruptionLevel);
  previousMutation=mutation;
 }
 updateMusic();
 if(is2D())drawPage(time,direction);else drawReading(time);
 if(world&&game.scene===scenes.WORLD_3D)world.draw();
 else{
  drawRoom(Math.min(.05,frameDelta));
  if(scene&&game.scene===scenes.ENDING)drawEnding(time);
 }
 if(!game.ending)shownEnding=null;
 requestAnimationFrame(frame);
}
resetPlatform();
requestAnimationFrame(frame);
