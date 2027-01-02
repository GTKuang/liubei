'use strict';
/* ===== 夜守羊圈：五隻羊在圈裡，四面各一個兩格寬的入口（共 8 格，最多 8 人，剛好堵滿，但是沒有人能補位），狼一波接一波衝進來，一隻都不能少 ===== */
T.f={n:'柵欄',e:[100,100,100,100,100,100],f:'#cdb873'};
Object.defineProperty(OBK,'f',{enumerable:true,value:{get hp(){return 75+(S?.lv||5)*8},to:'p'}});
/* 名字不夠用，多補一些；後兩波的狼王各有名字 */
['灰耳狼','短尾狼','裂耳狼','黑背狼','沙毛狼','長腿狼','斷牙狼','疤臉狼','鼠灰狼','尖嘴狼','亂毛狼','黃眼狼','瘦腰狼','白爪狼','黑鼻狼','跛足狼','鐵爪狼','枯毛狼','荒原狼','雪蹄狼','闊嘴狼','夜行狼','石背狼','霜毛狼','厲齒狼','草灘狼','土丘狼','野溝狼','黑尾狼','棕背狼'].forEach((n,i)=>{const id='wolf'+(20+i);PEOPLE[id]={...PEOPLE.wolf1,id,name:n};POWER[id]=POWER.wolf1});
const PENK=['wolf0','wolf90','wolf91'];for(const[id,n]of[['wolf90','獨眼狼王'],['wolf91','白毛狼王']]){PEOPLE[id]={...PEOPLE.wolf0,id,name:n};POWER[id]=POWER.wolf0}
{const old=beastSvg,M={wolf90:'wolf5',wolf91:'wolf4'};beastSvg=u=>old(M[u.id]?{...u,id:M[u.id]}:u)}
{const old=drawUnits;drawUnits=function(){old();if(S&&ST()?.flock)for(const k of PENK)els.get(k)?.classList.add('kingw')}}
/* 狼多了好幾倍：經驗減半，出手快一點 */
{const old=addExp;addExp=function(u,e){return old(u,S&&ST()?.flock?Math.ceil(e/2):e)}}
{const old=team;team=async function(side){if(side!=1||!S||!ST().flock||speed>=20||live(1).length<9)return old(side);const q=speed;speed=q*1.7;try{return await old(side)}finally{speed=q}}}
const SHEEP=5, sheepOf=()=>S.units.filter(u=>u.sheep);
/* hp：入口堵不滿，總會漏進來，所以羊要撐得住兩口，讓人有一回合可以回頭救 */
const PEN={hp:2.2,m:['ggggtggggggggtgggg','gtgggggggggggggggg','gggggggggggggggggg','gggggfffppfffggggg','gggggfppppppfggggg','ggmggfppppppfggtgg','gggggppppppppggggg','gggggppppppppggggg','ggtggfppppppfggmgg','gggggfppppppfggggg','gggggfffppfffggggg','gggggggggggggggggg','gggggggggggggggtgg','gggtggggggggtggggg'],
 flock:[[8,6],[9,6],[8,7],[9,7],[8,5]], plug:[[5,6],[12,7],[8,3],[9,10],[5,7],[12,6],[9,3],[8,10]],
 us:[[6,6],[11,7],[8,4],[9,9],[6,7],[11,6],[9,4],[8,9]],
 side:[[[1,6],[1,7],[0,6],[0,7],[2,7]],[[16,7],[16,6],[17,6],[17,7],[15,6]],[[8,0],[9,0],[8,1],[9,1],[7,0]],[[9,13],[8,13],[9,12],[8,12],[10,13]]],way:['西邊','東邊','北邊','南邊']};
{const old=huntStage;huntStage=function(k){const s=old(k);if(k!='wolf')return s;
 const es=()=>({atk:0,mat:0,def:0,mdf:0,ab:[0,0,0,0,0],e:{...BST.wolf.e}}),W1=(i,sd,n,o={})=>['wolf'+i,...PEN.side[sd][n],{eq:{},es:es(),hpx:.95,dl:0,...o}],sd=P.hunts.wolf.seed%4;
 /* 三波都是四面一起來：每面 1 隻、3 隻、5 隻；每一波再從隨機一面多一隻狼王（血兩倍）。第二、三波的前一回合，先聽到狼王在哪一邊 */
 let id=1,r=P.hunts.wolf.seed*7919+13;const rd=()=>Math.floor((r=(r*48271)%2147483647)/2147483647*4);rd();rd();const K=[rd(),rd(),rd()],pack=n=>Array.from({length:n*4},(_,i)=>W1(id++,(sd+i)%4,Math.floor(i/4))),king=(w,n)=>[PENK[w],...PEN.side[K[w]][n],{eq:{},es:es(),hpx:1.9,dl:1}],more=n=>Array.from({length:2},()=>W1(id++,rd(),n));
 s.foe=[...pack(1),king(0,1)];s.waves=[{t:3,hear:[K[1]],say:[PENK[1],'（四周的草叢裡，亮起一對又一對的眼睛。）'],foe:[...pack(3),king(1,3)]},{t:7,hear:[K[2]],say:[PENK[2],'嗷嗚嗚嗚————'],foe:[...pack(5),king(2,4)]}];
 s.waves.forEach(w=>w.more=more(4));
 return Object.assign(s,{map:[...PEN.m],us:PEN.us,cap:8,max:18,flock:PEN.flock,plug:PEN.plug,quick:1,goal:'趕走所有的狼，五隻羊一隻都不能少',field:'羊圈',
  desc:'狼群趁夜來叼羊。羊圈上下左右各有一個入口，都是兩格寬，八個人剛好堵滿，可是就沒有人能救急了。狼會分三波從四面衝進來，一波比一波多，每一波都有一隻狼王帶頭。牠們專挑羊咬；擠不進來的就咬柵欄，咬破了又多一個洞。圈裡有五隻羊，血很少，被咬走一隻就算失敗。'})};
 HUNTS.wolf.d='狼群趁夜來叼羊。羊圈四面各有一個兩格寬的入口，八個人剛好堵滿，可是就沒有人能救急了。圈裡有五隻羊，被咬走一隻就算失敗。';
 HF.wolf.tip=TIPS.h_wolf='八個人全去堵入口，破了洞就沒有人能補。得決定哪裡派重兵、哪裡只留一個人拖住。步兵站在入口，狼一靠近就得停下，還會替身旁的羊擋咬。留一個人補柵欄的破洞。受傷的羊可以治療，也可以給牠傷藥。'}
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
 i=nx();const w=ws[i];if(!w?.hear||S.ev['h'+i]||w.t!=S.turn+1&&live(1).length)return;S.ev['h'+i]=1;const t=w.hear.map(k=>PEN.way[k]).join('和');say(`四周的草叢有動靜，狼王在${t}`);if(speed<50)await talk(who('jy'),'簡雍',`你們聽……四面八方的草叢都有動靜，比剛才多得多！\n狼王的叫聲從${t}傳來。要調人，就趁現在！`)}}
