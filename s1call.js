'use strict';
/* ===== 1A 大興山的變化：程遠志每 2 回合叫兩個人來，一個道醫、一個步兵 =====
 道醫活著，每回合替程遠志補 heal 的兵力（再多道醫也只補一次），所以要先打道醫。熱身關，只有這一個變化 */
const CALL={by:'cyz',near:6,every:2,heal:.3,far:6,pairs:[['hy_0','hy_4'],['hy_1','hy_5'],['hy_2','hy_6'],['hy_3','hy_7']]};
[['馬相','相'],['趙祇','祇'],['黃穰','穰'],['戴風','風'],['左髭','髭'],['郭大','郭'],['丈八','丈'],['劉石','石']].forEach(([n,g],i)=>{const id='hy_'+i,s=i<4;PEOPLE[id]={id,name:n,flag:g,cls:s?'sup':'inf',st:[0,0,0,0,0]};POWER[id]=s?[46,32,48,58,66]:[62,62,48,28,40];HUANG.push(id)});
{const s=STAGES.s1;s.call=1;const f=s.foe.find(f=>f[0]==CALL.by);f[3].hpx=1.2}
BRF.s1.how.push([()=>S.ev.caln,'程遠志每 2 回合會再叫兩個人來。道醫活著，每回合都會替他補很多兵，先打倒道醫。']);
const calU=()=>{const u=S&&ST()?.call&&get(CALL.by);return u&&u.hp>0?u:null};
const calMed=u=>live(1).filter(e=>e.cls=='sup'&&e.of==u.id&&!e.conf&&!e.seal&&!e.mix&&dist(e,u)<=CALL.far)[0];
{const old=turnEv;turnEv=async function(){await old();const u=calU();if(!u||S.phase=='over')return;
 if(!S.ev.cal){if(!(u.hp<u.max||live(0).some(t=>dist(t,u)<=CALL.near)||chiefs().every(c=>c==u||c.hp<=0)))return;S.ev.cal=S.turn;u.hold=0}
 if((S.turn-S.ev.cal)%CALL.every||u.conf)return;const p=CALL.pairs[S.ev.caln||0];if(!p)return;S.ev.caln=(S.ev.caln||0)+1;bdf=S.diff||0;const l=[];
 for(const k of p){const q=foeMake(ST(),S.lv,[k,u.x,u.y,{of:u.id,hpx:.5,dl:-1}]);[q.x,q.y]=freeNear(u.x+1,u.y,q);q.sx=q.x;q.sy=q.y;S.units.push(q);l.push(q)}
 say(`程遠志叫來了 ${l.map(q=>q.name).join('、')}`);if(speed<50){drawUnits();focusOn(u.x,u.y);for(const q of l)pop(q,q.cls=='sup'?'道醫':'援兵','#ff9d8a');await sleep(700);if(S.ev.caln==1)await talk(u,'程遠志','黃天在上！弟兄們，都給我過來！')}}}
/* 敵軍一開始行動，道醫先替他補兵 */
{const old=team;team=async function(side){const u=side==1&&calU(),m=u&&u.hp<u.max&&calMed(u);if(m&&!m.acted){const n=Math.min(Math.round(u.max*CALL.heal),u.max-u.hp);u.hp+=n;u.inj=Math.max(0,Math.min(u.inj,u.max-u.hp));m.acted=true;say(`${m.name} 作法，${u.name} 補回 ${n} 兵`);
 if(speed<50){look=u.id;focusOn(u.x,u.y);pop(m,'符水','#8df0ae');window.Snd?.fx('heal');await sleep(300);pop(u,'+'+n,'#8df0ae');drawUnits();drawInfo();await sleep(600);if(!S.ev.cah){S.ev.cah=1;await talk(who('jy'),'簡雍',`糟了，${m.name}在替他補兵！\n不先打倒補血的，程遠志怎麼打都打不完！`)}}}return old(side)}}
