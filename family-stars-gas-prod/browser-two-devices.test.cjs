const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
test('兩個隔離瀏覽器：配對、加點、兌換、撤銷、撤銷配對',async()=>{
 let actor='owner@example.invalid',props={},rows=[],created=false;
 const sheet={getLastRow(){return rows.length},getRange(r,c,n,m){return {getValues(){return rows.slice(r-1,r-1+n).map(x=>x.slice(c-1,c-1+m))}}},appendRow(a){rows.push(a.slice())},setFrozenRows(){}};
 const book={getName(){return '星星小隊 GAS｜正式家庭資料'},getId(){return 'synthetic-sheet-id'},getSheetByName(){return created?sheet:null},insertSheet(){created=true;return sheet}};
 const ctx=vm.createContext({Date,JSON,Error,Number,String,Array,PropertiesService:{getScriptProperties(){return{getProperty:k=>props[k],setProperty:(k,v)=>{props[k]=v},setProperties:o=>Object.assign(props,o)}}},Session:{getActiveUser:()=>({getEmail:()=>actor}),getEffectiveUser:()=>({getEmail:()=> 'owner@example.invalid'})},SpreadsheetApp:{getActiveSpreadsheet:()=>book,openById:()=>book,flush(){}},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},Utilities:{DigestAlgorithm:{SHA_256:'SHA-256'},Charset:{UTF_8:'UTF-8'},computeDigest:(a,t)=>Array.from(crypto.createHash('sha256').update(t).digest()),formatDate:(d,z,f)=>f==='HH:mm'?'08:00':'2026-12-27'},ScriptApp:{getService:()=>({getUrl:()=>''})},Logger:{log(){}}});
 vm.runInContext(fs.readFileSync('Code.gs','utf8'),ctx);ctx.setupProduction();
 const mock="<script>window.google={script:{run:{withSuccessHandler(ok){return {withFailureHandler(fail){return new Proxy({},{get(_,fn){return async(arg)=>{try{const r=await fetch('/rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fn,arg,owner:location.search.includes('owner=1')})});const x=await r.json();if(x.error)fail({message:x.error});else ok(x.result)}catch(e){fail(e)}}}})}}}}}}</script>";
 const html=fs.readFileSync('Index.html','utf8').replace('<script>',mock+'<script>');
 const server=http.createServer(async(req,res)=>{if(req.url==='/rpc'){let b='';for await(const x of req)b+=x;let a=JSON.parse(b);actor=a.owner?'owner@example.invalid':'';let out;try{if(!['getStars','mutateStars','getHistory','configurePairing','revokePairing','pairingOwnerStatus'].includes(a.fn))throw Error('deny');out={result:ctx[a.fn](a.arg)}}catch(e){out={error:e.message}}res.setHeader('content-type','application/json');res.end(JSON.stringify(out));return}res.setHeader('content-type','text/html; charset=utf-8');res.end(html)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 let browser;try{browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--single-process']});
 const a=await browser.newContext({viewport:{width:390,height:844}}),b=await browser.newContext({viewport:{width:390,height:844}}),owner=await a.newPage(),guest=await b.newPage();
 let errors=[];for(const p of [owner,guest])p.on('pageerror',e=>errors.push(e.message));
 await owner.goto(url+'/?owner=1');await owner.locator('#score').getByText('0',{exact:true}).waitFor();
 await owner.getByRole('button',{name:'家庭配對',exact:true}).first().click();await owner.getByRole('button',{name:'產生新配對碼'}).click();
 const token=await owner.locator('dialog input[readonly]').inputValue();assert.match(token,/^[0-9a-f]{64}$/);await owner.getByRole('button',{name:'完成',exact:true}).click();
 await guest.goto(url);await guest.locator('#pairEntry').waitFor();assert(!((await guest.locator('body').innerText()).includes('小虎')));
 await guest.locator('#pairCode').fill(token);await guest.getByRole('button',{name:'連接家庭'}).click();await guest.locator('#score').getByText('0',{exact:true}).waitFor();
 for(const n of [10,20,30]){await owner.getByRole('button',{name:'＋10 ★',exact:true}).first().click();await owner.locator('#score').getByText(String(n),{exact:true}).waitFor()}await guest.locator('#score').getByText('30',{exact:true}).waitFor({timeout:10000});
 await guest.getByRole('button',{name:'換獎勵',exact:true}).click();await guest.getByRole('button',{name:'兌換',exact:true}).first().click();await guest.getByRole('button',{name:'確認兌換',exact:true}).click();await guest.locator('#score').getByText('0',{exact:true}).waitFor();await owner.locator('#score').getByText('0',{exact:true}).waitFor({timeout:10000});
 await guest.getByRole('button',{name:'紀錄',exact:true}).click();await guest.getByRole('button',{name:'撤銷',exact:true}).first().click();await guest.getByRole('button',{name:'確認撤銷',exact:true}).click();await guest.locator('#score').getByText('30',{exact:true}).waitFor();await owner.locator('#score').getByText('30',{exact:true}).waitFor({timeout:10000});
 await guest.reload();await guest.locator('#score').getByText('30',{exact:true}).waitFor();await owner.getByRole('button',{name:'家庭配對',exact:true}).first().click();await owner.getByRole('button',{name:'撤銷配對',exact:true}).click();await guest.locator('#pairEntry').waitFor({timeout:10000});assert(!((await guest.locator('body').innerText()).includes('小虎')));
 assert.deepEqual(errors,[]);assert.equal(rows.length,7);assert(!JSON.stringify(rows).includes(token));
 }finally{if(browser)await browser.close();server.close()}
});
