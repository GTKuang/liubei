'use strict';
/* ===== 四神（青龍在 azure.js）=====
 白虎：單數回合衝鋒，把人撞散，再盯上一個人；雙數回合撲殺，九宮格裡的人平分傷害。體力剩一半後一次盯兩個人
 玄武：龜甲有層數，打中一次掉一層，破了以後有一段時間受傷加倍；潮水要站上丘陵躲
 朱雀：兩回合在地上、兩回合在天上，天上只有弓箭、砲車、法術打得到；倒下會變成蛋，不打破就重生
 想調強弱，改 GOD 就好 */
const GOD={up:[14,.13,.06],gold:1800,
 bhu:{hp:[2500,2900,3300],claw:.8,pool:[1.25,1.5,1.75],two:.62,leap:5,charge:.45,len:10,push:[2,4],rage:.5},
 xwu:{hp:[3800,4300,4800],claw:1.35,snake:1.05,shell:22,cut:.2,open:2,mv:2,tide:4,wave:.3},
 zque:{hp:[2000,2400,2800],claw:1,dive:1.3,feather:.22,fn:[7,9,12],mv:4,egg:[320,400,480],eggT:3,back:.35}};
const isGod=u=>u.cls=='bhu'||u.cls=='xwu'||u.cls=='zque', godUp=()=>1+Math.max(0,S.lv-GOD.up[0])*GOD.up[2];
Object.assign(KIND2,{
 bhu:{n:['白虎','白虎','白虎'],mv:[5,5,5],hp:1,atk:18,def:30,mdef:26,die:.25,i:2,s:'身體佔 4 格，一跳就到。衝鋒會把人撞散。撲殺的傷害由九宮格裡的人平分，人越多越不痛',beast:1},
 xwu:{n:['玄武','玄武','玄武'],mv:[2,2,2],hp:1,atk:16,def:36,mdef:30,die:.25,i:2,s:'身體佔 4 格。龜甲還在的時候，只受到兩成傷害；每打中一次，龜甲掉一層。龜甲破了會翻倒，不能動，受到的傷害加倍',beast:1},
 zque:{n:['朱雀','朱雀','朱雀'],mv:[4,4,4],hp:1,atk:14,def:26,mdef:26,die:.25,i:2,s:'身體佔 4 格。飛在天上時，只有弓兵、砲車和法術打得到。不怕火。倒下後會變成蛋',beast:1}});
for(const[k,n]of[['bhu','白虎'],['xwu','玄武'],['zque','朱雀']]){PLAN[k]=[1,2,1,1,0];BSTN[k]=n;PEOPLE[k+'0']={id:k+'0',name:n,flag:n[1],cls:k,st:[0,0,0,0,0]}}
POWER.bhu0=[86,98,96,40,70];POWER.xwu0=[98,88,40,80,84];POWER.zque0=[80,86,80,94,82];
/* ----- 樣子（96×96，頭朝左） ----- */
const GART={
 bhu:`<ellipse cx="50" cy="87" rx="42" ry="7" fill="#1a141055"/><path d="M80 48Q98 44 92 18q-2-8-8-6 6 12 0 22-4 6-10 6z" fill="#f4f1e8" stroke="#2a2a34" stroke-width="2.500"/><path d="M92 26l-7 1M91 34l-8-1M86 42l-5-5" stroke="#2a2a34" stroke-width="3"/>
<path d="M68 60l12 24h-13l-8-18zM40 62l-2 24H25l3-24z" fill="#cfcac0" stroke="#2a2a34" stroke-width="2.500"/><path d="M30 38Q50 24 72 34q18 10 12 30-10 10-26 6-20 2-32-4-6-16 4-28z" fill="#f4f1e8" stroke="#2a2a34" stroke-width="2.500"/><path d="M52 60l4 25H42l-4-22zM80 60l8 24H75l-8-18z" fill="#f4f1e8" stroke="#2a2a34" stroke-width="2.500"/><path d="M42 84h14v4H40zM75 83h14v4H74zM24 85h14v4H22z" fill="#5a5a66"/>
<path d="M50 30l5 16 4-15zM63 31l4 17 6-13zM76 38l0 15 8-7zM48 68l5-12 3 12zM64 69l3-12 5 11z" fill="#2a2a34"/><circle cx="12" cy="22" r="7" fill="#f4f1e8" stroke="#2a2a34" stroke-width="2.500"/><circle cx="42" cy="20" r="7" fill="#f4f1e8" stroke="#2a2a34" stroke-width="2.500"/><circle cx="12" cy="22" r="3" fill="#e8a0a0"/><circle cx="42" cy="20" r="3" fill="#e8a0a0"/>
<path d="M27 16q20 0 21 20 0 20-21 21Q6 56 6 36 7 16 27 16z" fill="#f4f1e8" stroke="#2a2a34" stroke-width="2.500"/><path d="M20 20h14M22 25h10M27 18v13" stroke="#2a2a34" stroke-width="3"/><path d="M7 32l8 2M8 40l8 0M47 32l-8 2M46 40l-8 0" stroke="#2a2a34" stroke-width="3"/><path d="M12 32q6-4 11 2-5 5-11-2zM42 32q-6-4-11 2 5 5 11-2z" fill="#7ad8ff" stroke="#10202a" stroke-width="1.500"/><path d="M17.500 31v5M36.500 31v5" stroke="#10202a" stroke-width="2"/>
<path d="M22 40h10l-5 5z" fill="#2a2a34"/><path d="M16 46q11 7 22 0-1 11-11 11t-11-11z" fill="#8a1f1a" stroke="#2a2a34" stroke-width="1.500"/><path d="M18 47l2 7 3-5zM36 47l-2 7-3-5z" fill="#fff"/>`,
 xwu:`<ellipse cx="50" cy="87" rx="43" ry="7" fill="#10181a55"/><path d="M20 66l-6 20h16l4-16zM68 66l4 20h16l-6-20z" fill="#4a6a5a" stroke="#14241e" stroke-width="2.500"/><path d="M14 86h16M72 86h16" stroke="#d8d0a8" stroke-width="3" stroke-dasharray="4 2"/>
<path d="M26 60Q6 62 4 48q0-12 14-13 12 1 16 12z" fill="#5a7e6a" stroke="#14241e" stroke-width="2.500"/><path d="M6 50q8 4 16 1" stroke="#14241e" stroke-width="2" fill="none"/><circle cx="14" cy="43" r="3" fill="#ffe27a" stroke="#14241e" stroke-width="1.200"/><path d="M14 41v4" stroke="#14241e" stroke-width="1.600"/><path d="M5 46l-3-3 5-1z" fill="#d8d0a8"/>
<path d="M22 66Q20 26 54 22q36 2 38 44-16 8-36 8t-34-8z" fill="#1c3a44" stroke="#0a1a20" stroke-width="3"/><path d="M28 62q0-32 26-34 28 2 32 34-14 6-30 6t-28-6z" fill="#2f5e6a"/><path d="M46 34h18l8 13-8 14H46l-8-14zM46 34l-10-1M64 34l10 0M72 47l13 2M64 61l6 7M46 61l-6 6M38 47l-10 4" fill="#3f7e8a" stroke="#0a1a20" stroke-width="2.500"/><path d="M50 39h10l5 8-5 9H50l-5-9z" fill="#6ab0b8"/>
<path d="M86 60Q100 40 84 28 66 16 74 6 80-2 90 4" fill="none" stroke="#1a2a14" stroke-width="11" stroke-linecap="round"/><path d="M86 60Q100 40 84 28 66 16 74 6 80-2 90 4" fill="none" stroke="#6a9a3a" stroke-width="7.500" stroke-linecap="round"/><path d="M92 44l-4 0M86 30l-3 3M74 18l-4 2" stroke="#d8e08a" stroke-width="3"/><path d="M80 0q12-6 16 4 0 8-9 8-9-2-7-12z" fill="#6a9a3a" stroke="#1a2a14" stroke-width="2"/><circle cx="90" cy="4" r="1.800" fill="#ff5a3a"/><path d="M95 9l5 4M95 9l0 6" stroke="#e0321e" stroke-width="1.500"/>`,
 zque:`<ellipse cx="50" cy="89" rx="30" ry="5" fill="#2a0a0655"/><path d="M58 60Q80 66 96 92q-16-4-24-14 0 12 6 18-16-6-22-22-2 12-1 20-10-14-7-30z" fill="#e0502c" stroke="#7a1208" stroke-width="2.200"/><path d="M62 64q14 6 22 18M58 66q4 12 12 20" stroke="#ffcf4a" stroke-width="2.500" fill="none"/>
<path d="M46 46Q50 12 94 2q-8 10-6 16 4 0 7-1-8 8-9 14 4 0 6 0-10 10-16 14 2 2 5 2-14 14-32 12z" fill="#e8421c" stroke="#7a1208" stroke-width="2.500"/><path d="M54 46Q60 24 84 12M60 50q8-14 24-22M62 56q8-6 16-10" stroke="#ffb03a" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M40 44Q34 16 6 6q4 10 1 15 5 2 8 1-2 8 2 13 5 2 8 0 0 8 6 13z" fill="#c8301a" stroke="#7a1208" stroke-width="2.500"/><path d="M36 42Q30 24 14 14M34 46Q26 36 18 30" stroke="#ffb03a" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M36 38q16-4 24 12 4 16-12 22-18 0-20-16-1-12 8-18z" fill="#f06a2a" stroke="#7a1208" stroke-width="2.500"/><path d="M36 52q8 14 18 12-8 8-17 3-5-6-1-15z" fill="#ffd86a"/><path d="M42 72l-3 12M52 71l2 13" stroke="#d8902a" stroke-width="3.500"/><path d="M33 85l6-2 5 2M49 85l6-1 5 1" stroke="#d8902a" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M40 28Q44 10 56 6q-4 8-2 12 6-4 10-3-6 5-8 12z" fill="#ffcf4a" stroke="#7a1208" stroke-width="1.800"/><path d="M34 22q14-2 16 12-1 13-14 14-12-1-13-13 1-11 11-13z" fill="#f06a2a" stroke="#7a1208" stroke-width="2.500"/><path d="M24 32l-14 5 13 6z" fill="#ffcf4a" stroke="#7a1208" stroke-width="2"/><circle cx="33" cy="32" r="4" fill="#fff3a0" stroke="#7a1208" stroke-width="1.500"/><circle cx="32" cy="32" r="1.800" fill="#1a0806"/>`,
 egg:`<ellipse cx="48" cy="86" rx="30" ry="7" fill="#2a0a0655"/><path d="M16 84Q10 66 22 58q0 8 6 10 0-12 8-18 0 10 6 12M80 84q6-18-6-26 0 8-6 10 0-12-8-18 0 10-6 12" fill="#ff8a2c" stroke="#7a1208" stroke-width="2"/><path d="M48 18q24 6 24 40 0 26-24 27-24-1-24-27 0-34 24-40z" fill="#ffb84a" stroke="#7a1208" stroke-width="3"/><path d="M38 30q-8 12-7 28" stroke="#fff3c4" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 34l-6 12 10 6-7 11 6 8M60 44l-6 8" stroke="#c8301a" stroke-width="3" fill="none"/>`};
const isEgg=u=>u.cls=='zque'&&u.egg>0;
bigSvg=(old=>u=>isGod(u)?GART[isEgg(u)?'egg':u.cls]:old(u))(bigSvg);
{const old=beastSvg;beastSvg=u=>{const c=PEOPLE[u.id].cls;return GART[c]?`<g transform="scale(.5)">${GART[u.egg>0?'egg':c]}</g>`:old(u)}}
/* ----- 受傷規則 ----- */
const xOpen=u=>u.cls=='xwu'&&!u.shell, xMul=d=>d.cls!='xwu'?1:d.shell?GOD.xwu.cut:2;
{const old=dmgOf;dmgOf=(a,d,ax=a.x,ay=a.y)=>{const n=old(a,d,ax,ay);return isGod(a)?Math.floor(n*GOD[a.cls].claw*godUp()):d.cls=='xwu'?Math.max(5,Math.floor(n*xMul(d))):n}}
{const old=spDmg;spDmg=(a,d,k)=>{const n=old(a,d,k);return d.cls=='xwu'&&n?Math.max(5,Math.floor(n*xMul(d))):n}}
/* 每受傷一次，龜甲掉一層 */
{const old=hurt;hurt=function(t,n,r){const s=old(t,n,r);if(t.cls!='xwu'||!t.shell||t.hp<=0)return s;t.shell--;if(t.shell){if(speed<50)drawHL();return `${s}，龜甲剩 ${t.shell} 層`}t.conf=GOD.xwu.open;pop(t,'龜甲破了！','#ffe27a');window.Snd?.fx('crit');return `${s}，龜甲破了，玄武翻倒在地`}}
/* 天上的朱雀：近戰打不到 */
const airOk=a=>a.cls=='arc'||a.cls=='car';
/* ----- 2×2 站位 ----- */
const okBig=(u,x,y)=>[[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>{const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H||!at(X,Y).c)return false;const o=unitAt(X,Y);return !o||o==u});
const bigSpots=u=>{const o=[];for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++)if(okBig(u,x,y))o.push({x,y,big:1});return o};
const bigWalk=(u,mv)=>{const o=AZ.mv;AZ.mv=mv;try{return azPaths(u)}finally{AZ.mv=o}};
async function bigGo(u,n){const p=[];for(let k=n;k;k=k.p)p.unshift(k);for(const k of p.slice(1)){turnTo(u,k.x);u.x=k.x;u.y=k.y;if(speed<50){drawUnits();await sleep(170)}}}
async function clawHit(u,t,tag){if(t.hp<=0||u.hp<=0)return false;await battle(u,t,{tag});return await check()}
/* 走到打得到最多人的地方 */
function bestStep(u,mv,l=live(0)){const md=madAt(u);if(md)l=[md];const ps=bigWalk(u,mv),v=n=>{const h=l.filter(t=>cheb({...n,big:1},t)==1);return h.length?h.reduce((s,t)=>s+Math.min(1,dmgOf(u,t)/t.hp)*(t.id=='lb'?1.1:1),0)+h.length*.1-n.c*.02:-Math.min(...l.map(t=>dist({...n,big:1},t)))};return ps.sort((a,b)=>v(b)-v(a))[0]}
/* ===== 白虎 ===== */
const preys=()=>(S?.prey||[]).map(get).filter(t=>t&&t.hp>0), inPrey=(t,u)=>cheb(t,u)<=1;
const poolOf=()=>{const l=live(0),n=preys().length;return l.reduce((s,t)=>s+t.max,0)/Math.max(1,l.length)*GOD.bhu.pool[S.diff||0]*(n>1?GOD.bhu.two:1)*Math.min(1,l.length/6)};
async function pickPrey(u){const l=live(0),n=men(u)<=GOD.bhu.rage&&l.length>5?2:1;if(!l.length)return;const o=[madAt(u)||pickOf(l)];if(n>1)o.push(l.filter(t=>t!=o[0]).sort((a,b)=>dist(b,o[0])-dist(a,o[0]))[Math.floor(Math.random()*3)]);S.prey=o.map(t=>t.id);say(`白虎盯上了 ${o.map(t=>t.name).join('、')}，下一回合撲殺`);
 if(speed<50){for(const t of o)pop(t,'被盯上','#ff6a5a');drawHL();focusOn(o[0].x,o[0].y);await sleep(500);if(!S.ev.preyT){S.ev.preyT=1;await talk(who('gaoy'),'高誘',`牠盯上了${o[0].name}！一個人絕對擋不住。\n大家快站進紅框裡，人越多，每個人受的傷越少！`)}else if(o[1]&&!S.ev.prey2T){S.ev.prey2T=1;await talk(who('gaoy'),'高誘','這次牠盯上兩個人！\n分成兩群，兩邊都要有人！')}}}
/* 撲殺：九宮格裡的人平分傷害 */
async function shareHit(u){const p=preys();if(!p.length)return false;const pool=poolOf();for(const t of p){if(t.hp<=0)continue;const cx=t.x,cy=t.y;await pounce(u,t,1);await cutin(u,'撲殺');const l=live(0).filter(m=>inPrey(m,{x:cx,y:cy})),n=pool/l.length;fxG(`<rect x="${(cx-1)*C+3}" y="${(cy-1)*C+3}" width="138" height="138" rx="12" fill="#e8f0ff" fill-opacity=".5" stroke="#e0281c" stroke-width="5"/>${[0,1,2].map(i=>`<path d="M${(cx-1)*C+26+i*36} ${(cy-1)*C+8}q22 60-10 126" stroke="#c22a1e" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')}`,700);window.Snd?.fx('crit');await sleep(250);say(`白虎撲向 ${t.name}，${l.length} 個人一起承受`);S.ev.shN=(S.ev.shN||0)+l.length;S.ev.shC=(S.ev.shC||0)+1;for(const m of l){const q=m.hp,x=hurt(m,n*vary(),.25);pop(m,q-m.hp,'#ffb0a0');say(`${m.name} 分到的傷害：${x}`);if(m.hp<=0)say(`${m.name} ${gone(m)}`)}if(speed<50)drawUnits();await sleep(450);if(await check())return true}S.prey=[];if(speed<50)drawHL();return false}
/* 衝鋒：兩格寬直直撞過去，路上和旁邊的人被彈到附近 */
const DIR4=[[0,-1],[0,1],[-1,0],[1,0]];
function chLane(u,n,[dx,dy]){const cells=[],end=[];let x=n.x,y=n.y;const ok=(X,Y)=>X>=0&&Y>=0&&X<W&&Y<H&&at(X,Y).c;for(let i=0;i<GOD.bhu.len;i++){x+=dx;y+=dy;if(![[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>ok(x+a,y+b)))break;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])if(!cells.some(c=>c[0]==x+a&&c[1]==y+b))cells.push([x+a,y+b]);end.push({x,y})}return{cells,end}}
async function bhCharge(u){let best=null;for(const n of bigWalk(u,GOD.bhu.leap))for(const d of DIR4){const l=chLane(u,n,d);if(!l.end.length)continue;const v=hitBy(l.cells).length*2+live(0).filter(t=>l.cells.some(([x,y])=>Math.max(Math.abs(x-t.x),Math.abs(y-t.y))==1)).length*.5-n.c*.03+Math.random()*.3+(madAt(u)&&hitBy(l.cells).includes(madAt(u))?50:0);if(!best||v>best.v)best={v,n,d,...l}}
 if(!best)return false;await bigGo(u,best.n);await cutin(u,'衝鋒');const on=hitBy(best.cells),near=live(0).filter(t=>!on.includes(t)&&on.some(o=>cheb(o,t)==1)),fly=[...on,...near];
 fxG(best.cells.map(([x,y])=>`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#f4f1e8" fill-opacity=".5"/>`).join(''),650);window.Snd?.fx('crit');const lane=(x,y)=>best.cells.some(c=>c[0]==x&&c[1]==y);
 for(const t of fly){const[a,b]=GOD.bhu.push,o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=dist(t,{x,y});if(d>=a&&d<=b&&at(x,y).c&&!unitAt(x,y)&&!lane(x,y))o.push([x,y])}const p=pickOf(o);if(p)[t.x,t.y]=p}
 const e=best.end.filter(p=>okBig(u,p.x,p.y)).at(-1);if(e){turnTo(u,e.x);u.x=e.x;u.y=e.y}if(speed<50){drawUnits();focusOn(u.x+1,u.y+1)}await sleep(450);say(fly.length?`白虎衝過來，${fly.map(t=>t.name).join('、')} 被撞散`:'白虎衝了過去');
 for(const t of on){const q=t.hp,x=hurt(t,dmgOf(u,t)*GOD.bhu.charge*vary(),.2);pop(t,q-t.hp,'#ffd0a0');say(`${t.name} 被撞飛，${x}`);if(t.hp<=0)say(`${t.name} ${gone(t)}`)}await sleep(300);return check()}
async function pounce(u,t,far){const l=bigSpots(u).filter(n=>dist(n,t)==1&&(far||dist(n,{x:u.x,y:u.y})<=GOD.bhu.leap));if(!l.length)return false;const n=l.sort((a,b)=>live(0).filter(m=>cheb(b,m)==1).length-live(0).filter(m=>cheb(a,m)==1).length||dist(a,u)-dist(b,u))[0];
 if(n.x!=u.x||n.y!=u.y){const g=els.get(u.id)?.querySelector('.body'),dx=(n.x-u.x)*C,dy=(n.y-u.y)*C;turnTo(u,t.x);if(g&&speed<50){g.animate([{transform:'none'},{transform:`translate(${dx/2}px,${dy/2-70}px) scale(1.12)`,offset:.5},{transform:`translate(${dx}px,${dy}px)`}],{duration:460/speed});await sleep(450)}u.x=n.x;u.y=n.y;if(speed<50){drawUnits();focusOn(n.x+1,n.y+1)}await sleep(150)}return true}
async function bhGo(u){const rage=men(u)<=GOD.bhu.rage;if(preys().length){if(await shareHit(u))return true}else{S.prey=[];if(await bhCharge(u))return true;await pickPrey(u);u.acted=true;return}
 for(let k=0;k<(rage?2:1)&&u.hp>0;k++){const v=live(0).map(v=>[Math.min(1,dmgOf(u,v)/v.hp)*(v.id=='lb'?1.1:1)-dist(u,v)*.04+Math.random()*.25,v]).sort((a,b)=>b[0]-a[0]);let hit=0;if(madAt(u))v.sort((a,b)=>(b[1]==madAt(u))-(a[1]==madAt(u)));for(const[,q]of v)if(await pounce(u,q)){hit=1;if(await clawHit(u,q,'利爪'))return true;break}if(!hit)break}u.acted=true}
/* ===== 玄武 ===== */
const tideSoon=()=>ST()?.boss=='xwu0'&&S.turn%GOD.xwu.tide==GOD.xwu.tide-1&&get('xwu0').hp>0, dry=(x,y)=>'mkMG'.includes(cell(x,y));
async function xwGo(u){const G=GOD.xwu;if(!u.shell){u.shell=G.shell;pop(u,'龜甲長回來了','#9ecbff');say(`玄武的龜甲長回 ${G.shell} 層`);if(speed<50)drawHL();await sleep(500)}
 await bigGo(u,bestStep(u,G.mv));const l=live(0).filter(t=>cheb(u,t)==1);if(l.length){await cutin(u,'踏地');fxG(`<rect x="${(u.x-1)*C+4}" y="${(u.y-1)*C+4}" width="184" height="184" rx="14" fill="#d8b060" fill-opacity=".35" stroke="#6a4a1a" stroke-width="5"/>`,600);await sleep(250);for(const t of l){const q=t.hp,s=hurt(t,dmgOf(u,t)*vary(),.25);pop(t,q-t.hp,'#ffd0a0');say(`${t.name} 被震倒，${s}`);if(t.hp<=0)say(`${t.name} ${gone(t)}`)}await sleep(350);if(await check())return true}
 const s=live(0).filter(t=>dist(u,t)<=4).sort((a,b)=>(b==madAt(u))-(a==madAt(u))||(a.psn?1:0)-(b.psn?1:0)||a.hp-b.hp)[0];if(s){await cutin(u,'蛇首');if(speed<50){fxG(`<path d="M${u.x*C+48} ${u.y*C+40}Q${(u.x+s.x+1)*C/2+24} ${Math.min(u.y,s.y)*C-20} ${s.x*C+24} ${s.y*C+24}" stroke="#6a9a3a" stroke-width="10" fill="none" stroke-linecap="round"/>`,520)}await sleep(280);drHurt(u,s,drFire(u,s,G.snake)/drUp()*godUp(),'蛇首咬中');if(s.hp>0){s.psn=3;pop(s,'中毒','#a6e06a')}if(await check())return true}u.acted=true}
async function tideGo(){const l=live(0).filter(u=>!dry(u.x,u.y));S.ev.tide=(S.ev.tide||0)+1;if(speed<50){fxG(`<rect width="${W*C}" height="${H*C}" fill="#3a9ad8"/>`,1100,[{opacity:0,transform:'translateY(-300px)'},{opacity:.6,transform:'none',offset:.5},{opacity:0,transform:'translateY(300px)'}]);window.Snd?.fx('water');await sleep(600)}
 for(const u of l){u.brn=0;const q=u.hp,s=hurt(u,u.max*GOD.xwu.wave,.2);u.slow=3;pop(u,q-u.hp,'#7fd0ff');say(`${u.name} 被潮水沖走，${s}，走不快`);if(u.hp<=0)say(`${u.name} ${gone(u)}`)}S.fire=[];if(!l.length)say('潮水退去，全軍都在高處');if(speed<50){drawUnits();await sleep(350)}}
/* ===== 朱雀 ===== */
const inAir=t=>(t-1)%4>=2, feaOn=(x,y)=>!!S.fea?.some(([a,b])=>a==x&&b==y);
/* 俯衝：沿著身體的兩列（行）從這一頭飛到那一頭 */
function diveLines(u){const o=[];for(let x=0;x<W-1;x++)for(const y of[0,H-2])if(okBig(u,x,y)||0)o.push({v:1,k:x,end:{x,y}});for(let y=0;y<H-1;y++)for(const x of[0,W-2])if(okBig(u,x,y))o.push({v:0,k:y,end:{x,y}});return o.map(l=>({...l,cells:Array.from({length:(l.v?H:W)*2},(_,i)=>l.v?[l.k+i%2,i>>1]:[i>>1,l.k+i%2])}))}
async function zqDive(u){const ls=diveLines(u).map(l=>({...l,n:hitBy(l.cells).length+(madAt(u)&&hitBy(l.cells).includes(madAt(u))?50:0)+Math.random()*.4+(l.v?Math.abs(l.end.y-u.y):Math.abs(l.end.x-u.x))*.02})).sort((a,b)=>b.n-a.n),l=ls[0];if(!l)return;await cutin(u,'俯衝');say(`朱雀從${l.v?'南北':'東西'}向俯衝而過`);window.Snd?.fx('fire');fxG(l.cells.map(([x,y])=>`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#ff7a1c" fill-opacity=".55"/><path d="M${x*C+24} ${y*C+6}q14 16 6 30-7 6-13 0-8-14 7-30z" fill="#ffe27a"/>`).join(''),850);await sleep(350);
 for(const t of hitBy(l.cells))drHurt(u,t,drFire(u,t,GOD.zque.dive)/drUp()*godUp(),'俯衝的烈焰燒到');for(const[x,y]of l.cells)if(Math.random()<.18&&!burning(x,y))forceFire(x,y);if(okBig(u,l.end.x,l.end.y)){u.x=l.end.x;u.y=l.end.y}if(speed<50)drawUnits();await sleep(400)}
async function zqFeather(u){await cutin(u,'火羽');const l=new Set();for(const t of live(0).sort(()=>Math.random()-.5).slice(0,3))l.add(t.x+','+t.y);const N=GOD.zque.fn[S.diff||0];for(let g=0;g<200&&l.size<N;g++){const t=pickOf(live(0));if(!t)break;const x=t.x+Math.floor(Math.random()*5)-2,y=t.y+Math.floor(Math.random()*5)-2;if(x>=0&&y>=0&&x<W&&y<H&&at(x,y).c)l.add(x+','+y)}S.fea=[...l].map(s=>s.split(',').map(Number));say('朱雀抖落火羽，我軍行動完就會落地');if(speed<50){drawHL();await sleep(400);if(!S.ev.feaT){S.ev.feaT=1;await talk(null,'火羽','畫著羽毛的格子，等你按下結束回合就會落下火焰，一定起火。\n先離開那些格子。')}}}
async function feaFall(){const l=S.fea||[];S.fea=[];if(!l.length)return;if(speed<50){window.Snd?.fx('fire');fxG(l.map(([x,y])=>`<path d="M${x*C+24} ${y*C-70}q14 50 0 100-14-50 0-100z" fill="#ff8a2c" stroke="#7a1208" stroke-width="2"/>`).join(''),520);await sleep(420)}for(const u of live(0).filter(u=>l.some(([x,y])=>x==u.x&&y==u.y))){const q=u.hp,s=hurt(u,u.max*GOD.zque.feather,.15);pop(u,q-u.hp,'#ffb04a');say(`${u.name} 被火羽打中，${s}`);if(u.hp<=0)say(`${u.name} ${gone(u)}`)}for(const[x,y]of l)forceFire(x,y);if(speed<50){drawUnits();await sleep(300)}}
async function zqGo(u){const G=GOD.zque;if(isEgg(u)){u.acted=true;return}
 if(u.air){await zqDive(u);if(await check())return true;if(live(0).length)await zqFeather(u)}
 else{await bigGo(u,bestStep(u,G.mv));let n=0;for(const t of live(0).filter(t=>cheb(u,t)==1).sort((a,b)=>(b==madAt(u))-(a==madAt(u))||a.hp-b.hp).slice(0,2)){n++;if(await clawHit(u,t,'啄擊'))return true;if(t.hp>0&&roll(50))dotAdd(t,'brn')}if(n<2&&u.hp>0)await zqFeather(u)}u.acted=true}
function toEgg(u){const G=GOD.zque;u.air=0;u.egg=G.eggT;u.full??=u.max;u.max=u.hp=G.egg[S.diff||0]*(1+Math.max(0,S.lv-GOD.up[0])*GOD.up[1])|0;u.inj=0;u.conf=99;u.psn=u.bld=u.brn=u.slow=0;S.fea=[];S.ev.egg=(S.ev.egg||0)+1;if(!okBig(u,u.x,u.y)){const n=bigSpots(u).sort((a,b)=>dist(a,u)-dist(b,u))[0];if(n){u.x=n.x;u.y=n.y}}els.get(u.id)?.remove();els.delete(u.id)}
/* 倒下變蛋 */
{const old=check;check=async function(){const u=S&&S.phase!='over'&&ST().boss=='zque0'&&get('zque0');if(u&&u.hp<=0&&!isEgg(u)){toEgg(u);say('朱雀倒下，化成一顆燃燒的蛋');if(speed<50){drawUnits();focusOn(u.x+1,u.y+1);await sleep(300);await talk(null,'浴火重生',`朱雀化成了蛋。\n${GOD.zque.eggT} 回合內打破它，不然朱雀會重生！`)}return hero().hp<=0?old():false}return old()}}
/* ===== 接進回合 ===== */
const GGO={bhu:bhGo,xwu:xwGo,zque:zqGo};
{const old=team;team=async function(side){if(side==1&&S.fea?.length){await feaFall();if(await check())return}if(side==1)for(const u of live(1))if(isGod(u)&&!u.acted){if(u.conf){u.acted=true;continue}look=u.id;if(P&&speed<50)(P.met??={})[u.cls]=1;if(speed<50)focusOn(u.x+1,u.y+1);await sleep(300);if(await GGO[u.cls](u))return;await sleep(200)}return old(side)}}
{const old=turnEv;turnEv=async function(){await old();const b=ST().boss,u=b&&get(b);if(!u||u.hp<=0)return;
 if(b=='bhu0'&&!S.ev.rg&&men(u)<=GOD.bhu.rage){S.ev.rg=1;say('白虎受傷發怒');if(speed<50){pop(u,'發怒','#ff6a5a');await sleep(400)}}
 if(b=='xwu0'){if(S.turn>1&&S.turn%GOD.xwu.tide==0)await tideGo();if(tideSoon()){say('潮水要來了，下一回合開始時淹過低地');if(speed<50){drawHL();if(!S.ev.tideT){S.ev.tideT=1;await talk(who('jy'),'簡雍','水在往後退……是大潮！\n下一回合開始前，全部站上綠框的高地！')}}}}
 if(b=='zque0'){if(isEgg(u)){if(--u.egg<=0){u.egg=0;u.max=u.full;u.hp=Math.round(u.max*GOD.zque.back);u.inj=0;u.conf=0;els.get(u.id)?.remove();els.delete(u.id);say('蛋裂開了，朱雀浴火重生');if(speed<50){drawUnits();focusOn(u.x+1,u.y+1);pop(u,'重生','#ffcf4a');window.Snd?.fx('ult');await sleep(700)}}else say(`朱雀的蛋再 ${u.egg} 回合就會孵化`)}
  if(!isEgg(u)){const a=inAir(S.turn)?1:0;if(a!=(u.air||0)){u.air=a;say(a?'朱雀飛上天空，近戰打不到牠':'朱雀落回地面');if(speed<50){drawUnits();pop(u,a?'飛上天空':'落地','#ffe27a');await sleep(500);if(a&&!S.ev.airT){S.ev.airT=1;await talk(who('gsy'),'公孫越','牠飛起來了，刀槍搆不到。這兩回合交給弓兵和軍師！')}}}}}}}
/* 自動測試的我軍會躲潮水、躲火羽 */
const godCells=(u,c)=>{if(ST()?.duo)c=duoCells(u,c);if(u.side||speed<=40)return c;let k=c;if(S.rz){k=c.filter(n=>!rzOn(n.x,n.y));return k.length?k:c}if(S.twz?.length){k=c.filter(n=>!inTwz(n.x,n.y));return k.length?k:c}if(S.dz){k=c.filter(n=>n.x==u.x&&n.y==u.y||!inDz(n.x,n.y));return k.length?k:c}const pr=preys();if(pr.length){const t=pr.includes(u)?u:pr.map(p=>[dist(p,u)-(c.some(n=>inPrey(n,p))?9:0),p]).sort((a,b)=>a[0]-b[0])[0][1];k=c.filter(n=>t==u?n.x==u.x&&n.y==u.y:inPrey(n,t))}else if(tideSoon())k=c.filter(n=>dry(n.x,n.y));else if(S.fea?.length)k=c.filter(n=>!feaOn(n.x,n.y));return k.length?k:c};
/* ===== 畫面 ===== */
{const old=drawUnits;drawUnits=function(){old();for(const u of S.units)if(u.cls=='zque'&&u.hp>0){const g=els.get(u.id)?.querySelector('.body');if(!g)continue;g.style.transform=u.air?'translateY(-20px)':'';let sh=els.get(u.id).querySelector('.airs');if(u.air&&!sh){sh=document.createElementNS('http://www.w3.org/2000/svg','ellipse');sh.setAttribute('class','airs');for(const[k,v]of[['cx',48],['cy',80],['rx',34],['ry',9],['fill','#1a0806'],['opacity',.45]])sh.setAttribute(k,v);els.get(u.id).prepend(sh)}else if(!u.air)sh?.remove()}}}
{const old=drawHL;drawHL=function(){old();let s='',tag='';const b=ST()?.boss;if(!S||b!='bhu0')$('gtop')?.remove();if(!S||!b)return;const pr=b=='bhu0'&&get(b)?.hp>0?preys():[];
 for(const p of pr){const X=p.x*C+24,Y=p.y*C+24,n=live(0).filter(m=>inPrey(m,p)).length,q=Math.round(poolOf()/n);s+=`<rect x="${X-70}" y="${Y-70}" width="140" height="140" rx="10" fill="#e0281c" fill-opacity=".2" stroke="#fff" stroke-width="6"/><rect x="${X-70}" y="${Y-70}" width="140" height="140" rx="10" fill="none" stroke="#e0281c" stroke-width="3.500"/><g fill="none" stroke="#e0281c" stroke-width="3.500"><circle cx="${X}" cy="${Y}" r="25"/><path d="M${X} ${Y-34}v14M${X} ${Y+20}v14M${X-34} ${Y}h14M${X+20} ${Y}h14"/></g>`;tag+=`<g transform="translate(${Math.min(Math.max(X,70),W*C-70)} ${Y-71<14?Y+80:Y-78})"><rect x="-66" y="-11" width="132" height="21" rx="6" fill="#7a120c" stroke="#fff" stroke-width="1.500"/><text y="5" font-size="14" font-weight="900" text-anchor="middle" fill="#fff">${n} 人分攤，每人 ${q}</text></g>`}
 if(tideSoon())for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(at(x,y).c)s+=dry(x,y)?`<path d="M${x*C+3} ${y*C+3}h42v42h-42z" fill="#3ad06a" fill-opacity=".35" stroke="#8dffae" stroke-width="3"/>`:`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#2a8ad8" fill-opacity=".2"/>`;
 if(S.fea?.length)s+=S.fea.map(([x,y])=>`<g transform="translate(${x*C} ${y*C})"><path d="M2 2h44v44H2z" fill="#ff6a1c" fill-opacity=".34" stroke="#ff8a3c" stroke-width="3" stroke-dasharray="8 5"/><path d="M38 6q-16 2-20 16l-6 14 3 1 5-9q14-2 18-22z" fill="#ffe27a" stroke="#7a2208" stroke-width="1.500"/></g>`).join('');
 if(s)$('hl').insertAdjacentHTML('afterbegin',s);
 {let g=$('gtop');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='gtop';g.style.pointerEvents='none'}if(els.size){const p=[...els.values()][0].parentNode;if(p.nextSibling!=g)p.after(g)}g.innerHTML=tag}
 const x=b=='xwu0'&&get(b);if(x&&x.hp>0&&x.shell)$('hl').insertAdjacentHTML('beforeend',`<g transform="translate(${x.x*C+6} ${x.y*C-9})">${Array.from({length:GOD.xwu.shell},(_,i)=>`<path d="M${i%12*7.2} ${(i/12|0)*-9}h6v7h-6z" fill="${i<x.shell?'#8fd8f0':'#1c2a30'}" stroke="#0a1a20" stroke-width="1.200"/>`).join('')}</g>`)}}
const godTxt=()=>{if(S.dz)return `　預告：${DZN[S.dz.k]}`;if(S.tired)return '　火龍喘息中，傷害增加';const b=ST().boss,u=b&&get(b);if(!u||u.hp<=0)return '';if(b=='bhu0'){const p=preys();return p.length?`　撲殺目標：${p.map(t=>t.name).join('、')}`:'　下一步：衝鋒'}if(b=='xwu0'){const n=(GOD.xwu.tide-S.turn%GOD.xwu.tide);return `　${u.shell?`龜甲 ${u.shell} 層`:'龜甲已破，傷害加倍'}　漲潮剩 ${n} 回合`}if(b=='zque0')return isEgg(u)?`　蛋剩 ${u.egg} 回合孵化`:u.air?'　朱雀在天上':'　朱雀在地上';return ''};
{const old=drawAct;drawAct=function(){old();if(!S||!aim||!sel||aim.cls!='xwu')return;$('act').insertAdjacentHTML('afterbegin',`<p class="got">${aim.shell?`龜甲擋掉八成傷害，但是每打中一次就掉一層，還有 ${aim.shell} 層。`:'龜甲破了，傷害加倍！'}</p>`)}}
/* ===== 關卡 ===== */
Object.assign(NODES,{wht:Object.assign(ndp('白虎嶺',111.2,33.5),{need:'x2',c:2}),blk:Object.assign(ndp('玄武澤',113.6,40.4),{need:'x3',c:2}),red:Object.assign(ndp('朱雀台',114.7,31.9),{need:'xw',c:2})});for(const k of['wht','blk','red'])delete NODES[k].den;ROADS.push(['wht','hl'],['wht','rn'],['blk','zhuo'],['blk','hs'],['red','sc'],['red','rn']);
const gBase={kind:'raid',tag:'支線',lv:[10,50],cap:10,max:35,sea:0},gFoe=(id,x,y,e={},o={})=>[[id,x,y,{dl:3,hold:0,big:1,...hotEs({brave:100,nofire:0,...e}),hot:0,...o}]];
STAGES.bhu={...gBase,n:'白虎嶺',at:'wht',need:['x2'],boss:'bhu0',goal:'打倒白虎',rn:'白虎',loot:'baihu',win:{gold:GOD.gold,iron:3},
 map:['mmttgppppppppgttmm','mtggppppppppppggtm','tggppptppppppppgmt','gppppppppppmppppgg','gpppmppppppppppppg','pppppppppppppppppp','ppppppppppppptpppp','pppptppppppppppppp','gppppppppppppppppg','gpppppppmppppppppg','tggpppppppppptpggt','mtggppppppppppggtm','mmttgppppppppgttmm'],
 us:[[15,6],[15,5],[15,7],[16,6],[16,5],[16,7],[14,6],[14,5],[14,7],[17,6]],foe:gFoe('bhu0',5,5,{parry:6}),
 desc:'西邊的山嶺上，獵戶一個接一個不見了。撿回來的弓都是完整的，連一箭都沒來得及射。',
 pre:[['','風停了。山嶺上的草，朝同一個方向倒下。'],['zf','俺怎麼覺得，有東西在看著俺？'],['ty','別走散。失蹤的獵戶，都是一個人上山的。'],['lb','那就彼此看得見。誰出了事，旁邊的人立刻過去。']],
 post:[['','白虎倒在石頭上，山風重新吹了起來。'],['zf','好傢伙，這爪子比俺的矛還利！'],['lb','牠守著的這桿槍，翼德，你拿去試試。']]};
STAGES.xwu={...gBase,n:'玄武澤',at:'blk',need:['x3'],boss:'xwu0',goal:'打倒玄武',rn:'玄武',loot:'xuanwu',win:{gold:GOD.gold,iron:3},
 map:['rrgpppppppppppppgrrr','rgpppmmppppppmmpppgr','gppppmmppppppmmppppg','pppppppppppppppppppp','ppppppppppppppppppgp','pmmppppppppppppppmmp','pmmppppppppppppppmmp','ppppppppppppppppppgp','pppppppppppppppppppp','gppppmmppppppmmppppg','rgpppmmppppppmmpppgr','rrgpppppppppppppgrrr'],
 us:[[18,5],[17,5],[17,6],[18,6],[16,5],[16,6],[16,4],[16,7],[17,4],[17,7]],foe:gFoe('xwu0',9,5,{phy:0},{shell:GOD.xwu.shell}),
 desc:'北方的大澤裡，有座島會自己移動。去打水的人說，島上長著一顆頭。',
 pre:[['','霧散開，水中央的小島慢慢抬起頭。背上還盤著一條蛇。'],['zjg','那殼比城牆還厚，砍得動嗎？'],['gaoy','再厚的殼，敲得夠多下，總會裂。'],['jy','這裡的水會漲會退。大家看好高地在哪裡。']],
 post:[['','龜甲裂成兩半，大澤的水安靜了下來。'],['ty','殼的碎片輕得很，刀卻砍不進去。做成盾牌吧。']]};
STAGES.zque={...gBase,max:45,n:'朱雀台',at:'red',need:['xw'],boss:'zque0',goal:'打倒朱雀，並且打破牠的蛋',rn:'朱雀',loot:'zhuque',win:{gold:GOD.gold,iron:3},
 map:['ggppppppppppppppppgg','gppppppppppppppppppg','pppppppppppppppppppp','pppppppppppppppppppp','pppppppppppppppppppp','pppppppppppppppppppp','pppppppppppppppppppp','pppppppppppppppppppp','pppppppppppppppppppp','pppppppppppppppppppp','gppppppppppppppppppg','ggppppppppppppppppgg'],
 us:[[16,5],[16,6],[17,5],[17,6],[16,4],[16,7],[17,4],[17,7],[18,5],[18,6]],foe:gFoe('zque0',7,5,{nofire:1},{hot:1}),
 desc:'南方的高台每隔幾年就會燒一次。奇怪的是，火滅了以後，總有人聽見鳥叫。',
 pre:[['','高台頂上，一團火張開了翅膀。'],['gsy','是鳥！好大的鳥！'],['sunq','古書上說，朱雀死了，會從灰裡再活過來。'],['lb','先打下來再說。弓兵、軍師，今天要靠你們。']],
 post:[['','蛋殼碎了一地，最後一點火星飄上天空。'],['gaoy','灰裡有一根羽毛，還是熱的。'],['lb','這次，牠真的飛走了。']]};
foeMake=(old=>function(st,lv,f){const q=old(st,lv,f);if(isGod(q)){q.max=q.hp=10*Math.round(GOD[q.cls].hp[bdf]*(1+Math.max(0,lv-GOD.up[0])*GOD.up[1])/10);q.big=1;q.sub=undefined;if(f[3].shell)q.shell=f[3].shell;if(q.cls=='zque')q.full=q.max}return q})(foeMake);
/* ===== 掉落 ===== */
for(const[id,o]of Object.entries({
 baihu:{n:'白虎破軍槍',k:'槍',ab:[4,10,6,0,0],e:{again:25,bleed:40,chain:1},col:'#e8ecf4',from:'支線「白虎嶺」，打倒白虎',d:'槍頭是一根虎牙。出手一次，常常跟著第二次。'},
 xuanwu:{n:'玄武盾',k:'盾',ab:[12,0,0,0,8],e:{phy:18,mdmg:18,gdn:1,thorns:15},col:'#3f7e8a',from:'支線「玄武澤」，打倒玄武',d:'一整片龜甲磨成的盾。站在它後面的人，都覺得安心。'},
 zhuque:{n:'朱雀羽扇',k:'扇',ab:[0,0,4,12,6],e:{fire:35,mp:20,undy:30,nofire:1},col:'#ff6a2c',from:'支線「朱雀台」，打倒朱雀',d:'一根還沒熄的羽毛。搧一下，倒下的人也會再站起來。'},
 sixiang:{n:'四象玉',k:'玉',ab:[6,6,6,6,6],e:{regen:50,mpr:8,aura:10},col:'#f0e0a0',from:'打倒青龍、白虎、玄武、朱雀',d:'四塊顏色不同的玉，靠在一起就分不開了。'}})){UNI[id]={r:4,...o};UKEY.push(id);CH1.push(id)}
/* 四神都打過，多送一件 */
const GODS=['azu','bhu','xwu','zque'];
const GJADE={azu:'oqing',bhu:'obai',xwu:'oxuan',zque:'ozhu'};
for(const[k,b]of[['oqing','青龍'],['obai','白虎'],['oxuan','玄武'],['ozhu','朱雀']]){const o=UNI[k];delete o.ch;o.from=`第二次打倒${b}`;if(!CH1.includes(k))CH1.push(k)}
{const old=raidWin;raidWin=function(st,got,L){const j=GODS.includes(S.stage)&&GJADE[S.stage],again=j&&seen(st.loot);old(st,got,L);if(!j)return;if(again&&!seen(j))gotIt(uniq(j,L),got);const n=GODS.filter(k=>P.done[k]||k==S.stage).length;if(n==4&&!seen('sixiang')){gotIt(uniq('sixiang',L),got);got.push('四神都倒下了，四塊玉合成一塊')}else if(n<4)got.push(`四神已打倒 ${n} / 4`)}}

/* 叫陣：大怪物也會上當，不過比較不容易。YB 是成功率打幾折 */
const YB={drg:.7,bhu:.8,xwu:.7,zque:.7};
{const old=YELL.hit;YELL.hit=d=>Math.round(old(d)*(YB[d.cls]||1))}
