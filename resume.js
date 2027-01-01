'use strict';
/* ===== 接續戰鬥：每次輪到玩家下令就記下戰況，頁面重新整理後可以接著打 ===== */
const RKEY='liubei-resume';let rTimer=0;
const rDyn=id=>/^(d_|h_|arena)/.test(id);
const rDrop=()=>{clearTimeout(rTimer);rTimer=0;try{localStorage.removeItem(RKEY)}catch{}};
const rRead=()=>{try{const r=JSON.parse(localStorage.getItem(RKEY));return r&&r.S&&r.P?r:null}catch{return null}};
/* 平常的進度：這段時間存檔變過（例如在別台裝置玩過），就不能接 */
const rOk=r=>r&&(r.free||(store().auto?.ts||0)===r.ts)&&(rDyn(r.S.stage)?r.st:STAGES[r.S.stage]);
function rSave(){rTimer=0;if(!S||!P||scene!='battle'||S.phase!='player'||busy)return;const free=!!TestReal||S.stage=='arena';
 try{localStorage.setItem(RKEY,JSON.stringify({ts:store().auto?.ts||0,free,at:Date.now(),n:ST().n,P,S:{...S,log:S.log.slice(-40)},pick:[...pick],test:TestReal?{P:TestReal.P,pick:[...TestReal.pick],tt}:0,st:rDyn(S.stage)?STAGES[S.stage]:0,who:S.stage=='arena'?arena:0}))}catch{}}
{const old=drawAct;drawAct=function(){old();if(speed<50&&S&&scene=='battle'&&S.phase=='player'&&!busy&&mode=='idle'&&!rTimer)rTimer=setTimeout(rSave,60)}}
{const old=over;over=async function(...a){if(speed<50)rDrop();return old(...a)}}
{const old=load;load=function(d){rDrop();return old(d)}}
function rGo(){const r=rRead();if(!rOk(r))return rPaint();P=r.P;pick=new Set(r.pick);TestReal=r.test?{P:r.test.P,pick:new Set(r.test.pick)}:null;if(r.test)Object.assign(tt,r.test.tt);if(r.who)Object.assign(arena,r.who);if(!TestReal){denLoad();huntLoad()}if(r.st)STAGES[r.S.stage]=r.st;
 S=r.S;MAP=S.map;bdf=S.diff||0;S.phase='player';sel=reach=aim=spell=null;tac=itm=null;yell=false;menu=null;mode='idle';armed=false;busy=false;moving=false;els.forEach(e=>e.remove());els.clear();look=hero().id;$('title').hidden=true;$('files').hidden=true;show('battle');setBoard();drawLog();draw();focusOn(hero().x,hero().y);say('接續上次的戰鬥')}
function rPaint(){const r=rRead(),ok=rOk(r),b=$('tres');b.hidden=!ok;if(ok)b.textContent=`接續戰鬥：${r.n}，第 ${r.S.turn} 回合`}
{const b=document.createElement('button');b.id='tres';b.className='main';b.hidden=true;b.onclick=rGo;$('tgo').before(b);b.style.flexBasis='100%';new MutationObserver(rPaint).observe($('cst'),{childList:true,characterData:true,subtree:true});rPaint()}
