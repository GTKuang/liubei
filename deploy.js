'use strict';
/* ===== 開戰前排陣：點武將再點藍格，或讓電腦排 =====
 被打散的關卡（st.scatter）不能排。上次的排法記在 P.dep，重打時照舊 */
let dpSel=null,dpDone=null,dpT=0; // dpT：剛進來的一秒內不接受「開始」，免得跳對話時連按到
const DPR={inf:0,cav:1,arc:2,car:3,ren:4,sup:5,sch:6,ce:6,ge:7}, dpOn=()=>S?.phase=='deploy';
const dpMine=()=>S.units.filter(u=>!u.side&&!u.guest&&!u.sheep);
const dpCells=()=>{const ids=new Set(dpMine().map(u=>u.id));return ST().us.filter(([x,y])=>{const o=unitAt(x,y);return at(x,y).c&&(!o||ids.has(o.id))})};
const dpPut=(u,[x,y])=>{u.x=u.sx=x;u.y=u.sy=y};
/* 電腦排：離敵軍近的位置給步兵（防禦高的優先），中間騎兵、弓兵、砲車，後面劉備和法師 */
function dpAuto(){const l=dpMine(),f=live(1),C=dpCells(),av=a=>a.reduce((s,q)=>[s[0]+q[0]/a.length,s[1]+q[1]/a.length],[0,0]),c=av(C),e=f.map(u=>[u.x,u.y]).sort((a,b)=>Math.hypot(a[0]-c[0],a[1]-c[1])-Math.hypot(b[0]-c[0],b[1]-c[1])).slice(0,6),t=av(e),L=Math.hypot(t[0]-c[0],t[1]-c[1])||1,vx=(t[0]-c[0])/L,vy=(t[1]-c[1])/L,
  front=([x,y])=>(x-c[0])*vx+(y-c[1])*vy-Math.abs((x-c[0])*vy-(y-c[1])*vx)*.15,pos=C.sort((a,b)=>front(b)-front(a)).slice(0,l.length);
 [...l].sort((a,b)=>DPR[a.cls]-DPR[b.cls]||pDef(b)-pDef(a)).forEach((u,i)=>dpPut(u,pos[i]))}
function dpLast(){const m=P?.dep?.[S.stage],l=dpMine();if(!m||!l.every(u=>m[u.id])||l.length!=Object.keys(m).length)return false;const ok=new Set(dpCells().map(c=>c+''));if(!l.every(u=>ok.has(m[u.id]+'')))return false;l.forEach(u=>dpPut(u,m[u.id]));return true}
function deploy(){if(speed>40||window.noDeploy||!P||S.stage=='arena'||ST().scatter||dpMine().length<2)return;
 S.phase='deploy';dpT=Date.now();if(!dpLast())dpAuto();dpSel=null;busy=false;look=hero().id;els.forEach(e=>e.classList.remove('hit'));draw();const c=dpCells();focusOn(Math.round(c.reduce((s,q)=>s+q[0],0)/c.length),Math.round(c.reduce((s,q)=>s+q[1],0)/c.length));
 return new Promise(r=>{dpDone=()=>{dpDone=null;dpSel=null;busy=true;(P.dep??={})[S.stage]=Object.fromEntries(dpMine().map(u=>[u.id,[u.x,u.y]]));r()}})}
const dpTap=(x,y)=>{const u=unitAt(x,y),me=u&&dpMine().includes(u),cell=dpCells().some(c=>c[0]==x&&c[1]==y);if(u&&shown(u))look=u.id;
 if(dpSel&&me&&u!=dpSel){const a=[dpSel.x,dpSel.y];dpPut(dpSel,[u.x,u.y]);dpPut(u,a);look=dpSel.id;dpSel=null}else if(dpSel&&cell&&!u){dpPut(dpSel,[x,y]);look=dpSel.id;dpSel=null}else dpSel=me&&u!=dpSel?u:null;draw()};
{const old=tap;tap=async function(x,y){return dpOn()?dpTap(x,y):old(x,y)}}
{const old=back;back=function(){if(dpOn()){dpSel=null;return draw()}return old()}}
{const old=drawHL;drawHL=function(){old();if(!dpOn())return;$('hl').innerHTML+=dpCells().map(([x,y])=>{const s=dpSel&&dpSel.x==x&&dpSel.y==y;return `<rect x="${x*C+1.5}" y="${y*C+1.5}" width="45" height="45" rx="4" fill="${s?'#f0c65a':'#3b8fe0'}" fill-opacity="${s?.6:.4}" stroke="${s?'#fff3c4':'#8cc4ff'}" stroke-width="${s?3.5:2}"/>`}).join('')}}
{const old=drawAct;drawAct=function(){old();if(!dpOn())return;$('phase').textContent='排兵布陣';$('end').disabled=true;
 $('act').innerHTML=`<p><b>排兵布陣</b>：${dpSel?`要把 <b class="got">${dpSel.name}</b>（${jobN(dpSel)}）放在哪裡？點藍格，或點另一位武將交換。`:'點一位武將，再點他要站的藍格。排好了就開始。'}</p><div class="cmd2">${btn('dpgo','開始戰鬥',0,'main')}${btn('dpauto','電腦排')}${dpSel?btn('back','取消',0,'quiet'):''}</div><p class="dim">電腦排：步兵在前，騎兵、弓兵在中間，劉備和法師在後面。</p>`}}
$('act').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.a;if(!dpOn()||!k)return;if(k=='dpauto'){dpAuto();dpSel=null;draw()}if(k=='dpgo'&&Date.now()-dpT>900)dpDone?.()});
/* 還在排陣就不想打了：直接回選人畫面，不算敗仗，什麼都不扣 */
function dpQuit(){const id=S.stage,p0=S.p0;if(p0)Object.assign(P,p0);dpDone=null;dpSel=null;S=null;sel=reach=aim=null;mode='idle';busy=moving=false;els.forEach(e=>e.remove());els.clear();if(TestReal)return testBack();goId=id;tab='go';pick=new Set([...pick].filter(mate));show('map');save();scrollTo(0,0)}
{const b=$('quit'),old=b.onclick;b.onclick=async(...z)=>{if(!dpOn())return old.apply(b,z);if(busy||!$('talk').hidden)return;const i=await talk(who('jy'),'不打了？','還沒開打，不算輸，兵力和物品都不會少。',['繼續排陣','回選人畫面']);if(i==1&&dpOn())dpQuit()}}
