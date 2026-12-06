export const config=Object.freeze({pages:20,start:480,end:1260,daySeconds:1800,progressPerSecond:1.1,breathSeconds:3,sleepChance:.1,challengeSeconds:15,challengePresses:100,extensionSeconds:300});
export const scenes=Object.freeze(Object.fromEntries('INTRO ROOM READING TEXT_FLIGHT BREATHING PLATFORM RUNNER WORLD_3D CLOCK_CHALLENGE REALITY ENDING'.split(' ').map(s=>[s,s])));
const active=new Set([scenes.PLATFORM,scenes.RUNNER,scenes.WORLD_3D]);
const transitions={
 INTRO:['ROOM'],ROOM:['READING','TEXT_FLIGHT','CLOCK_CHALLENGE'],
 READING:['ROOM','ENDING','CLOCK_CHALLENGE'],
 TEXT_FLIGHT:['BREATHING','PLATFORM','REALITY','CLOCK_CHALLENGE'],
 BREATHING:['TEXT_FLIGHT','READING','CLOCK_CHALLENGE','ENDING'],
 PLATFORM:['RUNNER','REALITY','CLOCK_CHALLENGE'],RUNNER:['WORLD_3D','REALITY','CLOCK_CHALLENGE','ENDING'],
 WORLD_3D:['REALITY','CLOCK_CHALLENGE','ENDING'],CLOCK_CHALLENGE:['RUNNER','WORLD_3D','ENDING'],
 REALITY:['ROOM','CLOCK_CHALLENGE'],ENDING:[]
};
export const timeMultiplier=p=>1+1.5*Math.min(1,p/25);
export const escapePermission=p=>p<10?'normal':p<=15?'urgent':'locked';
export class GameState{
 constructor(random=Math.random){this.random=random;this.reset();}
 reset(){
  Object.assign(this,{scene:scenes.INTRO,readingPage:1,readThrough:0,unlocked:5,pendingMutation:false,gamePageLabel:6,gameClock:config.start,timeMultiplier:1,ending:null,breath:0,extension:0,challenge:null,dayElapsed:false});
  this.resetRun();
 }
 resetRun(){Object.assign(this,{hiddenProgress:0,loopCount:0,textCorruptionLevel:0,health:5,coins:0,energy:0,skills:[],invulnerability:0,slow:0,timeMultiplier:1});}
 move(next){if(!transitions[this.scene].includes(next))return false;this.scene=next;return true;}
 start(){this.move(scenes.ROOM);}
 open(){if(this.scene===scenes.ROOM)this.move(this.pendingMutation?scenes.TEXT_FLIGHT:scenes.READING);}
 readNext(){
  if(this.scene!==scenes.READING)return;
  this.readThrough=Math.max(this.readThrough,this.readingPage);
  if(this.readingPage===config.pages){this.finish('reading');return;}
  this.readingPage++;
  if(this.readingPage>this.unlocked)this.lookUp();
 }
 lookUp(){
  if(this.scene!==scenes.READING)return this.escape();
  this.pendingMutation=true;
  return this.move(scenes.ROOM);
 }
 breathStart(){if(this.move(scenes.BREATHING))this.breath=0;}
 breathCancel(){if(this.move(scenes.TEXT_FLIGHT))this.breath=0;}
 release(){if(this.move(scenes.PLATFORM))this.hiddenProgress=1;}
 loop(){this.loopCount++;this.textCorruptionLevel=Math.max(this.textCorruptionLevel,Math.min(1,this.loopCount/10));}
 escape(force=false){
  if(!active.has(this.scene)&&this.scene!==scenes.TEXT_FLIGHT)return false;
  if(!force&&(escapePermission(this.hiddenProgress)==='locked'||this.extension>0))return false;
  if(!this.move(scenes.REALITY))return false;
  this.resetRun();this.pendingMutation=true;this.move(scenes.ROOM);return true;
 }
 hurt(){
  if(!active.has(this.scene)||this.hiddenProgress<25||this.invulnerability>0)return false;
  this.health--;this.invulnerability=1.15;this.slow=.65;
  if(this.health<=0){if(this.extension>0)this.health=1;else this.escape(true);}
  return true;
 }
 finish(ending){if(this.move(scenes.ENDING))this.ending=ending;}
 challengePress(){
  if(this.scene!==scenes.CLOCK_CHALLENGE)return;
  if(++this.challenge.presses!==config.challengePresses)return;
  this.extension=config.extensionSeconds;
  this.move(this.challenge.previous===scenes.WORLD_3D?scenes.WORLD_3D:scenes.RUNNER);
  this.hiddenProgress=Math.max(25,this.hiddenProgress);
 }
 update(dt){
  if(this.scene===scenes.INTRO||this.scene===scenes.ENDING)return;
  if(this.scene===scenes.CLOCK_CHALLENGE){
   this.challenge.remaining=Math.max(0,this.challenge.remaining-dt);
   if(!this.challenge.remaining)this.finish('wasted');
   return;
  }
  if(this.extension>0){
   this.extension=Math.max(0,this.extension-dt);
   if(!this.extension){this.finish('legend');return;}
  }else{
   this.timeMultiplier=timeMultiplier(this.hiddenProgress);
   this.gameClock=Math.min(config.end,this.gameClock+dt*(config.end-config.start)/config.daySeconds*this.timeMultiplier);
   if(this.gameClock>=config.end&&!this.dayElapsed){
    this.dayElapsed=true;this.challenge={previous:this.scene,presses:0,remaining:config.challengeSeconds};
    this.move(scenes.CLOCK_CHALLENGE);return;
   }
  }
  if(this.scene===scenes.BREATHING){
   this.breath=Math.min(config.breathSeconds,this.breath+dt);
   if(this.breath>=config.breathSeconds){
    if(this.random()<config.sleepChance){this.gameClock=1440;this.finish('sleep');}
    else{
     if(this.readingPage>this.unlocked)this.unlocked=Math.min(config.pages,this.unlocked+5);
     this.pendingMutation=false;this.move(scenes.READING);
    }
   }
  }
  if(active.has(this.scene)){
   this.hiddenProgress+=dt*config.progressPerSecond;
   this.textCorruptionLevel=Math.max(this.textCorruptionLevel,Math.min(1,this.hiddenProgress/50));
   if(this.scene===scenes.PLATFORM&&this.hiddenProgress>=25)this.move(scenes.RUNNER);
   if(this.scene===scenes.RUNNER&&this.hiddenProgress>=50)this.move(scenes.WORLD_3D);
   this.invulnerability=Math.max(0,this.invulnerability-dt);this.slow=Math.max(0,this.slow-dt);
  }
 }
}
