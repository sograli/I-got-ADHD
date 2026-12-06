import { chromium, devices } from 'playwright';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
const url='http://127.0.0.1:4173/I-got-ADHD/';
for(let attempt=0;attempt<40;attempt++){
 try{if((await fetch(url)).ok)break;}catch{}
 await new Promise(resolve=>setTimeout(resolve,300));
}
const worldChunk=(await readdir('dist/assets')).find(name=>/^world-3d-.+\.js$/.test(name));
assert.ok(worldChunk,'Missing bundled world');
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const options of [{viewport:{width:1280,height:720}},devices['iPhone 13']]){
  const context=await browser.newContext(options);
  await context.addInitScript(()=>{Math.random=()=>.5;});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url);
  await page.getByText('今天把这本书看完。',{exact:false}).waitFor();
  await page.getByRole('button',{name:'进入书房'}).click();
  await page.getByRole('button',{name:'低头看书'}).click();
  await page.getByText('河边的小镇每年都会收到一封信。',{exact:false}).waitFor();
  for(let p=1;p<=5;p++)await page.getByRole('button',{name:'读下一页'}).click();
  await page.getByRole('button',{name:'低头看书'}).click();
  const breath=page.getByRole('button',{name:'按住深呼吸'});
  await breath.scrollIntoViewIfNeeded();
  const position=await breath.boundingBox();
  if(options.hasTouch){
   const session=await context.newCDPSession(page);
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:position.x+position.width/2,y:position.y+position.height/2}]});
   await page.getByText('信封夹层里还藏着一小张地图。',{exact:false}).waitFor();
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
   await page.mouse.move(position.x+position.width/2,position.y+position.height/2);
   await page.mouse.down();
   await page.getByText('信封夹层里还藏着一小张地图。',{exact:false}).waitFor();
   await page.mouse.up();
  }
  assert.equal(await page.locator('#readingLabel').textContent(),'实体书 6 / 20');
  if(!options.hasTouch){
   const result=await page.evaluate(async chunk=>{
    const {createWorld}=await import(new URL('assets/'+chunk,location.href).href);
    const host=document.createElement('div');
    host.style.cssText='width:640px;height:360px';
    document.body.append(host);
    const energy=document.createElement('progress');
    energy.max=100;
    const state={coins:10,energy:0,skills:[],slow:0,hits:0,hurt(){this.hits++;}};
    const world=createWorld(host,energy,state);
    const canvas=host.querySelector('canvas');
    for(let i=0;i<420;i++)world.step(1/120,i===90);
    world.draw();
    const rendered=canvas.width>0&&canvas.height>0&&energy.value>0;
    const skill=state.skills.length===1;
    world.useSkill();
    world.dispose();
    host.remove();
    return {rendered,skill,removed:!canvas.isConnected,spent:state.skills.length===0};
   },worldChunk);
   assert.deepEqual(result,{rendered:true,skill:true,removed:true,spent:true});
  }
  assert.deepEqual(errors,[]);
  await context.close();
 }
}finally{await browser.close();}
