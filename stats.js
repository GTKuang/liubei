'use strict';
/* ===== 正式版專用：匿名遊戲數據、天下榜、作者的數據頁、提醒登入 ===== */
(()=>{if(!WEB.on)return;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), jn=k=>JOBN(k), JOBN=k=>{try{return jobName(k)||k}catch{return k}}, hn=k=>PEOPLE[k]?.name||k, DN=['普通','困難','修羅'];
 const goat=(p,t)=>{try{window.goatcounter?.count?.({path:'liubei-'+p,title:'劉備傳：'+t,event:true})}catch{}};
 const send=(type,q={},live)=>WEB.call('run',{type,cid:WEB.cid,token:WEB.ses?.token||'',...q},live);
 /* ----- 打開和離開 ----- */
 let act=0,sent=0,seen=Date.now();const tick=()=>{const n=Date.now();if(!document.hidden)act+=Math.min(15000,n-seen);seen=n;if(S&&scene=='battle'&&S.phase!='over'&&!document.hidden)S.sec=(S.sec||0)+5};setInterval(tick,5000);
 const dv=()=>{const u=navigator.userAgent;return /iPad|Tablet/.test(u)?'平板':/Mobi|Android|iPhone/.test(u)?'手機':'電腦'};send('in',{dv:dv()}).catch(()=>{});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){const s=Math.round((act-sent)/1000);if(s>=60){sent=act;send('out',{sec:s},true).catch(()=>{})}}else seen=Date.now()});
 /* ----- 每一場 ----- */
 const real=()=>P&&S&&!TestReal&&S.stage!='arena', stId=()=>S.stage, team=()=>S.units.filter(u=>!u.side&&!u.guest&&mate(u.id)).map(u=>[u.id,jobKey(u),u.lv,u.cls+[0,1,2,3].map(i=>u.tal?.[u.cls]?.[i]).filter(v=>v===0||v===1).join('')]);
 const ranked=id=>['main','side'].includes(STAGES[id]?.kind);
 /* 陣亡：受到的傷害扣掉變成傷兵的 */
 const died=()=>Object.entries(S.st||{}).filter(([k])=>get(k)&&!get(k).side).reduce((n,[,x])=>n+Math.max(0,x.t-x.j),0);
 {const old=startStage;startStage=async function(id,t){const r=await old(id,t);if(real())send('go',{st:id,df:P.diff||0,u:team()}).catch(()=>{});return r}}
 let pend=null;
 /* 打贏的成績很重要，網路不穩或後台太忙時，隔幾秒再試兩次 */
 async function winUp(q){for(let i=0;i<3;i++){try{return await send('win',q)}catch(e){if(i==2||!['busy','slow'].includes(e.c))return null;await new Promise(r=>setTimeout(r,6000*(i+1)))}}}
 {const old=recEnd;recEnd=function(id){const r=old(id);if(!real())return r;const l=S.units.filter(u=>!u.side&&!u.guest&&mate(u.id)),X=(ST()?.spar?[]:Object.entries(S.st||{})).filter(([k])=>get(k)&&!get(k).side),mx=(a,f)=>a.filter(z=>f(z)>0).sort((x,y)=>f(y)-f(x))[0],best={},put=(k,v,u,x='')=>{if(u&&v>0)best[k]=[v,u.id,jobKey(u),u.lv,x]};
  const h=mx(X,([,x])=>x.mx?.v||0),c=mx(X,([,x])=>x.h),kk=mx(X,([,x])=>x.k);if(h)put('hit',h[1].mx.v,get(h[0]),`${h[1].mx.by}打${h[1].mx.to}`);if(c)put('heal',c[1].h,get(c[0]));if(kk)put('kill',kk[1].k,get(kk[0]));for(const[k,f]of[['atk',pAtk],['mat',mAtk],['hp',u=>u.max]]){const u=mx(l,f);put(k,f(u),u)}
  const q={st:id,df:P.diff||0,tn:S.turn,fl:fallen(),dd:died(),sec:S.sec||0,u:team(),best,rk:ranked(id)?1:0};if(S.auto){q.st='auto_'+id;q.rk=0;q.best={};q.u=[]}if(q.rk){tb.id=id;tb.df=q.df}pend={id,q,p:winUp(q)};pend.p.then(()=>{cache={};if(scene=='map'&&tab=='rec'&&rtab=='top')drawHub()});if(id=='s1')goat('win1a','打贏第一關');if(id=='s4')goat('ch1','打完第一章');if(id=='x4')goat('ch2','打完第二章');cache={};return r}}
 {const old=gameOver;gameOver=async function(w){if(real())send('lose',{st:(S.auto?'auto_':'')+S.stage,df:P.diff||0,tn:S.turn,fl:fallen(),dd:died(),sec:S.sec||0,u:S.auto?[]:team()}).catch(()=>{});return old(w)}}
 /* 打贏後：只說好消息 */
 const BN={hit:'最大一擊',heal:'單場治療最多',kill:'單場打倒最多部隊',atk:'最高物理攻擊',mat:'最高法術攻擊',hp:'最高兵力'};
 {const old=meritShow;meritShow=function(r,f){const z=old(r,f),me=pend;if(z&&S?.auto)$('mrb').insertAdjacentHTML('beforeend','<div class="brag"><p>這一場用過代打，不列入天下榜</p></div>');if(z&&me&&r?.id==me.id)me.p.then(x=>{if(!x||$('merit').hidden||pend!=me)return;const l=[];if(x.pct>=50)l.push(`這一關你打了 ${me.q.tn} 回合，<b>比 ${x.pct}% 的玩家快</b>`);if(x.fast)l.push(`登上天下榜「最快通關」<b>第 ${x.fast} 名</b>！`);if(x.safe&&x.safe<=TOPN)l.push(`登上天下榜「最少陣亡」<b>第 ${x.safe} 名</b>！`);for(const k in x.best||{})if(x.best[k]<=3)l.push(`登上天下榜「${BN[k]}」<b>第 ${x.best[k]} 名</b>！`);if(!WEB.ses&&x.could)l.push('這個成績可以上天下榜！登入之後，下次打贏就會記上你的名字。');if(l.length)$('mrb').insertAdjacentHTML('beforeend',`<div class="brag">${l.map(t=>`<p>${t}</p>`).join('')}</div>`)});return z}}const TOPN=10;
 /* ----- 天下榜 ----- */
 let cache={},tb={v:'st',id:'',df:-1};const isA=()=>{try{return !!localStorage.getItem('liubei-adm')}catch{return false}};
 const lu=u=>u?.length?`<details class="lnp"><summary>看陣容</summary><p>${u.map(x=>`${esc(hn(x[0]))} <span class="dim">${esc(jn(x[1]))} Lv${+x[2]}</span>`).join('、')}</p></details>`:'';
 const mine=e=>WEB.ses&&e.id=='u'+WEB.ses.id, del=(e,f)=>isA()?`<button class="quiet" data-tb="del" data-id="${esc(e.id)}" data-f="${f}">刪除</button>`:'';
 const rows=(l,val,sub,f)=>l?.length?`<ol class="tbl">${l.map((e,i)=>`<li class="${mine(e)?'me':''} r${i+1}"><span class="rn">${i+1}</span><div><b>${esc(e.name)}</b>${mine(e)?'<em>你</em>':''}${sub(e)}</div><span class="tv">${val(e)}</span>${del(e,f)}</li>`).join('')}</ol>`:'<p class="dim">還沒有人上榜，第一名等你來拿。</p>';
 async function pull(k,q){if(cache[k]?.d)return;cache[k]={w:1};try{cache[k]={d:(await WEB.call('top',q)).d}}catch(e){cache[k]={e:e.message}}if(tab=='rec'&&rtab=='top')drawHub()}
 const need=(k,q)=>{const c=cache[k];if(!c)pull(k,q);return c?.d?null:c?.e?`<p>${esc(c.e)}</p><button data-tb="re">再試一次</button>`:'<p class="dim">讀取中…</p>'};
 window.TopBoard=()=>{const l=[...Object.values(CODE.main).flat(),...Object.values(CODE.side).flat()].filter(k=>ranked(k)&&P.done[k]);if(!l.includes(tb.id))tb.id=l.at(-1)||'';if(tb.df<0)tb.df=P.diff||0;
  const head=`<div class="rowb cxf tbv"><button data-tb="v" data-v="st" aria-pressed="${tb.v=='st'}">關卡紀錄</button><button data-tb="v" data-v="best" aria-pressed="${tb.v=='best'}">神蹟和最強武將</button></div>${WEB.ses?'':`<p class="pget">登入後打贏的成績才會上榜，還可以換裝置接著玩。</p><div class="rowb"><button class="main" data-tb="in">登入／註冊</button></div>`}`;
  if(tb.v=='best'){const w=need('best',{k:'best'}),D=cache.best?.d||{};return head+(w||`<div class="tbg">${Object.entries(BN).map(([k,n])=>`<section><h3 class="sep">${n}</h3>${rows(D[k],e=>(+e.v).toLocaleString(),e=>`<br><span>${esc(hn(e.h))}</span> <span class="dim">${esc(jn(e.j))} Lv${+e.lv}${e.x?`，${esc(e.x)}`:''}</span>`,k)}</section>`).join('')}</div>`)}
  if(!tb.id)return head+'<p class="dim">打贏主線或支線之後，就能在這裡看到大家的紀錄。</p>';
  const k=tb.id+'/'+tb.df,w=need(k,{st:tb.id,df:tb.df}),D=cache[k]?.d||{};
  return head+`<div class="tbs"><label>關卡<select data-tb="id">${l.map(i=>`<option value="${i}" ${i==tb.id?'selected':''}>${STAGES[i].n}</option>`).join('')}</select></label><div class="rowb cxf">${DN.map((n,i)=>`<button data-tb="df" data-v="${i}" aria-pressed="${tb.df==i}">${n}</button>`).join('')}</div></div>${w||`<p class="dim">${D.n?`一共有 ${D.n} 次過關紀錄。`:''}只顯示你打贏過的關卡，免得破壞還沒打的驚喜。</p><div class="tbg"><section><h3 class="sep">最快通關</h3>${rows(D.fast,e=>`${+e.v} 回合`,e=>`　<span class="dim">陣亡 ${+e.w} 人</span>${lu(e.u)}`,'fast')}</section><section><h3 class="sep">最少陣亡</h3>${rows(D.safe,e=>`${+e.v} 人`,e=>`　<span class="dim">${+e.w} 回合</span>${lu(e.u)}`,'safe')}</section></div>`}`};
 $('map').addEventListener('click',async e=>{const b=e.target.closest('button[data-tb]');if(!b)return;const k=b.dataset.tb;if(k=='v')tb.v=b.dataset.v;else if(k=='df')tb.df=+b.dataset.v;else if(k=='in')return Acct.show();else if(k=='re')cache={};else if(k=='del'){if(b.textContent!='確定刪除'){b.textContent='確定刪除';return}b.disabled=true;try{await WEB.call('untop',{key:localStorage.getItem('liubei-adm'),k:tb.v=='best'?'best':'',st:tb.id,df:tb.df,id:b.dataset.id,f:b.dataset.f});cache={}}catch(x){b.textContent=x.message;return}}drawHub()});
 $('map').addEventListener('change',e=>{if(e.target.dataset?.tb=='id'){tb.id=e.target.value;drawHub()}});
 /* ----- 提醒登入 ----- */
 const WHY='登入之後，進度會自動存到雲端。換手機、換電腦，用同一個帳號登入就能接著玩；打得好的成績也會登上天下榜。\n\n只要取一個名字和密碼，不用信箱。';
 async function askIn(t,who1){if(WEB.ses)return;const i=await talk(who1||null,t,WHY,['先不用','登入／註冊']);if(i){Acct.show();await new Promise(r=>{const h=setInterval(()=>{if($('acc').hidden){clearInterval(h);r()}},200)})}}
 {const b=$('tnew'),old=b.onclick;b.onclick=async(...z)=>{if(!store().auto)await askIn('開始之前');goat('new','開始新遊戲');return old.apply(b,z)}}
 {const old=endStage;endStage=async function(win,why){const id=S?.stage,ok=win&&real(),f=ok&&!P.done[id],r=await old(win,why);if(f&&['s1','s4','x0'].includes(id)&&P.done[id])await askIn('把進度存到雲端',PEOPLE.jy?.name&&mate('jy')||null);return r}}
 $('title').insertAdjacentHTML('beforeend','<p class="dim tnote">遊戲會匿名記錄每一關的結果，用來調整難度。</p>');
 /* ----- 作者的數據頁 ----- */
 const TALN=k=>{const[c,i,j]=k.split('-');return TAL[c]?.[i]?.[j]?`${TAL[c][i][j][0]}（${jn(c)}）`:k}, pc=(a,b)=>b?Math.round(100*a/b)+'%':'－';
 window.StatView=async(b,key)=>{if(b.dataset.v=='num')return;b.dataset.v='num';b.innerHTML='<p class="dim">讀取中…資料多的時候要等十幾秒。</p>';let D;try{D=await WEB.call('stats',{key})}catch(e){b.innerHTML=`<p>${esc(e.message)}</p>`;return}if(b.dataset.v!='num')return;
  /* 代打的場次另外記在 auto_關卡，從難度統計裡扣掉 */
  let autoN=0;for(const k of Object.keys(D.st))if(k.startsWith('auto_')){const o=D.st[k.slice(5)];D.st[k].d.forEach((x,i)=>{const n=x[1]+x[2];autoN+=n;if(o)o.d[i][0]=Math.max(0,o.d[i][0]-n)});delete D.st[k]}
  const bar=(l,f,n)=>{const m=Math.max(1,...l.map(f));return `<ul class="sbar">${l.map(x=>`<li><span>${n(x)}</span><i style="width:${100*f(x)/m}%"></i></li>`).join('')}</ul>`},all=[...Object.values(CODE.main).flat(),...Object.values(CODE.side).flat()],ids=[...all.filter(k=>D.st[k]),...Object.keys(D.st).filter(k=>!all.includes(k))],nm=k=>STAGES[k]?.n||(k.startsWith('h_')&&HUNTS[k.slice(2)]?`${codeOf[k]||''} ${HUNTS[k.slice(2)].n}`:k.startsWith('d_')&&NODES[k.slice(2)]?`${NODES[k.slice(2)].n}山賊`:k),mm=Math.max(1,...D.days.map(d=>d[1])),dt=n=>{const a=new Date(n*864e5);return `${a.getUTCMonth()+1}/${a.getUTCDate()}`};
  const uses=(l,n)=>l.length?`<table class="stt"><thead><tr><th>名稱</th><th>出戰</th><th>勝率</th></tr></thead><tbody>${l.map(x=>`<tr><td>${esc(n(x[0]))}</td><td>${x[1]}</td><td>${pc(x[2],x[1])}</td></tr>`).join('')}</tbody></table>`:'<p class="dim">還沒有資料。</p>';
  b.innerHTML=`<div class="stk">${[['玩過的人',D.ppl],['註冊帳號',D.acc],['今天',D.today],['最近七天',D.week],['隔天以後有回來',D.old?D.back+'%':'－'],['每人平均玩',D.min.toFixed(0)+' 分鐘']].map(([n,v])=>`<div><b>${v}</b><span>${n}</span></div>`).join('')}</div>
  <h3>每天有多少人玩</h3><div class="sday">${D.days.map(([d,n])=>`<div><b>${n||''}</b><i style="height:${Math.round(90*n/mm)}px"></i><span>${dt(d)}</span></div>`).join('')}</div>
  <h3>主線走到哪裡</h3><p class="dim">每一關有多少人打贏。掉得最多的地方，就是大家卡住或放棄的地方。</p>${bar(Object.values(CODE.main).flat(),k=>D.st[k]?.w||0,k=>`${nm(k)}<b>${D.st[k]?.w||0} 人</b>`)}
  <h3>每一關</h3><p class="dim">勝率＝打贏的場數 ÷ 開打的場數，中途離開也算沒打贏。用過代打的 ${autoN} 場沒有算進來。</p><div class="sscr"><table class="stt"><thead><tr><th>關卡</th><th>開打</th><th>勝率</th>${DN.map(n=>`<th>${n}</th>`).join('')}<th>回合</th><th>倒下</th><th>分鐘</th><th>沒打完</th></tr></thead><tbody>${ids.map(k=>{const s=D.st[k],g=s.d.reduce((a,x)=>a+Math.max(x[0],x[1]+x[2]),0),w=s.d.reduce((a,x)=>a+x[1],0),l=s.d.reduce((a,x)=>a+x[2],0);return `<tr><td>${esc(nm(k))}</td><td>${g}</td><td><b>${pc(w,g)}</b></td>${s.d.map(x=>`<td>${pc(x[1],Math.max(x[0],x[1]+x[2]))}</td>`).join('')}<td>${w?s.tn.toFixed(1):'－'}</td><td>${w?s.fl.toFixed(1):'－'}</td><td>${w?(s.sec/60).toFixed(0):'－'}</td><td>${pc(Math.max(0,g-w-l),g)}</td></tr>`}).join('')||'<tr><td colspan="10">還沒有資料</td></tr>'}</tbody></table></div>
  <div class="tbg"><section><h3>最常出戰的武將</h3>${uses(D.hero,hn)}</section><section><h3>最常用的兵種</h3>${uses(D.job,jn)}</section><section><h3>最常選的天賦</h3>${uses(D.tal,TALN)}</section><section><h3>用什麼玩</h3>${D.dev.map(([n,c])=>`<p>${esc(n)}　${c} 次</p>`).join('')||'<p class="dim">還沒有資料。</p>'}</section></div><p class="dim">一共 ${D.n} 筆紀錄${D.cut?'（只算最近三萬筆）':''}。原始資料在試算表的 runs 分頁。</p>`}})();
