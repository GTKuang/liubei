'use strict';
/* ===== 夜守羊圈：五隻羊在圈裡，四面各一個兩格寬的入口（共 8 格，最多 6 人，堵不滿），狼一波接一波衝進來，一隻都不能少 ===== */
T.f={n:'柵欄',e:[100,100,100,100,100,100],f:'#cdb873'};
Object.defineProperty(OBK,'f',{enumerable:true,value:{get hp(){return 75+(S?.lv||5)*8},to:'p'}});
const SHEEP=5, sheepOf=()=>S.units.filter(u=>u.sheep);
/* hp：入口堵不滿，總會漏進來，所以羊要撐得住兩口，讓人有一回合可以回頭救 */
const PEN={hp:2.2,m:['ggggtggggggggtgggg','gtgggggggggggggggg','gggggggggggggggggg','gggggfffppfffggggg','gggggfppppppfggggg','ggmggfppppppfggtgg','gggggppppppppggggg','gggggppppppppggggg','ggtggfppppppfggmgg','gggggfppppppfggggg','gggggfffppfffggggg','gggggggggggggggggg','gggggggggggggggtgg','gggtggggggggtggggg'],
 flock:[[8,6],[9,6],[8,7],[9,7],[8,5]], plug:[[5,6],[12,7],[8,3],[9,10],[5,7],[12,6],[9,3],[8,10]],
 us:[[6,6],[11,7],[8,4],[9,9],[6,7],[11,6]],
 side:[[[1,6],[1,7],[0,6],[0,7],[2,7]],[[16,7],[16,6],[17,6],[17,7],[15,6]],[[8,0],[9,0],[8,1],[9,1],[7,0]],[[9,13],[8,13],[9,12],[8,12],[10,13]]],way:['西邊','東邊','北邊','南邊']};
{const old=huntStage;huntStage=function(k){const s=old(k);if(k!='wolf')return s;
 const es=()=>({atk:0,mat:0,def:0,mdf:0,ab:[0,0,0,0,0],e:{...BST.wolf.e}}),W1=(i,sd,n,o={})=>['wolf'+i,...PEN.side[sd][n],{eq:{},es:es(),hpx:.95,dl:0,...o}],sd=P.hunts.wolf.seed%4,at=i=>(sd+i)%4;
 /* 開場四面各一隻；後兩波各從相鄰的兩面集中衝進來，前一回合會聽到動靜，讓玩家先調人 */
 let id=1;const two=j=>[at(j),at(j+2)],pack=(n,l,k=0)=>Array.from({length:n},(_,i)=>W1(id++,l[(i+k)%l.length],Math.floor((i+k)/l.length)));
 const A=two(0),B=two(1);s.foe=pack(4,[0,1,2,3]);
 s.waves=[{t:3,hear:A,say:['wolf5','（四周的草叢裡，亮起一對又一對的眼睛。）'],foe:pack(5,A)},{t:6,hear:B,say:['wolf0','嗷嗚嗚嗚————'],foe:[...pack(5,B),W1(0,B[1],2,{dl:2,hpx:1.8})]}];
 s.waves[0].more=pack(2,A,5);s.waves[1].more=pack(2,B,6);
 return Object.assign(s,{map:[...PEN.m],us:PEN.us,cap:6,max:16,flock:PEN.flock,plug:PEN.plug,quick:1,goal:'趕走所有的狼，五隻羊一隻都不能少',field:'羊圈',
  desc:'狼群趁夜來叼羊。羊圈上下左右各有一個入口，都是兩格寬，六個人堵不滿。狼會從四面衝進來，專挑羊咬；擠不進來的就咬柵欄，咬破了又多一個洞。圈裡有五隻羊，血很少，被咬走一隻就算失敗。'})};
 HUNTS.wolf.d='狼群趁夜來叼羊。羊圈四面各有一個兩格寬的入口，六個人堵不滿。圈裡有五隻羊，被咬走一隻就算失敗。';
 HF.wolf.tip=TIPS.h_wolf='六個人堵不滿四個入口，得決定哪裡派重兵、哪裡只留一個人拖住。步兵站在入口，狼一靠近就得停下，還會替身旁的羊擋咬。留一個人補柵欄的破洞。受傷的羊可以治療，也可以給牠傷藥。'}
{const old=huntStage;huntStage=function(k){const s=old(k);if(k=='wolf')TIPS.h_wolf=HF.wolf.tip;return s}}
/* 羊：不能指揮，不會反擊 */
const sheepMake=(i,lv,x,y)=>make('sheep'+i,lv,0,{x,y,eq:{},es:{atk:0,mat:0,def:0,mdf:0,ab:[0,0,0,0,0],e:{}},guest:1,sheep:1,acted:true,mv1:1,at1:1,sx:x,sy:y});
{const old=build;build=function(id,t){const s=old(id,t),st=STAGES[id];(st.flock||[]).forEach(([x,y],i)=>{const u=sheepMake(i,s.lv,x,y);u.hp=u.max=Math.round(u.max*PEN.hp);s.units.push(u)});return s}}
{const old=wavePlus;wavePlus=w=>w.more?[...w.foe,...w.more.slice(0,DIFF[bdf].wave)]:old(w)}
/* 狼找羊的路：被我軍擋住的入口當作比較遠，會去找沒人守的那一邊 */
const preyOf=u=>sheepOf().filter(s=>s.hp>0).sort((a,b)=>dist(u,a)-dist(u,b))[0];
/* 入口全被堵住時，去咬離自己最近的柵欄；還有路可走就不咬 */
function fenceGoal(u){const p=preyOf(u);if(!p)return null;const q=[[u.x,u.y]],v=new Set([key(u.x,u.y)]),fs=[],men0=new Set(live(0).filter(m=>!m.sheep).map(m=>key(m.x,m.y)));
 while(q.length){const[x,y]=q.shift();if(dist({x,y},p)==1)return null;for(const[a,b]of DIR){const X=x+a,Y=y+b,k=key(X,Y);if(X<0||Y<0||X>=W||Y>=H||v.has(k))continue;if(cell(X,Y)=='f'){fs.push({x:X,y:Y});v.add(k);continue}if(!at(X,Y).c||men0.has(k))continue;v.add(k);q.push([X,Y])}}
 return fs.sort((a,b)=>dist(u,a)+dist(a,p)*.5+(obAt(a.x,a.y)?.hp||0)*.02-dist(u,b)-dist(b,p)*.5-(obAt(b.x,b.y)?.hp||0)*.02)[0]||null}
/* 入口堵死的時候，約四成的狼會繞去咬柵欄 */
{const old=team;team=async function(side){if(side==1&&ST().flock)for(const u of live(1)){if(u.acted||u.conf||u.mix||madAt(u)||!roll(40))continue;const g=fenceGoal(u);if(!g)continue;const h=cellsOf(u).filter(c=>can(u,g,c)).sort((a,b)=>a.c-b.c)[0];if(!h)continue;look=u.id;await walk(u,h);await hitOb(u,g);u.acted=true;if(await check())return}return old(side)}}
/* 下一波從哪兩面來，前一回合先聽到。提早清光一波，就先聽到動靜，下一回合才衝進來 */
{const old=turnEv;turnEv=async function(){const st=ST();if(!st?.flock)return old();const ws=st.waves||[],nx=()=>ws.findIndex((w,i)=>!S.ev['w'+i]);let i=nx();st.quick=i>=0&&S.ev['h'+i]?1:0;await old();if(!S||S.phase=='over')return;
 i=nx();const w=ws[i];if(!w?.hear||S.ev['h'+i]||w.t!=S.turn+1&&live(1).length)return;S.ev['h'+i]=1;const t=w.hear.map(k=>PEN.way[k]).join('和');say(`${t}的草叢有動靜`);if(speed<50)await talk(who('jy'),'簡雍',`你們聽……${t}的草叢裡有動靜，來的不只一兩隻。\n要調人，就趁現在！`)}}
