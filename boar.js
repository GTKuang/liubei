'use strict';
/* ===== 追野豬王：沒有逃跑路線，不能預判，要自己想辦法圍捕 =====
 平常不動；有人在 BOAR.ear 格以內，或是挨打，就受驚：
 ・我軍回合：那個人一行動完，牠當場竄開 BOAR.bolt 格（每回合一次）。所以一群人圍上去打，只有第一個打得到
 ・敵軍回合：附近還有人，就再狂奔 BOAR.run 格，往人少、開闊的地方跑，帶一點隨機
 混亂、遲緩、偽報、叫陣都能留住牠。逃不開就拼命（BOAR.cor）。被牠主動撞到的人有 BOAR.daze% 機率混亂一回合，所以要多派幾個人追。剩一半體力發狂：不再等人靠近，主動衝過來撞一下再跑 */
const BOAR={ear:3,bolt:5,run:9,slow:5,wild:.5,hit:7,back:5,atk:40,cor:50,daze:50,hpx:2.6};
FOOD.shenxing={n:'神行散',buff:'mv',v:2,t:3,price:80,c:'#5a9a4a',d:'移動力加 2，3 回合'};
{const D=HF.boar;delete D.chase;D.max=18;D.cap=HUNTS.boar.cap=6;D.d='野豬王拱爛了粟田，躲在山谷裡。牠跑得比馬還快，一有動靜就竄走，沒有人知道牠會往哪裡跑。想辦法圍住牠，天黑前打倒牠。';
 D.tip='光靠追是追不上的。先看清楚地形，想好誰負責留住牠、誰堵在哪裡。';
 D.m=['MMMMMMMMMMMMMMMMMMMMMMMMMM','MMggtggggMMMgggggtggggMMMM','MggggggggMMggggggggggggMMM','MgggNggggggggggtgggggggghh','MggggggtggggggggggMMggghhh','MMggMMggggggMMgggggMMgghhh','MgggMMMggKggMMMggggggghh@h','MggggMMgggggggMgggNgggghh@','MgKggggggggggggggggggghh@@','Mgggggggtgggggggggtgggghh@','MMggggggggNgggMMgggggggh@h','MMMggMMggggggMMMggggtgggMM','MgggMMMggggggggMgggggggMMM','MggggMgggKgggggggNggggMMMM','MMtggggggggtggggggtggMMMMM','MMMMMMMMMMMMMMMMMMMMMMMMMM'];
 if(D.m.some(r=>r.length!=26))throw Error('野豬圖寬度');HUNTS.boar.d=D.d;
 const old=huntStage;huntStage=function(k){if(k!='boar')return old(k);const m0=D.m,K=[];m0.forEach((r,y)=>[...r].forEach((c,x)=>{if(c=='K')K.push([x,y])}));const[a,b]=K[P.hunts.boar.seed%K.length];
  D.m=m0.map((r,y)=>[...r].map((c,x)=>c=='K'&&(x!=a||y!=b)?'g':c).join(''));let s;try{s=old(k)}finally{D.m=m0}
  s.boss=s.king;s.boar=1;s.goal=`天黑以前（${s.max} 回合內）打倒「${PEOPLE[s.king].name}」`;for(const f of s.foe){f[3].hold=99;if(f[0]==s.king)f[3].hpx=BOAR.hpx}return s}}
const brU=()=>{const u=S&&ST()?.boar&&get(ST().boss);return u&&u.hp>0?u:null};
const brHeld=u=>u.conf||u.mix||madAt(u);
/* 嚇到一次以後，整群豬都醒了 */
function brWake(u){if(S.ev.brw)return;S.ev.brw=1;for(const e of live(1))if(e!=u)e.hold=0}
/* 往哪裡跑：離人遠、四周開闊，加一點隨機。回傳 [跑到哪一格, 離最近的人幾格] */
function brSpot(u,run){const o=u.bf.mv;delete u.bf.mv;const go=Math.max(1,run-(u.slow?BOAR.slow:0));u.bf.mv=[go-mvOf(u),2];const ps=[...paths(u).values()].filter(n=>!n.pass);if(o)u.bf.mv=o;else delete u.bf.mv;
 const l=live(0),near=n=>Math.min(...l.map(t=>dist(t,n))),open=n=>{let k=0;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(MAP[n.y+y]?.[n.x+x]&&at(n.x+x,n.y+y).c)k++;return k};
 return ps.map(n=>[n,near(n),Math.min(near(n),8)*3+open(n)*.35+Math.random()*5]).sort((a,b)=>b[2]-a[2])[0]}
async function brRun(u,run,w){look=u.id;focusOn(u.x,u.y);if(speed<50){pop(u,w,'#ffcf4a');window.Snd?.fx('crit')}await sleep(260);const[n,d]=brSpot(u,run);if(n.x!=u.x||n.y!=u.y)await walk(u,n);if(speed<50)focusOn(u.x,u.y);return d}
async function brHit(u,t,up){const o=u.bf.atk;u.bf.atk=[up,2];const q=t.hp;await battle(u,t);if(o)u.bf.atk=o;else delete u.bf.atk;
 if(t.hp>0&&t.hp<q&&!t.conf&&!has(t,3)&&roll(BOAR.daze)){t.conf=2;pop(t,'撞暈','#d6a5ff');say(`${t.name} 被撞得暈頭轉向，下一回合不能行動`);if(speed<50)drawUnits()}}
const brNext=(u,n=u)=>live(0).filter(t=>can(u,t,n)).sort((a,b)=>dmgOf(u,b)/b.hp-dmgOf(u,a)/a.hp)[0];
/* 我軍有人行動完：當場竄開 */
async function brSpook(a){const u=brU();if(!u||S.phase!='player'||S.ev.brt==S.turn||!a||a.side)return;const hurtd=u.hp<(S.ev.brh??u.max);if(!hurtd&&dist(a,u)>BOAR.ear)return;S.ev.brh=u.hp;brWake(u);await brMad(u);if(brHeld(u))return;
 S.ev.brt=S.turn;busy=true;const x=u.x,y=u.y;await brRun(u,BOAR.bolt,'受驚！');say(u.x==x&&u.y==y?`${u.name} 受驚，但是被堵得動不了`:`${u.name} 受驚，竄走了`);
 if(speed<50&&!S.ev.brk){S.ev.brk=1;await talk(who('jy'),'簡雍','好快！才碰到一下就不見了。\n一個一個上是不行的。得先讓牠動不了，或是猜牠會往哪裡鑽，先派人等著。')}}
async function brMad(u){if(S.ev.brm||men(u)>BOAR.wild)return;S.ev.brm=1;say(`${u.name} 發狂了`);if(speed>=50)return;focusOn(u.x,u.y);window.Snd?.fx('ult');await cutin(u,'發狂');pop(u,'發狂','#ff6a5a');await talk(who('zf'),'張飛','牠眼睛紅了！不逃了，朝咱們撞過來了！\n好啊，省得俺追！')}
/* 敵軍回合 */
async function brTurn(u){const near=live(0).some(t=>dist(t,u)<=BOAR.ear),hurtd=u.hp<(S.ev.brh??u.max);S.ev.brh=u.hp;if(near||hurtd)brWake(u);await brMad(u);
 if(S.ev.brm){const o=u.bf.mv;delete u.bf.mv;u.bf.mv=[Math.max(1,BOAR.hit-(u.slow?BOAR.slow:0))-mvOf(u),2];const ps=[...paths(u).values()].filter(n=>!n.pass);if(o)u.bf.mv=o;else delete u.bf.mv;
  const h=ps.map(n=>[n,brNext(u,n)]).filter(q=>q[1]).map(([n,t])=>[n,t,Math.min(1,dmgOf(u,t)/t.hp)+Math.random()*.3-n.c*.01]).sort((a,b)=>b[2]-a[2])[0];
  if(h){look=u.id;focusOn(u.x,u.y);if(speed<50)pop(u,'衝撞','#ff6a5a');await walk(u,h[0]);await brHit(u,h[1],BOAR.atk);if(await check()||u.hp<=0||u.conf)return;await brRun(u,BOAR.back,'撞完就跑');return}
  const t=live(0).sort((a,b)=>dist(u,a)-dist(u,b))[0],F=t&&field(u,t),v=n=>F.get(key(n.x,n.y))??1e9;if(t&&ps.length){look=u.id;focusOn(u.x,u.y);await walk(u,ps.sort((a,b)=>v(a)-v(b))[0]);say(`${u.name} 朝 ${t.name} 衝過來`)}return}
 if(!near&&!hurtd)return;
 const d=await brRun(u,BOAR.run,'狂奔');if(d>2){say(`${u.name} 狂奔而去`);return}
 const t=brNext(u);if(t){say(`${u.name} 走投無路，回頭拼命`);if(speed<50)pop(u,'困獸之鬥','#ff6a5a');await brHit(u,t,BOAR.cor)}}
{const old=team;team=async function(side){const u=side==1&&brU();if(u&&!brHeld(u)&&!u.acted){await brTurn(u);if(!S||S.phase=='over'||await check())return;u.acted=true}return old(side)}}
{const a=after;after=async function(u,k){if(k=='at1')await brSpook(u);return a(u,k)};const f=finish;finish=async function(u){await brSpook(u);return f(u)}}
{const old=over;over=function(w,y,...z){if(!w&&S&&ST()?.boar&&/^期限已過/.test(y||''))y='天黑了，野豬王鑽進山裡，追丟了。';return old(w,y,...z)}}
/* 聽得到動靜的範圍 */
{const old=drawHL;drawHL=function(){old();const u=brU();if(!u||brHeld(u)||S.ev.brm)return;const r=BOAR.ear,X=u.x*C+24,Y=u.y*C+24;let p='';const e=(x,y,a,b)=>{if(dist(u,{x:x+a,y:y+b})>r)p+=a?`M${(x+(a>0))*C} ${y*C}v48`:`M${x*C} ${(y+(b>0))*C}h48`};
 for(let y=u.y-r;y<=u.y+r;y++)for(let x=u.x-r;x<=u.x+r;x++)if(dist(u,{x,y})<=r)for(const[a,b]of DIR)e(x,y,a,b);$('hl').insertAdjacentHTML('beforeend',`<path d="${p}" stroke="#fff3c4" stroke-width="3.500" stroke-dasharray="9 7" stroke-linecap="round" fill="none" opacity=".9"/>`)}}
{const old=drawInfo;drawInfo=function(){old();const u=brU();if(u&&look==u.id)$('info').querySelector('.dim')?.insertAdjacentHTML('beforebegin',`<p class="ult">${S.ev.brm?'發狂中：會主動衝過來撞人，撞完就跑':`虛線裡是牠聽得到的範圍，有人在裡面行動，牠就會受驚`}</p>`)}}
