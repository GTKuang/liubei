'use strict';
/* ===== 持續傷害（DOT）=====
 中毒 psn：每回合 6%，3 回合。毒霧、毒武器、蛇、青龍
 灼燒 brn：每回合 5%，2 回合。火計打中五成機率；潑水、滅火、水計會熄掉
 流血 bld：每回合 4%，3 回合；這回合有移動就加倍。用傷藥可以止血 */
const DOT={brn:{n:'灼燒',p:.05,t:2,rate:50,col:'#ff8a3c'},bld:{n:'流血',p:.04,t:3,col:'#ff6a6a'}}, dotM=u=>u.big?1/3:1;
Object.assign(SP,{poi1:{n:'毒霧一',w:'ce',lv:5,ab:65,mp:26,c:.65,r:1,el:'psn',hit:85,price:300,col:'#a6e06a'},poi2:{n:'毒霧二',w:'ce',lv:14,ab:80,mp:42,c:.75,r:2,el:'psn',hit:85,price:1000,col:'#8fd84a'}});
/* 吸血 drn：suck 是傷害轉成自己傷兵歸隊的比例；吸魔 mpd：v 是每個目標最多吸走的 MP */
Object.assign(SP,{drn1:{n:'吸血一',w:'ce',lv:8,ab:70,mp:28,c:.85,r:0,el:'drn',suck:.6,price:450,col:'#ff6a8a'},drn2:{n:'吸血二',w:'ce',lv:16,ab:82,mp:44,c:.85,r:1,el:'drn',suck:.5,price:1200,col:'#ff4a72'},
 mpd1:{n:'吸魔一',w:'ce',lv:6,ab:65,mp:6,c:0,r:0,el:'mpd',hit:85,v:25,price:350,col:'#8aa8ff'},mpd2:{n:'吸魔二',w:'ce',lv:16,ab:80,mp:14,c:0,r:1,el:'mpd',hit:80,v:22,price:1000,col:'#7a92ff'}});
function mpSteal(a,x,s){const n=Math.min(s.v,Math.floor(x.mp)),g=Math.min(n,a.mmp-a.mp);x.mp-=n;a.mp+=g;pop(x,`-${n} MP`,s.col);if(g)pop(a,`+${g} MP`,'#9ecbff');say(`${a.name} 從 ${x.name} 身上吸走 ${n} MP`)}
FOE2.ce.push('poi1');FOE3.ce.push('poi2','drn1','mpd1');
EFF.bleed=v=>`${v}% 機率讓對方流血，3 回合內每回合損失 4% 兵力，有移動就加倍`;
const dotAdd=(x,k,by)=>{if(x.hp<=0||k=='brn'&&(x.hot||fxv(x,'nofire')))return;const q=DOT[k],nw=!x[k];x[k]=q.t;if(nw){pop(x,q.n,q.col);say(`${x.name} ${k=='brn'?'身上著火，灼燒':'流血'} ${q.t} 回合`)}};
/* 法術打中之後 */
function dotHit(a,x,s,n=0){if(s.el=='drn'&&n>0&&a.hp>0){const g=cureMen(a,Math.ceil(n*s.suck));if(g){pop(a,'+'+g,s.col);say(`${a.name} 吸血，${g} 名傷兵歸隊`)}}if(x.hp<=0)return;if(s.el=='psn'){const nw=!x.psn;x.psn=3;if(nw){pop(x,'中毒',s.col);say(`${x.name} 中毒 3 回合`)}}if(s.el=='fire'&&roll(DOT.brn.rate))dotAdd(x,'brn')}
/* 電腦估算持續傷害值不值得 */
const dotV=(u,t,k)=>SP[k].el=='mpd'?inArea(t,k).reduce((q,e)=>q+Math.min(SP[k].v,e.mp)*(K(e).sp?1.1:.5),0)*(u.mmp-u.mp>10?1:.5):SP[k].el=='drn'?Math.min(u.inj,inArea(t,k).reduce((q,e)=>q+spDmg(u,e,k),0)*SP[k].suck)/u.max*120:SP[k].el!='psn'?0:inArea(t,k).reduce((q,e)=>q+(e.psn?0:Math.min(1,e.max*.18*(e.big?.33:1)/e.hp)*55),0);
const dotTxt=(x,s)=>s.el=='drn'?`<br><small>傷害的 ${s.suck*100}% 救回自己的傷兵</small>`:s.el=='psn'?`<br><small>中毒 3 回合，每回合約 <b>${Math.round(x.max*(x.big?.02:.06))}</b></small>`:s.el=='fire'&&!x.hot&&!fxv(x,'nofire')?`<br><small>${DOT.brn.rate}% 灼燒 2 回合，每回合約 <b>${Math.round(x.max*DOT.brn.p*dotM(x))}</b></small>`:'';
{const old=spTxt;spTxt=k=>{const s=SP[k];const R=`${['單體','十字範圍','九宮格範圍'][s.r]}，MP ${s.mp}。`;return s.el=='drn'?`${R}威力 ${s.c}，造成傷害的 ${s.suck*100}% 變成自己的傷兵歸隊`:s.el=='mpd'?`${R}每個目標最多吸走 ${s.v} MP，變成自己的。對沒有 MP 的野獸和大怪物無效`:s.el=='psn'?`${['單體','十字範圍','九宮格範圍'][s.r]}，MP ${s.mp}。威力 ${s.c}，打中的人中毒 3 回合，每回合再損失 6% 兵力`:old(k)+(s.el=='fire'?`；打中有 ${DOT.brn.rate}% 機率灼燒 2 回合，每回合再損失 5%`:'')}}
{const old=hitFx;hitFx=function(a,d,n){old(a,d,n);if(n>0&&a.hp>0&&d.hp>0&&fxv(a,'bleed')&&roll(fxv(a,'bleed')*(d.boss?.5:1)))dotAdd(d,'bld')}}
{const old=douse;douse=function(t,r,nm){old(t,r,nm);for(const u of live())if(u.brn&&zone(t,r)(u)){u.brn=0;pop(u,'熄火','#7fd0ff')}}}
{const old=rest;rest=function(side){const mv=new Map(live(side).map(u=>[u,u.sx!=null&&(u.x!=u.sx||u.y!=u.sy)]));old(side);
 for(const u of live(side)){for(const k of['brn','bld'])if(u[k]){u[k]--;const x2=k=='bld'&&mv.get(u),q=u.hp,s=hurt(u,u.max*DOT[k].p*dotM(u)*(x2?2:1),.15);pop(u,q-u.hp,DOT[k].col);say(`${u.name} ${DOT[k].n}${x2?'，移動讓傷口裂開':''}，${s}`);if(u.hp<=0){say(`${u.name} ${gone(u)}`);break}}}}}
/* 傷藥止血 */
{const old=itmDo;itmDo=function(u,t,k){old(u,t,k);if(k=='bean'&&t.bld){t.bld=0;pop(t,'止血','#8df0ae')}}}
{const old=itmNo;itmNo=(k,t)=>k=='bean'&&t.bld?'':old(k,t)}
