'use strict';
/* ===== 正式版專用：連到 Google 後台。沒有設定網址時，遊戲照常能玩，只是沒有雲端和留言 ===== */
const WEB=(()=>{const URL_=(window.LB_API||'').trim(), SK='liubei-web';let ses=null,cid='';try{ses=JSON.parse(localStorage.getItem(SK));cid=localStorage.getItem('liubei-cid')||''}catch{}
 if(!cid){cid=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('liubei-cid',cid)}catch{}}
 const keep=s=>{ses=s;try{s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK)}catch{}};
 const MSG={net:'連不上，請檢查網路後再試一次。',busy:'現在很多人在用，請過一下再試。',slow:'太快了，請過 20 秒再試。',login:'登入已經過期，請重新登入。',taken:'這個名字已經有人用了，換一個吧。',name:'這個名字不能用，請換一個（2 到 12 個字）。',wrong:'名字或密碼不對。',code:'重設碼不對，或是已經過期。',admin:'管理密碼不對。',gone:'這則留言已經不在了。',input:'內容不完整，請再看一次。',big:'存檔太大，傳不上去。',nouser:'沒有這個帳號。',server:'後台出了問題，請過一下再試。',off:'這個版本還沒接上後台。'};
 const err=c=>Object.assign(new Error(MSG[c]||MSG.server),{c});
 async function call(a,q={},live){if(!URL_)throw err('off');let j;const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);
  try{const r=await fetch(URL_,{method:'POST',body:JSON.stringify({a,...q}),signal:c.signal,keepalive:!!live,redirect:'follow'});j=await r.json()}catch{throw err('net')}finally{clearTimeout(t)}
  if(!j.ok)throw err(j.err);return j}
 /* 密碼不會離開這台裝置：先攪亂成另一串字再送出 */
 async function hash(name,pw){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pw),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('liubei:'+name.normalize('NFKC').trim().toLowerCase()),iterations:150000},k,256);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
 /* 存檔壓縮，大約剩四分之一 */
 const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
 const pack1=async s=>typeof CompressionStream=='undefined'?{p:s}:{z:b64(new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()))};
 const open1=async o=>o.z?new Response(new Blob([Uint8Array.from(atob(o.z),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text():o.p;
 const inn=async d=>({json:await open1(d),ts:d.ts,dev:d.dev}), outt=async d=>({...await pack1(d.json),ts:d.ts,dev:d.dev}), meta={fromCache:false,hasPendingWrites:false};
 const fail=e=>{last=e.message;if(e.c=='login'){keep(null);expired=true;setTimeout(()=>window.Acct?.paint())}throw{code:e.c=='login'?'not_granted':e.c=='big'?'quota_exceeded':'unavailable'}};let expired=false,last='';
 /* 給 cloud.js 用的資料庫外殼 */
 let pushN=0,pushing=0,fresh=null;
 const col={doc:id=>({get:async()=>{try{const k=id.slice(3),d=(await call('pull',{token:ses?.token,k})).docs[k],v=d&&await inn(d);return {exists:!!v,data:()=>v,metadata:meta}}catch(e){fail(e)}},
   set:async v=>{pushing++;try{await call('push',{token:ses?.token,k:id.slice(3),doc:await outt(v)},document.hidden)}catch(e){fail(e)}finally{pushing--;pushN++}}}),
  refresh:()=>fresh?.()??Promise.resolve(),
  /* 什麼時候問雲端：打開頁面、切回這一頁或這個視窗、打開存讀檔、按繼續遊戲；停在標題或大地圖時每分鐘一次 */
  onSnapshot(ok,no){let last=0,run=null,off=false;
   const go=()=>run??=(async()=>{if(!ses||off)return;last=Date.now();const me=ses.id;try{for(let i=0;i<3;i++){const n=pushN,r=await call('pull',{token:ses.token}),docs=[];for(const k in r.docs){const v=await inn(r.docs[k]);docs.push({id:'lb-'+k,data:()=>v})}if(off||ses?.id!=me)return;if(n!=pushN||pushing){await new Promise(r=>setTimeout(r,1200));continue}/* 問的時候剛好有上傳，拿到的可能是舊的，重問 */ok({docs,metadata:meta});return}}catch(e){try{fail(e)}catch(x){no(x)}}})().finally(()=>{run=null});
   const h=()=>{if(!document.hidden&&Date.now()-last>8000)go()},t=setInterval(()=>{if(!document.hidden&&Date.now()-last>60000&&(scene=='title'||scene=='map'&&!busy))go()},15000);
   fresh=go;go();document.addEventListener('visibilitychange',h);addEventListener('focus',h);addEventListener('online',h);return ()=>{off=true;fresh=null;clearInterval(t);document.removeEventListener('visibilitychange',h);removeEventListener('focus',h);removeEventListener('online',h)}}};
 window.claude={use:async n=>n=='db'?{collection:()=>col}:n=='user'?{id:async()=>URL_&&ses?ses.id:null}:null};
 return {get last(){return last},call,hash,keep,get ses(){return ses},get cid(){return cid},on:!!URL_,off:()=>!URL_?'雲端存檔還沒開放，進度只存在這台裝置。':expired?'登入已經過期，請重新登入，進度才會繼續同步。':'還沒登入，進度只存在這台裝置。登入後，換手機或電腦都能接著玩。'}})();
