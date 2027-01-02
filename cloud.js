'use strict';
/* ===== 雲端存檔：存在玩家自己的 Claude 帳號下，各裝置同步。
 每一格記住「上次同步的版本」base：只有一邊變過就用新的那邊，兩邊都變過就問玩家，不會自動蓋掉 ===== */
const Cloud=(()=>{
 const SL=['auto','1','2','3'], NM={auto:'自動存檔',1:'存檔一',2:'存檔二',3:'存檔三'}, BK='liubei-new2-base';
 let col=null,st='wait',when='',seen={},base={},timer={},flying={},first={},asking=false,lastRead=0,pulling=false,queue=new Set(),mem=null,stop=null;
 try{base=JSON.parse(localStorage.getItem(BK))||{}}catch{}
 const setBase=(k,ts)=>{base[k]=ts;try{localStorage.setItem(BK,JSON.stringify(base))}catch{}};
 const dev=()=>/iPad|Tablet/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent)?'平板':/Mobi|Android|iPhone/.test(navigator.userAgent)?'手機':'電腦';
 const now=()=>{const d=new Date();return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
 const TXT={wait:()=>'雲端存檔：連線中…',on:()=>`雲端存檔已開啟${when?`，${when} 同步`:''}`,busy:()=>'雲端存檔：上傳中，先別關掉…',off:()=>typeof WEB!='undefined'?WEB.off():'雲端存檔沒有開啟，進度只存在這台裝置。請先登入 Claude，再打開這一頁。',err:()=>`雲端暫時連不上${typeof WEB!='undefined'&&WEB.last?`（${WEB.last.replace(/。$/,'')}）`:''}，進度先存在這台，連上後會補傳。`,full:()=>typeof WEB!='undefined'&&!WEB.ses?WEB.off():'雲端不接受這次存檔，進度只存在這台裝置。'};
 /* 存讀檔裡直接寫出：登入哪個帳號、雲端上現在是哪一份、這台是哪一份，並且可以自己決定要用哪邊 */
 let sure='',msg='';const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 function nowPaint(){const on=!!col?.refresh,c=seen.auto,l=local('auto'),same=c&&l&&c.ts===l.ts;$('cnow').hidden=!on;if(!on)return;if(!same&&msg.includes('已經傳'))msg='';
  $('cnowt').innerHTML=`帳號：<b class="acn"></b><br>雲端上的自動存檔：${c?esc(sub(c)):'還沒有'}<br>這台的自動存檔：${l?esc(sub({...l,dev:''})):'還沒有'}<br>${msg?`<b class="got">${msg}</b>`:c&&l?same?'<b class="got">兩邊一樣</b>':'<b class="bad">兩邊不一樣</b>':''}`;$('cnowt').querySelector('.acn').textContent=typeof WEB!='undefined'&&WEB.ses?.name||'';
  $('cdn').disabled=!c||same||st=='busy'||pulling;$('cup').disabled=!l&&!P||same||st=='busy'||pulling;$('cdn').textContent=sure=='dn'?'再按一次，換成雲端的':'把雲端的拿下來';$('cup').textContent=sure=='up'?'再按一次，蓋過雲端的':'把這台的傳上去'}
 function paint(){for(const id of['cst','cst2'])if($(id)){$(id).textContent=TXT[st]();$(id).dataset.st=st}
  const a=store().auto;$('tgo').hidden=!a&&st!='wait';$('tgo').disabled=st=='wait';$('tgo').textContent=st=='wait'?'讀取雲端進度…':'繼續遊戲';nowPaint();$('csync').hidden=!(col?.refresh);$('csync').disabled=pulling||st=='busy';$('csync').textContent=pulling?'同步中…':'立即同步';if(!$('files').hidden)drawFiles($('fnote').textContent)}
 const go=s=>{st=s;paint()};
 const local=k=>store()[k], write=(k,v)=>{put(k,v,1)};
 const parse=d=>{try{const v=JSON.parse(d.json);return v&&v.P?{...v,ts:d.ts,dev:d.dev}:null}catch{return null}};
 const sub=v=>`${v.at}，平均 Lv ${v.lv}，${v.P.gold} 金，${v.t}${v.dev?`（${v.dev}）`:''}`;
 const idle=()=>$('loot').hidden&&$('talk').hidden&&$('intro').hidden&&$('inf').hidden&&(scene=='title'||!busy&&!moving&&!TestReal&&!inArena()&&(scene!='battle'||S?.phase=='player'&&mode=='idle'));
 const playing=k=>k=='auto'&&scene!='title';
 /* 比對一格 */
 function check(k){const c=seen[k],l=local(k),b=base[k];if(!c){if(l&&!flying[k])push(k);return}
  if(l&&l.ts===c.ts){setBase(k,c.ts);return}
  if(l&&c.ts===b){push(k);return}
  if((!l||l.ts===b)&&!playing(k)){write(k,c);setBase(k,c.ts);return}
  queue.add(k);ask()}
 /* 兩邊不一樣：等玩家有空再問 */
 async function ask(){if(asking)return;asking=true;while(queue.size){if(!idle()){await new Promise(r=>setTimeout(r,700));continue}
   const k=[...queue][0];queue.delete(k);const c=seen[k],l=local(k);if(!c||!l||c.ts===l.ts||c.ts===base[k])continue;
   const only=l.ts===base[k],i=await talk(null,only?'另一台裝置有新的進度':`${NM[k]}：兩邊的進度不一樣`,`雲端：${sub(c)}\n這台：${sub(l)}\n\n沒選的那份會留在這台的「換下來的進度」，之後還能讀回來。`,only?['換成新的進度','留在這台的']:['用雲端的','用這台的']);
   const c2=seen[k]||c;write('old',i?c2:local(k)||l);setBase(k,c2.ts);
   if(!i){write(k,c2);if(playing(k))load(store().auto)}else{const v={...local(k),ts:Date.now()};write(k,v);push(k)}paint()}asking=false}
 /* 成就：兩邊合起來 */
 let achT=0;const achIn=d=>{let o={};try{o=JSON.parse(d?.json||'{}')}catch{}if(achMerge(o)&&Object.keys(ACHV).length)achUp()};
 const achUp=()=>{if(!col)return;clearTimeout(achT);achT=setTimeout(async()=>{try{const s=await col.doc('lb-ach').get();if(s.metadata.fromCache)return;let o={};try{o=JSON.parse(s.exists?s.data().json:'{}')}catch{}if(achMerge(o))await col.doc('lb-ach').set({json:JSON.stringify(ACHV),ts:Date.now()})}catch{}},1500)};
 /* 上傳：同一格一次只傳一個，傳的時候又變了就再傳一次 */
 async function push(k){if(!col||queue.has(k)&&asking)return;if(flying[k]){flying[k]=2;return}const v=local(k);if(!v||v.ts===base[k])return;flying[k]=1;go('busy');
  /* 手機切走時只剩一瞬間，來不及先問再傳：剛才問過雲端、而且沒有別台的新進度，就直接傳 */
  const rush=document.hidden&&Date.now()-lastRead<36e5&&(!seen[k]||seen[k].ts===base[k]);
  try{if(Date.now()-lastRead>4000&&!rush){const s=await col.doc('lb-'+k).get();if(s.metadata.fromCache)throw{code:'unavailable'};lastRead=Date.now();seen[k]=s.exists?parse(s.data()):null;if(seen[k]&&seen[k].ts!==base[k]&&seen[k].ts!==v.ts){flying[k]=0;go('on');return check(k)}}
   const json=JSON.stringify({...v,dev:undefined});await col.doc('lb-'+k).set({json,ts:v.ts,dev:dev()});seen[k]={...v,dev:dev()};setBase(k,v.ts);when=now();const again=flying[k]==2||local(k).ts!==v.ts;flying[k]=0;go('on');if(again)dirty(k)}
  catch(e){flying[k]=0;const bad=['invalid_argument','quota_exceeded','not_granted','capability_disabled','capability_removed'].includes(e?.code);go(bad?'full':'err');if(!bad)dirty(k,20000)}}
 function dirty(k,ms=2500){if(!col||k=='old')return;const n=Date.now();first[k]??=n;clearTimeout(timer[k]);timer[k]=setTimeout(()=>{first[k]=undefined;timer[k]=0;push(k)},Math.max(0,ms<20000?Math.min(ms,first[k]+12000-n):ms))}
 const flush=()=>{for(const k of SL)if(timer[k]){clearTimeout(timer[k]);timer[k]=0;first[k]=undefined;push(k)}};
 async function start(){for(const k of SL){const l=local(k);if(l&&!l.ts){l.ts=1;write(k,l)}}paint();const quit=setTimeout(()=>{if(st=='wait')go('err')},9000);
  for(let i=0;i<20&&!window.claude?.use;i++)await new Promise(r=>setTimeout(r,250));
  if(!window.claude?.use){clearTimeout(quit);return go('off')}
  let db=null,id=null;try{const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);db=d;id=u&&await u.id()}catch{}
  if(!db||!id){clearTimeout(quit);return go('off')}
  col=db.collection('data/users/'+id);
  stop=col.onSnapshot(q=>{if(q.metadata.fromCache||q.metadata.hasPendingWrites)return;clearTimeout(quit);lastRead=Date.now();const n={};for(const d of q.docs)if(d.id.startsWith('lb-'))n[d.id.slice(3)]=parse(d.data());seen=n;achIn(q.docs.find(d=>d.id=='lb-ach')?.data());if(st!='busy'){when=now();st='on'}for(const k of SL)if(!flying[k])check(k);paint()},e=>{clearTimeout(quit);/* 暫時連不上，不要就此斷線，下次再試 */if(!col?.refresh||e?.code=='not_granted')col=null;go(e?.code=='not_granted'?'off':'err')})}
 addEventListener('visibilitychange',()=>{if(document.hidden)flush()});addEventListener('pagehide',flush);
 /* 正式版換帳號時重新連線；換成別的帳號，舊的比對紀錄就不能用 */
 const again=fresh=>{try{stop?.()}catch{}stop=null;col=null;for(const k in timer)clearTimeout(timer[k]);timer={};first={};flying={};seen={};lastRead=0;queue.clear();if(fresh){base={};try{localStorage.removeItem(BK)}catch{}}st='wait';paint();return start()};
 /* 手動存檔馬上傳；pull 立刻問一次雲端 */
 const now1=k=>{if(!col||k=='old')return;clearTimeout(timer[k]);timer[k]=0;first[k]=undefined;push(k)};
 const pull=async()=>{if(!col?.refresh||pulling)return;pulling=true;paint();try{await col.refresh()}finally{pulling=false;paint()}};
 /* 玩家自己決定用哪邊：要按兩次。被換掉的那份留在「換下來的進度」 */
 const force=async w=>{if(!col?.refresh||st=='busy')return;if(sure!=w){sure=w;msg='';paint();setTimeout(()=>{if(sure==w){sure='';paint()}},6000);return}sure='';queue.delete('auto');
  if(w=='dn'){await pull();const c=seen.auto;if(!c)return;if(scene=='battle'&&busy){msg='等我軍行動時再換。';return paint()}const l=local('auto');if(l&&l.ts!==c.ts)write('old',l);write('auto',c);setBase('auto',c.ts);queue.delete('auto');msg='';load(store().auto);return}
  if(scene!='title')save();const l=local('auto');if(!l)return;const v={...l,ts:Date.now()};write('auto',v);clearTimeout(timer.auto);timer.auto=0;first.auto=undefined;go('busy');
  try{const c=seen.auto;if(c)write('old',c);await col.doc('lb-auto').set({json:JSON.stringify({...v,dev:undefined}),ts:v.ts,dev:dev()});seen.auto={...v,dev:dev()};setBase('auto',v.ts);when=now();st='on';msg=`${when} 已經傳到雲端，可以換裝置了`}catch(e){st='err';msg='傳不上去：'+(WEB.last||'連不上')}paint()};
 return {force,now:now1,pull,get live(){return !!col?.refresh},again,ach:achUp,start,dirty,flush,paint,get st(){return st}}})();
