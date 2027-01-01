'use strict';
/* ===== 戰記與成就 =====
 戰記 P.rec：每個存檔一本。best 軍中之最、who 每位武將的履歷、log 主線與支線的征戰、lost 敗仗、cnt 累計
 成就 ACHV：跨存檔保留，只給印章和稱號，不給錢和裝備。主線打贏就不能重打，所以一輪只有一次機會
 戰鬥中的統計放在 S.st（跟著戰鬥一起存），打贏才寫進戰記 */
const AKEY='liubei-ach';
/* 主線：t 速戰回合（守城關改用 y）、d 全軍而退最多可以倒下幾隊、x 專屬 [名稱, 提示, 內容, 判斷] */
const ACH={
 s1:{t:6,d:0,x:['桃園初陣','兩員賊將，各有各的對手。','關羽打倒程遠志，張飛打倒鄧茂',()=>S.kb?.cyz=='gy'&&S.kb?.dm=='zf']},
 s2:{t:8,d:0,x:['雷不及身','抬頭看看天色。','整場沒有自己人被落雷劈到',()=>!S.ev.bolt0]},
 zz:{t:17,d:1,x:['破盡妖法','法壇越早倒越好。','第 10 回合以前，四座法壇全部打掉',()=>S.ev.altT<=10]},
 m:{t:10,d:1,x:['無雙','木刀也能殺出一條路。','同一個人一回合連斬 5 次',()=>(S.ev.mx||0)>=5]},
 s3:{t:11,d:0,x:['溫酒斬華雄','桌上那杯酒，還冒著熱氣。','酒涼之前，由關羽斬了華雄',()=>!!S.ev.wine]},
 s4:{t:18,d:1,x:['三英戰呂布','三個人，一個都不能少。','呂布退回關內以前，劉備、關羽、張飛都打中過他',()=>['lb','gy','zf'].every(k=>S.tri?.[k])]},
 x1:{t:0,d:2,y:['反守為攻','擊退夏侯惇，不是只撐到最後',()=>get('xhd')?.hp<=0],x:['客將無恙','有兩位朋友來幫忙。','趙雲和糜竺都沒有倒下',()=>get('zyun')?.hp>0&&get('miz')?.hp>0]},
 x2:{t:9,d:1,x:['霧中會師','中央那面旗子不是裝飾。','各路人馬在中央軍營會合',()=>!!S.ev.meet]},
 x3:{t:9,d:1,x:['秋毫無犯','有個人，一根頭髮都不能少。','甘夫人從頭到尾沒有損失一兵一卒',()=>!S.st?.gan?.t]},
 xw:{t:10,d:1,x:['林中有詐','樹林太安靜了。','提早識破伏兵',()=>!!S.ev.spot]},
 x4:{t:18,d:3,x:['隔岸觀水','泗水就在旁邊。','放水的時候，我軍沒有人泡在水裡',()=>!!S.ev.flood&&!S.ev.wet]},
 yw:{t:12,d:2,x:['雙雄同殞','兄弟倆感情很好。','兩回合內，先後打倒顏良和文醜',()=>S.kt?.yanl&&S.kt?.wchou&&Math.abs(S.kt.yanl-S.kt.wchou)<=1]}};
const AMAIN=Object.keys(ACH).filter(k=>STAGES[k]&&(!window.NO2||['s1','s2','zz','m','s3','s4'].includes(k)));
/* 整個遊戲的成就：[名稱, 內容, 判斷, 進度] */
const HITN=600, HEALN=1200, KILLN=7;
const HKS=()=>Object.keys(HUNTS).filter(k=>!['leo','bear','snake'].includes(k)&&(!window.NO2||k!='yin'));
const ACHG={
 sweep:['連破五陣','全軍破敵 5 次',()=>P.rec.cnt.sweep>=5,()=>[P.rec.cnt.sweep||0,5]],
 den:['山寨剋星','掃平 10 座山寨',()=>P.rec.cnt.den>=10,()=>[P.rec.cnt.den||0,10]],
 hunt:['山林之主','每一種狩獵都完成過',()=>HKS().every(k=>P.hdone?.[k]),()=>[HKS().filter(k=>P.hdone?.[k]).length,HKS().length]],
 drg:['屠龍','打倒火龍',()=>P.done.drg],
 god:['鎮四方','青龍、白虎、朱雀、玄武都打倒',()=>['azu','bhu','xwu','zque'].every(k=>P.done[k]),()=>[['azu','bhu','xwu','zque'].filter(k=>P.done[k]).length,4]],
 twn:['降雙凶','打倒饕餮和窮奇',()=>P.done.twn],
 si:['來去無蹤','縫好獵豹套裝',()=>!!P.yq?.sewn],
 star:['百鍊成鋼','一個人身上的武器、頭盔、盔甲、褲子和坐騎都練到三星',()=>P.party.some(u=>['w','h','a','l','f'].every(g=>u.eq[g]?.v==3))],
 hit:['一擊破陣',`一次攻擊造成 ${HITN} 以上的傷害`,()=>(P.rec.best.hit?.v||0)>=HITN],
 kill:['萬人敵',`一個人在一場仗裡打倒 ${KILLN} 隊`,()=>(P.rec.best.k?.v||0)>=KILLN],
 heal:['妙手回春',`一個人在一場仗裡治療 ${HEALN} 人`,()=>(P.rec.best.h?.v||0)>=HEALN]};
if(window.NO2)for(const k of['god','twn','si'])delete ACHG[k]; // 只開第一章時，拿不到的成就先不列
const TITLE=[[0,'織席販履'],[4,'桃園義士'],[10,'平原相'],[17,'徐州牧'],[25,'左將軍'],[33,'漢室皇叔']];
const recOf=p=>{const r=p.rec??={};r.best??={};r.who??={};r.log??=[];r.lost??={};r.cnt??={};r.ach??={};return r};
/* 成就存在另外一格；雲端只增不減，兩邊合起來就好，不會互相蓋掉 */
let ACHV={};try{ACHV=JSON.parse(localStorage.getItem(AKEY))||{}}catch{}
const achKeep=()=>{try{localStorage.setItem(AKEY,JSON.stringify(ACHV))}catch{}};
const achPut=k=>{const f=!ACHV[k];P.rec.ach[k]=1;if(f){const d=new Date();ACHV[k]={at:`${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()}`,df:P.diff||0};achKeep();Cloud.ach?.()}return f};
const achMerge=o=>{let c=0;for(const k in o||{})if(!ACHV[k]&&o[k]?.at){ACHV[k]=o[k];c=1}if(c)achKeep();return Object.keys(ACHV).some(k=>!o?.[k])};
const achN=()=>Object.keys(ACHV).filter(k=>ACHG[k]||ACH[k.split('.')[0]]).length, achAll=()=>AMAIN.reduce((n,k)=>n+3,0)+Object.keys(ACHG).length, titleOf=n=>n>=achAll()&&!window.NO2?'漢昭烈帝':TITLE.filter(t=>n>=t[0]).at(-1)[1];
/* 每一關的幾個成就：[代號, 名稱, 內容, 判斷, 是不是專屬, 提示] */
const achOf=id=>{const a=ACH[id];return a?[...(a.t?[[id+'.t','速戰速決',`${a.t} 回合內打贏`,()=>S.turn<=a.t]]:a.y?[[id+'.y',...a.y]]:[]),[id+'.d','全軍而退',a.d?`最多 ${a.d} 隊倒下`:'沒有一隊倒下',()=>fallen()<=a.d],[id+'.x',a.x[0],a.x[2],a.x[3],1,a.x[1]]]:[]};
const fallen=()=>S.units.filter(u=>!u.side&&!u.guest&&u.hp<=0).length;

/* ----- 戰鬥中的統計：誰正在出手，傷害就算誰的 ----- */
let acting=null;
const stOf=u=>(S.st??={})[u.id]??={n:u.name,d:0,k:0,t:0,j:0,h:0,sp:0,kd:0};
const wrapAct=(fn,f)=>async function(...z){const o=acting;acting=f(...z);try{return await fn(...z)}finally{acting=o}};
strike=wrapAct(strike,(a,d,o={})=>({u:a,n:o.tag||(o.counter?'反擊':o.again?'連擊':'攻擊')}));
cast=wrapAct(cast,(a,t,k)=>({u:a,n:SP[k]?.n||'戰法',heal:!!SP[k]?.heal,sp:!!SP[k]&&!SP[k].heal}));
ultGo=wrapAct(ultGo,u=>({u,n:ULT[u.sub]?.n||'絕招',heal:1}));
wineCut=wrapAct(wineCut,a=>({u:a,n:'溫酒一刀'}));
duel=wrapAct(duel,([a])=>({u:get(a),n:'單挑'}));
{const old=itmDo;itmDo=function(u,...z){const o=acting;acting={u,n:'物品',heal:1};try{return old(u,...z)}finally{acting=o}}}
{const old=hurt;hurt=function(t,...z){const q=t.hp,j=t.inj,r=old(t,...z),n=Math.max(0,q-t.hp),A=acting,a=A?.u;if(!S?.units)return r;
 if(!t.side){const s=stOf(t);s.t+=n;s.j+=Math.max(0,t.inj-j)}
 if(a&&!a.side&&t.side&&n){const s=stOf(a);s.d+=n;/* 殺敵：只算陣亡的士兵，野獸和大怪物不算 */if(!beast(t))s.kd=(s.kd||0)+clip(n-Math.max(0,t.inj-j),0,n);if(A.sp)s.sp+=n;if(!s.mx||n>s.mx.v)s.mx={v:n,by:A.n.replace(/^用|攻擊$|打中$|射$/g,'')||'攻擊',to:t.name,tn:S.turn};if(t.hp<=0){s.k++;(S.kb??={})[t.id]=a.id}
  if(t.id=='lvb'&&S.stage=='s4'&&!S.ev.back)(S.tri??={})[a.id]=1}
 if(t.side&&t.hp<=0)(S.kt??={})[t.id]??=S.turn;return r}}
{const old=cureMen;cureMen=function(t,n){const m=old(t,n),a=acting;if(S?.units&&m>0&&a?.heal&&!a.u.side&&!t.side)stOf(a.u).h+=m;return m}}
/* 各關專屬要看的事 */
{const old=check;check=async function(){if(S?.stage=='zz'&&S.phase!='over'&&!S.ev.altT&&!altars())S.ev.altT=S.turn;return old()}}
{const old=turnEv;turnEv=async function(){const F=ST().flood,on=F&&F.t==S.turn,c=on?F.cells():[];await old();if(on&&live(0).some(u=>!u.guest&&u.id!='dchan'&&c.some(([x,y])=>x==u.x&&y==u.y)&&'as'.includes(cell(u.x,u.y))))S.ev.wet=1}}

/* ----- 打完寫進戰記 ----- */
const RBEST={hit:['最大一擊','傷害'],k:['單場打倒最多部隊','隊'],kd:['單場殺敵最多','人'],d:['單場總傷害最高','傷害'],sp:['單場法術傷害最高','傷害'],t:['單場扛下最多傷害','人'],j:['單場最多傷兵','人'],h:['單場治療最多','人'],low:['最驚險的勝利','']};
const recSkip=()=>!P||!!TestReal||!S||S.stage=='arena';
function recEnd(id){if(recSkip())return null;const R=recOf(P),st=STAGES[id],nw=[],s=S.st||{},all=Object.entries(s).filter(([k])=>get(k)&&!get(k).side),base={st:st.n,tn:S.turn,day:P.day};
 const top=(k,v,o)=>{if(!(v>0))return;const b=R.best[k];if(b&&b.v>=v)return;if(b)nw.push([k,b.v]);R.best[k]={v,...base,...o}};
 for(const[k,x]of all){top('hit',x.mx?.v,{id:k,n:x.n,to:x.mx?.to,by:x.mx?.by,tn:x.mx?.tn});for(const f of['k','kd','d','sp','t','j','h'])top(f,x[f],{id:k,n:x.n})}
 const h=hero(),p=Math.round(100*h.hp/h.max);if(st.kind!='hunt'&&p<50&&(!R.best.low||p<R.best.low.v)){if(R.best.low)nw.push(['low',R.best.low.v]);R.best.low={v:p,...base,id:h.id,n:h.name,hp:h.hp}}
 /* 本場首功：傷害、打倒的隊數、治療，還有替大家扛下的傷害 */
 const pt=x=>x.d+x.k*120+x.h*1.1+x.t*.35,mv=all.sort((a,b)=>pt(b[1])-pt(a[1]))[0];
 for(const u of S.units)if(!u.side&&mate(u.id)&&!u.guest){const x=s[u.id]||{d:0,k:0,t:0,h:0},w=R.who[u.id]??={b:0,k:0,d:0,h:0,t:0,r:0,m:0};w.b++;w.k+=x.k;w.d+=x.d;w.kd=(w.kd||0)+(x.kd||0);w.h+=x.h;w.t+=x.t;if(u.hp<=0)w.r++;if(mv?.[0]==u.id)w.m++;if(x.d+x.h>(w.top?.v||0))w.top={v:x.d+x.h,d:x.d,h:x.h,k:x.k,st:st.n}}
 R.cnt.win=(R.cnt.win||0)+1;if(st.kind=='den')R.cnt.den=(R.cnt.den||0)+1;if(sweepOk()&&!live(1).length)R.cnt.sweep=(R.cnt.sweep||0)+1;
 if(!['den','hunt','raid'].includes(st.kind))R.log.push({id,n:st.n,tn:S.turn,f:fallen(),df:P.diff||0,m:mv?.[1].n||'',lost:R.lost[st.n]||0});
 const ac=achOf(id).map(a=>{const ok=!!a[3]();return {k:a[0],n:a[1],t:a[2],ok,x:a[4],f:ok&&achPut(a[0])}});
 return {id,mv,nw:nw.filter(([k])=>k!='low'||1).slice(0,4),ac}}
function recAll(){const o=[];recOf(P);for(const k in ACHG)if(!P.rec.ach[k]&&ACHG[k][2]()&&achPut(k))o.push({k,n:ACHG[k][0],t:ACHG[k][1],ok:1,f:1});return o}
{const old=gameOver;gameOver=async function(why){if(!recSkip()){const r=recOf(P),n=ST().n;r.lost[n]=(r.lost[n]||0)+1;r.cnt.lose=(r.cnt.lose||0)+1}return old(why)}}

/* ----- 畫面 ----- */
const stamp=(a,got)=>`<span class="stp${got?'':' off'}" aria-hidden="true">${got?a.slice(0,2):'？'}</span>`;
const mvTxt=x=>[x.d&&`造成 ${x.d} 傷害`,x.k&&`打倒 ${x.k} 隊`,x.kd&&`殺敵 ${x.kd} 人`,x.h&&`治療 ${x.h} 人`,x.t&&`扛下 ${x.t} 傷害`].filter(Boolean).slice(0,3).join('、');
const bestTxt=(k,b)=>k=='hit'?`${b.n}用${b.by=='攻擊'?'普通攻擊':b.by}打${b.to}，${b.v} 傷害`:k=='low'?`${b.n}只剩 ${b.v}% 的兵`:`${b.n}，${b.v} ${RBEST[k][1]}`;
/* 打完的戰功頁：沒有值得說的（一般剿匪、狩獵沒有新紀錄）就不出現 */
function meritShow(r,face0){if(!r)return;const ex=recAll(),main=r.ac.length;if(!main&&!r.nw.length&&!ex.length&&!P.rec.log.some(l=>l.id==r.id))return;
 return new Promise(res=>{const R=P.rec;$('mrh').textContent=STAGES[r.id]?.n||'戰功';
  $('mrb').innerHTML=`${r.mv?`<div class="mvp">${face0}<div><p class="dim">本場首功</p><h3>${r.mv[1].n}</h3><p>${mvTxt(r.mv[1])}</p></div></div>`:''}${[...r.ac,...ex].length?`<ul class="acl">${[...r.ac,...ex].map(a=>`<li class="${a.ok?'on':''}">${stamp(a.n,a.ok)}<div><b>${a.n}</b>${a.f?'<em>新成就</em>':''}<br><span>${a.t}</span></div><span class="acr">${a.ok?'達成':'錯過'}</span></li>`).join('')}</ul>`:''}${r.nw.length?`<h3 class="sep">新紀錄</h3>${r.nw.map(([k,o])=>`<p><b class="got">${RBEST[k][0]}</b>　${bestTxt(k,R.best[k])}<span class="dim">（原本 ${o}${k=='low'?'%':''}）</span></p>`).join('')}`:''}`;
  const n=achN(),f=[...r.ac,...ex].filter(a=>a.f).length;if(f&&titleOf(n)!=titleOf(n-f))$('mrb').innerHTML+=`<p class="ttl">得到稱號「${titleOf(n)}」</p>`;
  $('merit').hidden=false;$('merit').scrollTop=0;$('mrx').focus({preventScroll:true});$('mrx').onclick=()=>{$('merit').hidden=true;res()}})}
addEventListener('keydown',e=>{if($('merit').hidden)return;if(e.key=='Escape'||e.key=='Enter'||e.code=='Space'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)$('mrx').click()}},true);
/* 出戰前、戰鬥中都看得到這一關的成就；專屬的只給提示，拿過或打完才揭曉 */
const achSee=(a,id)=>!a[4]||ACHV[a[0]]||P?.done?.[id];
function achBox(id,now){const l=achOf(id);if(!l.length)return '';return `<h3 class="sep">成就</h3><ul class="acl">${l.map(a=>{const g=ACHV[a[0]],s=achSee(a,id);return `<li class="${g?'on':''}">${stamp(a[1],g)}<div><b>${s?a[1]:'？？？'}</b><br><span>${s?a[2]:a[5]}${now&&!a[4]?`（現在${a[0].endsWith('.t')?`第 ${S.turn} 回合`:a[0].endsWith('.y')?`他還有 ${get('xhd').hp} 兵`:`倒下 ${fallen()} 隊`}）`:''}</span></div>${g?'<span class="acr">拿過了</span>':''}</li>`}).join('')}</ul>`}
{const old=briefHtml;briefHtml=function(){return old()+(TestReal?'':achBox(S.stage,1))}}
TABS.splice(5,0,['rec','戰記']);
let rtab='ach',rsort='kd';
/* 履歷排序：[欄位, 名稱, 第一名的頭銜] */
const RSORT=[['kd','殺敵','萬夫莫敵'],['k','打倒部隊','破陣先鋒'],['h','治療','活菩薩'],['m','首功','軍中之膽'],['b','出戰']];
function hubRec(){const R=recOf(P),n=achN(),B=[['ach','成就'],['best','軍中之最'],['who','武將履歷'],['log','征戰紀事'],...(window.TopBoard?[['top','天下榜']]:[])];
 const body={top:()=>window.TopBoard?.()||'',ach:()=>`<div class="ttlb"><p class="dim">稱號</p><h2>${titleOf(n)}</h2><p>印章 <b class="got">${n}</b> / ${achAll()}${(t=>t?`　再 ${t[0]-n} 個得到「${t[1]}」`:'')(TITLE.find(t=>t[0]>n))}</p></div><p class="dim">每一關打贏就不能重打，一輪只有一次機會。拿到的印章會一直留著，重新開始遊戲也不會不見。</p>
  ${AMAIN.map(id=>{const st=STAGES[id],done=P.done[id],op=done||[].concat(st.need||[]).every(k=>P.done[k]),rec=R.log.some(l=>l.id==id);if(!op&&!achOf(id).some(a=>ACHV[a[0]]))return '';
   return `<h3 class="sep">${badge(id)}${st.n}</h3><ul class="acl">${achOf(id).map(a=>{const g=ACHV[a[0]],s=achSee(a,id);return `<li class="${g?'on':''}">${stamp(a[1],g)}<div><b>${s?a[1]:'？？？'}</b><br><span>${s?a[2]:a[5]}</span></div><span class="acr">${g?`${g.at}${g.df?`<br>${DIFF[g.df].n}`:''}`:done?rec?'這一輪錯過':'當時還沒有成就':'還沒打'}</span></li>`}).join('')}</ul>`}).join('')}
  <h3 class="sep">走遍天下</h3><ul class="acl">${Object.entries(ACHG).map(([k,a])=>{const g=ACHV[k],q=!g&&a[3]?.();return `<li class="${g?'on':''}">${stamp(a[0],g)}<div><b>${a[0]}</b><br><span>${a[1]}</span></div><span class="acr">${g?`${g.at}${g.df?`<br>${DIFF[g.df].n}`:''}`:q?`${Math.min(...q)} / ${q[1]}`:''}</span></li>`}).join('')}</ul>`,
  best:()=>Object.keys(R.best).length?`<ul class="rbl">${Object.entries(RBEST).map(([k,[t]])=>{const b=R.best[k];return `<li>${b?pic(mate(b.id)||{...PEOPLE[b.id]}):'<svg viewBox="0 0 1 1"></svg>'}<div><span class="dim">${t}</span><br>${b?`<b>${bestTxt(k,b)}</b><br><span class="dim">${b.st}，第 ${b.tn} 回合</span>`:'<b class="dim">還沒有紀錄</b>'}</div></li>`}).join('')}</ul>`:'<p class="dim">打贏一場仗以後，這裡會記下最風光的時刻。</p>',
  who:()=>{const v=(u,k)=>R.who[u.id]?.[k]||0,top={};for(const[k,,t]of RSORT){const l=P.party.filter(u=>v(u,k)>0).sort((a,b)=>v(b,k)-v(a,k))[0];if(l&&t)(top[l.id]??=[]).push(t)}
   const num=(k,n,x)=>`<span class="${rsort==k?'on':''}"><b>${x.toLocaleString()}</b>${n}</span>`;
   return `<div class="rowb cxf rso"><span class="dim">排序</span>${RSORT.map(([k,n])=>`<button data-h="rsort" data-k="${k}" aria-pressed="${rsort==k}">${n}</button>`).join('')}</div><p class="dim">從戰記開始那天算起，只算打贏的仗。殺敵只算陣亡的敵兵，治療是救回的傷兵。</p>
   <ol class="rnk">${[...P.party].sort((a,b)=>v(b,rsort)-v(a,rsort)).map((u,i)=>{const w=R.who[u.id];return `<li class="${w?'':'no'}"><span class="rn">${v(u,rsort)?i+1:''}</span>${pic(u)}<div><b>${u.name}</b>${(top[u.id]||[]).map(t=>`<em>${t}</em>`).join('')}<div class="rnm">${RSORT.map(([k,n])=>num(k,n,v(u,k))).join('')}</div>${w?`<span class="dim">總傷害 ${w.d.toLocaleString()}，扛下 ${w.t.toLocaleString()}，倒下 ${w.r} 次${w.top?`。最風光：${w.top.st}，${w.top.d>=w.top.h?`造成 ${w.top.d} 傷害${w.top.k?`、打倒 ${w.top.k} 隊`:''}`:`治療 ${w.top.h} 人`}`:''}</span>`:'<span class="dim">還沒有出戰紀錄</span>'}</div></li>`}).join('')}</ol>`},
  log:()=>{const lo=Object.entries(R.lost).sort((a,b)=>b[1]-a[1]);return `<p>打贏 <b class="got">${R.cnt.win||0}</b> 場，打輸 <b>${R.cnt.lose||0}</b> 場，掃平山寨 <b>${R.cnt.den||0}</b> 座，全軍破敵 <b>${R.cnt.sweep||0}</b> 次。${lo.length?`最難過的一關是「${lo[0][0]}」，敗了 ${lo[0][1]} 次。`:''}</p>${R.log.length?`<ol class="rlg">${R.log.map(l=>`<li><b>${l.n}</b>${l.df?`　<span class="got">${DIFF[l.df].n}</span>`:''}<br><span class="dim">${l.tn} 回合，${l.f?`${l.f} 隊倒下`:'全軍而退'}${l.m?`，首功 ${l.m}`:''}${l.lost?`，之前敗過 ${l.lost} 次`:''}</span></li>`).join('')}</ol>`:'<p class="dim">還沒有主線或支線的紀錄。</p>'}`}}[rtab]();
 return `<div class="rowb cxf">${B.map(([k,t])=>`<button data-h="rtab" data-k="${k}" aria-pressed="${rtab==k}">${t}</button>`).join('')}</div>${body}`}
/* 武將頁右側面板：剛好填到畫面底部，整頁不用捲；手機上選中的人保持看得到 */
const genFit=()=>{const p=document.querySelector('.gpan');if(!p||tab!='gen')return;p.style.setProperty('--gt',Math.ceil(p.getBoundingClientRect().top+scrollY+22)+'px');const b=document.querySelector('.strip [aria-pressed=true]'),s=b?.parentNode;if(s&&s.scrollWidth>s.clientWidth)s.scrollLeft=b.offsetLeft-s.offsetLeft-s.clientWidth/2+40};
{const old=drawHub;drawHub=function(){const r=old();genFit();return r}}addEventListener('resize',genFit);
