'use strict';
/* ===== 回上一動：按錯的補救，不是重骰 =====
 ・每場 UN.max 次，只能退一步，而且只限這一回合；敵軍動過就不能退
 ・結果固定：出手前用「回合＋誰＋做什麼＋對誰＋他這回合第幾次」設好亂數（core.js 的 rnd），退回去做同樣的事，招架、暴擊、傷害、命中都一樣，先後順序換了也一樣
 ・做法：每次畫面停下來等玩家下令，就記一份戰況（跟接續戰鬥同一套資料）；戰況變了，前一份就是可以退回去的地方 */
const UN={max:3,hold:1700};
let unCur=null,unPrev=null;
const unHash=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.codePointAt(0),16777619);return h|0||1};
/* 出手前設好這一次的亂數 */
function unSeed(u,kind,t){if(!S||!u||speed>=50||S.phase!='player')return;S.rk??=Math.floor(Math.random()*2e9);S.ra??={};const k=S.turn+'.'+u.id,n=S.ra[k]=(S.ra[k]||0)+1;rSt=unHash([S.rk,S.stage,S.turn,S.dl?1:0,u.id,kind,t?t.id||t.x+','+t.y:'',n].join('|'))}
{const a=commit;commit=function(){unSeed(sel,spell||'atk',aim);return a()};const b=tacGo;tacGo=function(){unSeed(sel,tac,aim);return b()};const c=artDo;artDo=function(){unSeed(sel,'art'+art,artAim);return c()};const d=useItm;useItm=function(){unSeed(sel,'itm'+itm,aim);return d()}}
$('act').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.a;if(!busy&&['yes','dgo','hide','wait'].includes(k))unSeed(sel,k)},true);
/* 戰況有沒有變：只看會影響勝負的東西，戰報和提示不算 */
const unSig=()=>JSON.stringify([S.units.map(u=>[u.id,u.x,u.y,u.hp,u.inj,u.mp,u.acted,u.mv1,u.at1,u.re,u.dbl,u.conf,u.slow,u.seal,u.psn,u.mix,u.mad,u.clk,u.gd,u.shout,u.bf,u.kit,u.chn]),S.map,S.fire,S.ohp,S.vill,S.chest,S.beans,S.food,S.ev.brt,S.wind,S.rain,S.wxn]);
const unStill=()=>S&&P&&!S.dl&&scene=='battle'&&speed<50&&S.phase=='player'&&!busy&&!moving&&!from&&!aim&&(mode=='idle'||mode=='sel');
function unMark(){if(!unStill())return;S.rk??=Math.floor(Math.random()*2e9);const g=unSig(),id=S.rk+'|'+S.turn+'|'+(S.ev.dln||0);if(unCur&&unCur.id!=id)unCur=unPrev=null;
 if(unCur&&unCur.sig==g)return;if(unCur)unPrev=unCur;unCur={id,sig:g,S:JSON.stringify(S),P:JSON.stringify(P)}}
const unLeft=()=>UN.max-(S?.un||0), unOk=()=>!!(unPrev&&unLeft()>0&&unStill()&&unPrev.id==S.rk+'|'+S.turn+'|'+(S.ev.dln||0));
function unGo(){if(!unOk())return;const r=unPrev,n=(S.un||0)+1,m=S.map.join(),p=JSON.stringify(P);S=JSON.parse(r.S);S.un=n;if(p!=r.P)P=JSON.parse(r.P);unCur=r;unPrev=null;rSt=0;
 bdf=S.diff||0;sel=reach=aim=spell=from=null;tac=itm=null;art=artAim=null;dance=false;yell=false;menu=null;mode='idle';armed=false;els.forEach(e=>e.remove());els.clear();MAP=S.map;if(S.map.join()!=m)setBoard();
 const u=live(0).find(u=>!u.acted);look=(u||hero()).id;window.Snd?.fx('turn');say(`回到上一動（還能用 ${unLeft()} 次）`);drawLog();keep();draw()}
/* 全隊動完會自動換敵軍：能退的時候多等一下，讓人來得及按 */
async function unHold(){if(!unOk())return sleep(350);const me=S,t=Date.now();while(Date.now()-t<UN.hold&&S===me&&!busy&&S.phase=='player')await new Promise(r=>setTimeout(r,60))}
{const old=drawAct;drawAct=function(){old();unMark();if(!unOk())return;const a=$('act'),all=live(0).every(u=>u.acted),b=`<button data-a="undo" data-kb="R" class="quiet">回上一動（${unLeft()}）</button>`,c=a.querySelector('.cmd2');
 if(all)a.insertAdjacentHTML('afterbegin','<p>全隊行動完畢，敵軍準備行動。按錯的話，現在還可以回上一動。</p>');c?c.insertAdjacentHTML('beforeend',b):a.insertAdjacentHTML('beforeend',`<div class="cmd2">${b}</div>`)}}
$('act').addEventListener('click',e=>{if(e.target.closest('button')?.dataset.a=='undo'){e.stopPropagation();unGo()}},true);
