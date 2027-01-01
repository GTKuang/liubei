'use strict';
/* ===== 1D 酸棗會盟：木刀切磋（攻城、大量小兵、一路砍進去）=====
 ・所有人卸下武器，換木刀木劍；陣亡和受傷打完全部復原，物品也還回來
 ・小兵很多，兵力和攻擊都只有一半。打倒一隊，就能再走 SPAR.step 格、再打一次，一回合最多連斬 SPAR.chain 次
 ・全軍每打倒 SPAR.cheer 隊，大家的 MP 都加 SPAR.mp
 ・小兵打不完：每倒一隊，下一回合就從城外兩個角落補上一隊（武將不會回來），所以只能搶旗。補上來的不給經驗
 ・破兩道城門，劉備走到城中央的帥旗就贏 */
const SPAR={chain:5,step:4,cheer:10,mp:12,atk:.5,hp:.5,door:130,see:5,fell:{inf:.72,arc:.62,cav:.68}};
const spOn=()=>!!S&&!!ST()?.spar;
Object.assign(PEOPLE,{yshao:{id:'yshao',name:'袁紹',flag:'袁',cls:'cav',st:[0,0,0,0,0]},yushe:{id:'yushe',name:'俞涉',flag:'俞',cls:'cav',st:[0,0,0,0,0]},panf:{id:'panf',name:'潘鳳',flag:'潘',cls:'inf',st:[0,0,0,0,0]}});
Object.assign(POWER,{yshao:[80,70,62,72,70],yushe:[66,76,64,36,44],panf:[80,84,48,30,44]});
{const LORD=['袁術軍','韓馥軍','曹操軍'],FL=['術','韓','曹'],KN={inf:'步卒',arc:'弓手',cav:'騎手'},foe=[];let id=0;
 const add=(z,c,l)=>{for(const[x,y,o]of l){const k='sp_'+id++;PEOPLE[k]={id:k,name:LORD[z]+KN[c],flag:FL[z],cls:c,st:[0,0,0,0,0]};POWER[k]={inf:[60,60,50,26,40],arc:[54,62,56,30,40],cav:[56,62,58,26,40]}[c];foe.push([k,x,y,{dl:-1,hpx:SPAR.hp,hold:z?99:y<5||y>12?4:2,sol:1,...o}])}};
 /* 城外：袁術軍 */
 add(0,'inf',[[8,6],[8,7],[8,8],[8,9],[8,10],[8,11],[11,7],[11,10]]);add(0,'arc',[[10,6],[10,8],[10,9],[10,11]]);add(0,'cav',[[9,2],[10,3],[9,15],[10,14]]);
 foe.push(['yushe',12,8,{hold:3,hpx:.9}]);
 /* 外城：韓馥軍 */
 add(1,'arc',[[14,6],[14,11]]);add(1,'inf',[[17,6],[17,7],[17,8],[17,9],[17,10],[17,11],[21,7],[21,10]]);add(1,'arc',[[19,5],[19,8],[19,9],[19,12]]);add(1,'cav',[[18,2],[20,3],[18,15],[20,14]]);
 foe.push(['panf',23,9,{hold:99,hpx:.9}]);
 /* 內城：曹操軍 */
 add(2,'inf',[[28,6],[28,7],[28,8],[28,9],[28,10],[28,11],[31,6],[31,11]]);add(2,'arc',[[30,5],[30,12],[35,7],[35,10]]);add(2,'cav',[[27,3],[27,14],[34,4],[34,13]]);
 foe.push(['xhd',31,8,{hold:99,hpx:.85}]);
 const m=Array.from({length:18},(_,y)=>Array.from({length:38},(_,x)=>x<14?'g':'c')),set=(x,y,c)=>{m[y][x]=c};
 for(let x=0;x<14;x++)for(const y of[8,9])set(x,y,'p');for(const[x,y]of[[2,2],[3,2],[6,1],[5,15],[6,15],[2,14],[12,0],[11,17],[1,0],[0,0],[0,17],[1,17]])set(x,y,'t');for(const[x,y]of[[5,4],[6,4],[5,13]])set(x,y,'m');for(const[x,y]of[[4,11],[7,3]])set(x,y,'w');
 for(const[x,y]of[[9,7],[9,10]])set(x,y,'x');
 for(const X of[14,25])for(let y=0;y<18;y++)set(X,y,y==8||y==9?'X':'W');set(14,6,'L');set(14,11,'L');
 for(let x=14;x<38;x++){set(x,0,'W');set(x,17,'W')}for(let y=0;y<18;y++)set(37,y,'W');
 for(const[x,y]of[[20,5],[20,12],[22,8],[22,9]])set(x,y,'x');for(const[x,y]of[[16,2],[16,15],[27,8],[27,9]])set(x,y,x==16?'k':'c');
 const s=STAGES.m,choice0=s.pre.find(l=>!Array.isArray(l));delete s.story;
 Object.assign(s,{kind:'main',tag:'切磋',spar:1,sea:0,def:1,lv:[5,8],cap:9,max:22,door:SPAR.door,gate:[14,8,'會盟'],goal:'劉備走到城中央的帥旗，小兵打不完',field:'操練場',chest:[],
  desc:'十八路諸侯會盟，共討董卓。袁術嫌劉備官小兵少，不配入盟。曹操提議用木刀木劍切磋一場：攻得進這座操練用的城，就算數。城外還有一大群人等著補上，打倒多少補多少。',
  map:m.map(r=>r.join('')),foe,us:[[3,8],[3,9],[3,7],[3,10],[2,8],[2,9],[2,7],[2,10],[1,8],[1,9]],flag:[[31,8],[32,8],[31,9],[32,9]],
  pre:[...s.pre.filter(Array.isArray),['ys','慢著。一個縣令，帶著幾個弓手步卒，也配坐在這裡？'],['zf','你說什麼？！有種出來跟俺比劃比劃！'],['cao','公路息怒。與其爭嘴，不如比一場。那邊有座操練用的城，玄德若攻得進去，諸位自然心服。'],['yshao','兵器全部收起來，換木刀木劍。點到為止，不許傷人。'],['ys','好啊。我軍、韓馥軍、曹操軍，倒一隊就補一隊，要多少人有多少人。我看他走到哪裡！'],['lb','既然如此，備就獻醜了。'],['gy','兄長，人雖多，都是沒打過仗的新兵。一口氣砍進去就是。'],['jy','打倒幾隊，他們就補幾隊，這樣打不完的！別戀戰，護著主公直奔帥旗！']],
  post:[['','帥旗下，劉備把木劍插在地上。滿場鴉雀無聲，接著爆出一陣喝采。'],['cao','好！幾十隊人，攔不住你們兄弟三個。（此人，不可小看。）'],['ys','哼……不過是木刀木劍。'],['yshao','玄德，入座吧。從今天起，你就是盟軍的一路。'],['','切磋中倒下的人，拍拍身上的土都站了起來。'],choice0],
  win:{gold:800,iron:1,drop:[2]}});
 TIPS.m='小兵很多，但是一砍就倒。打倒一隊就能馬上再動，不過倒一隊就補一隊，永遠打不完。別戀戰，一路砍到帥旗。';
 BRF.m={lose:['劉備倒下'],how:['所有人都換成木刀木劍，武器的能力和特效暫時沒有。','小兵的兵力和攻擊都只有一半。打倒一隊，就能再走 4 格、再打一次，一回合最多連斬 5 次。小兵卡不住人。','全軍每打倒 10 隊，大家的 MP 都加 12。','兩道城門用普通攻擊打開。','小兵打不完：倒幾隊，下一回合城外的兩個角落就補幾隊，從背後追上來。武將打倒了不會回來。','只有一種贏法：劉備走到城中央的帥旗。殺出路就往前走，留一兩個人斷後。','補上來的小兵不給經驗，這一關也練不到裝備，在門口一直打沒有好處。','陣亡、受傷、用掉的物品，打完全部復原。'],got:['得到一件精品裝備']};}
/* 卸下武器；小兵攻擊減半 */
{const old=build;build=function(id,t){const s=old(id,t);if(!STAGES[id].spar)return s;for(const u of s.units)if(!u.side){u.eq={...u.eq};delete u.eq.w;refit(u);u.hp=u.max;u.inj=0;u.mp=0}s.ev.ko=0;
 /* 小兵的兵力照我軍最強的一擊來定：猛將一下就倒，一般人一兩下 */
 const S0=S,M0=MAP;S=s;MAP=s.map;const mine=s.units.filter(u=>!u.side);for(const c in SPAR.fell){const l=s.units.filter(u=>u.sol&&u.cls==c);if(!l.length)continue;const top=Math.max(...mine.map(u=>dmgOf(u,l[0]))),h=Math.round(top*SPAR.fell[c]*[1,1.15,1.3][s.diff||0]/5)*5;for(const u of l)u.max=u.hp=h}S=S0;MAP=M0;return s}}
{const old=foeMake;foeMake=function(st,lv,f){if(!st.spar)return old(st,lv,f);const q=old(st,lv,f);if(f[3].sol){q.sol=1}const h=q.hp/q.max;if(q.eq?.w){q.eq={...q.eq};delete q.eq.w;const m=q.max;sumEq(q);q.max=m;q.hp=Math.round(m*h)}return q}}
{const old=dmgOf;dmgOf=(a,d,...x)=>{const n=old(a,d,...x);return a.sol&&spOn()?Math.max(5,Math.floor(n*SPAR.atk)):n}}
/* 連斬：打倒一隊就再行動 */
const spDead=()=>S.units.filter(u=>u.side&&u.hp<=0).length+(S.ev.rvn||0);
/* 補人：倒下的小兵，換一批從城外兩個角落進場 */
const SPC=[[1,2],[1,15]];
async function spBack(){const l=S.units.filter(u=>u.sol&&u.hp<=0);if(!l.length)return;l.forEach((u,i)=>{const[x,y]=SPC[i%2];els.get(u.id)?.remove();els.delete(u.id);for(const k of['conf','mix','mad','seal','slow','psn','brn','bld','chn'])u[k]=0;u.bf={};u.inj=0;u.hp=u.max;u.hold=0;u.post=null;u.zone=null;u.rv=1;u.acted=false;u.x=u.y=-9;[u.x,u.y]=freeNear(x,y,u);u.sx=u.x;u.sy=u.y});S.ev.rvn=(S.ev.rvn||0)+l.length;say(`城外又補上 ${l.length} 隊人`);if(speed>=50)return;
 drawUnits();for(const u of l)pop(u,'補上','#ff9d8a');if(S.ev.rvs){await sleep(350);return}S.ev.rvs=1;focusOn(l[0].x,l[0].y);window.Snd?.fx('turn');await sleep(600);await talk(who('ys'),'袁術','倒了就換人上！我這裡別的沒有，人多得是！');await talk(who('jy'),'簡雍','打倒幾隊就補幾隊，這樣打到天黑也打不完！\n別管後面的人，護著主公往帥旗衝！')}
async function spKill(u){const n=spDead(),k=n-(S.ev.ko||0);S.ev.ko=n;if(k<=0||u.side||u.hp<=0||S.phase!='player')return false;
 if(Math.floor(n/SPAR.cheer)>Math.floor((n-k)/SPAR.cheer)){for(const m of live(0))if(m.mmp)m.mp=Math.min(m.mmp,m.mp+SPAR.mp);say(`全軍打倒 ${n} 隊，士氣大振，每人 MP 加 ${SPAR.mp}`);if(speed<50){window.Snd?.fx('ult');await cutin(u,`擊破 ${n-n%SPAR.cheer} 隊`);for(const m of live(0))pop(m,`+${SPAR.mp} MP`,'#9ecbff')}}
 if((u.chn||0)>=SPAR.chain)return false;u.chn=(u.chn||0)+1;S.ev.mx=Math.max(S.ev.mx||0,u.chn);return true}
async function spAgain(u){if(await check())return;if(u.hp<=0)return;pop(u,`連斬 ${u.chn}`,'#ffcf4a');say(`${u.name} 連斬 ${u.chn}，再行動一次`);u.dbl=0;land(u);u.at1=u.mv1=u.re=0;u.acted=false;u.sx=u.x;u.sy=u.y;reach=aim=from=spell=menu=null;tac=null;sel=u;look=u.id;mode='sel';reach=paths(u);busy=false;keep();return draw()}
{const a=after;after=async function(u,k){if(k=='at1'&&spOn()&&await spKill(u))return spAgain(u);return a(u,k)};const f=finish;finish=async function(u){if(spOn()&&await spKill(u))return spAgain(u);return f(u)}}
/* 節奏：出手快一點；離得遠的守軍不用想，直接跳過 */
{const old=battle;battle=async function(...z){if(!spOn()||speed>20)return old(...z);const s=speed;speed=s*1.8;try{return await old(...z)}finally{speed=s}}}
/* 代打：能打的人先破門、往帥旗走，路上打得到就打；弓兵和策士照平常 */
async function spMine(){const V=live(0).filter(u=>!u.acted&&!u.conf&&!u.mix&&!fragile(u)).sort((a,b)=>(a==hero())-(b==hero()));for(const u of V){if(u.hp<=0||S.phase=='over'||aHalt())return;let g=null;for(const X of[14,25]){const d=[8,9].map(y=>({x:X,y})).filter(c=>cell(c.x,c.y)=='X');if(d.length==2){g=d.sort((a,b)=>dist(u,a)-dist(u,b))[0];break}}
  const cs=cellsOf(u),h=g&&cs.filter(n=>can(u,g,n)).sort((a,b)=>a.c-b.c)[0];look=u.id;focusOn(u.x,u.y);if(h){await walk(u,h);await hitOb(u,g)}
  else{const F=field(u,g||{x:ST().flag[0][0],y:ST().flag[0][1]}),n=cs.sort((a,b)=>(F.get(key(a.x,a.y))??1e9)-(F.get(key(b.x,b.y))??1e9))[0];if(n)await walk(u,n);if(await check())return;const t=u.hp>0&&live(1).filter(e=>can(u,e)).sort((a,b)=>dmgOf(u,b)/b.hp-dmgOf(u,a)/a.hp)[0];if(t)await battle(u,t)}
  land(u);u.acted=true;if(await check())return}}
{const old=team;team=async function(side){if(!spOn())return old(side);if(!side){await spMine();return S.phase=='over'||aHalt()?undefined:old(side)}const us=live(0);let mv=0;for(const u of live(1)){const d=Math.min(...us.map(t=>dist(t,u)));
  /* 從後面追上來的：這回合打不到人，就不用一個一個演，直接往前跑 */
  if(u.rv&&!u.conf&&!u.mix&&!u.mad&&d>mvOf(u)+3){const t=us.reduce((a,b)=>dist(b,u)<dist(a,u)?b:a),F=field(u,t),n=cellsOf(u).sort((a,b)=>(F.get(key(a.x,a.y))??1e9)-(F.get(key(b.x,b.y))??1e9))[0];if(n&&(F.get(key(n.x,n.y))??1e9)<1e9){u.x=n.x;u.y=n.y;mv=1}u.acted=true;continue}
  if(u.rv)continue;if(d>(u.hp<u.max||S.turn>=u.hold?16:mvOf(u)+SPAR.see))u.acted=true}if(mv&&speed<50)drawUnits();
 const s=speed;if(s<20)speed=s*2.2;try{return await old(side)}finally{speed=s}}}
{const old=turnEv;turnEv=async function(){await old();if(spOn()&&S.phase!='over'){await spBack();S.ev.ko=spDead();for(const u of live(0))u.chn=0}}}
/* 破門、帥旗 */
{const old=check;check=async function(){if(spOn()&&S.phase!='over'&&S.phase!='story'){const h=hero();
  if(h.hp>0&&ST().flag.some(([x,y])=>h.x==x&&h.y==y)){await over(true,`劉備拔下帥旗，用了 ${S.turn} 回合，打倒 ${spDead()} 隊。`);return true}
  if(speed<50)for(const[x,k,w,n,t]of[[14,'g1','panf','潘鳳','外門破了？好！讓你們嘗嘗我這把大斧……木頭做的也一樣！'],[25,'g2','xhd','夏侯惇','能走到這裡，不簡單。來，跟我過幾招！']])if(!S.ev[k]&&(cell(x,8)!='X'||cell(x,9)!='X')){S.ev[k]=1;const q=get(w);if(q?.hp>0){focusOn(q.x,q.y);await talk(q,n,t)}}}
 return old()}}
{const old=drawGoal;drawGoal=function(){let s=old();if(!spOn())return s;for(const[x,y]of ST().flag)s+=`<path d="M${x*C+3} ${y*C+3}h42v42h-42z" fill="#fff3c4" fill-opacity=".35" stroke="#fff3c4" stroke-width="3"/>`;const[x,y]=ST().flag[0];return s+`<g transform="translate(${(x+1)*C} ${(y+1)*C})"><ellipse cy="4" rx="16" ry="5" fill="#0005"/><path d="M-2-58h4V4h-4z" fill="#5a3a1c"/><path d="M2-58q18-8 36 0-6 9 0 20-18-7-36 0z" fill="#c8281e" stroke="#f0c65a" stroke-width="2"/><text x="18" y="-42" text-anchor="middle" font-size="14" font-weight="700" fill="#ffe9b0">帥</text></g>`}}
/* 經驗少一點，不然幾十隊打完等級會衝太快 */
{const old=gain;gain=function(u,t,k){if(!spOn()||u.side||!t?.sol)return old(u,t,k);if(u.hp>0&&!t.rv)addExp(u,k?4:1)}}
/* 打完：陣亡、受傷、物品全部復原，小兵不掉東西 */
{const old=endStage;endStage=async function(win,why){if(win&&spOn()){for(const u of S.units){if(u.side)continue;const m=mate(u.id);if(m){u.max=m.max;u.hp=m.hp;u.inj=m.inj;u.mmp=m.mmp;u.kit=[...kitOf(m)]}}S.units=S.units.filter(u=>!u.side||!u.sol);S.beans=P.beans;S.food=null;S.loot=0;for(const q of S.sum){q.j+=q.k;q.k=0}}return old(win,why)}}
