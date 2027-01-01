'use strict';
/* ===== 第二章的敵方投石車：2B 第二批增援、2C 跟著紀靈的本隊、2G 城門後面（2之3 李豐本來就有）===== */
PEOPLE.zaozhi={id:'zaozhi',name:'棗祗',flag:'棗',cls:'car',st:[0,0,0,0,0]};POWER.zaozhi=[66,68,54,60,58];
{const w=STAGES.x1.waves.find(w=>w.t==8);w.say=['cy','守軍都擠在城門口？把投石車推上來，砸散他們。'];w.foe.push(['zaozhi',0,7,{hpx:.8}]);
 SCT.boss.push(['lfeng',1,6,{hold:7}]);
 const h=STAGES.x4.foe.find(f=>f[0]=='haom');h[1]=6;h[2]=5;h[3]={cls:'car',post:'stay',hold:99};}
/* 第一次碰到敵方投石車，提醒一次怎麼打 */
{const old=turnEv;turnEv=async function(){await old();if(!S||speed>=50||!P||P.carTip||S.stage=='arena')return;const c=live(1).find(u=>u.cls=='car'&&shown(u));if(!c)return;P.carTip=1;look=c.id;focusOn(c.x,c.y);const w=live(0).find(u=>u.id=='jy')||hero();await talk(w,w.name,`那是${c.name}的投石車！3 到 5 格外都打得到，躲在步兵後面也沒用。\n但是被人貼到身邊，它就打不了，也不能還手。派騎兵衝過去！`);draw()}}
