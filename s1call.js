'use strict';
/* ===== 1A 大興山：熱身關 =====
 ・三夥人一夥一夥來：鄧茂先到，打倒他韓忠才動，再來才是程遠志。走到 see 格以內，或打到那一夥的人，他們也會動（修羅維持照回合出動）
 ・程遠志被打到，過 wait 回合才開始叫人，every 回合叫一次、最多 n 次，一個道醫、一個步兵
 ・道醫活著，每回合替程遠志補 heal 的兵力（再多道醫也只補一次），所以要先打道醫。[普通,困難,修羅] */
const CALL={by:'cyz',every:[3,2,2],wait:[2,1,0],n:[2,3,4],heal:[.2,.3,.3],far:6,see:[4,2,1],at:{hzh:[13,8],sz:[14,8],huang_1:[13,9]},gang:['dm','hzh','cyz'],dx:[1,1.12,1.19],pairs:[['hy_0','hy_4'],['hy_1','hy_5'],['hy_2','hy_6'],['hy_3','hy_7']]};
[['馬相','相'],['趙祇','祇'],['黃穰','穰'],['戴風','風'],['左髭','髭'],['郭大','郭'],['丈八','丈'],['劉石','石']].forEach(([n,g],i)=>{const id='hy_'+i,s=i<4;PEOPLE[id]={id,name:n,flag:g,cls:s?'sup':'inf',st:[0,0,0,0,0]};POWER[id]=s?[46,32,48,58,66]:[62,62,48,28,40];HUANG.push(id)});
{const s=STAGES.s1;s.call=1;s.dx=CALL.dx;const f=s.foe.find(f=>f[0]==CALL.by);f[3].hpx=1.2}
BRF.s1.how.unshift([()=>(S.diff||0)<2,'敵軍分三夥，一夥一夥來。打倒前一個頭目，下一夥才會動。先打完眼前的，別衝太遠。']);
BRF.s1.how.push([()=>S.ev.caln,'程遠志被打到以後，會一直叫人來。道醫活著，每回合都會替他補很多兵，先打倒道醫。']);
const calU=()=>{const u=S&&ST()?.call&&get(CALL.by);return u&&u.hp>0?u:null};
const calMed=u=>live(1).filter(e=>e.cls=='sup'&&e.of==u.id&&!e.conf&&!e.seal&&!e.mix&&dist(e,u)<=CALL.far)[0];
{const old=turnEv;turnEv=async function(){await old();const u=calU();if(!u||S.phase=='over')return;
 if(!S.ev.cal){if(u.hp>=u.max&&!S.ev.calH)return;S.ev.cal=S.turn+CALL.wait[S.diff||0];u.hold=0}
 if(S.turn<S.ev.cal||(S.turn-S.ev.cal)%CALL.every[S.diff||0]||u.conf||(S.ev.caln||0)>=CALL.n[S.diff||0])return;const p=CALL.pairs[S.ev.caln||0];if(!p)return;S.ev.caln=(S.ev.caln||0)+1;bdf=S.diff||0;const l=[];
 for(const k of p){const q=foeMake(ST(),S.lv,[k,u.x,u.y,{of:u.id,hpx:.5,dl:-1}]);[q.x,q.y]=freeNear(u.x+1,u.y,q);q.sx=q.x;q.sy=q.y;S.units.push(q);l.push(q)}
 say(`程遠志叫來了 ${l.map(q=>q.name).join('、')}`);if(speed<50){drawUnits();focusOn(u.x,u.y);for(const q of l)pop(q,q.cls=='sup'?'道醫':'援兵','#ff9d8a');await sleep(700);if(S.ev.caln==1)await talk(u,'程遠志','黃天在上！弟兄們，都給我過來！')}}}
/* 敵軍一開始行動，道醫先替他補兵 */
{const old=team;team=async function(side){const u=side==1&&calU(),m=u&&u.hp<u.max&&calMed(u);if(m&&!m.acted){const n=Math.min(Math.round(u.max*CALL.heal[S.diff||0]),u.max-u.hp);u.hp+=n;u.inj=Math.max(0,Math.min(u.inj,u.max-u.hp));m.acted=true;say(`${m.name} 作法，${u.name} 補回 ${n} 兵`);
 if(speed<50){look=u.id;focusOn(u.x,u.y);pop(m,'符水','#8df0ae');window.Snd?.fx('heal');await sleep(300);pop(u,'+'+n,'#8df0ae');drawUnits();drawInfo();await sleep(600);if(!S.ev.cah){S.ev.cah=1;await talk(who('jy'),'簡雍',`糟了，${m.name}在替他補兵！\n不先打倒補血的，程遠志怎麼打都打不完！`)}}}return old(side)}}
/* 分段出動 */
{const old=build;build=function(id,...z){const s=old(id,...z);if(STAGES[id]?.call&&(s.diff??bdf??0)<2)for(const u of s.units)if(u.side){u.hold=CALL.gang[0]==u.id||u.of==CALL.gang[0]?3:80;const c=CALL.at[u.id];if(c){u.x=u.sx=c[0];u.y=u.sy=c[1]}}return s}}
function calWake(){if(!S||!ST()?.call||(S.diff||0)>1||S.phase=='over')return;const l=live(0);for(const[i,k]of CALL.gang.entries()){const g=live(1).filter(u=>u.id==k||u.of==k);if(!g.some(u=>u.hold>S.turn))continue;
 const hit=g.some(u=>u.hp<u.max),near=g.some(u=>l.some(t=>dist(t,u)<=CALL.see[i])),next=i&&!(get(CALL.gang[i-1])?.hp>0);if(!hit&&!near&&!next)continue;/* 前一個頭目剛倒，隔一回合再動，讓玩家喘口氣 */
 if(!hit&&!near){if(!g[0].wk){for(const u of g)u.wk=S.turn+1;continue}if(S.turn<g[0].wk)continue}for(const u of g)u.hold=0;
 if(i){const b=get(k);say(`${b.name} 的人馬出動了`);if(speed<50&&b.hp>0)pop(b,'出動','#ff9d8a')}}}
{const old=team;team=async function(side){if(side==1)calWake();return old(side)}}
{const old=hurt;hurt=function(u,...z){const r=old(u,...z);if(u?.id==CALL.by&&S&&ST()?.call&&u.side)S.ev.calH=1;return r}}
