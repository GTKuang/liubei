'use strict';
/* ===== 裝備練度（1～3 星）和仙丹 =====
 數值倍率、需要的經驗在 items.js 的 EVO。i.v 星等、i.x 經驗；戰鬥中練的是副本，打贏才寫回去 */
const evOn=i=>KINDS[i.k].s!='t', evL=i=>i.v||2, evStar=i=>'★'.repeat(evL(i))+'☆'.repeat(3-evL(i)), evNeed=i=>Math.round(EVO.need[evL(i)-1]*EVO.rar[i.r]);
const evTxt=i=>`<b class="evs">${evStar(i)}</b>${i.v&&i.v<3?` ${Math.floor(i.x||0)} / ${evNeed(i)}`:''}`;
/* 沒有星等的補成一星；測試用的隊伍不動 */
function eqNorm(){if(!P||TestReal)return;const f=i=>{if(i&&i.v==null){i.v=1;return true}};P.bag.forEach(f);for(const u of P.party){let c=0;for(const g in u.eq)if(f(u.eq[g]))c=1;if(c){const full=u.hp>=u.max;refit(u);if(full)u.hp=u.max}}for(const s of Object.values(P.shop||{}))(s.items||[]).forEach(f)}
/* 改版前的存檔：已經有的裝備算二星，數值不變 */
{const old=fixOld;fixOld=function(p){old(p);if(p.eqv)return;for(const i of [...p.bag,...p.party.flatMap(u=>Object.values(u.eq))])if(i)i.v??=2;p.eqv=1}}
{const old=shopOf;shopOf=function(id){const r=old(id);for(const i of r?.items||r||[])if(i?.k)i.v??=1;return r}}
{const old=startStage;startStage=async function(id,t){eqNorm();return old(id,t)}}
{const old=build;build=function(id,t){return old(id,t.map(u=>({...u,eq:Object.fromEntries(Object.entries(u.eq||{}).map(([g,i])=>[g,i&&{...i}]))})))}}
const eqSync=(u,m)=>{for(const g in m.eq){const a=u.eq?.[g],b=m.eq[g];if(a&&b&&a.k==b.k&&a.r==b.r&&a.u==b.u&&a.v){b.v=a.v;b.x=a.x}}};
/* 木刀切磋的小兵打不完，不能拿來練裝備 */
const evU=u=>S&&!ST()?.spar&&!u.side&&!u.ch&&!u.guest&&!u.sheep&&u.eq;
function eqExp(u,g,n){const i=u.eq[g];if(!i||!i.v||i.v>=3||n<=0)return;i.x=(i.x||0)+n;if(i.x<evNeed(i))return;i.x-=evNeed(i);i.v++;if(i.v==3)i.x=0;refit(u);if(speed<50){pop(u,`${itN(i)} ${evStar(i)}`,'#ffe27a');say(`${u.name}的${itN(i)}練到 ${evStar(i)}，變強了`)}}
{const old=strike;strike=async function(a,d,o={}){const r=await old(a,d,o);if(!o.gd&&evU(a))eqExp(a,'w',EVO.atk);return r}}
{const old=cast;cast=async function(a,t,k){const art=k=='hit'||k=='swp',r=await old(a,t,k);if(!art&&evU(a))eqExp(a,'w',EVO.cast);return r}}
{const old=hurt;hurt=function(t,...z){const r=old(t,...z);if(evU(t)&&t.hp>0)for(const g of['h','a','l'])eqExp(t,g,EVO.hit);return r}}
/* 坐騎照這一回合實際走了多遠算，來回走再取消不算 */
{const old=endTurn;endTurn=async function(){if(!busy&&S?.phase=='player')for(const u of live(0))if(evU(u)&&u.sx!=null)eqExp(u,'f',dist({x:u.sx,y:u.sy},u)*EVO.walk);return old()}}
/* ----- 仙丹 ----- */
const PILL={w:1,h:3,a:0,l:4,f:2}, PILN=['統御丹','虎力丹','輕身丹','智慧丹','養神丹'];
async function pillGet(l){const g=l.map(rwdOf).filter(Boolean);if(!g.length)return;P.pill??=[0,0,0,0,0];const c=[0,0,0,0,0];let st=0;
 for(const w of g){if(w.fix!=null)c[w.fix]++;st+=w.stone||0}
 c.forEach((n,x)=>P.pill[x]+=n);P.stone=(P.stone||0)+st;
 await talk(null,'商人',`這件傢伙被你們用得真順手！我正缺這種好貨，這個送你。\n\n得到 ${[...c.map((n,x)=>n?`${PILN[x]} ${n} 顆（${AB[x]}＋1）`:''),st?`磨石 ${st} 個（讓一件一星裝備直接變二星）`:''].filter(Boolean).join('、')}\n到「武將」的裝備頁使用。`)}
/* 吃之前先確認；每人每種最多 10 顆 */
const PILMAX=10, pilLeft=(u,x)=>Math.max(0,PILMAX-(u.pl?.[x]||0));
async function pillAsk(u,x){if(!(P.pill?.[x]>0)||!pilLeft(u,x))return;const a=Math.round(u.ab[x]),l=pilLeft(u,x);if(await talk(u,PILN[x],`讓${u.name}吃下${PILN[x]}？\n${AB[x]} ${a} → ${a+1}，永久有效。\n\n每個人每種仙丹最多吃 ${PILMAX} 顆。${u.name}已經吃了 ${PILMAX-l} 顆，${l>1?`吃完這顆還可以再吃 ${l-1} 顆`:'這是最後一顆'}。`,['不要','吃下去']))pillEat(u,x)}
/* 磨石：一星直接變二星。二星升三星還是要自己練 */
const whetHtml=(u,g)=>{const i=u.eq[g];return P.stone>0&&i&&evOn(i)&&evL(i)==1?`<div class="rowb"><button data-h="whet">用磨石升到二星（有 ${P.stone} 個）</button></div>`:P.stone>0?`<p class="dim">磨石 ${P.stone} 個，只能用在一星的裝備。</p>`:''};
async function whetGo(u,g){const i=u.eq[g];if(!(P.stone>0)||!i||!evOn(i)||evL(i)!=1)return;const a=itStats(i).join('　'),b=itStats({...i,v:2}).join('　');if(!await talk(u,'磨石',`把「${itN(i)}」磨到二星？\n${a}\n→ ${b}`,['不要','磨']))return;P.stone--;i.v=2;i.x=0;const f=u.hp>=u.max;refit(u);if(f)u.hp=u.max}
function pillEat(u,x){if(!(P.pill?.[x]>0)||!pilLeft(u,x))return;P.pill[x]--;(u.pl??=[0,0,0,0,0])[x]++;const f=u.hp>=u.max;refit(u);if(f)u.hp=u.max}
const pillHtml=u=>{const h=P.pill?.some(n=>n>0),e=u.pl?.some(n=>n>0);return h||e?`<h3 class="sep">仙丹</h3>${h?`<div class="rowb">${P.pill.map((n,x)=>n?`<button data-h="pill" data-k="${x}" class="pilb" ${pilLeft(u,x)?'':'disabled'}>吃${PILN[x]}（${AB[x]}＋1，有 ${n} 顆）<small>${pilLeft(u,x)?`${u.name}還可以吃 ${pilLeft(u,x)} 顆`:`${u.name}已經吃滿 ${PILMAX} 顆`}</small></button>`:'').join('')}</div>`:''}${e?`<p class="dim">${u.name}吃過：${u.pl.map((n,x)=>n?`${AB[x]}＋${n}${n>=PILMAX?'（滿）':''}`:'').filter(Boolean).join('、')}</p>`:''}`:''};
/* 上排的人畫在上層，兵力數字才不會被下排的頭飾擋住；走路途中不重排 */
let zOrd='';
{const old=drawUnits;drawUnits=function(){old();if(walking||!S)return;const l=S.units.filter(u=>els.has(u.id)).sort((a,b)=>b.y-a.y||a.x-b.x),k=l.map(u=>u.id).join();if(k==zOrd&&$('us').lastElementChild==els.get(l.at(-1)?.id))return;zOrd=k;$('us').append(...l.map(u=>els.get(u.id)))}}
