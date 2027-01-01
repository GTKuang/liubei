'use strict';
/* ===== 大型首領戰：支線「赤龍原」 =====
 火龍佔 2×2。每回合先放出上一回合預告的大招，再做一個小動作，最後預告下一招。想調強弱，改 DRG 就好 */
/* hp 是 14 級以前的體力（普通、困難、修羅）；up：超過 14 級後，體力和傷害每級各再加幾成。claw 尾掃、breath 吐息、ball 火球的傷害倍率 */
const DRG={hp:[2600,3800,4600],up:[14,.14,.05],claw:1.1,ball:1.5,zone:[.55,.65,.75],ign:.14,sumN:3,every:2,eatT:2,eat:[.04,.06,.08],cub:[200,300],push:[2,4],land:.2,fly:[[.5],[.5],[.75,.5,.25]],tired:.3,wait:4,gold:1500};
/* 預告的順序：近身招（環或十字）→ 焚天 → 另一種近身招 → 喘息（沒有大招，受到的傷害多 tired 成） */
/* zone 紅格大招打掉幾成兵；every 每幾回合招小火龍；eatT 小火龍活幾回合會被吃掉，eat 每隻補幾成體力；fly 每種難度在剩多少體力時飛走 */
KIND2.drg={n:['火龍','火龍','火龍'],mv:[1,1,1],hp:1,atk:14,def:34,mdef:22,die:.25,i:2,s:'身體佔 4 格。每回合先放出預告過的大招，再攻擊一次。火計傷不了牠多少，也不會混亂、中計',beast:1};
KIND2.cub={n:['小火龍','小火龍','小火龍'],mv:[5,5,5],hp:1,atk:6,def:10,mdef:6,die:.25,i:2,s:'會飛，走什麼地形都一樣快，不怕火',beast:1};
PLAN.drg=PLAN.cub=[1,2,1,1,0];BSTN.drg='火龍';BSTN.cub='小火龍';
const CUBN=['赤鱗','焦尾','火牙','炎角','燼爪','熾目','紅鬃','灼翼','丹喙','流火','殘焰','星火'];
PEOPLE.drg0={id:'drg0',name:'赤焰火龍',flag:'龍',cls:'drg',st:[0,0,0,0,0]};POWER.drg0=[96,96,60,92,86];
CUBN.forEach((n,i)=>{PEOPLE['cub'+i]={id:'cub'+i,name:n,flag:'蛟',cls:'cub',st:[0,0,0,0,0]};POWER['cub'+i]=[56,54,74,40,40]});
const hotEs=e=>({eq:{},es:{atk:0,mat:0,def:0,mdf:0,ab:[0,0,0,0,0],e:{nofire:1,sk3:1,terr:1,...e}},hot:1});
/* ----- 樣子 ----- */
const DRSVG=(a='#c8281c',b='#7a120e',l='#f2a63a',m='#ffcf4a')=>`<ellipse cx="50" cy="86" rx="42" ry="7" fill="#2a0a0655"/>
<path d="M88 40Q98 22 84 12q4 12-6 18" fill="${m}" stroke="${b}" stroke-width="1.500"/><path d="M58 40Q62 12 92 4q-6 10-3 16-8 0-9 9-8-1-10 7z" fill="${b}"/><path d="M62 38Q66 16 87 8q-9 9-9 17-8 1-10 12z" fill="${a}"/>
<path d="M30 40Q20 14 40 2q-2 9 4 14-1 8 8 22z" fill="${b}"/><path d="M34 38Q28 18 38 8q1 9 5 12-1 9 5 18z" fill="${a}"/>
<path d="M84 34q8 20-10 26-16 5-24-1" fill="none" stroke="${b}" stroke-width="17" stroke-linecap="round"/><path d="M84 34q8 20-10 26-16 5-24-1" fill="none" stroke="${a}" stroke-width="13" stroke-linecap="round"/>
<path d="M80 74q-20 14-46 4-14-8-6-24 6-9 16-8" fill="none" stroke="${b}" stroke-width="24" stroke-linecap="round"/><path d="M80 74q-20 14-46 4-14-8-6-24 6-9 16-8" fill="none" stroke="${a}" stroke-width="19" stroke-linecap="round"/>
<path d="M76 79q-18 9-38 1-10-5-7-15" fill="none" stroke="${l}" stroke-width="7" stroke-linecap="round"/><path d="M70 78l1 7M61 81l0 7M52 81l-1 7M43 79l-3 6M36 74l-5 4M32 67l-6 1" stroke="${b}" stroke-width="1.500"/>
<path d="M88 34l7-3-3 8zM89 44l8 0-6 6zM84 54l8 4-9 3z" fill="${m}"/>
<path d="M30 78l-9 8 6-1-1 5 5-4 2 5 3-5 5 2-3-9zM66 80l-3 10 5-3 2 5 3-5 5 3-1-10z" fill="${b}"/>
<path d="M36 22Q46 10 58 14q-7 2-8 7zM40 30q14-8 24-2-9 0-12 6z" fill="${m}" stroke="${b}" stroke-width="1.200"/>
<path d="M44 26q10 6 8 20-3 13-16 13-9 1-15-5L6 50q-5-3-3-9 8-4 14-10 6-10 16-10 7 0 11 5z" fill="${b}"/><path d="M43 28q8 6 6 18-3 10-14 10-8 0-13-5L8 47q-3-2-2-5 8-3 13-9 5-9 14-9 6 0 10 4z" fill="${a}"/>
<path d="M8 47l14 4q6 5 13 5-9 5-17 1L8 53q-3-3 0-6z" fill="${l}"/><path d="M9 48l2 5 2-4zM15 50l2 5 2-4zM21 51l2 4 2-3z" fill="#fff"/><path d="M5 43q3-3 5 0" stroke="${b}" stroke-width="2" fill="none"/>
<path d="M21 35q6-5 12-1-3 6-10 4z" fill="#fff3a0"/><path d="M26 34l2 5" stroke="#1a0806" stroke-width="2.500"/><path d="M18 33q7-7 16-4" stroke="${b}" stroke-width="3" fill="none"/>
<path d="M8 41Q-1 34 1 25M10 54Q4 62 8 69" stroke="${m}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const CUBC=[['#d8481e','#7a2008','#ffc45a','#ffe27a'],['#b8322a','#5a0e0c','#f0a03a','#ffcf4a'],['#e0702a','#8a3408','#ffd88a','#fff0a0']];
{const old=beastSvg,oz=faceBox;beastSvg=u=>{const c=PEOPLE[u.id].cls;return c=='drg'?`<g transform="scale(.5)">${DRSVG()}</g>`:c=='cub'?`<g transform="translate(3 4) scale(.44)">${DRSVG(...CUBC[+u.id.slice(3)%3])}</g>`:old(u)}}
let bigSvg=u=>DRSVG();
/* ----- 招式範圍 ----- */
const DRD=[['上',0,-1],['下',0,1],['左',-1,0],['右',1,0]], inMap=([x,y])=>x>=0&&y>=0&&x<W&&y<H;
const swCells=(u,i)=>[-1,0,1,2].map(k=>i<2?[u.x+k,i?u.y+2:u.y-1]:[i==2?u.x-1:u.x+2,u.y+k]).filter(inMap);
const hitBy=l=>live(0).filter(u=>l.some(([x,y])=>x==u.x&&y==u.y));
const drUp=()=>1+Math.max(0,S.lv-DRG.up[0])*DRG.up[2];
const drFire=(u,t,c)=>Math.max(RULE.min,(RULE.mbase+(mAtk(u)-mDef(t))*RULE.magic)*c*(1+fxv(t,'burn')/100)*(1-fxv(t,'mdmg')/100)*facM(u)*dfm(u)*drUp()*vary());
/* 一定燒得起來：不管燒過沒有、潑過水沒有 */
function forceFire(x,y){const f=FLAME[MAP[y][x]];if(!f||raining())return;S.ash=S.ash.filter(k=>k!=key(x,y));const b=burning(x,y);if(b)b.t=f.t;else S.fire.push({x,y,t:f.t})}
function drHurt(u,t,n,how){const q=t.hp,s=hurt(t,n,.25);pop(t,q-t.hp,'#ffb04a');say(`${t.name} 被${how}，${s}`);if(t.hp<=0)say(`${t.name} ${gone(t)}`)}
const fxG=(h,ms,kf)=>{if(speed>49)return;const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=h;$('fx').append(g);g.animate(kf||[{opacity:0},{opacity:1,offset:.2},{opacity:.9,offset:.7},{opacity:0}],{duration:ms/speed,fill:'forwards'}).onfinish=()=>g.remove()};
const DRA={
 async sweep(u,i){const l=swCells(u,i);await cutin(u,'尾掃');say(`${u.name} 往${DRD[i][0]}面橫掃`);fxG(l.map(([x,y])=>`<path d="M${x*C+3} ${y*C+3}h42v42h-42z" fill="#fff3c4" fill-opacity=".55" stroke="#c8281c" stroke-width="3"/><path d="M${x*C+8} ${y*C+38}Q${x*C+20} ${y*C+8} ${x*C+42} ${y*C+12}" stroke="#7a120e" stroke-width="6" fill="none" stroke-linecap="round"/>`).join(''),650);await sleep(260);
  for(const t of hitBy(l))drHurt(u,t,dmgOf(u,t)*DRG.claw*drUp()*vary(),'尾巴掃中')},
 async ball(u,to){const t=to||pickOf(live(0));if(!t)return;await cutin(u,'火球');say(`${u.name} 對 ${t.name} 吐出火球`);window.Snd?.fx('fire');const X=u.x*C+48,Y=u.y*C+48,A=t.x*C+24,B=t.y*C+24;if(speed<50)focusOn(t.x,t.y);fxG(`<circle r="17" fill="#ff7a1c"/><circle r="10" fill="#ffe27a"/>`,480,[{transform:`translate(${X}px,${Y}px)`},{transform:`translate(${A}px,${B}px)`}]);await sleep(480);
  drHurt(u,t,drFire(u,t,DRG.ball),'火球打中');forceFire(t.x,t.y);pop({x:t.x,y:t.y,hp:1},'起火','#ffb04a');say(`${t.name} 腳下燒起來了`)},
 async call(u){await cutin(u,'召喚小火龍');S.units=S.units.filter(v=>v.cls!='cub'||v.hp>0);const f=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(at(x,y).c&&!unitAt(x,y)&&!burning(x,y))f.push([x,y]);const l=[];
  for(let i=0;i<CUBN.length&&l.length<DRG.sumN;i++){if(get('cub'+i))continue;const[x,y]=f.splice(Math.floor(Math.random()*f.length),1)[0];const c=foeMake(ST(),S.lv,['cub'+i,x,y,{dl:-1,...hotEs()}]);c.max=c.hp=5*Math.round((DRG.cub[0]+Math.random()*(DRG.cub[1]-DRG.cub[0]))/5);c.sx=x;c.sy=y;c.acted=true;S.units.push(c);l.push(c)}
  S.ev.cubs=(S.ev.cubs||0)+1;say(`${l.map(c=>c.name).join('、')} 從火裡飛出來`);if(speed<50){drawUnits();for(const c of l)pop(c,'小火龍','#ff9d8a');await sleep(700)}}};
/* ----- 預告的大招：先畫紅格，下一回合才爆 ----- */
const DZN={ring:'烈焰環',cross:'十字吐息',sky:'焚天'};
const dzCells=(u,k)=>{const o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=cheb(u,{x,y});if(!c||!at(x,y).c)continue;if(k=='ring'?c<=2:k=='sky'?c>1:x==u.x||x==u.x+1||y==u.y||y==u.y+1)o.push([x,y])}return o};
const inDz=(x,y)=>!!S?.dz?.cells.some(c=>c[0]==x&&c[1]==y);
async function dzPlan(u){const n=S.ev.dzI=(S.ev.dzI||0)+1,k=n%4==2?'sky':n%4==0?'rest':n%4==1?(S.dz0=pickOf(['ring','cross'])):S.dz0=='ring'?'cross':'ring';
 if(k=='rest'){S.dz=null;S.tired=1;say(`${u.name} 喘著氣，露出破綻`);if(speed<50){pop(u,'喘息','#8dffae');await sleep(500);if(!S.ev.restT){S.ev.restT=1;await talk(who('gy'),'關羽','牠喘不過氣了。就是現在，全力進攻！')}}return}
 S.dz={k,cells:dzCells(u,k)};say(`${u.name} 準備「${DZN[k]}」`);
 if(speed<50){drawHL();pop(u,DZN[k],'#ffcf4a');await sleep(500);if(!S.ev['dz'+k]){S.ev['dz'+k]=1;await talk(who('jy'),'簡雍',k=='ring'?'牠腳邊的地面燒紅了！\n貼著牠的人，打完就往外退！':k=='cross'?'牠四面的地上都裂出火光！\n站到斜角去！':'整片平原都在發紅……只有牠身邊沒有！\n快，全部衝到牠身邊！')}}}
async function dzGo(u){const z=S.dz;S.dz=null;S.tired=0;if(!z)return false;
 /* 自動測試的我軍：打完會退到安全的格子 */
 if(speed>40)for(const t of live(0)){if(!z.cells.some(c=>c[0]==t.x&&c[1]==t.y)||t.x!=(t.sx??t.x)||t.y!=(t.sy??t.y)||t.conf)continue;const l=[...paths(t).values()].filter(n=>!n.pass&&!z.cells.some(c=>c[0]==n.x&&c[1]==n.y)).sort((a,b)=>a.c-b.c)[0];if(l){t.x=l.x;t.y=l.y}}
 await cutin(u,DZN[z.k]);say(`${u.name} 放出「${DZN[z.k]}」`);window.Snd?.fx('fire');if(speed<50)drawHL();fxG(z.cells.map(([x,y])=>`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#ff7a1c" fill-opacity=".75"/><path d="M${x*C+24} ${y*C+3}q18 18 9 34-9 9-18 0-9-16 9-34z" fill="#ffe27a"/>`).join(''),900);await sleep(420);
 const l=hitBy(z.cells);for(const t of l)drHurt(u,t,t.max*DRG.zone[S.diff||0]*(1-fxv(t,'mdmg')/100)*vary(),'烈焰吞沒');S.ev.dzN=(S.ev.dzN||0)+l.length;if(!l.length)say('全軍都躲開了');const g=z.k=='sky'?DRG.ign*.35:DRG.ign;for(const[x,y]of z.cells)if(Math.random()<g&&!burning(x,y))forceFire(x,y);if(speed<50)drawUnits();await sleep(450);return check()}
/* 小火龍活太久，會飛回去被吃掉 */
const cubLeft=c=>c.born==null?9:DRG.eatT-(S.turn-c.born);
async function drEat(u){const l=live(1).filter(c=>c.cls=='cub'&&cubLeft(c)<=0);if(!l.length)return;const n=Math.round(u.max*DRG.eat[S.diff||0])*l.length,q=u.hp;for(const c of l){if(speed<50){const g=els.get(c.id);g?.animate([{opacity:1},{transform:`translate(${(u.x+.5)*C}px,${(u.y+.5)*C}px) scale(.3)`,opacity:.2}],{duration:420/speed})}c.hp=0}await sleep(420);u.hp=Math.min(u.max,u.hp+n);u.inj=Math.min(u.inj||0,u.max-u.hp);S.units=S.units.filter(c=>c.cls!='cub'||c.hp>0);S.ev.eat=(S.ev.eat||0)+l.length;pop(u,'＋'+(u.hp-q),'#8dffae');say(`${u.name} 吞下 ${l.length} 隻小火龍，恢復 ${u.hp-q} 體力`);if(speed<50){drawUnits();await sleep(500);if(!S.ev.eatT){S.ev.eatT=1;await talk(who('gaoy'),'高誘','牠把小龍吃下去補身體了！\n小龍飛出來以後，兩回合內一定要解決！')}}}
/* 體力剩一半：飛到離我軍最遠的地方 */
async function drFly(u){S.ev.fly=DRG.fly[S.diff||0].filter(p=>u.hp<=u.max*p).length;S.ev.dzI=0;const from={x:u.x,y:u.y,big:1},l=live(0),v=n=>Math.min(7,...l.map(t=>dist(t,{...n,big:1})))+Math.min(9,l.reduce((s,t)=>s+dist(t,{...n,big:1}),0)/l.length)*.5-(n.x<2||n.y<2||n.x>W-4||n.y>H-4?99:0)+Math.random();const n=bigSpots(u).sort((a,b)=>v(b)-v(a))[0];if(!n)return false;await cutin(u,'騰空');say(`${u.name} 展翅飛起，原本的地方變成火海`);const g=els.get(u.id)?.querySelector('.body');if(g&&speed<50){focusOn(n.x+1,n.y+1);g.animate([{transform:'none'},{transform:`translate(${(n.x-u.x)*C/2}px,${(n.y-u.y)*C/2-110}px) scale(1.25)`,offset:.5},{transform:`translate(${(n.x-u.x)*C}px,${(n.y-u.y)*C}px)`}],{duration:800/speed});await sleep(780)}
 u.x=n.x;u.y=n.y;u.sx=n.x;u.sy=n.y;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(cheb(from,{x,y})<=2&&cheb(u,{x,y})>1)forceFire(x,y);
 for(const t of l.filter(t=>cheb(u,t)<=2)){const o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=dist(t,{x,y});if(d>=DRG.push[0]&&d<=DRG.push[1]&&at(x,y).c&&!unitAt(x,y)&&cheb(u,{x,y})>2)o.push([x,y])}const p=pickOf(o);if(p)[t.x,t.y]=p;drHurt(u,t,t.max*DRG.land,'落地的衝擊震飛')}if(speed<50)drawUnits();await sleep(500);return check()}
async function drGo(u){if(P&&speed<50)(P.met??={}).drg=1;const see=()=>{if(speed<50){look=u.id;focusOn(u.x+1,u.y+1);drawUnits();drawInfo()}};see();await sleep(300);
 if(await dzGo(u))return true;await drEat(u);
 if(DRG.fly[S.diff||0].filter(p=>u.hp<=u.max*p).length>(S.ev.fly||0)){if(await drFly(u))return true}
 else if(S.turn%DRG.every==0){await DRA.call(u);for(const c of live(1))if(c.cls=='cub')c.born??=S.turn;if(speed<50&&!S.ev.cubT){S.ev.cubT=1;await talk(who('zf'),'張飛','生了一窩小的出來！別讓牠們亂跑！')}}
 else{const md=madAt(u);if(md){const i=[0,1,2,3].find(i=>swCells(u,i).some(([x,y])=>x==md.x&&y==md.y));say(`${u.name} 被激怒，追著 ${md.name} 打`);await(i!=null?DRA.sweep(u,i):DRA.ball(u,md));if(await check())return true}else{const w=[0,1,2,3].map(i=>[hitBy(swCells(u,i)).length,i]).sort((a,b)=>b[0]-a[0])[0];await(w[0]&&roll(65)?DRA.sweep(u,w[1]):DRA.ball(u));if(await check())return true}}
 await sleep(350);see();await dzPlan(u);u.acted=true}
{const old=drawHL;drawHL=function(){old();if(!S||ST()?.boss!='drg0')return;let s='';if(S.dz)s=S.dz.cells.map(([x,y])=>`<path d="M${x*C+1} ${y*C+1}h46v46h-46z" fill="#ff2a10" fill-opacity=".34" stroke="#ff5a3a" stroke-width="2"/>`).join('');if(s)$('hl').insertAdjacentHTML('afterbegin',s);
 $('hl').insertAdjacentHTML('beforeend',live(1).filter(c=>c.cls=='cub'&&c.born!=null).map(c=>`<g transform="translate(${c.x*C} ${c.y*C})"><circle cx="24" cy="-5" r="10" fill="${cubLeft(c)<=1?'#e0281c':'#8a4a10'}" stroke="#fff" stroke-width="1.500"/><text x="24" y="0" font-size="13" font-weight="900" text-anchor="middle" fill="#fff">${Math.max(1,cubLeft(c)+(S.phase=='player'?1:0))}</text></g>`).join(''))}}
{const old=team;team=async function(side){if(side==1)for(const u of live(1))if(u.cls=='drg'&&await drGo(u))return;return old(side)}}
/* ----- 關卡 ----- */
Object.assign(NODES,{long:Object.assign(ndp('赤龍原',111.6,36.7),{need:'s4',c:2})});delete NODES.long.den;ROADS.push(['long','hs'],['long','hl']);
const DRMAP=['ggppggppppppppppggpppg','gppppppppppppppppppppg','pppppppgppppppppppgppp','ppgppppppppppppppppppp','pppppppppppppppppppppp','pppppppppppppppppppppp','pppppppppppppppppppppp','pppppppppppppppppppppp','pppppppppppppppppppppp','ppppgppppppppppppppppp','pppppppppppppppgpppppp','gpppppppgpppppppppppgg','ggppppggppppppppppgggg'];
STAGES.drg={n:'赤龍原',kind:'raid',tag:'支線',at:'long',need:['s4'],lv:[10,50],half:10,cap:8,max:40,sea:0,boss:'drg0',goal:'打倒赤焰火龍',map:DRMAP,
 us:[[18,6],[18,5],[18,7],[18,4],[18,8],[19,6],[19,5],[19,7],[19,4],[19,8]],foe:[['drg0',9,5,{dl:3,post:'stay',hold:99,big:1,...hotEs({brave:100})}]],
 desc:'平原中央盤著一條火龍，方圓十里的草都燒焦了。去過的人說，牠守著一堆發光的東西。現在打不過也沒關係，練強了隨時可以再來。',
 pre:[['','草原上的風是燙的。地平線那頭，有個比城樓還大的影子。'],['zf','俺的娘……這東西是活的？'],['jy','牠好像沒打算離開那裡。大家千萬別擠在一起。'],['lb','附近的村子都空了。這條龍不除，百姓回不了家。']],
 post:[['','火龍倒下，整片平原靜了下來。灰燼底下，有東西還在發光。'],['zf','痛快！回去夠俺吹十年了！']],win:{gold:DRG.gold,iron:3}};
foeMake=(old=>function(st,lv,f){const q=old(st,lv,f);if(q.cls=='drg')q.max=q.hp=10*Math.round(DRG.hp[bdf]*(1+Math.max(0,lv-DRG.up[0])*DRG.up[1])/10);if(f[3]?.hot){q.big=f[3].big;q.sub=undefined}return q})(foeMake);
/* 打贏以後再打幾場仗，火龍又會回來 */
const raidWait=id=>Math.max(0,(P.raid?.[id]||0)-P.day);
/* ----- 固定掉落：火神之弓 ----- */
EFF.flame=()=>'火神：射中的那一格一定起火，不管地上有沒有燒過、潑過水';
UNI.huoshen={n:'火神之弓',k:'弓',r:4,ab:[0,12,4,0,0],e:{flame:1,pen:15,crit:10},col:'#ff5a1c',from:'支線「赤龍原」，打倒火龍',d:'弓身是火龍的角，拉滿時會自己燒起來，箭到哪裡，火就到哪裡。'};UKEY.push('huoshen');CH1.push('huoshen');
{const old=strike;strike=async function(a,d,o={}){const g=fxv(a,'flame')&&!o.counter&&!o.mul&&!o.gd?guardOf(d,a):null;await old(a,d,o);if(!fxv(a,'flame')||g)return;const{x,y}=d;if(!FLAME[MAP[y][x]])return;const b=burning(x,y);forceFire(x,y);if(!b)say(`${a.name} 的箭讓${at(x,y).n}燒了起來`);if(speed<50){drawOb();if(!b)pop({x,y,hp:1},'起火','#ffb04a')}}}
/* 之前掉過的龍寶物：已經拿到的照用，之後留給別的首領 */
for(const[id,n,k,ab,e,col,d]of[['longya','龍牙槍','槍',[4,8,0,0,0],{crit:12,pen:25},'#e0502c','槍頭是一整根龍牙，刺出去帶著熱氣。'],['longjian','龍骨劍','劍',[6,6,0,0,0],{vamp:12,stun:15},'#e8d8b0','龍的脊骨磨成的劍，重得出奇。'],['longjin','龍筋弓','弓',[0,8,4,0,0],{again:20,exec:20},'#c8281c','弓弦是龍筋，怎麼拉都不斷。'],['yanlong','炎龍甲','鎧',[8,4,0,0,4],{phy:12,nofire:1,thorns:12},'#b8322a','穿著它走進火裡，只覺得暖和。'],['longzhu','赤龍珠','玉',[0,0,0,8,6],{fire:25,nofire:1,mpr:8},'#ff7a1c','握在手裡是溫的，像還有心跳。']]){UNI[id]={n,k,r:4,ab,e,col,ch:'別的首領戰',from:'別的首領戰',d};UKEY.push(id)}
function raidWin(st,got,L){if(st.kind!='raid')return;(P.raid??={})[S.stage]=P.day+DRG.wait;if(!seen(st.loot)&&!P.made?.includes(st.loot))gotIt(uniq(st.loot,L),got);else gotIt(forge(teamKind(),3,L),got);got.push(`再打 ${DRG.wait} 場仗後${st.rn}會再出現`)}

/* 喘息時受到的傷害增加 */
{const m=d=>d.cls=='drg'&&S?.tired?1+DRG.tired:1,o=dmgOf,p=spDmg;dmgOf=(a,d,...x)=>Math.floor(o(a,d,...x)*m(d));spDmg=(a,d,k)=>Math.floor(p(a,d,k)*m(d))}

/* 自動測試的我軍：先打快被吃掉的小火龍 */
rate=(old=>(o,f)=>old(o,f)+(!o.u.side&&speed>50&&!o.heal&&S.stage=='drg'&&(o.g||o.t).cls=='cub'?cubLeft(o.t)<=0?90:45:0))(rate);
