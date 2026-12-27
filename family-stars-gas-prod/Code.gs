/** 星星小隊 GAS v1.1.2 — 獨立家庭正式版 */
const VERSION_='1.1.2-family-prod', BOOK_='星星小隊 GAS｜正式家庭資料', TAB_='星星事件簿', HEAD_=['版本','請求識別碼','時間','操作','事件簽章','狀態快照'];
function doGet(){return HtmlService.createHtmlOutputFromFile('Index').setTitle('星星小隊｜家庭版').addMetaTag('viewport','width=device-width, initial-scale=1, viewport-fit=cover');}
function initScriptPropertiesTemplate(){
  if(!email_()||email_()!==String(Session.getEffectiveUser().getEmail()||'').toLowerCase())throw Error('請由編輯器擁有者執行');
  const p=PropertiesService.getScriptProperties();if(!p.getProperty('SHEET_ID'))p.setProperty('SHEET_ID','請貼上試算表 ID');
  if(!p.getProperty('OWNER_EMAIL'))p.setProperty('OWNER_EMAIL','請貼上擁有者 Email');
  Logger.log('專案設定 → 指令碼屬性：填寫 SHEET_ID、OWNER_EMAIL；再於編輯器執行 setupProduction。');
}
function email_(){return String(Session.getActiveUser().getEmail()||'').trim().toLowerCase();}
function owner_(){const o=PropertiesService.getScriptProperties().getProperty('OWNER_EMAIL');if(!o||email_()!==o.toLowerCase()||!email_())throw Error('尚未授權此帳號');return o;}
function digest_(token){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,token,Utilities.Charset.UTF_8).map(b=>(b&255).toString(16).padStart(2,'0')).join('');}
function tokenValid_(t){return typeof t==='string'&&/^[0-9a-f]{64}$/.test(t)}
function constantEqual_(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==64||b.length!==64)return false;let d=0;for(let i=0;i<64;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
function authorize_(token){
 const p=PropertiesService.getScriptProperties(),a=email_(),o=p.getProperty('OWNER_EMAIL');if(p.getProperty('ENV')!=='PROD')throw Error('請先完成正式版初始化');if(a&&o&&a===o.toLowerCase())return 'owner';
 const hash=p.getProperty('PAIR_HASH');if(p.getProperty('ENV')!=='PROD'||p.getProperty('PAIR_ENABLED')!=='true'||!hash||!tokenValid_(token)||!constantEqual_(digest_(token),hash))throw Error('請先輸入有效家庭配對碼');
 return 'paired';
}
function configurePairing(token){
 owner_();if(!tokenValid_(token))throw Error('配對碼格式錯誤');
 return withLock_(()=>{owner_();const p=PropertiesService.getScriptProperties();if(p.getProperty('ENV')!=='PROD')throw Error('請先完成正式版初始化');p.setProperties({PAIR_HASH:digest_(token),PAIR_ENABLED:'true'});return {ok:true}});
}
function revokePairing(){owner_();return withLock_(()=>{owner_();PropertiesService.getScriptProperties().setProperty('PAIR_ENABLED','false');return {ok:true}})}
function pairingOwnerStatus(){owner_();const p=PropertiesService.getScriptProperties();return {enabled:p.getProperty('PAIR_ENABLED')==='true'};}
function withLock_(fn){const l=LockService.getScriptLock();l.waitLock(10000);try{return fn()}finally{l.releaseLock()}}
function sheet_(){const p=PropertiesService.getScriptProperties(),id=p.getProperty('SHEET_ID');if(p.getProperty('ENV')!=='PROD'||!id||id.startsWith('請貼上'))throw Error('請先執行 setupProduction()');const ss=SpreadsheetApp.openById(id);if(ss.getName()!==BOOK_)throw Error('正式資料來源不符，停止讀寫');const sh=ss.getSheetByName(TAB_);if(!sh)throw Error('請先執行 setupProduction()');return sh;}
function setupProduction(){
  const a=email_(),eff=String(Session.getEffectiveUser().getEmail()||'').toLowerCase();
  if(!a||a!==eff)throw Error('僅擁有者可初始化');
  const cfg=PropertiesService.getScriptProperties(),configuredId=cfg.getProperty('SHEET_ID'),configuredOwner=cfg.getProperty('OWNER_EMAIL');
  let ss=SpreadsheetApp.getActiveSpreadsheet();
  if(!ss){if(!configuredId||configuredId.startsWith('請貼上')||configuredOwner!==a)throw Error('獨立專案請先設定 SHEET_ID 與 OWNER_EMAIL');ss=SpreadsheetApp.openById(configuredId);}
  if(!ss||ss.getName()!==BOOK_)throw Error('只允許獨立正式家庭資料試算表');
  return withLock_(()=>{const p=PropertiesService.getScriptProperties(),o=p.getProperty('OWNER_EMAIL'),id=p.getProperty('SHEET_ID');
    if(p.getProperty('ENV')&&p.getProperty('ENV')!=='PROD')throw Error('不可轉換測試環境');
    if(o&&!o.startsWith('請貼上')&&o!==a)throw Error('擁有者不符');
    if(id&&!id.startsWith('請貼上')&&id!==ss.getId())throw Error('資料來源不符');
    p.setProperties({OWNER_EMAIL:a,SHEET_ID:ss.getId(),ENV:'PROD'});
    let sh=ss.getSheetByName(TAB_);if(!sh)sh=ss.insertSheet(TAB_);
    if(!sh.getLastRow()){sh.appendRow(HEAD_);sh.setFrozenRows(1);}
    if(sh.getLastRow()===1){verifyHeaders_(sh);sh.appendRow([0,'INIT',new Date(),'INIT','INIT',JSON.stringify(seed_())]);SpreadsheetApp.flush()}
    read_(sh);return '家庭正式版已初始化';
  })
}
const ICONS_=['🌟','⭐','🐯','🐰','🐻','🐼','🐱','🐶','🦊','🐨','🐹','🦁','🦄','🐲','🐸','🐧','🐥','🦋','🐙','🐬','🐝','🦖','🦕','🦉','🎒','📚','✏️','📝','🧹','🪥','🛏️','🧸','🏀','⚽','🎨','🎵','🎹','🧩','🚲','🛝','🛼','🏊','🏆','🎮','🎁','🎈','🎀','🎂','🍦','🍿','🍎','🍓','🍉','🍇','🧁','🍪','🌈','🌻','🌷','🌙','☀️','🚀','🛸','🏰','🎠','💎','💖','🍀','🪴','🫧','🧠','🦷','💧','🍽️','👟','🧦','👕','🧼','🛒','📖','💪','🤝'];
function icon_(x){if(typeof x!=='string'||!ICONS_.includes(x))throw Error('請選擇內建圖案');return x}
function seed_(){return {names:['小虎','小兔'],appearance:{title:'星星小隊',slogan:'每天一點努力，收集好多星星！',hero:'🌟',avatars:['🐯','🐰']},log:[],tasks:[['🎒','整理書包',5],['✏️','完成功課',10],['📚','閱讀 20 分鐘',10],['🧹','幫忙做家事',10],['🪥','睡前刷牙',5]],shop:[['🍦','選一次點心',30],['🎮','遊戲 20 分鐘',50],['🍿','挑一部家庭電影',80]]}}
function verifyHeaders_(sh){const h=sh.getRange(1,1,1,HEAD_.length).getValues()[0];if(JSON.stringify(h)!==JSON.stringify(HEAD_))throw Error('欄位不符，停止讀寫');}
function read_(sh){
  verifyHeaders_(sh);const n=sh.getLastRow();if(n<2||n>100002)throw Error('事件簿需維護，停止讀寫');
  const rows=sh.getRange(2,1,n-1,6).getValues();let data=null;
  for(let i=0;i<rows.length;i++){
    const row=rows[i];if(row[0]!==i)throw Error('版本序列異常');
    const value=JSON.parse(row[5]);
    if(value.schema==='event-v1'){
      if(!data||value.action!==row[3]||JSON.stringify([value.action,value.args])!==row[4])throw Error('事件簿內容異常');
      data=apply_(data,value.action,value.args,row[1],value.day,value.time,true);
    }else{if(i!==0||!Array.isArray(value.names)||!Array.isArray(value.tasks)||!Array.isArray(value.shop)||!Array.isArray(value.log))throw Error('快照格式異常');data=value;}
  }
  return {rows,rev:rows.at(-1)[0],data};
}
function dto_(r){const today=day_(),s=r.data,latest=s.log.slice(0,200),ids=new Set(latest.map(l=>l.id));return {version:VERSION_,rev:r.rev,data:{...s,log:[...latest,...s.log.filter(l=>l.date===today&&!ids.has(l.id))],historyCount:s.log.length,balances:s.names.map((_,k)=>point_(s,k))},icons:ICONS_,day:today,url:ScriptApp.getService().getUrl()||''}}
function day_(){return Utilities.formatDate(new Date(),'Asia/Taipei','yyyy-MM-dd')}
function point_(s,k){return s.log.filter(l=>l.k===k).reduce((n,l)=>n+l.v,0)}
function str_(x,max,allowEmpty=false){if(typeof x!=='string'||x.length>max||(!allowEmpty&&!x.trim())||/[\u0000-\u001f]/.test(x))throw Error('欄位格式錯誤');return x.trim()}
function idx_(i,n){if(!Number.isInteger(i)||i<0||i>=n)throw Error('選項已失效');return i}
function canonical_(x){const a=x.args;if(!a||typeof a!=='object'||Array.isArray(a))throw Error('格式錯誤');
 let args;if(x.action==='take')args={k:a.k,shop:a.shop===true,j:a.j};
 else if(x.action==='undo')args={id:a.id};
 else if(x.action==='rename')args={names:a.names};
 else if(x.action==='profile')args={names:a.names,title:a.title,slogan:a.slogan,hero:a.hero,avatars:a.avatars};
 else if(x.action==='edit')args={shop:a.shop===true,j:a.j,name:a.name,v:a.v,note:a.note||'',hidden:a.hidden===true,extra:a.extra,...(a.icon===undefined?{}:{icon:a.icon})};
 else throw Error('不支援的操作');
 // Only valid scalar fields and bounded strings/arrays are preserved. No incoming auth token is copied into journal.
 return {id:x.id,rev:x.rev,action:x.action,args};
}
function signature_(x){return JSON.stringify([x.action,x.args])}
function apply_(data,action,args,id,today,time,replay=false){
  if(!args||typeof args!=='object'||Array.isArray(args))throw Error('格式錯誤');
  const s=replay?data:JSON.parse(JSON.stringify(data));
  if(action==='take'){
    const k=idx_(args.k,s.names.length),shop=args.shop===true,arr=shop?s.shop:s.tasks,j=idx_(args.j,arr.length),[icon,n,v,note,hidden]=arr[j];if(hidden)throw Error('此項目已停用');
    if(!shop&&s.log.some(l=>l.k===k&&l.j===j&&l.v>0&&l.date===today))throw Error('今天已完成');
    if(shop&&point_(s,k)<v)throw Error('星星不足');
    s.log.unshift({id,n,k,j,v:shop?-v:v,date:today,time:time||Utilities.formatDate(new Date(),'Asia/Taipei','HH:mm')});
  }else if(action==='undo'){
    let j=s.log.findIndex(l=>l.id===args.id);idx_(j,s.log.length);const l=s.log[j];if(point_(s,l.k)-l.v<0)throw Error('撤銷後星星不足');s.log.splice(j,1);
  }else if(action==='profile'){
    if(!Array.isArray(args.names)||args.names.length!==s.names.length||!Array.isArray(args.avatars)||args.avatars.length!==s.names.length)throw Error('孩子欄位不符');
    s.names=args.names.map(n=>str_(n,12));s.appearance={title:str_(args.title,24),slogan:str_(args.slogan,60,true),hero:icon_(args.hero),avatars:args.avatars.map(icon_)};
  }else if(action==='rename'){
    if(!Array.isArray(args.names)||args.names.length!==s.names.length)throw Error('姓名數不符');s.names=args.names.map(n=>str_(n,12));
  }else if(action==='edit'){
    const shop=args.shop===true,arr=shop?s.shop:s.tasks,j=args.j===null?arr.length:idx_(args.j,arr.length);
    const name=str_(args.name,18),v=args.v;if(!Number.isInteger(v)||v<1||v>999)throw Error('星星數錯誤');
    if(arr.length>=50&&j===arr.length)throw Error('項目已滿');if(arr.some((x,i)=>i!==j&&x[1]===name))throw Error('名稱重複');
    if(!Array.isArray(args.extra)||args.extra.length>8)throw Error('自訂欄位過多');const extras=args.extra.map(x=>{if(!Array.isArray(x)||x.length!==2)throw Error('自訂欄位格式錯誤');return [str_(x[0],14),str_(x[1],36,true)]});
    arr[j]=[args.icon===undefined?(arr[j]?.[0]||(shop?'🎁':'🌟')):icon_(args.icon),name,v,str_(args.note||'',40,true),args.hidden===true,extras];
  }else throw Error('不支援的操作');
  return s;
}
function getStars(q){
  authorize_(q?.token);return withLock_(()=>{authorize_(q?.token);const sh=sheet_(),last=sh.getLastRow(),day=day_();
  if(q&&Number.isInteger(q.rev)&&q.rev===last-2&&q.day===day){verifyHeaders_(sh);if(sh.getRange(last,1,1,1).getValues()[0][0]===q.rev)return {unchanged:true,rev:q.rev,day};}
  return dto_(read_(sh));});
}
function getHistory(q){authorize_(q?.token);return withLock_(()=>{authorize_(q?.token);const r=read_(sheet_()),k=idx_(q.k,r.data.names.length),off=q.offset;
 if(!Number.isInteger(off)||off<0||off>r.data.log.length)throw Error('頁次無效');
 const all=r.data.log.filter(l=>l.k===k);return {rev:r.rev,rows:all.slice(off,off+100),count:all.length};});
}
function mutateStars(x){
  authorize_(x?.token);if(!x||!/^[-a-zA-Z0-9]{20,64}$/.test(String(x.id||''))||!Number.isInteger(x.rev)||typeof x.action!=='string'||x.action.length>12||JSON.stringify(x).length>4000)throw Error('請求格式錯誤');
  return withLock_(()=>{authorize_(x.token);const sh=sheet_(),r=read_(sh);x=canonical_(x);const sig=signature_(x),old=r.rows.find(a=>a[1]===x.id);
    if(old){if(old[4]!==sig)throw Error('請求識別碼衝突');return {...dto_(r),ok:true,duplicate:true}}
    if(x.rev!==r.rev)return {...dto_(r),ok:false,conflict:true};
    const day=day_(),time=Utilities.formatDate(new Date(),'Asia/Taipei','HH:mm');let data;try{data=apply_(r.data,x.action,x.args,x.id,day,time)}catch(e){return {...dto_(r),ok:false,rejected:true,reason:String(e.message||'操作未通過').slice(0,80)}}
    sh.appendRow([r.rev+1,x.id,new Date(),x.action,sig,JSON.stringify({schema:'event-v1',action:x.action,args:x.args,day,time})]);SpreadsheetApp.flush();
    return {...dto_({rev:r.rev+1,data}),ok:true};
  });
}

