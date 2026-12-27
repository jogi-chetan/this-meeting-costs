import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('engineering, sales and country presets, custom role and saved preferences',async({page})=>{
  await page.goto('/');
  await expect(page.locator('#hourly')).toHaveText('$675.00');
  await expect(page.locator('#estimated-cost')).toHaveText('$337.50');
  await page.getByLabel('Team preset').selectOption('Sales');
  await expect(page.locator('#hourly')).toHaveText('$1,090.00');
  await expect(page.locator('#attendee-count')).toHaveText('10 people');
  await page.getByLabel('Rate profile').selectOption('IN');
  await expect(page.locator('#hourly')).toHaveText('₹27,250.00');
  await page.getByRole('button',{name:'Add designation'}).click();
  await page.getByLabel('Designation for group 5').fill('Consultant');
  await expect(page.getByLabel('Hourly rate (INR) for group 5')).toHaveValue('2400');
  await page.getByLabel('Hourly rate (INR) for group 5').fill('3000');
  await page.getByLabel('People for group 5').fill('2');
  await expect(page.locator('#hourly')).toHaveText('₹33,250.00');
  await page.reload();
  await expect(page.locator('#hourly')).toHaveText('₹33,250.00');
  await page.getByRole('button',{name:'Remove Consultant group 5'}).click();
  await expect(page.locator('#hourly')).toHaveText('₹27,250.00');
});
test('quick mode, timer, pause, resume, end, receipt, reset and PNG download',async({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:'Quick',exact:true}).click();
  await page.getByLabel('Number of people').fill('4');
  await page.getByLabel('Average cost / hour (USD)').fill('90');
  await expect(page.locator('#hourly')).toHaveText('$360.00');
  await page.getByRole('button',{name:'Start meter'}).click();
  await expect(page.getByLabel('Number of people')).toBeDisabled();
  await expect(page.locator('#live-cost')).not.toHaveText('$0.00');
  await page.getByRole('button',{name:'Pause meter'}).click();
  const paused=await page.locator('#live-cost').textContent();
  await page.waitForTimeout(350);
  await expect(page.locator('#live-cost')).toHaveText(paused!);
  await page.getByRole('button',{name:'Resume meter'}).click();
  await expect(page.locator('#live-cost')).not.toHaveText(paused!);
  await page.getByRole('button',{name:'End meeting'}).click();
  await expect(page.getByRole('heading',{name:'Your meeting receipt'})).toBeVisible();
  await expect(page.locator('#receipt-items')).toContainText('4 × Attendees');
  await expect(page.locator('#receipt-total')).toHaveText((await page.locator('#live-cost').textContent())!);
  const pending=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download PNG'}).click();
  const download=await pending;expect(download.suggestedFilename()).toBe('this-meeting-costs-receipt.png');
  await page.getByRole('button',{name:'Start another meeting'}).click();
  await expect(page.locator('#live-cost')).toHaveText('$0.00');
  await expect(page.getByLabel('Number of people')).toBeEnabled();
});
test('rejects invalid rows, accepts zero, preserves separate mode drafts',async({page})=>{
  await page.goto('/');
  await page.getByLabel('People for group 1').fill('0');
  await expect(page.getByRole('button',{name:'Start meter'})).toBeDisabled();
  await page.getByLabel('People for group 1').fill('1');
  await page.getByLabel('Hourly rate (USD) for group 1').fill('0');
  await expect(page.getByRole('button',{name:'Start meter'})).toBeEnabled();
  await page.getByRole('button',{name:'Quick',exact:true}).click();
  await page.getByRole('button',{name:'Detailed',exact:true}).click();
  await expect(page.getByLabel('Hourly rate (USD) for group 1')).toHaveValue('0');
});
test('mobile fit and automated accessibility checks in ready and receipt states',async({page})=>{
  await page.setViewportSize({width:320,height:740});await page.goto('/');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const ready=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(ready.violations).toEqual([]);
  await page.getByLabel('Team preset').selectOption('Sales');
  await page.getByLabel('Rate profile').selectOption('IN');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole('button',{name:'Start meter'}).click();
  await page.getByRole('button',{name:'End meeting'}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const ended=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(ended.violations).toEqual([]);
});

test('no external runtime calls and receipt copy',async({page,context,browserName})=>{
  const external:string[]=[];
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173')&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:http://127.0.0.1:4173/')) external.push(r.url());});
  if(browserName==='chromium') await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/');
  await page.getByRole('button',{name:'Start meter'}).click();
  await page.getByRole('button',{name:'End meeting'}).click();
  await page.getByRole('button',{name:'Copy text'}).click();
  await expect(page.locator('#copy-status')).toContainText(/Receipt copied|Copy the selected/);
  if(browserName==='chromium') expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('THIS MEETING COSTS.');
  expect(external).toEqual([]);
});

test('finished hour generates a private-by-design social card and download fallback',async({page,context,browserName})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{write:async()=>{throw new Error('denied');},writeText:(value:string)=>{document.body.dataset.caption=value;return Promise.resolve();}}});
  });
  if(browserName==='chromium') await context.grantPermissions(['clipboard-read','clipboard-write']);
  const started=new Date('2027-01-01T10:00:00Z');
  await page.clock.setFixedTime(started);
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Share the damage.'})).toBeHidden();
  await page.getByRole('button',{name:'Start meter'}).click();
  await page.clock.setFixedTime(new Date(started.getTime()+3600000));
  await page.getByRole('button',{name:'End meeting'}).click();
  await expect(page.locator('#receipt-total')).toHaveText('$675.00');
  const card=page.locator('#share-preview');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('alt',/\$675\.00.*01:00:00.*6 attendees/);
  await expect.poll(()=>card.evaluate((img:HTMLImageElement)=>[img.naturalWidth,img.naturalHeight])).toEqual([1080,1080]);
  await page.getByRole('button',{name:'Copy caption'}).click();
  await expect(page.locator('#share-status')).toContainText(/Caption copied|Copy the selected/);
  await expect(page.locator('body')).toHaveAttribute('data-caption',/\$675\.00/);
  const pending=page.waitForEvent('download');
  await page.getByRole('button',{name:'Instagram',exact:true}).click();
  expect((await pending).suggestedFilename()).toBe('this-meeting-costs-share.png');
  await expect(page.locator('#share-open')).toHaveAttribute('href','https://www.instagram.com/');
  await page.getByRole('button',{name:'Start another meeting'}).click();
  await expect(page.getByRole('heading',{name:'Share the damage.'})).toBeHidden();
  await expect(card).not.toHaveAttribute('src', /blob:/);
});

test('all six sharing buttons invoke native PNG file sharing without caption or URL',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
    Object.defineProperty(navigator,'share',{configurable:true,value:async (data:ShareData)=>{
      const file=data.files?.[0];
      document.body.dataset.sharedFile=file?.name;
      document.body.dataset.sharedType=file?.type;
      document.body.dataset.sharedKeys=Object.keys(data).join(',');
      document.body.dataset.sharedCount=String(Number(document.body.dataset.sharedCount||0)+1);
    }});
  });
  await page.goto('/');
  await page.getByRole('button',{name:'Start meter'}).click();
  await page.getByRole('button',{name:'End meeting'}).click();
  const targets=['Share receipt image','X / Twitter','WhatsApp','LinkedIn','Facebook','Instagram'];
  for (const [i,name] of targets.entries()){
    await page.getByRole('button',{name,exact:true}).click();
    await expect(page.locator('body')).toHaveAttribute('data-shared-count',String(i+1));
    await expect(page.locator('body')).toHaveAttribute('data-shared-file','this-meeting-costs-share.png');
    await expect(page.locator('body')).toHaveAttribute('data-shared-type','image/png');
    await expect(page.locator('body')).toHaveAttribute('data-shared-keys','files');
  }
});

test('desktop sharing copies the PNG and offers the destination explicitly',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false});
    if(typeof ClipboardItem==='undefined'){
      Object.defineProperty(window,'ClipboardItem',{value:class {constructor(public items:Record<string,Blob>){} }});
    }
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{write:async (items:ClipboardItem[])=>{
      document.body.dataset.imageCopied=String(items.length);
    }}});
  });
  await page.goto('/');
  await page.getByRole('button',{name:'Start meter'}).click();
  await page.getByRole('button',{name:'End meeting'}).click();
  await page.getByRole('button',{name:'LinkedIn',exact:true}).click();
  await expect(page.locator('body')).toHaveAttribute('data-image-copied','1');
  await expect(page.locator('#share-status')).toContainText('Receipt image copied');
  await expect(page.locator('#share-open')).toHaveAttribute('href','https://www.linkedin.com/feed/');
});

test('wall has genuine source links, manual controls and opt-in embeds',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route(/https:\/\/(www\.linkedin\.com|platform\.twitter\.com|embed\.reddit\.com)\//, route=>route.fulfill({contentType:'text/html',body:'<p>Provider embed</p>'}));
  await page.goto('/');
  const wall=page.locator('#wall-track');
  await expect(wall.locator('article')).toHaveCount(10);
  await expect(wall.locator('iframe')).toHaveCount(0);
  await expect(wall.locator('a[href^="https://www.linkedin.com/posts/"]')).toHaveCount(5);
  await expect(wall.locator('a[href^="https://x.com/"]')).toHaveCount(2);
  await expect(wall.locator('a[href^="https://www.reddit.com/"]')).toHaveCount(3);
  await expect(page.getByRole('button',{name:'Play wall rotation'})).toBeVisible();
  await page.getByRole('button',{name:'Next post'}).click();
  await expect.poll(()=>wall.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
  await page.getByRole('button',{name:'Previous post'}).click();
  await expect.poll(()=>wall.evaluate(el=>el.scrollLeft)).toBeLessThan(4);
  await page.getByRole('button',{name:'Load original posts'}).click();
  await expect(wall.locator('iframe')).toHaveCount(10);
  await expect(page.getByRole('button',{name:'Hide original embeds'})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Hide original embeds'}).click();
  await expect(wall.locator('iframe')).toHaveCount(0);
});
