import { chromium, devices } from 'playwright';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4173/I-got-ADHD/';
for(let attempt=0;attempt<40;attempt++){
 try{if((await fetch(url)).ok)break;}catch{}
 await new Promise(resolve=>setTimeout(resolve,300));
}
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
  assert.deepEqual(errors,[]);
  await context.close();
 }
}finally{await browser.close();}
