'use strict';
/* ===== 雙子：饕餮（物理王）與窮奇（法術王）=====
 饕餮：物理攻防強、怕法術；窮奇：法術攻防強、怕物理。相距 4 格內每回合互相補血。
 每 4 回合兩隻交換位置。先倒一隻，另一隻發狂。想調強弱改 TW 就好 */
const TW={hp:[2700,3100,3500],up:[15,.08,.03],near:4,heal:.1,swap:4,rage:1.4,gold:2200,
 phy:{tao:.3,qiq:1.35},mag:{tao:1.5,qiq:.3},          // 受到物理、法術傷害的倍率
 tao:{mv:4,act:2,claw:1.35},qiq:{mv:3,bolt:1.35,r:4,act:2},zone:[2,3,4],zdmg:[.3,.36,.42]};
Object.assign(KIND2,{
 tao:{n:['饕餮','饕餮','饕餮'],mv:[4,4,4],hp:1,atk:20,def:34,mdef:0,die:.25,i:2,s:'身體佔 4 格。物理攻擊和物理防禦極高，但是怕法術。4 格內有窮奇時，兩隻互相補血',beast:1},
 qiq:{n:['窮奇','窮奇','窮奇'],mv:[3,3,3],hp:1,atk:-6,def:0,mdef:36,die:.25,i:2,s:'身體佔 4 格。法術攻擊和法術防禦極高，但是怕刀箭。4 格內有饕餮時，兩隻互相補血',beast:1}});
for(const[k,n,f]of[['tao','饕餮','饕'],['qiq','窮奇','奇']]){PLAN[k]=[1,2,1,1,0];BSTN[k]=n;PEOPLE[k+'0']={id:k+'0',name:n,flag:f,cls:k,st:[0,0,0,0,0]};YB[k]=.8}
POWER.tao0=[96,96,60,30,56];POWER.qiq0=[70,50,70,96,92];
const TWART={
 tao:`<ellipse cx="50" cy="87" rx="42" ry="7" fill="#1a0e0a55"/><path d="M76 60l12 25H73l-8-20zM38 64l-4 22H20l6-24z" fill="#5e3a1e" stroke="#23110a" stroke-width="2.500"/><path d="M34 34Q54 14 80 28q18 14 12 38-14 14-36 10-22 0-30-14-4-16 8-28z" fill="#8a5628" stroke="#23110a" stroke-width="3"/><path d="M58 70l4 16H46l-4-18zM86 64l6 21H79l-6-17z" fill="#7a4a22" stroke="#23110a" stroke-width="2.500"/>
<path d="M54 24l4-12 6 11zM68 23l7-11 3 13zM81 31l10-8-2 13z" fill="#d8b468" stroke="#23110a" stroke-width="2"/><path d="M60 40q12-4 18 6-2 8-10 6M64 58q10 4 18-2" fill="none" stroke="#d8b468" stroke-width="3.500"/><path d="M16 26Q2 18 6 4q4 12 18 14zM42 22Q58 14 52 0q-4 12-18 16z" fill="#e8d8a8" stroke="#23110a" stroke-width="2.500"/>
<path d="M28 14q24 0 25 24-1 26-26 27Q4 64 3 40 4 15 28 14z" fill="#9a6230" stroke="#23110a" stroke-width="3"/><path d="M8 30q8-8 16 0M32 30q8-8 16 0" stroke="#d8b468" stroke-width="4" fill="none"/><circle cx="17" cy="33" r="4.500" fill="#ff5a2c" stroke="#23110a" stroke-width="2"/><circle cx="40" cy="33" r="4.500" fill="#ff5a2c" stroke="#23110a" stroke-width="2"/>
<path d="M6 42q22 8 45 0 2 22-23 23Q4 64 6 42z" fill="#4a0e0a" stroke="#23110a" stroke-width="2.500"/><path d="M8 43l4 9 5-7 4 9 6-8 6 8 4-9 5 7 5-9M13 60l4-7 5 9 6-8 6 8 5-9 4 7" fill="#fdf4d8" stroke="#23110a" stroke-width="1.200"/>`,
 qiq:`<ellipse cx="50" cy="88" rx="38" ry="6" fill="#0c102255"/><path d="M50 44Q54 10 94 4q-6 9-4 15 4 1 6 0-5 9-7 14 4 1 5 0-12 18-34 20z" fill="#5a7ac8" stroke="#141a3a" stroke-width="2.500"/><path d="M58 42Q64 22 86 12M62 46q10-12 24-18" stroke="#bcd0ff" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M42 42Q34 16 6 8q5 9 2 15 6 2 8 1-1 9 4 13 5 2 7 0 4 6 10 8z" fill="#46609e" stroke="#141a3a" stroke-width="2.500"/>
<path d="M84 62q12 2 10 16-6 4-10-4 2-6-4-6z" fill="#8a9ad8" stroke="#141a3a" stroke-width="2"/><path d="M40 62l-3 24H25l3-26zM72 60l10 25H69l-8-20z" fill="#5464a0" stroke="#141a3a" stroke-width="2.500"/><path d="M32 42q22-10 44 4 12 10 6 22-14 8-32 4-18 0-22-10-2-12 4-20z" fill="#7a8cd0" stroke="#141a3a" stroke-width="2.500"/><path d="M52 66l3 20H43l-3-19z" fill="#6a7cc0" stroke="#141a3a" stroke-width="2.500"/><path d="M50 46l3 12 5-11zM62 47l2 13 7-9zM72 53l0 11 7-6z" fill="#26305e"/>
<path d="M12 24L6 8l12 9zM40 22l8-15-13 9z" fill="#ffe27a" stroke="#141a3a" stroke-width="2"/><path d="M26 16q19 0 20 19-1 19-20 20Q7 54 6 35 7 17 26 16z" fill="#8c9ee0" stroke="#141a3a" stroke-width="2.500"/><path d="M26 18l-4 9 4 5 4-5z" fill="#ffe27a" stroke="#141a3a" stroke-width="1.500"/><path d="M11 33q6-5 11 1-5 5-11-1zM41 33q-6-5-11 1 5 5 11-1z" fill="#e8fbff" stroke="#141a3a" stroke-width="1.500"/><path d="M16.500 32v4M35.500 32v4" stroke="#7a2ad0" stroke-width="3"/><path d="M17 44q9 6 18 0-1 8-9 8t-9-8z" fill="#3a1040" stroke="#141a3a" stroke-width="1.500"/><path d="M19 45l2 5 2-4zM33 45l-2 5-2-4z" fill="#fff"/>`};
bigSvg=(old=>u=>TWART[u.cls]||old(u))(bigSvg);
{const old=beastSvg;beastSvg=u=>{const c=PEOPLE[u.id].cls;return TWART[c]?`<g transform="scale(.5)">${TWART[c]}</g>`:old(u)}}
/* ----- 規則 ----- */
const twOf=()=>ST()?.twin?[get('tao0'),get('qiq0')].filter(Boolean):[], twAlive=()=>twOf().some(u=>u.hp>0), isTw=u=>u.cls=='tao'||u.cls=='qiq';
const twGap=(a,b)=>Math.max(0,Math.abs(a.x-b.x)-1)+Math.max(0,Math.abs(a.y-b.y)-1);
const twBoth=()=>{const l=twOf();return l.length==2&&l.every(u=>u.hp>0)}, twNear=()=>{const l=twOf();return twBoth()&&twGap(...l)<=TW.near};
const twUp=()=>1+Math.max(0,S.lv-TW.up[0])*TW.up[2], twRage=u=>u.rage?TW.rage:1;
{const o=dmgOf,p=spDmg;dmgOf=(a,d,...x)=>{const n=o(a,d,...x);return isTw(a)?Math.floor(n*(TW[a.cls].claw||.6)*twUp()*twRage(a)):isTw(d)?Math.max(3,Math.floor(n*TW.phy[d.cls])):n};spDmg=(a,d,k)=>{const n=p(a,d,k);return n&&isTw(d)?Math.max(3,Math.floor(n*TW.mag[d.cls])):n}}
const swapIn=()=>TW.swap-S.turn%TW.swap;
/* 走向目標；沒被激怒時，兩隻都想靠近對方 */
function twStep(u,want){const o=twOf().find(v=>v!=u&&v.hp>0),md=madAt(u),ps=bigWalk(u,TW[u.cls].mv),v=n=>want({...n,big:1})-n.c*.02+(!md&&o&&twGap(n,o)<=TW.near?.6:0);return ps.sort((a,b)=>v(b)-v(a))[0]}
async function taoGo(u){const md=madAt(u),l=md?[md]:live(0);await bigGo(u,twStep(u,n=>{const h=l.filter(t=>cheb(n,t)==1);return h.length?h.reduce((s,t)=>s+Math.min(1,dmgOf(u,t)/t.hp),0)+.5:-Math.min(...l.map(t=>dist(n,t)))*.3}));
 for(let i=0;i<TW.tao.act&&u.hp>0;i++){const h=live(0).filter(t=>cheb(u,t)==1).sort((a,b)=>(b==madAt(u))-(a==madAt(u))||a.hp-b.hp);const t=h[i&&!madAt(u)?Math.min(1,h.length-1):0];if(!t)break;if(await clawHit(u,t,i?'撕咬':'巨爪'))return true}u.acted=true}
async function qiqGo(u){const G=TW.qiq,md=madAt(u);await bigGo(u,twStep(u,n=>{const l=md?[md]:live(0),h=l.filter(t=>dist(n,t)<=G.r);return h.length?1-live(0).filter(t=>cheb(n,t)==1).length*(md?0:.25):-Math.min(...l.map(t=>dist(n,t)))*.3}));
 for(let i=0;i<G.act;i++){const l=live(0).filter(t=>dist(u,t)<=G.r);if(!l.length||u.hp<=0)break;const t=madAt(u)&&l.includes(madAt(u))?madAt(u):l.sort((a,b)=>a.hp/a.max-b.hp/b.max+(Math.random()-.5)*.6)[0];if(!i)await cutin(u,'風雷');window.Snd?.fx('fire');if(speed<50)fxG(`<path d="M${u.x*C+48} ${u.y*C+36}L${(u.x*C+48+t.x*C+24)/2+14} ${(u.y*C+36+t.y*C+24)/2-10}L${(u.x*C+48+t.x*C+24)/2-10} ${(u.y*C+36+t.y*C+24)/2+8}L${t.x*C+24} ${t.y*C+24}" fill="none" stroke="#e8f4ff" stroke-width="9" stroke-linejoin="round"/><path d="M${u.x*C+48} ${u.y*C+36}L${(u.x*C+48+t.x*C+24)/2+14} ${(u.y*C+36+t.y*C+24)/2-10}L${(u.x*C+48+t.x*C+24)/2-10} ${(u.y*C+36+t.y*C+24)/2+8}L${t.x*C+24} ${t.y*C+24}" fill="none" stroke="#7a5aff" stroke-width="4"/>`,420);await sleep(260);drHurt(u,t,drFire(u,t,G.bolt)/drUp()*twUp()*twRage(u),'風雷打中');await sleep(300);if(await check())return true}
 /* 落雷預告：我軍行動完才落下 */
 const N=TW.zone[S.diff||0],m=live(0).sort(()=>Math.random()-.5).slice(0,N),s=new Set();for(const t of m)for(let y=t.y-1;y<=t.y+1;y++)for(let x=t.x-1;x<=t.x+1;x++)if(x>=0&&y>=0&&x<W&&y<H&&at(x,y).c)s.add(x+','+y);S.twz=[...s].map(k=>k.split(',').map(Number));say('窮奇喚來雷雲，我軍行動完就會落雷');if(speed<50){drawHL();await sleep(400);if(!S.ev.twzT){S.ev.twzT=1;await talk(who('gaoy'),'高誘','雲聚在我們頭上了！紅格等一下會落雷，快散開！')}}u.acted=true}
const inTwz=(x,y)=>!!S?.twz?.some(c=>c[0]==x&&c[1]==y);
async function twzFall(){const z=S.twz||[];S.twz=[];if(!z.length)return false;const u=get('qiq0');if(speed<50){window.Snd?.fx('crit');drawHL();fxG(z.map(([x,y])=>`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#b8a0ff" fill-opacity=".5"/><path d="M${x*C+28} ${y*C-20}l-14 36h12l-10 30 24-38H28l12-28z" fill="#fff6c0"/>`).join(''),620);await sleep(320)}
 for(const t of live(0).filter(t=>z.some(c=>c[0]==t.x&&c[1]==t.y))){const q=t.hp,s=hurt(t,t.max*TW.zdmg[S.diff||0]*(1-fxv(t,'mdmg')/100)*vary(),.2);pop(t,q-t.hp,'#d8c8ff');say(`${t.name} 被落雷打中，${s}`);if(t.hp<=0)say(`${t.name} ${gone(t)}`)}if(speed<50)drawUnits();await sleep(300);return check()}
{const old=team;team=async function(side){if(side==1&&ST()?.twin){if(P&&speed<50)(P.met??={}).twn=1;if(await twzFall())return;for(const u of twOf())if(u.hp>0&&!u.acted){if(u.conf){u.acted=true;continue}look=u.id;if(speed<50)focusOn(u.x+1,u.y+1);await sleep(300);if(await(u.cls=='tao'?taoGo:qiqGo)(u))return;await sleep(200)}}return old(side)}}
async function twSwap(){const[a,b]=twOf();await cutin(a,'換位');[a.x,a.y,b.x,b.y]=[b.x,b.y,a.x,a.y];for(const u of[a,b]){u.sx=u.x;u.sy=u.y}say('饕餮和窮奇交換了位置');if(speed<50){window.Snd?.fx('ult');for(const u of[a,b])fxG(`<circle cx="${u.x*C+48}" cy="${u.y*C+48}" r="58" fill="#e8d8ff"/>`,520);drawUnits();for(const u of[a,b])pop(u,'換位','#ffe27a');await sleep(600);if(!S.ev.swT){S.ev.swT=1;await talk(who('jy'),'簡雍','牠們換位置了！\n軍師打不動窮奇，刀槍砍不動饕餮，大家也得換邊！')}}}
{const old=turnEv;turnEv=async function(){await old();if(!ST().twin||!twBoth())return;if(S.turn%TW.swap==0)await twSwap();
 if(twNear()){const l=twOf();let n=0;for(const u of l){const k=Math.min(u.max-u.hp,Math.round(u.max*TW.heal));if(k>0){u.hp+=k;u.inj=Math.min(u.inj||0,u.max-u.hp);n+=k;pop(u,'＋'+k,'#8dffae')}}if(n)say(`饕餮和窮奇靠在一起，恢復 ${n} 體力`);if(speed<50){drawUnits();if(n&&!S.ev.twT){S.ev.twT=1;await sleep(300);await talk(who('jy'),'簡雍',`牠們靠近就會互相補血！\n把牠們拉開，中間要隔 ${TW.near} 格以上。步兵去叫陣，一人引一隻！`)}}}}}
{const old=check;check=async function(){if(S&&S.phase!='over'&&S.phase!='story'&&ST()?.twin&&!S.ev.twR){const l=twOf(),v=l.find(u=>u.hp>0),d=l.find(u=>u.hp<=0);if(v&&d){S.ev.twR=1;v.rage=1;if(d.cls=='qiq')S.twz=[];say(`${v.name} 看見${d.name}倒下，發狂了`);if(speed<50){drawUnits();focusOn(v.x+1,v.y+1);pop(v,'發狂','#ff6a5a');window.Snd?.fx('ult');await sleep(700)}}}return old()}}
const twTxt=()=>!ST()?.twin||!twAlive()?'':!twBoth()?`　${twOf().find(u=>u.hp>0).name}發狂中`:`${twNear()?'　兩隻互相補血中':`　兩隻相隔 ${twGap(...twOf())} 格`}　換位倒數 ${swapIn()}`;
{const old=drawHL;drawHL=function(){old();if(!S||!ST()?.twin)return;let s='';if(S.twz?.length)s+=S.twz.map(([x,y])=>`<path d="M${x*C+1} ${y*C+1}h46v46h-46z" fill="#ff2a10" fill-opacity=".3" stroke="#ff5a3a" stroke-width="2"/>`).join('');if(twNear()){const[a,b]=twOf();s+=`<path d="M${a.x*C+48} ${a.y*C+48}L${b.x*C+48} ${b.y*C+48}" stroke="#8dffae" stroke-width="7" stroke-dasharray="4 11" stroke-linecap="round"/>`}if(s)$('hl').insertAdjacentHTML('afterbegin',s)}}
{const old=drawAct;drawAct=function(){old();if(!S||!aim||!sel||sel.side||!isTw(aim))return;const m=!!spell,bad=(m?TW.mag:TW.phy)[aim.cls]<1;$('act').insertAdjacentHTML('afterbegin',`<p class="got">${aim.name}${bad?`不怕${m?'法術':'刀箭'}，傷害只剩三成。改用${m?'刀箭':'法術'}打牠。`:`怕${m?'法術':'刀箭'}，傷害增加！`}</p>`)}}
/* ===== 關卡 ===== */
Object.assign(NODES,{twn:Object.assign(ndp('雙獸谷',113.35,34.25),{need:'xw',c:2})});delete NODES.twn.den;ROADS.push(['twn','sz'],['twn','rn']);
STAGES.twn={kind:'raid',tag:'支線',n:'雙獸谷',at:'twn',need:['xw'],lv:[10,50],cap:10,max:35,sea:0,twin:1,boss:'tao0',goal:'打倒饕餮和窮奇',rn:'雙獸',loot:'taotie',win:{gold:TW.gold,iron:4},
 map:['mmttgggpppppppgggttmmm','mtggpppppppppppppggtmm','tggpppppppppppppppggtm','ggpppppppppppppppppggt','gppppppppppppppppppppg','pppppppppppppppppppppg','pppppppppppppppppppppp','pppppppppppppppppppppg','gppppppppppppppppppppg','ggpppppppppppppppppggt','tggpppppppppppppppggtm','mtggpppppppppppppggtmm','mmttgggpppppppgggttmmm'],
 us:[[17,6],[17,5],[17,7],[18,6],[18,5],[18,7],[17,4],[17,8],[18,4],[18,8]],foe:[['tao0',9,1,{dl:3,hold:0,big:1,...hotEs({brave:100,nofire:0}),hot:0}],['qiq0',9,10,{dl:3,hold:0,big:1,...hotEs({brave:100,nofire:0}),hot:0}]],
 desc:'山谷兩頭各住著一隻怪物。一隻刀槍不入，一隻不怕任何法術。奇怪的是，打傷了牠們，隔天又完好如初。',
 pre:[['','谷裡傳來兩種叫聲，一高一低，像在互相應答。'],['zf','那隻大嘴的，俺一矛下去，只冒了點火星！'],['gaoy','另一隻更怪，火燒到牠身上就散了。'],['sunq','古書上說，大嘴的叫饕餮，有翅膀的叫窮奇。一隻怕法術，一隻怕刀槍。'],['lb','那就分成兩隊，各打各的。']],
 post:[['','兩聲長嘯同時斷了，山谷第一次這麼安靜。'],['zf','累死俺了，跑來跑去，比打仗還忙！'],['lb','能分開，也能合起來。今天靠的就是這個。']]};
foeMake=(old=>function(st,lv,f){const q=old(st,lv,f);if(isTw(q)){q.max=q.hp=10*Math.round(TW.hp[bdf]*(1+Math.max(0,lv-TW.up[0])*TW.up[1])/10);q.big=1;q.boss=1;q.sub=undefined}return q})(foeMake);
for(const[id,o]of Object.entries({
 taotie:{n:'饕餮戰斧',k:'劍',ab:[6,12,0,0,0],e:{vamp:25,exec:40,pen:12},ic:'斧',col:'#b8782c',from:'支線「雙獸谷」，打倒饕餮和窮奇',d:'斧面上有一張嘴。砍中人的時候，好像聽得到吞嚥聲。'},
 qiongqi:{n:'窮奇羽杖',k:'扇',ab:[0,0,4,14,6],e:{mp:25,mpr:8,sph:20},ic:'杖',col:'#7a8cd0',from:'支線「雙獸谷」，打倒饕餮和窮奇',d:'杖頭的羽毛沒有風也會動。'}})){UNI[id]={r:4,c:2,...o};UKEY.push(id);CH1.push(id)}
{const old=raidWin;raidWin=function(st,got,L){old(st,got,L);if(S.stage=='twn'&&!seen('qiongqi'))gotIt(uniq('qiongqi',L),got)}}
