import * as THREE from '../../vendor/three.module.min.js';

const laneHeight=.12;
const cycleLength=72;
const speed=8;
const positions=[4,10,16,23,31,39,47,55,64];
const gaps=[[20,2.9],[43,3.2],[61,3]];
// Stroke coordinates keep the volumetric text independent of installed fonts.
const glyphStrokes=[
 [[[14,4],[14,23],[10,24]],[[5,9],[10,9],[8,15],[4,19]],[[22,8],[16,14],[20,20],[24,22]]], // 水
 [[[5,9],[20,9]],[[15,3],[15,23],[11,24]],[[5,17],[21,13]]], // 扌
 [[[15,4],[13,12],[9,18],[4,24]],[[13,12],[17,19],[24,24]]], // 人
 [[[12,4],[12,24]],[[6,11],[5,17]],[[17,9],[23,14]]], // 忄
 [[[13,5],[13,22]],[[5,11],[5,23],[23,23],[23,10]]], // 山
 [[[13,4],[15,6]],[[6,12],[7,9],[23,9],[22,12]]], // 宀
 [[[14,3],[16,5]],[[4,8],[24,8]],[[8,11],[20,11]],[[8,14],[20,14]],[[8,18],[20,18],[20,24],[8,24],[8,18]]], // 言
 [[[4,11],[24,11]],[[14,4],[14,25]],[[14,11],[10,17],[4,22]],[[14,11],[18,17],[24,22]]], // 木
 [[[15,4],[14,14],[10,20],[5,24]],[[14,14],[18,20],[24,24]],[[5,9],[8,14]],[[23,8],[19,13]]], // 火
 [[[8,5],[8,17],[6,24]],[[8,5],[21,5],[21,23],[17,24]],[[8,11],[21,11]],[[8,16],[21,16]]] // 月
];
const materials={
 ground:0x263650,edge:0x58839c,coat:0x315a9c,skin:0xf0b883,metal:0xbcd7df,hair:0x623e34,
 red:0x9d273c,dark:0x281e3d,purple:0x554279,trim:0xe8aa64,eye:0xff987a
};
export function createWorld(host,hud,game){
 const renderer=new THREE.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.setClearColor(0x10152b);
 host.replaceChildren(renderer.domElement);
 const scene=new THREE.Scene();
 scene.fog=new THREE.FogExp2(0x162039,.035);
 const camera=new THREE.PerspectiveCamera(56,1,.1,112);
 scene.add(new THREE.HemisphereLight(0xbfddff,0x543956,2.1));
 const sun=new THREE.DirectionalLight(0xffd2a3,2.5);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:14,bottom:-14,near:.5,far:42});
 sun.shadow.bias=-.0004;scene.add(sun,sun.target);
 const palette=new Map();
 function material(color,emission=false){
  const key=color+':'+emission;
  if(!palette.has(key))palette.set(key,new THREE.MeshStandardMaterial({color,roughness:.67,metalness:emission?.16:0,emissive:emission?color:0,emissiveIntensity:emission?.32:0}));
  return palette.get(key);
 }
 function mesh(parent,geo,color,x,y,z,glow=false){
  const object=new THREE.Mesh(geo,material(color,glow));
  object.position.set(x,y,z);object.castShadow=true;object.receiveShadow=true;parent.add(object);return object;
 }
 function ball(parent,color,x,y,z,sx,sy,sz){
  const o=mesh(parent,new THREE.SphereGeometry(1,16,12),color,x,y,z);
  o.scale.set(sx,sy,sz);return o;
 }
 function suit(parent,demon){
  const body=new THREE.Group();parent.add(body);
  const c=demon?materials.purple:materials.coat;
  const scale=demon?1.65:1;
  body.scale.setScalar(scale);
  ball(body,c,0,1.04,0,.38,.48,.24);
  ball(body,materials.dark,0,.74,0,.32,.13,.23);
  ball(body,demon?materials.dark:materials.skin,0,1.67,0,.28,.31,.25);
  ball(body,demon?materials.purple:materials.hair,0,1.83,.017,.30,.17,.27);
  for(const side of [-1,1]){
   ball(body,demon?materials.eye:materials.dark,side*.105,1.68,-.224,.047,.027,.025);
   if(demon){
    const horn=mesh(body,new THREE.ConeGeometry(.10,.42,14),materials.trim,side*.23,2.04,0);
    horn.rotation.z=-side*.35;
   }else ball(body,materials.metal,side*.35,1.28,0,.19,.16,.18);
  }
  const cloakShape=new THREE.Shape();
  cloakShape.moveTo(-.28,0);cloakShape.lineTo(.28,0);cloakShape.quadraticCurveTo(.48,-.54,.43,-.86);
  cloakShape.quadraticCurveTo(-.1,-.78,-.47,-.9);cloakShape.lineTo(-.28,0);
  const cloak=mesh(body,new THREE.ExtrudeGeometry(cloakShape,{depth:.049,bevelEnabled:true,bevelSize:.025,bevelThickness:.018,bevelSegments:2}),demon?materials.dark:materials.red,0,1.32,.20);
  const limbs=[];
  for(const side of [-1,1]){
   const leg=new THREE.Group();leg.position.set(side*.16,.75,0);body.add(leg);
   const shin=new THREE.Group();shin.position.y=-.31;leg.add(shin);
   mesh(leg,new THREE.CapsuleGeometry(.09,.20,6,10),c,0,-.16,0);
   mesh(shin,new THREE.CapsuleGeometry(.075,.18,6,10),materials.dark,0,-.15,0);
   ball(shin,demon?materials.dark:materials.hair,0,-.34,-.07,.12,.08,.19);
   const arm=new THREE.Group();arm.position.set(side*.38,1.24,0);body.add(arm);
   mesh(arm,new THREE.CapsuleGeometry(.075,.24,6,10),c,0,-.17,0);
   ball(arm,demon?materials.trim:materials.skin,0,-.36,0,.09,.10,.09);
   if(!demon&&side===1){
    const blade=mesh(arm,new THREE.BoxGeometry(.083,.54,.038),materials.metal,0,-.57,-.28);
    blade.rotation.x=.63;
    mesh(arm,new THREE.BoxGeometry(.23,.061,.081),materials.trim,0,-.38,-.12);
   }
   limbs.push({leg,shin,arm,side});
  }
  return {body,cloak,limbs};
 }
 const hero=suit(scene,false),demon=suit(scene,true);
 function gait(actor,phase,air){
  for(const {leg,shin,arm,side} of actor.limbs){
   const swing=Math.sin(phase*side);
   leg.rotation.x=air?.48*side:swing*.72;
   shin.rotation.x=air?-.46:-Math.max(0,-swing)*.78;
   arm.rotation.x=air?-.34:-swing*.55;
  }
  actor.cloak.rotation.x=.26+Math.sin(phase)*.13;
 }
 const routes=[];
 for(let lane=0;lane<2;lane++){
  const stage=new THREE.Group();scene.add(stage);routes.push(stage);
  let cursor=0;
  for(const [end,gap] of [...gaps,[cycleLength,0]]){
   const segment=mesh(stage,new THREE.BoxGeometry(5,.6,end-cursor),materials.ground,0,-.18,-(cursor+end)/2);
   segment.castShadow=false;
   for(const x of [-2.48,2.48])mesh(stage,new THREE.BoxGeometry(.11,.075,end-cursor),materials.edge,x,.15,-(cursor+end)/2,true);
   cursor=end+gap;
  }
 }
 const tower=new THREE.Group();scene.add(tower);
 mesh(tower,new THREE.CylinderGeometry(1.03,1.42,17,30),materials.purple,0,7.5,0);
 for(const y of [0,5,10,15.9])mesh(tower,new THREE.TorusGeometry(1.15,.10,10,36),materials.trim,0,y,0,true).rotation.x=Math.PI/2;
 const inkCanvas=document.createElement('canvas');inkCanvas.width=28;inkCanvas.height=28;
 const brush=inkCanvas.getContext('2d',{willReadFrequently:true});
 const samples=glyphStrokes.map(strokes=>{
  brush.clearRect(0,0,28,28);
  brush.strokeStyle='#fff';brush.lineWidth=2;brush.lineJoin='round';brush.lineCap='round';
  for(const points of strokes){
   brush.beginPath();brush.moveTo(...points[0]);
   for(const point of points.slice(1))brush.lineTo(...point);
   brush.stroke();
  }
  const data=brush.getImageData(0,0,28,28).data;
  const dots=[];for(let y=0;y<28;y++)for(let x=0;x<28;x++)if(data[(y*28+x)*4+3]>115)dots.push([x-13.5,13.5-y]);
  return dots;
 });
 const sculpt=new THREE.InstancedMesh(new THREE.BoxGeometry(.048,.048,.08),material(0x8ad6ef,true),samples.reduce((n,s)=>n+s.length,0)*4);
 const pose=new THREE.Object3D();let index=0;
 for(let i=0;i<samples.length*4;i++){
  const a=i*.57;
  for(const [x,y] of samples[i%samples.length]){
   pose.position.set(Math.sin(a)*1.81+x*.047*Math.cos(a),.7+i*.32+y*.047,Math.cos(a)*1.81-x*.047*Math.sin(a));
   pose.rotation.y=a;pose.updateMatrix();sculpt.setMatrixAt(index++,pose.matrix);
  }
 }
 tower.add(sculpt);
 const props=positions.map((position,i)=>{
  const enemy=i%3===1;
  const object=enemy?ball(scene,materials.purple,0,.45,0,.36,.37,.36):mesh(scene,new THREE.OctahedronGeometry(.29),i%4===0?0xffc968:0x75d9f8,0,.76,0,true);
  if(enemy)for(const x of [-.29,.29])ball(object,materials.eye,x,.15,1.0,.14,.12,.13);
  return {position,enemy,object,lap:-1};
 });
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(210,210),material(0x1b2944));
 sky.rotation.x=-Math.PI/2;sky.position.y=-4;sky.receiveShadow=true;scene.add(sky);
 game.energy=Math.min(100,game.energy+10+game.coins*12);game.coins=0;
 let distance=0, altitude=0, velocity=0, debt=0, phase=0, defense=0, dash=0, barrier=0, width=0,height=0;
 function grant(){
  if(game.energy<100)return;
  game.energy-=100;
  game.skills.push(['防御','冲刺','击退'][Math.floor(Math.random()*3)]);
 }
 grant();
 function useSkill(){
  const skill=game.skills.shift();
  if(skill==='防御')defense=6;
  if(skill==='冲刺')dash=4;
  if(skill==='击退'){barrier=4;debt=0;}
 }
 function step(dt,jump){
  if(jump&&altitude<=.001&&velocity===0)velocity=6.8;
  let pace=speed*(game.slow>0?.62:1)*(dash>0?1.42:1);
  distance+=pace*dt;phase+=pace*dt*1.7;
  dash=Math.max(0,dash-dt);defense=Math.max(0,defense-dt);barrier=Math.max(0,barrier-dt);
  const lap=Math.floor(distance/cycleLength),p=distance%cycleLength;
  const gap=gaps.some(([begin,length])=>p>=begin&&p<begin+length);
  if(gap||altitude!==0||velocity!==0){velocity-=17*dt;altitude+=velocity*dt;}
  if(altitude<=0&&!gap){altitude=0;velocity=0;}
  if(altitude< -.56){
   if(!defense)game.hurt();
   const hole=gaps.find(([begin,len])=>p>=begin&&p<begin+len);
   if(hole)distance=lap*cycleLength+hole[0]+hole[1]+.3;
   altitude=0;velocity=0;
  }
  debt=Math.max(0,Math.min(6.7,debt+(pace<7?1.8:altitude>0?-.65:.08)*dt));
  if(debt>6.5&&barrier===0){if(!defense)game.hurt();debt=2;}
  for(const prop of props){
   if(Math.abs(p-prop.position)>.55||prop.lap===lap||altitude>.85)continue;
   prop.lap=lap;
   if(prop.enemy){if(!defense)game.hurt();}
   else{game.energy+=27;grant();}
  }
 }
 function draw(){
  const w=host.clientWidth,h=host.clientHeight;
  if(w!==width||h!==height){if(!w||!h)return;width=w;height=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  const lap=Math.floor(distance/cycleLength);
  routes.forEach((r,i)=>r.position.z=-(lap+i)*cycleLength);
  tower.position.set(-4.15,0,-(lap*cycleLength+35+(distance%cycleLength>43?cycleLength:0)));
  hero.body.position.set(0,laneHeight+altitude,-distance);
  demon.body.position.set(-.3,laneHeight,-distance+8-debt+(barrier>0?4:0));
  gait(hero,phase,altitude>.05);gait(demon,phase*.77,false);
  for(const prop of props){
   const n=prop.position<distance%cycleLength-3?lap+1:lap;
   prop.object.visible=prop.lap!==n;
   prop.object.position.z=-(n*cycleLength+prop.position);
   if(!prop.enemy){prop.object.rotation.y=phase*.26;prop.object.position.y=.77+Math.sin(phase*.6)*.11;}
   else prop.object.position.x=Math.sin(phase*.32)*.29;
  }
  sky.position.z=-distance;
  sun.target.position.set(0,0,-distance);sun.position.set(-6,12,-distance+5);
  camera.position.set(3.6,4.7,-distance+8.6);camera.lookAt(0,1.12,-distance-6);
  renderer.render(scene,camera);
  hud.value=game.energy;
 }
 function dispose(){
  const geometry=new Set();scene.traverse(node=>{if(node.geometry)geometry.add(node.geometry);if(node.isInstancedMesh)node.dispose();});
  geometry.forEach(g=>g.dispose());palette.forEach(m=>m.dispose());sun.shadow.dispose();
  renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
 }
 return {step,draw,useSkill,dispose};
}
