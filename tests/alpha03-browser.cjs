const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http');
const {chromium,webkit}=require('playwright');
const html=fs.readFileSync('index.html','utf8');
const legacyKey='ift-creator-alpha1',key='ift-creator-alpha3',original=key+'-legacy-original',recovery=key+'-recovery';
const legacy=JSON.stringify({meta:{schemaVersion:1,name:'Synthetic legacy draft',creator:'Fixture',startYear:2027},leagues:[{id:'league_test',name:'Test League',abbrev:'TL',prestige:60,dues:10000,travelCost:4500,baseSponsorPerGame:3000,games:14,divisionCount:1,divisionMeetings:1}],franchises:['Sioux City','Omaha','Wichita','Lincoln','Des Moines','Sioux Falls'].map((city,i)=>({id:'team_'+i,city,state:['IA','NE','KS','NE','IA','SD'][i],name:'Fixture '+i,abbrev:'T'+i,leagueId:'league_test',primaryColor:'#c93d48',prestigeSeed:60,startingCash:150000,arena:{name:'Events Center',capacity:3500,rentPerGame:6500},fanBase:1700,ticketPrice:20}))});
(async()=>{const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){const browser=await engine.launch();try{const ctx=await browser.newContext({acceptDownloads:true,viewport:{width:390,height:844}});const page=await ctx.newPage();page.on('pageerror',e=>console.error(name,e));await page.goto(url);await page.evaluate(([k,v])=>localStorage.setItem(k,v),[legacyKey,legacy]);await page.reload();
assert.equal(await page.getByLabel('Universe name',{exact:true}).inputValue(),'Synthetic legacy draft');
assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
await page.getByLabel('Universe name',{exact:true}).fill('Edited synthetic draft');
assert.equal(await page.evaluate(k=>localStorage.getItem(k),legacyKey),legacy);
assert.equal(JSON.parse(await page.evaluate(k=>localStorage.getItem(k),original)).raw,legacy);
const previous=await page.evaluate(k=>localStorage.getItem(k),key);
await page.getByLabel('Creator',{exact:true}).fill('Updated fixture');
assert.equal(await page.evaluate(k=>localStorage.getItem(k),recovery),previous);
const download=async()=>{const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export game JSON',exact:true}).click()]);return JSON.parse(fs.readFileSync(await file.path(),'utf8'))};
let pack=await download();assert.equal(pack.meta.schemaVersion,1);
if(process.argv.includes('--ifcl')){
 await page.getByRole('button',{name:'IFCL',exact:true}).click();await page.getByRole('button',{name:'Configure national competition',exact:true}).click();await page.getByRole('button',{name:'Enabled: Off',exact:true}).click();await page.getByLabel('Competition name',{exact:true}).fill('National Fixture Cup');await page.getByLabel('Tournament teams',{exact:true}).fill('5');await page.getByLabel('Competition rules',{exact:true}).selectOption('Arena');
 pack=await download();assert.equal(pack.ifcl.enabled,true);assert.equal(pack.ifcl.name,'National Fixture Cup');assert.equal(pack.ifcl.size,5);assert.equal(pack.ifcl.rules,'Arena');assert.deepEqual(pack.ifcl.participants,['league_test']);
 await page.reload();await page.getByRole('button',{name:'IFCL',exact:true}).click();assert.equal(await page.getByLabel('Competition name',{exact:true}).inputValue(),'National Fixture Cup');
 await page.getByRole('button',{name:'Universe',exact:true}).click();
}

if(process.argv.includes('--staff91')){
 await page.getByRole('button',{name:'Staff',exact:true}).click();await page.getByRole('button',{name:'Add staff member',exact:true}).click();
 assert.equal(await page.getByLabel('Staff name',{exact:true}).count(),0);await page.getByLabel('Assigned franchise',{exact:true}).selectOption('team_0');await page.getByLabel('Annual salary ($)',{exact:true}).fill('18000');await page.getByLabel('Contract duration (years)',{exact:true}).fill('3');
 await page.getByRole('button',{name:'OC · Offensive Coordinator',exact:true}).click();await page.getByLabel('Offense',{exact:true}).fill('78');
 pack=await download();assert.equal(pack.staff.length,1);assert.equal(pack.staff[0].name,undefined);assert.equal(pack.staff[0].salary,18000);assert.equal(pack.staff[0].years,3);assert.deepEqual(pack.staff[0].positions,['HC','OC']);assert.equal(pack.staff[0].attributes.Offense,78);
 await page.reload();await page.getByRole('button',{name:'Staff',exact:true}).click();assert.equal(await page.getByLabel('Staff name',{exact:true}).count(),0);assert.equal(await page.getByLabel('Annual salary ($)',{exact:true}).inputValue(),'18000');await page.getByRole('button',{name:'Universe',exact:true}).click();
}

const next=JSON.parse(await page.evaluate(k=>localStorage.getItem(k),key));const inactive=next.franchises.pop();inactive.status='dormant';inactive.formerLeagueId=inactive.leagueId;inactive.formerLeagueName=next.leagues[0].name;inactive.leagueId=null;next.inactiveFranchises.push(inactive);next.rivalryPairs.push([next.franchises[0].id,inactive.id]);next.franchises[0].marketCity='Sioux City';next.franchises[0].marketState='IA';next.franchises[0].city='Siouxland';
page.once('dialog',d=>d.accept());await page.locator('#file').setInputFiles({name:'schema2.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(next))});
await page.getByText(/5 active · 1 inactive/).waitFor();pack=await download();assert.equal(pack.meta.schemaVersion,2);assert.deepEqual(pack.inactiveFranchises,next.inactiveFranchises);assert.deepEqual(pack.rivalryPairs,next.rivalryPairs);assert.equal(pack.franchises[0].city,'Siouxland');assert.equal(pack.franchises[0].marketCity,'Sioux City');
await page.getByRole('button',{name:'Inactive',exact:true}).click();await page.getByRole('heading',{name:'Inactive franchise details'}).waitFor();assert.equal(await page.locator('label').filter({has:page.locator('span').getByText('Status',{exact:true})}).locator('select').inputValue(),'dormant');
await page.reload();await page.getByText(/5 active · 1 inactive/).waitFor();assert.equal(await page.evaluate(k=>localStorage.getItem(k),legacyKey),legacy);
const other=await ctx.newPage();await other.goto(url);await other.getByLabel('Universe name',{exact:true}).fill('Concurrent edit');await page.getByText(/Another tab changed storage/).waitFor();await page.getByLabel('Universe name',{exact:true}).fill('Stale edit');await page.getByText(/NOT SAVED/).waitFor();assert.equal(JSON.parse(await page.evaluate(k=>localStorage.getItem(k),key)).meta.name,'Concurrent edit');
await ctx.close();console.log(name+': legacy migration, recovery, schema 1/2 exports, inactive UI, reload and concurrent draft protection passed');}finally{await browser.close();}}}finally{await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
