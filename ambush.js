'use strict';
/* ===== 林間小道：兩旁樹林裡的伏兵。畫面上不事先說明 =====
 走過 x 線就中伏，伏兵圍著我軍的中心出現；先進林子查看或放火燒林，可以識破 */
const AMB={pool:SEA.lv,log:1,who:'cg',say:'玄德公，陳宮在此等候多時。放箭！',tip:'兩旁的樹林裡殺出伏兵，出口也被滾木堵住，高順守在後面。\n打破滾木衝出去，或是先挑一邊的伏兵反擊。',line:12,x0:7,x1:17,rear:4,dl:-2,hp:.57,gold:600,
 n:[['cg',0,{dl:1,hpx:1.1}],['caox',-3,{}],['xudan',2,{}],['zkuang',4,{}]],
 s:[['haom',-2,{}],['weiyue',1,{}],['lv_2',3,{}],['lv_7',-4,{}]],
 front:[['gsh',2,5,{hpx:1.25,dl:1}],['lv_0',2,4,{hpx:.8}],['lv_3',2,6,{hpx:.8}]],
 back:[['zl',23,5,{dl:1}],['chengl',23,4,{}],['lv_4',23,6,{hpx:.8}]]};
Object.assign(NODES,{lind:Object.assign(ndp('林間小道',117.2,33.55),{need:'x3',c:2})});delete NODES.lind.den;ROADS.push(['xpi','lind'],['lind','xp'],['lind','sc']);
STAGES.xw={n:'林間小道',kind:'main',ch:2,tag:'行軍',at:'lind',need:['x3'],lv:[13,17],cap:8,max:20,gr:1,sea:0,seaMul:.6,amb:1,goal:'帶劉備穿過林道，走到左邊的出口',
 desc:'徐州丟了，只剩小沛可以落腳。走林間小道最快，前面只有呂布的幾隊殘兵。',
 map:['MMMMMMMMMMMMMMMMMMMMMMMM','mtttmttttmttttttmtttttmm','gtttttttttttttttttttggtt','ggttttttttttttttttttgggt','pppppppppppppppppppppppp','pppppppppppppppppppppppp','pppppppppppppppppppppppp','ggttttttttttttttttttgggt','gtttttttttttttttttttggtt','mttttmttttttmttttttttmmm','MMMMMMMMMMMMMMMMMMMMMMMM'],
 us:[[20,5],[20,4],[20,6],[21,5],[21,4],[21,6],[22,5],[22,4],[22,6]],
 foe:[['wx',11,5,{hold:3,hpx:.65}],['sx',10,4,{hold:3,hpx:.65}],['hc',10,6,{hold:3,hpx:.65}]],
 pre:[['','劉備收攏殘兵，往小沛撤退。林間有一條小道，可以少走兩天。'],['zf','前頭那幾個是魏續、宋憲！大哥，俺去把他們趕跑！'],['lb','弟兄們又餓又累，趕路要緊。'],['jy','這林子好靜……連一聲鳥叫都沒有。']],
 post:[['','走出林子時，天已經黑了。清點人馬，總算把大家都帶了出來。'],['lb','陳宮用兵，不能小看。往後進林子，先派人看過再走。'],['jy','前面就是小沛。呂布派人來說，願意讓我們住下。']],
 win:{gold:2200,iron:2,drop:[2,2]}};
STAGES.xt.need=['xw'];
const ambC=()=>ST().amb===1?AMB:ST().amb;
const ambWait=()=>!!ST()?.amb&&(!S.ev.amb||!S.ev.rear), ambWood=(x,y)=>x>=AMB.x0&&x<=AMB.x1&&(y<=3||y>=7);
const seaOf=n=>ambC().pool.filter(k=>!get(k)).slice(0,n);
function ambAdd(l,f){const l2=[];for(const[k,x,y,o]of f){if(get(k))continue;const u=foeMake(ST(),S.lv,[k,x,y,{...o,dl:(o.dl||0)+ambC().dl,hpx:(o.hpx||1)*ambC().hp}]);[u.x,u.y]=freeNear(x,y,u);u.sx=u.x;u.sy=u.y;S.units.push(u);l.push(u)}}
async function ambGo(seen){if(S.ev.amb)return;S.ev.amb=S.turn;if(P&&speed<50&&ST().amb===1)(P.met??={}).xw=1;if(seen)S.ev.spot=1;bdf=S.diff||0;const us=live(0),cx=clip(Math.round(us.reduce((s,u)=>s+u.x,0)/us.length),AMB.x0+2,AMB.x1-2),l=[],e=DIFF[bdf].wave||0;
 ambAdd(l,ambC().n.map(([k,d,o])=>[k,cx+d,2,o]));ambAdd(l,ambC().s.map(([k,d,o])=>[k,cx+d,8,o]));ambAdd(l,seaOf(e*2).map((k,i)=>[k,cx+(i%2?5:-5),i<2?2:8,{hpx:SEAHP,dl:-2}]));const h=l.length;
 ambAdd(l,ambC().front);for(const y of ambC().log?[4,5,6]:[])if(!unitAt(5,y))setCell(5,y,'x');
 if(seen)for(const u of l.slice(0,h)){u.conf=2;if(seen=='fire'){hurt(u,u.max*.25,.2)}}
 if(speed<50){sel=reach=aim=null;$('land').innerHTML=terrain();window.Snd?.fx(seen?'conf':'duel');drawUnits();focusOn(cx,5);for(const u of l.slice(0,h))pop(u,seen?'被發現！':'伏兵！',seen?'#8df0ae':'#ff9d8a');await sleep(900);
  if(seen){await talk(who(ambC().who),PEOPLE[ambC().who].name,seen=='fire'?'火！他們怎麼會知道這裡有人！':'被看見了？不等了，全部出去！');await talk(null,'識破伏兵','林子裡藏滿了敵人。他們還沒擺好陣勢，亂成一團，下一次輪到敵軍時不能行動。\n趁現在動手，或是快點離開林道！')}
  else{await talk(who(ambC().who),PEOPLE[ambC().who].name,ambC().say);await talk(who('zf'),'張飛','兩邊都是人！中計了！');await talk(null,'中伏',ambC().tip)}}
 say(seen?'識破了林中的伏兵':'兩旁樹林殺出伏兵');if(speed<50)draw()}
async function ambCheck(){if(S.ev.amb)return;const l=live(0);if(l.some(u=>ambWood(u.x,u.y)))return ambGo('eye');if(S.fire.some(f=>ambWood(f.x,f.y)))return ambGo('fire');if(l.some(u=>u.x<=AMB.line)||speed>40&&!live(1).length)return ambGo()}
{const old=check;check=async function(){if(S&&S.phase!='over'&&S.phase!='story'&&ST().amb){await ambCheck();const h=hero();if(S.ev.amb&&ST().amb===1&&h.hp>0&&h.x==0&&h.y>3&&h.y<7){await over(true,`劉備走出林道，用了 ${S.turn} 回合。`);return true}}return old()}}
{const old=turnEv;turnEv=async function(){await old();if(!ST().amb||!S.ev.amb||S.ev.rear||!ambC().back.length||S.turn<S.ev.amb+ambC().rear)return;S.ev.rear=1;bdf=S.diff||0;const l=[];ambAdd(l,ambC().back);say(`${l[0].name}從後面追上來了`);if(speed<50){drawUnits();focusOn(l[0].x,l[0].y);for(const u of l)pop(u,'敵軍增援','#ff9d8a');await sleep(700);if(ST().amb===1)await talk(who('zl'),'張遼','玄德公，後路已斷。')}}}
{const old=drawGoal;drawGoal=function(){return old()+(ST().amb===1?[4,5,6].map(y=>`<g transform="translate(0 ${y*C})"><path d="M3 3h42v42H3z" fill="#fff3c4" opacity=".3"/><path d="M3 3h42v42H3z" fill="none" stroke="#fff3c4" stroke-width="4"/><path d="M36 24H14m9-9l-9 9 9 9" stroke="#8b2a22" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`).join(''):'')}}
