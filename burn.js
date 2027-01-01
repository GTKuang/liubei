'use strict';
/* ===== 1之2 平原救民：賊兵放火燒村 =====
 帶火把的賊兵（ars）走到村莊旁邊就點火。村莊有 BN.hp 格，著火以後每回合少一格，所以有三個我軍回合可以救。
 滅火和水計都能撲滅；潑過水的村莊 2 回合內點不著，也可以搶先潑。燒光的村莊就沒了。
 出戰前沒有人會滅火，簡雍會提醒，當場就能學 */
const cnN=n=>'零一二三四五六七八九'[n], VBN={hp:3}, bnOn=()=>!!(S&&ST()?.burn), bnV=()=>S.vill.filter(v=>v.vh!=null), bnLive=()=>bnV().filter(v=>v.vh>0), bnFire=v=>v.vh>0&&burning(v.x,v.y);
Object.assign(STAGES.c,{burn:1,max:16,goal:'擊退所有敵人，別讓村莊被燒光',dx:[1.35,1.2,1.1],
 desc:'管亥帶人四處劫村，搶不到東西就放火。賊兵走到村莊旁邊就會點火，火燒上三回合，村莊就沒了。救下 2 座，牽招會來投效；4 座全救下，能得到一卷圖紙。過了虎牢關就錯過了。\n帶幾個會「滅火」的人去，每種兵種都能學。',
 foe:[['gh',14,3,{dl:1,hold:5}],['sj',1,3,{ars:1,hold:1}],['pyz',14,1,{ars:1,hold:2}],['xh',14,7,{ars:1,hold:3}],['hzh',13,4,{hold:2}],['zmc',7,2,{hold:3}],['bc',13,9,{hold:3,opt:6}],['yz',14,5,{hold:4,opt:7}],['gs',11,2,{hold:3,opt:8}]],
 waves:[{t:4,say:['gh','搶不走的，就給我燒了！一間也別留！'],foe:[['wulu',0,3,{ars:1,hpx:.65}],['qnj',15,9,{ars:1,hpx:.65}]]},{t:7,foe:[['zbq',15,2,{ars:1,hpx:.65}],['yangf',0,10,{ars:1,hpx:.65}]]}],
 pre:[['','平原縣外，幾個騎馬的賊兵舉著火把，在田間小路上狂奔。'],['','村民：「他們搶不到糧，就要燒房子！老人家還在屋裡啊！」'],['jy','火一燒起來，三回合就救不回來了。會滅火的人要跟緊，別被敵軍纏住。'],['lb','先救村子，再殺賊。把拿火把的攔下來！'],['zf','得令！']]});
TIPS.c='四座村莊離得很遠。先攔拿火把的人，還是先滅火？會滅火的人要分開站，一個人顧不了四座。';
BRF.c={lose:['四座村莊全部燒光'],how:['頭上有火把的賊兵，走到村莊旁邊就會點火。步兵能卡住他，叫陣和混亂也能讓他點不了火。','村莊下面的三格是還能撐幾回合。滅火和水計都能撲滅。',[()=>S.ev.bnT,'潑過水的村莊 2 回合內點不著。知道他要去哪裡，可以搶先潑水。'],[()=>S.ev.w0,'後面還會有人帶著火把，從兩邊的路口來。'],'進村第一個停下的人，可以拿到 150 金。站在著火的村莊裡會被燒傷。'],got:['救下 2 座村莊：牽招加入','救下 4 座村莊：丈八蛇矛圖紙']};
{const old=build;build=function(id,t){const s=old(id,t);if(STAGES[id].burn)for(const v of s.vill)if(s.map[v.y][v.x]=='v')v.vh=VBN.hp;return s}}
/* 放火 */
function bnLight(u,v){S.ash=S.ash.filter(k=>k!=key(v.x,v.y));S.fire.push({x:v.x,y:v.y,t:99});v.bt=S.turn;pop({x:v.x,y:v.y,hp:1},'起火','#ffb04a');say(`${u.name} 放火燒村`);if(speed<50){window.Snd?.fx('fire');drawUnits()}}
async function bnGo(u){const ts=bnLive().filter(v=>!burning(v.x,v.y)&&!damp(v.x,v.y));if(!ts.length)return false;const cs=cellsOf(u),h=ts.flatMap(v=>cs.filter(n=>dist(n,v)==1||n.x==v.x&&n.y==v.y&&n.c==0).map(n=>[n,v])).sort((a,b)=>a[0].c-b[0].c)[0];look=u.id;focusOn(u.x,u.y);
 if(h){await walk(u,h[0]);if(u.hp<=0)return true;bnLight(u,h[1]);await sleep(500);if(speed<50&&!S.ev.bnT){S.ev.bnT=1;focusOn(h[1].x,h[1].y);await talk(who('jy'),'簡雍',`村子著火了！最多只能撐 ${VBN.hp} 回合！\n會滅火的人快過去！用滅火，就能撲滅前後左右的火！`)}u.acted=true;return true}
 const v=ts.map(v=>[field(u,v).get(key(u.x,u.y))??1e9,v]).sort((a,b)=>a[0]-b[0])[0];if(v[0]>=1e9)return false;const F=field(u,v[1]),n=cs.sort((a,b)=>(F.get(key(a.x,a.y))??1e9)-(F.get(key(b.x,b.y))??1e9))[0];if(n)await walk(u,n);if(u.hp<=0)return true;
 const t=live(0).filter(t=>can(u,t)).sort((a,b)=>dmgOf(u,b)/b.hp-dmgOf(u,a)/a.hp)[0];if(t)await battle(u,t);u.acted=true;return true}
{const old=team;team=async function(side){if(side==1&&bnOn())for(const u of live(1)){if(!u.ars||u.acted||u.conf||u.mix||madAt(u)||S.turn<(u.hold||0))continue;if(await bnGo(u)&&await check())return}return old(side)}}
/* 每回合燒掉一格。剛點著的那一次不算，讓玩家有三個回合 */
{const old=turnEv;turnEv=async function(){await old();if(!bnOn()||S.phase=='over')return;for(const v of bnV()){const f=S.fire.find(f=>f.x==v.x&&f.y==v.y);if(!f||v.vh<=0){if(v.vh>0)v.bt=null;continue}if(v.bt==null)v.bt=S.turn-1;f.t=99;if(S.turn<v.bt+2)continue;v.vh--;
   if(v.vh>0){if(speed<50){pop({x:v.x,y:v.y,hp:1},`還能撐 ${v.vh} 回合`,'#ffb04a')}say(`村莊還在燒，只能再撐 ${v.vh} 回合`);continue}
   f.t=1;v.s=2;say('一座村莊燒光了');if(speed<50){focusOn(v.x,v.y);pop({x:v.x,y:v.y,hp:1},'燒光了','#ff6a5a');window.Snd?.fx('crit');await sleep(700);if(!S.ev.bnL){S.ev.bnL=1;await talk(who('lb'),'劉備','……來晚了。\n別停下來！其他村子還有人在等我們！')}}}
  if(speed<50)drawOb()}}
{const old=check;check=async function(){if(bnOn()&&!ST().pray&&S.phase!='over'&&S.phase!='story'&&hero().hp>0&&bnV().length&&!bnLive().length){await over(false,`${cnN(bnV().length)}座村莊全部燒成了灰。`);return true}return old()}}
/* 結算：還在的村莊都算救下來 */
{const old=over;over=function(w,...z){if(w&&bnOn())for(const v of bnV())v.s=v.vh>0?1:2;return old(w,...z)}}
/* 畫面：村莊的三格、火把、燒光的樣子 */
{const old=drawOb;drawOb=function(){old();if(!bnOn()||S.phase=='story')return;$('ob').insertAdjacentHTML('beforeend',bnV().map(v=>`<g transform="translate(${v.x*C} ${v.y*C})">${v.vh>0?`<path d="M3 39h42v8H3z" fill="#1c0706"/>${[0,1,2].map(i=>`<path d="M${5+i*13} 41h11.500v4h-11.500z" fill="${i<v.vh?bnFire(v)?'#ff9a3c':'#8df0ae':'#5a3a34'}"/>`).join('')}`:'<path d="M2 2h44v44H2z" fill="#1c120c" fill-opacity=".72"/><path d="M10 40V26l6 5 5-9 6 10 6-6 5 14z" fill="#2a1c14" stroke="#6a5444" stroke-width="1.500"/>'}</g>`).join(''))}}
{const old=drawHL;drawHL=function(){old();if(!bnOn())return;$('hl').insertAdjacentHTML('beforeend',live(1).filter(u=>u.ars).map(u=>`<g transform="translate(${u.x*C+40} ${u.y*C+2})"><path d="M0 16V2" stroke="#5a3418" stroke-width="3.500" stroke-linecap="round"/><path d="M0-10q8 6 4 12-4 4-8 0-4-5 4-12z" fill="#ff7a1c" stroke="#fff3c4" stroke-width="1"/><path d="M0-4q4 4 1 7-3 1-4-1 0-3 3-6z" fill="#ffe27a"/></g>`).join(''))}}
{const old=drawAct;drawAct=function(){old();if(bnOn()&&$('turn'))$('turn').textContent+=`　村莊 ${bnLive().length} / ${bnV().length}`}}
/* 出戰前：沒有人會滅火就提醒，當場可以學 */
const bnHas=u=>u.sp.some(k=>SP[k]?.el=='out'), bnCan=u=>!bnHas(u)&&usable(jobKey(u),'out1')&&u.ab[3]>=SP.out1.ab&&u.lv>=SP.out1.lv;
{const old=startStage;startStage=async function(id,t){if(STAGES[id].burn&&P&&speed<50&&!t.some(bnHas)){const pr=SP.out1.price,vc=cnN(STAGES[id].map.join('').split('v').length-1);let n=0;for(;;){const l=t.filter(bnCan).sort((a,b)=>!!K(b).sp-!!K(a).sp||b.ab[3]-a.ab[3]).slice(0,3),ok=P.gold>=pr;if(n&&(!l.length||!ok))break;
   const i=await talk(who('jy'),'簡雍',n?`好，現在有 ${n} 個人會滅火。村莊有${vc}座，要不要再多教一個人？\n（現有 ${P.gold} 金）`:`主公，那些賊兵會放火燒村，可是這次出戰的人，沒有一個會「滅火」！\n村子一著火，三回合就燒光了。${ok?'要不要先教幾個人？':`學滅火要 ${pr} 金，我們的錢不夠。`}`,[...(ok?l.map(u=>`${u.name}學滅火（${pr} 金）`):[]),n?'夠了，出發':'不學，直接出發']);if(!ok||i>=l.length)break;l[i].sp.push('out1');P.gold-=pr;n++}
   if(n&&!TestReal)save()}return old(id,t)}}
