'use strict';
/* ===== 攜帶物品：出戰前分給每個人，身上有的才能用 =====
 KITN 每種兵種能帶幾個；轉職後照基本兵種 */
const KITN={cav:1,car:1,ren:2,inf:2,ce:2,arc:3,sch:3,sup:3};
const kitN=u=>beast(u)||u.sheep?0:KITN[u.cls]??2, kitOf=u=>u.kit??=[], itmAll=()=>['bean',...Object.keys(FOOD)];
/* w 是倉庫：P（平常）或 S（戰鬥中） */
const stockN=(k,w=P)=>k=='bean'?w.beans||0:w.food?.[k]||0;
const stockAdd=(k,n,w=P)=>{if(k=='bean')w.beans=(w.beans||0)+n;else(w.food??={})[k]=(w.food[k]||0)+n};
const kitPut=(u,k,w=P)=>{if(stockN(k,w)<1||kitOf(u).length>=kitN(u))return false;stockAdd(k,-1,w);u.kit.push(k);return true};
const kitBack=(u,w=P)=>{for(const k of kitOf(u))stockAdd(k,1,w);u.kit=[]};
const kitTrim=(u,w=P)=>{while(kitOf(u).length>kitN(u))stockAdd(u.kit.pop(),1,w)};
/* 自動分配：會法術的先拿回 MP 的，其他人先拿傷藥 */
const KITP={sp:['cha','mei','shedan','bean','lurong','shen','zhurou'],cav:['bean','lurong','xiongxin','baodan','mei'],etc:['bean','lurong','hugu','zhurou','mei','xiongxin','baodan','langjin','cha']};
function kitFill(l,w=P){for(const u of l)kitTrim(u,w);for(let i=0;i<3;i++)for(const u of[...l].sort((a,b)=>(K(b).sp||0)-(K(a).sp||0)||a.hp/a.max-b.hp/b.max)){if(u.kit.length>i||kitN(u)<=i)continue;const p=KITP[K(u).sp?'sp':u.cls=='cav'?'cav':'etc'],q=i%2&&K(u).sp?['bean',...p]:p,k=q.find(k=>stockN(k,w)>0);if(k)kitPut(u,k,w)}}
/* 照上次的配法補回用掉的；第一次就自動分配 */
function kitPrep(ids){for(const u of P.party)if(!ids.has(u.id))kitBack(u);const l=P.party.filter(u=>ids.has(u.id));for(const u of l){kitTrim(u);if(!u.kitw)continue;const have=[...u.kit];for(const k of u.kitw){const i=have.indexOf(k);if(i>=0)have.splice(i,1);else kitPut(u,k)}}const n=l.filter(u=>!u.kitw);if(n.length)kitFill(n)}
const kitSave=l=>{for(const u of l)u.kitw=[...kitOf(u)]};
/* ----- 準備出戰的畫面 ----- */
let kitSel=null;
function kitHtml(){const l=P.party.filter(u=>pick.has(u.id)),free=l.reduce((n,u)=>n+Math.max(0,kitN(u)-kitOf(u).length),0),any=itmAll().some(k=>stockN(k)>0);
 const sw=k=>`<span class="sw" style="background:${k=='bean'?'#8df0ae':FOOD[k].c}"></span>`;
 return `<h3 class="sep">攜帶物品</h3><p class="dim">戰鬥中只能用自己身上帶的，可以自己用，也可以給 2 格內的友軍。騎兵和投石車帶 1 個，仁俠、步兵和軍師帶 2 個，弓兵、策士和軍醫帶 3 個。</p><div class="rowb"><button data-h="kitauto" ${any||l.some(u=>kitOf(u).length)?'':'disabled'}>自動分配</button><button class="quiet" data-h="kitclr" ${l.some(u=>kitOf(u).length)?'':'disabled'}>全部放回</button></div>${free?`<p class="${any?'got':'dim'}">還有 ${free} 個空位${any?'':'，倉庫沒有物品了，城裡的商店買得到'}。</p>`:''}<ul class="kits">${l.map(u=>`<li><div class="kr">${pic(u)}<span><b>${u.name}</b><small>${jobN(u)}</small></span><div class="ks">${Array.from({length:kitN(u)},(_,i)=>{const k=u.kit[i];return `<button data-h="kits" data-k="${u.id}" data-i="${i}" aria-pressed="${kitSel?.id==u.id&&kitSel.i==i}" class="${k?'':'mt'}">${k?sw(k)+itmN(k):'空位'}</button>`}).join('')}</div></div>${kitSel?.id==u.id?`<div class="kp">${itmAll().filter(k=>stockN(k)>0).map(k=>`<button data-h="kitp" data-k="${k}">${sw(k)}<b>${itmN(k)}</b><i>倉庫 ${stockN(k)}</i><small>${itmD(k)}</small></button>`).join('')||'<p class="dim">倉庫沒有物品了。</p>'}${u.kit[kitSel.i]?'<button class="quiet" data-h="kitx"><b>放回倉庫</b></button>':''}</div>`:''}</li>`).join('')}</ul>`}
function kitClick(h,k,i){const l=P.party.filter(u=>pick.has(u.id));
 if(h=='kitauto'){for(const u of l)kitBack(u);kitFill(l);kitSave(l);kitSel=null}
 if(h=='kitclr'){for(const u of l)kitBack(u);kitSave(l);kitSel=null}
 if(h=='kits')kitSel=kitSel?.id==k&&kitSel.i==+i?null:{id:k,i:+i};
 if((h=='kitp'||h=='kitx')&&kitSel){const u=mate(kitSel.id),o=u.kit[kitSel.i];if(o){stockAdd(o,1);u.kit.splice(kitSel.i,1)}if(h=='kitp'&&stockN(k)>0){stockAdd(k,-1);u.kit.splice(Math.min(kitSel.i,u.kit.length),0,k)}kitSave([u]);kitSel=null}}
/* ----- 戰鬥中 ----- */
const kitGive=(u,k)=>kitOf(u).length<kitN(u)?(u.kit.push(k),true):false;
function kitUse(u,k){const i=kitOf(u).indexOf(k);if(i>=0)u.kit.splice(i,1)}
/* 自動測試的我軍會用物品 */
async function kitAI(pend){for(const u of [...pend]){if(!kitOf(u).length||u.hp<=0||u.conf)continue;const near=live(1).some(e=>dist(e,u)<=9);if(!near)continue;
  const m=u.kit.find(k=>FOOD[k]?.mp&&!FOOD[k].area);let o=null;if(m&&K(u).sp&&u.mp<20&&u.mmp-u.mp>=FOOD[m].mp*.6)o=[m,u];
  else if(u.kit.includes('bean')){const t=itmTo(u,'bean').filter(t=>t.inj>=RULE.bean*.8&&men(t)<.55).sort((a,b)=>men(a)-men(b))[0];if(t&&(t.id=='lb'||!live(1).some(e=>can(u,e))||men(t)<.35))o=['bean',t]}
  if(!o)continue;itmDo(u,o[1],o[0]);pend.delete(u);land(u);u.acted=true;if(await check())return true}return false}
/* 開場沒有 MP，擋第一波比較吃力的關卡，敵軍兵力調低 */
for(const[k,v]of Object.entries({xb:.8,xc:.95})){const o=STAGES[k].hpx||1;STAGES[k].hpx=typeof o=='function'?l=>o(l)*v:o*v}
