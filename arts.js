'use strict';
/* ===== 戰法：物理兵種花 MP 打出更大的傷害 =====
 hit 打一個、swp 打一片，各有三級。我軍要到商店買（u.art[兵種]={hit,swp}），買過就不會忘，只有當那個兵種時能用；
 敵軍和沒有 u.art 的人（客將、測試）照等級自動會。need、price 是一到三級的等級和價錢 */
const ART={auto:[1,8],need:{hit:[3,15,25],swp:[8,15,25]},price:{hit:[150,500,1000],swp:[400,500,1000]},hit:18,swp:28,up:[1,1.12,1.25]};
const ARTS={cav:{hit:['猛刺',1.5],swp:['橫掃',1.05,'fan','選一個方向，面前並排的三格全部打到']},ren:{hit:['雙鋒斬',1.5],swp:['橫掃',1.05,'fan','選一個方向，面前並排的三格全部打到']},
 inf:{hit:['重劈',1.5],swp:['旋風斬',.9,'ring','身邊一圈八格全部打到']},arc:{hit:['強弓',1.4],swp:['連環箭',.85,'rnd','朝攻擊範圍內隨機射最多三個敵軍']},car:{hit:['重彈',1.4]}};
const artAuto=(lv,k)=>lv<ART.auto[k=='swp'?1:0]?0:lv>=25?3:lv>=15?2:1, artLv=(u,k,c=u.cls)=>u.art&&!u.side?u.art[c]?.[k]||0:artAuto(u.lv,k), artN=(c,k,n)=>ARTS[c][k][0]+' '+'一二三'[n-1];
/* 舊存檔：照原本的等級規則，把已經會的都算學過 */
const artAll=u=>{u.art={};for(const c of new Set([u.cls,...(u.known||[]).map(baseOf)]))if(ARTS[c]){u.art[c]={};for(const k of['hit','swp'])if(ARTS[c][k]&&artAuto(u.lv,k))u.art[c][k]=artAuto(u.lv,k)}return u};
{const old=fixOld;fixOld=function(p){old(p);if(p.artv){for(const u of p.party)u.art??={};return}p.party.forEach(artAll);p.artv=1}}
const artMul=(u,k)=>ARTS[u.cls][k][1]*ART.up[Math.max(1,artLv(u,k))-1], artMP=(u,k)=>mpCut(u,ART[k]);
const artKs=u=>!ARTS[u.cls]||!u.mmp||beast(u)||u.big||u.id=='lvb'&&ST()?.lvp?[]:['hit','swp'].filter(k=>ARTS[u.cls][k]&&artLv(u,k)>0);
const artTxt=(u,k)=>{const a=ARTS[u.cls][k],p=Math.round(artMul(u,k)*100);return k=='hit'?`打一個敵軍，傷害 ${p}%`:`${a[3]}，傷害各 ${p}%${a[2]=='rnd'?'':'，自己人也會打到'}，不會被反擊`};
/* 打得到誰：t 是點的格子，p 是站的位置 */
function artHits(u,k,t,p=u){const kind=ARTS[u.cls][k]?.[2],q={...u,x:p.x,y:p.y},all=S.units.filter(e=>e!=u&&e.hp>0);
 if(k=='hit')return all.filter(e=>e.side!=u.side&&onCell(e,t)&&can(u,e,p));if(kind=='rnd')return all.filter(e=>e.side!=u.side&&can(u,e,p)&&(u.side||shown(e)));
 let c;if(kind=='ring')c=[-1,0,1].flatMap(a=>[-1,0,1].map(b=>({x:p.x+a,y:p.y+b}))).filter(c=>c.x!=p.x||c.y!=p.y);
 else{const a=t.x-p.x,b=t.y-p.y;if(!a&&!b)return [];const d=Math.abs(a)>=Math.abs(b)?[Math.sign(a),0]:[0,Math.sign(b)];c=[-1,0,1].map(i=>({x:p.x+d[0]+d[1]*i,y:p.y+d[1]+d[0]*i}))}
 c=c.filter(c=>meleeOk(q,c)&&meleeOk(c,q));return all.filter(e=>!e.air&&c.some(c=>onCell(e,c)))}
const artCells=(u,k,t)=>{const kind=ARTS[u.cls][k][2],o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c={x,y};if(k=='hit'||kind=='rnd'){if(can(u,{...c,side:1}))o.push(c)}else if(kind=='ring'){if(cheb(c,u)==1)o.push(c)}else if(t){const a=t.x-u.x,b=t.y-u.y,d=Math.abs(a)>=Math.abs(b)?[Math.sign(a),0]:[0,Math.sign(b)];if([-1,0,1].some(i=>x==u.x+d[0]+d[1]*i&&y==u.y+d[1]+d[0]*i))o.push(c)}else if(dist(c,u)==1)o.push(c)}return o};
const artNo=(u,k)=>u.seal?'戰術被封':u.mp<artMP(u,k)?'MP 不夠':(k=='hit'||ARTS[u.cls][k][2]=='rnd'?live(1-u.side).some(e=>can(u,e)):ARTS[u.cls][k][2]=='ring'?artHits(u,k,u).some(e=>e.side!=u.side):DIR.some(([a,b])=>artHits(u,k,{x:u.x+a,y:u.y+b}).some(e=>e.side!=u.side)))?'':(!u.side&&obsOf(u).length?'戰法打不了'+obsOf(u)[0].name+'，請用攻擊':'範圍內沒有敵軍');
async function artGo(u,t,k){const a=ARTS[u.cls][k],m=artMul(u,k),n=live(1).length;let l=artHits(u,k,t);if(!l.length)return;u.mp-=artMP(u,k);await cutin(u,a[0]);
 if(k=='hit')return battle(u,l[0],{mul:m,tag:`用${a[0]}攻擊`});
 if(a[2]=='rnd')l=l.map(e=>[Math.random(),e]).sort((x,y)=>x[0]-y[0]).slice(0,3).map(e=>e[1]);let g=0;
 for(const e of l){if(u.hp<=0)break;await strike(u,e,{mul:m,tag:`用${a[0]}打中`});if(e.hp<=0&&e.side!=u.side){gain(u,e,true);g=1}}
 const f=l.find(e=>e.side!=u.side);if(!g&&f)gain(u,f,false);if(typeof wuGo=='function')wuGo(u,n)}
/* 電腦選到戰法時，會從 cast 進來 */
{const old=cast;cast=async function(a,t,k){return k=='hit'||k=='swp'?artGo(a,t,k):old(a,t,k)}}
{const old=options;options=function(u,foes){const o=old(u,foes),ks=artKs(u).filter(k=>!u.seal&&u.mp>=artMP(u,k));if(!ks.length)return o;
 if(ks.includes('hit')){const m=artMul(u,'hit');for(const x of [...o])if(x.k=='atk'&&!x.t.sheep)o.push({...x,k:'hit',g:null,d:dmgOf(u,x.t,x.n.x,x.n.y)*volOf(u)*m,p:1-parry(u,x.t)/100,more:(x.more||0)-6})}
 if(ks.includes('swp')&&!madAt(u)){const kind=ARTS[u.cls].swp[2],m=artMul(u,'swp'),ns=new Map(o.filter(x=>x.k=='atk'||x.k=='hit').map(x=>[x.n,x.ex]));
  for(const n of kind=='rnd'?ns.keys():cellsOf(u))for(const t of kind=='fan'?DIR.map(([a,b])=>({x:n.x+a,y:n.y+b})):[{x:n.x,y:n.y}]){if(kind!='rnd'&&!foes.some(f=>cheb(f,n)<=1))continue;const l=artHits(u,'swp',t,n),e=l.filter(e=>e.side!=u.side),r=kind=='rnd'?Math.min(1,3/e.length):1;if(e.length<2||l.some(q=>q.side==u.side&&(q.id=='lb'||q.sheep)))continue;
   const v=q=>Math.min(1,dmgOf(u,q,n.x,n.y)*volOf(u)*m/q.hp),b=[...e].sort((a,c)=>v(c)-v(a))[0];o.push({u,n,t:b,at:t,k:'swp',d:dmgOf(u,b,n.x,n.y)*volOf(u)*m*r,p:1-parry(u,b)/100,ex:ns.get(n)||0,back:0,more:e.reduce((s,q)=>q==b?s:s+v(q)*70*r,0)-l.filter(q=>q.side==u.side).reduce((s,q)=>s+v(q)*130,0)-8})}}
 return o}}
/* ----- 玩家操作 ----- */
let art=null,artAim=null;
const artOff=()=>{art=null;artAim=null}, artFix=()=>art=='swp'&&ARTS[sel.cls].swp[2]!='fan';
{const old=tacList;tacList=u=>{const l=artKs(u).map(k=>['art',k,ARTS[u.cls][k][0],`MP ${artMP(u,k)}`,artTxt(u,k),artNo(u,k)]),o=old(u);return [...o.slice(0,1),...l,...o.slice(1)]}}
{const old=drawHL;drawHL=function(){old();if(!art||!sel)return;const hit=artAim?artHits(sel,art,artAim):[];$('hl').innerHTML+=artCells(sel,art,artAim).map(c=>{const e=hit.find(e=>onCell(e,c)),f=e?e.side?'#ff3b30':'#ffb02e':'#e0533b';return `<rect x="${c.x*C+1.5}" y="${c.y*C+1.5}" width="45" height="45" rx="4" fill="${f}" fill-opacity="${e?.65:.3}" stroke="${f}" stroke-width="2"/>`}).join('')}}
{const old=drawAct;drawAct=function(){old();if(!art||!sel||S.phase!='player')return;const a=ARTS[sel.cls][art],l=artAim?artHits(sel,art,artAim).filter(shown):[],m=artMul(sel,art),rnd=a[2]=='rnd';
 if(!l.length){$('act').innerHTML=`<p><b>${a[0]}</b>：${artTxt(sel,art)}。${art=='hit'?'點紅格裡的敵軍。':'點想打的方向。'}</p><div class="cmd2">${btn('back','取消',0,'quiet')}</div>`;return}
 $('act').innerHTML=`<div class="fc"><span>${sel.name}：<b>${a[0]}</b><br>消耗 MP ${artMP(sel,art)}（現有 ${sel.mp}）${rnd&&l.length>3?`<br>${l.length} 個裡面隨機射 3 個`:''}${art=='hit'?`<br>${can(l[0],sel)&&!l[0].conf&&!fxv(sel,'noctr')?'沒打倒會被反擊':'不會被反擊'}`:''}</span><span>${l.map(e=>`${e.side?e.name:`<b style="color:#8cc4ff">自己人 ${e.name}</b>`}　${est(Math.floor(dmgOf(sel,e)*volOf(sel)*m),e,dieOf(sel))}`).join('<br>')}</span></div><div class="cmd2">${btn('ago',`確認${a[0]}`,!l.some(e=>e.side),'main')}${btn('back','取消',0,'quiet')}</div>`}}
function artDo(){busy=true;const a=sel,t=artAim,k=art;artOff();sel=reach=aim=menu=null;mode='idle';draw();artGo(a,t,k).then(()=>after(a,'at1'))}
$('act').addEventListener('click',e=>{const b=e.target.closest('button'),k=b?.dataset.a;if(busy||!k)return;if(k=='art'){e.stopPropagation();art=b.dataset.k;artAim=artFix()?{x:sel.x,y:sel.y}:null;return draw()}if(k=='ago'&&art){e.stopPropagation();artDo()}},true);
{const old=back;back=function(){if(art&&!busy){if(artAim&&!artFix())artAim=null;else artOff();return draw()}return old()}}
{const old=nextU;nextU=function(){artOff();return old()}}
{const old=tap;tap=async function(x,y){if(!art||busy||!sel)return old(x,y);if(artFix()){if(cheb({x,y},sel)<=1||unitAt(x,y)?.side&&can(sel,unitAt(x,y)))return artDo();artOff();return draw()}
 const t={x,y},l=artHits(sel,art,t);if(artAim&&l.length&&artHits(sel,art,artAim)[0]==l[0]&&(art=='hit'||artAim.x==x&&artAim.y==y))return artDo();artAim=l.some(e=>e.side)&&(art=='hit'||cheb(t,sel)<=1)?t:null;const u=unitAt(x,y);if(u&&shown(u))look=u.id;return draw()}}
const artAims=()=>artFix()?[]:live(1).filter(e=>shown(e)&&artHits(sel,art,e).includes(e)&&(art=='hit'||cheb(e,sel)<=1));
{const old=infoHtml;infoHtml=(u,...z)=>{const h=old(u,...z),l=artKs(u);if(!ARTS[u.cls]||u.side&&!l.length||beast(u)||u.big)return h;const t=`<section><h3>戰法</h3>${l.map(k=>`<p><b>${artN(u.cls,k,artLv(u,k))}</b>　MP ${artMP(u,k)}<br>${artTxt(u,k)}</p>`).join('')}${u.side?'':artMore(u)}</section>`,i=h.indexOf('<section><h3>戰術</h3>');return i<0?h+t:h.slice(0,i)+t+h.slice(i)}}
/* 我軍有戰法後傷害變高，大怪物的體力跟著加 */
const RAIDUP=1.2;
for(const c of [DRG,AZ,TW,...Object.values(GOD).filter(g=>g?.hp)])c.hp=c.hp.map(v=>Math.round(v*RAIDUP/50)*50);
/* ----- 商店：戰法 ----- */
let arf=null;
/* 還沒學的下一級 */
const artNext=(u,k)=>u.art&&ARTS[u.cls]?.[k]?artLv(u,k)+1:9, artCan=u=>ARTS[u.cls]?['hit','swp'].filter(k=>{const n=artNext(u,k);return n<=3&&u.lv>=ART.need[k][n-1]}).length:0;
const artMore=u=>{const n=['hit','swp'].map(k=>[k,artNext(u,k)]).filter(([k,n])=>n<=3).map(([k,n])=>`${artN(u.cls,k,n)}（${ART.need[k][n-1]} 級）`),o=Object.entries(u.art||{}).filter(([c])=>c!=u.cls).flatMap(([c,v])=>Object.entries(v).map(([k,n])=>`${NAMES[c]}的${artN(c,k,n)}`));
 return `${n.length?`<p class="dim">商店可以學：${n.join('、')}</p>`:''}${o.length?`<p class="dim">也學過${o.join('、')}，換回那個兵種就能用。</p>`:''}`};
function hubArts(){const cs=Object.keys(ARTS).filter(c=>P.party.some(u=>u.cls==c));if(!cs.includes(arf))arf=cs[0];const c=arf,l=P.party.filter(u=>u.cls==c);
 const row=(k,n)=>{const a=ARTS[c][k],p=ART.price[k][n-1],lv=ART.need[k][n-1],d=Math.round(a[1]*ART.up[n-1]*100);return `<li class="bk"><span class="sw" style="background:${k=='hit'?'#e0784a':'#e4b84c'}"></span><span><b>${artN(c,k,n)}</b>　${p} 金<br><span class="dim">${lv} 級，MP ${ART[k]}。${k=='hit'?`打一個敵軍，傷害 ${d}%`:`${a[3]}，傷害各 ${d}%`}</span></span><div class="rowb">${l.map(u=>{const h=artLv(u,k),why=h<n-1?`要先學${'一二三'[n-2]}級`:u.lv<lv?`要 ${lv} 級`:P.gold<p?'錢不夠':'';return h>=n?`<span class="got">${u.name}已學會</span>`:`<button data-h="arb" data-k="${k}" data-i="${n}" data-u="${u.id}" ${why?'disabled':''}>${u.name}學習${why?`（${why}）`:''}</button>`}).join('')}</div></li>`};
 return `<div class="rowb cxf bkt">${cs.map(x=>{const n=P.party.filter(u=>u.cls==x).reduce((s,u)=>s+artCan(u),0);return `<button data-h="arfs" data-k="${x}" aria-pressed="${x==c}">${NAMES[x]}${n?`　${n}`:''}</button>`}).join('')}</div><p class="dim">買過的戰法不會忘，但是只有當${NAMES[c]}的時候才能用。${c=='car'?'':'叫陣、衝鋒、火箭這些基本戰法不用買。'}</p><ul class="books" id="books">${[1,2,3].flatMap(n=>['hit','swp'].filter(k=>ARTS[c][k]&&ART.need[k][n-1]<=CAP+4).map(k=>row(k,n))).join('')}</ul>`}
function artBuy(u,k,n){const p=ART.price[k][n-1];if(!u||!ARTS[u.cls]?.[k]||artNext(u,k)!=n||u.lv<ART.need[k][n-1]||P.gold<p)return;P.gold-=p;((u.art??={})[u.cls]??={})[k]=n}
