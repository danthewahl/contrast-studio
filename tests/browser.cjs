const assert = require('node:assert/strict');
const {chromium} = require('playwright');
(async()=>{
  let executablePath = process.env.CHROMIUM_BIN;
  let args=[];
  if(process.env.SPARTICUZ_MODULE){
    const vendor=(await import(process.env.SPARTICUZ_MODULE)).default;
    executablePath=await vendor.executablePath();
    args=vendor.args;
  }
  const browser=await chromium.launch({executablePath,args});
  try{
    for(const width of [320,390,1440]){
      const context=await browser.newContext({viewport:{width,height:900},permissions:['clipboard-read','clipboard-write']});
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',error=>errors.push(String(error)));
      const res=await page.goto(process.env.DEMO_URL || 'http://127.0.0.1:8732/dist/');
      assert.equal(res.status(),200);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>document.activeElement.id),'fg');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
      const fg=page.getByRole('textbox',{name:'Text color',exact:true});
      const bg=page.getByRole('textbox',{name:'Background color',exact:true});
      await fg.fill('#777');
      await bg.fill('#fff');
      assert.equal(await page.locator('#ratio').textContent(),'4.47:1');
      assert.equal(await page.locator('#aaNormal').textContent(),'Fail');
      assert.equal(await page.locator('#aaLarge').textContent(),'Pass');
      await fg.fill('#0008');
      assert.equal(await fg.getAttribute('aria-invalid'),'true');
      assert.equal(await page.locator('#preview').isVisible(),false);
      assert.equal(await page.getByRole('button',{name:'Swap colors'}).isDisabled(),true);
      await fg.fill('#000');
      assert.equal(await page.locator('#ratio').textContent(),'21.00:1');
      const picker=page.getByLabel('Pick text color');
      await picker.evaluate(element=>{element.value='#767676';element.dispatchEvent(new Event('input',{bubbles:true}));});
      assert.equal(await fg.inputValue(),'#767676');
      assert.equal(await page.locator('#aaNormal').textContent(),'Pass');
      const ratio=await page.locator('#ratio').textContent();
      await page.getByRole('button',{name:'Swap colors'}).click();
      assert.equal(await fg.inputValue(),'#FFFFFF');
      assert.equal(await bg.inputValue(),'#767676');
      assert.equal(await page.locator('#ratio').textContent(),ratio);
      await page.getByRole('button',{name:'Copy CSS'}).click();
      const copied=await page.evaluate(()=>navigator.clipboard.readText());
      assert.match(copied,/--text-color: #FFFFFF/);
      assert.match(copied,/--background-color: #767676/);
      assert.deepEqual(errors,[]);
      console.log('PASS: browser interaction, clipboard, labels, keyboard focus and width at '+width+'px');
      await context.close();
    }
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
