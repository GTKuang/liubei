'use strict';
/* ===== 尋訪武將：劉備四處尋訪人才 =====
 1之10 山中神射（sk）：夏侯博帶人佔了山頭。他站在高臺上，每回合盯住一個沒有遮蔽的人，下一回合放重箭。
   躲進樹林、山地，或身旁有步兵舉盾就沒事；有人衝到他 SNP.near 格以內，他就不能這樣射。攻進山寨或打傷他，後路會殺出援軍
 1之11 山林救人（sj）：劉琰被野獸圍在破廟裡。一開始不能指揮，有人走到他身旁才算救到，之後可以指揮；
   救到他的時候狼王會堵住退路。護送他走回山道口，或是打光野獸，都算贏 */
const SNP={see:16,near:2,dmg:[.28,.32,.38],inf:.45,n:[1,1,2],low:.6},
 SJ={hit:[13,11,9],bite:.62,mp:30};
for(const[k,n,f,ab,c,ap]of [['xhb','夏侯博','博',[64,80,82,44,58],'arc',{inf:'A',cav:'B'}],['lyan','劉琰','琰',[52,32,58,68,92],'sch',{}]]){PEOPLE[k]={id:k,name:n,flag:f,cls:c,st:[0,0,0,0,0]};POWER[k]=ab;APT[k]=ap;SHU.push(k)}
Object.assign(CAST3,{
 xhb:{hat:'hood',eye:'fierce',beard:'stub',wp:'gong',wear:'arm',bg:['#5a6a3c','#94a468','hill'],c:mix(['','','','#3a2c1c','#c8a060','#6a4a2c','#46301c','#7a6a44','#54482c','#c8b080','#2a2018','#d09a70','#9c6c48','#1c120c','#4a3626'])},
 lyan:{hat:'guan',eye:'calm',beard:'three',wp:'fan',wear:'robe',bg:['#8a6a9a','#bca4cc','cloud'],c:mix(['','','','#5a3a6c','#f0dca8','#7c5a94','#56406c','#b49cc8','#8a72a0','#f0e4c0','#2c2434','#f4d0ac','#cc9a74'])}});
for(const k of['xhb','lyan']){FIG[k]=()=>fig3(CAST3[k]);BUST[k]=()=>castBust(CAST3[k])}
{const A={'xhb:inf':{...CAST3.xhb,wp:'dao'},'xhb:cav':{...CAST3.xhb,ride:1,wp:'spear',c:{...CAST3.xhb.c,horse:'#7a5638',shade:'#523722',mane:'#24160c'}},'lyan:ce':{...CAST3.lyan,wp:'feather'}};for(const k in A)FIG[k]=()=>fig3(A[k])}
Object.assign(arena.job,{xhb:'lbw',lyan:'sup'});

/* ===== 1之10 山中神射 ===== */
STAGES.sk={n:'山中神射',kind:'side',tag:'尋訪',at:'gz',need:['s2'],lv:[3,9],cap:7,max:22,snipe:'xhb',boss:'xhb',ban:['xhb'],field:'山寨',goal:'攻進山寨，打敗夏侯博',
 desc:'劉備四處尋訪人才，路過山腳下的村子。村民說山裡有一夥山賊，頭頭夏侯博箭法極準，從來沒有人能走到他面前。打贏他，他就會加入。',
 map:['MMMMMMMMMMMMMMMMMMMMMMMMMMMM','MMMttttMMMMttttMMMWWWWWWWWWM','MMttgttttttttgttMMWgtgggtgWM','MttgggttMMttggttttFpptgggtWM','MtggMMMMMMMMttgggtFppccctgWM','MtgMMMMMMMMMMMtggMWgtcLcggWM','MtgMMMmmmMMMMMMMMMWggcccgtWM','MtggMmtgggmmMMMMMMWktppggGWM','MttgggtgggggmmMMMMWWWFFWWWWM','MgtgggggttgggggmmmMmgppgmmMM','MggggggmttggggttggggppggtgMM','MggppppppppggggttggpppgggtgM','MpppggggggppppppppppggggtggM','MppggtgggggggtggggggggttgggM','MggggttgggggttgggmmgggtggmMM','MMMMMMMMMMMMMMMMMMMMMMMMMMMM'],
 us:[[3,11],[2,12],[3,12],[1,12],[2,13],[1,13],[2,11]],
 foe:[['xhb',22,5,{dl:1,post:'stay',hold:99,hpx:1.7}],['lgong',14,11,{hold:2}],['wulu',17,12,{hold:2}],['dahong',15,10,{hold:2}],['pinghan',21,9,{hold:4}],['qnj',20,10,{hold:4,opt:6}],['baique',13,2,{hold:3}],['yangf',16,3,{hold:3}]],
 pre:[['','劉備帶著眾人四處尋訪人才，路過山腳下一座村子。'],['','村民：「將軍們千萬別往山裡走。山上有一夥山賊，過路的人都要留下買路錢。」'],['zf','山賊？俺正好手癢！'],['','村民：「他們的頭頭叫夏侯博，一百多步外也能射中人的帽子，官兵上去過三次，沒有一次走到寨門。」'],['lb','有這樣的本事，卻只能當山賊，可惜了。我們上去會會他。'],['xhb','又有人來送死？站在路中間的，一個都別想過來！']],
 post:[['xhb','……箭射完了，人也倒了。我輸了。要殺就殺我一個，放了我的弟兄。'],['lb','你手下的人，寧可受傷也不肯丟下你。能讓人這樣跟著，不會是壞人。'],['xhb','我們都是活不下去，才上山的。'],['lb','那就別留在山上了。跟我走，用你的箭，去保護山下那些村子。'],['xhb','……從來沒有人這樣跟我說話。夏侯博這條命，以後就是主公的！']],
 win:{gold:600,iron:1,drop:[1],joins:['xhb']}};
if(STAGES.sk.map.some(r=>r.length!=28))throw Error('山寨圖寬度');
TIPS.sk='大路好走，可是整條路都在他眼前。北邊的林道難走，樹多又有人埋伏。走到哪裡停下來，比走得快更重要。';
const SKBACK=[['zbq',1,10],['ldm',1,13],['zzb',4,13],['yuanc',2,9],['fuyun',3,14]];
const skU=()=>{const u=S&&ST()?.snipe&&get(ST().snipe);return u&&u.hp>0?u:null};
/* 被他看得到：在射程內，而且沒有站在樹林、山地這些有遮蔽的地方 */
const skOpen=(u,t)=>t.hp>0&&dist(u,t)<=SNP.see&&!cover(t.x,t.y);
const skBusy=u=>u.conf||u.mix||u.seal&&0||live(0).some(t=>dist(t,u)<=SNP.near);
const skShield=t=>t.cls=='inf'?t:live(0).filter(g=>g!=t&&g.cls=='inf'&&!g.conf&&!g.mix&&dist(g,t)==1).sort((a,b)=>b.hp/b.max-a.hp/a.max)[0];
async function skFire(u){const l=(S.ska||[]).map(get).filter(t=>t&&t.hp>0);S.ska=null;if(!l.length)return false;if(skBusy(u)){say(`${u.name} 來不及拉弓`);if(speed<50){pop(u,'來不及拉弓','#8dffae');drawHL()}return false}
 u.acted=true;for(const t of l){if(t.hp<=0)continue;look=u.id;if(speed<50){focusOn(t.x,t.y);drawHL();window.Snd?.fx('crit');const a=[u.x*C+24,u.y*C+20],b=[t.x*C+24,t.y*C+24],g=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;fxG('<path d="M-26 0H16" stroke="#3a2412" stroke-width="4"/><path d="M28 0L12-7v14z" fill="#e6edf0" stroke="#3a2412" stroke-width="1.500"/><path d="M-26 0l-9-6M-26 0l-9 6M-20 0l-9-6M-20 0l-9 6" stroke="#c8352a" stroke-width="3"/>',420,[{transform:`translate(${a[0]}px,${a[1]}px) rotate(${g}deg)`},{transform:`translate(${b[0]}px,${b[1]}px) rotate(${g}deg)`}]);await sleep(430)}
  if(!skOpen(u,t)){say(`${u.name} 的箭射在${cover(t.x,t.y)?at(t.x,t.y).n+'裡':'地上'}，${t.name} 沒事`);if(speed<50)pop(t,'躲過了','#8dffae')}
  else{const g=skShield(t),d=SNP.dmg[S.diff||0];if(g){if(g!=t&&speed<50)pop(g,'舉盾','#9ecbff');rwHit(g,d*SNP.inf,g==t?'重箭射在盾牌上':`重箭射在盾牌上，護住了${t.name}`,'#ffd0a0')}else rwHit(t,d,'重箭射中')}
  if(speed<50)drawUnits();await sleep(450);if(await check())return true}return false}
function skPlan(u){S.ska=null;if(skBusy(u))return;const l=live(0).filter(t=>skOpen(u,t)).sort((a,b)=>(!!skShield(a)-!!skShield(b))||dist(u,a)-dist(u,b)||a.hp/a.max-b.hp/b.max).slice(0,SNP.n[S.diff||0]+(S.ev.skW?1:0));if(!l.length)return;S.ska=l.map(t=>t.id);say(`${u.name} 在高臺上瞄準 ${l.map(t=>t.name).join('、')}`);return l}
async function skTell(l){if(!l||speed>=50)return;drawHL();focusOn(l[0].x,l[0].y);window.Snd?.fx('duel');for(const t of l)pop(t,'被瞄準','#ff6a5a');await sleep(600);if(S.ev.skT)return;S.ev.skT=1;await talk(who('jy'),'簡雍',`他瞄準${l[0].name}了！下一箭會很重！\n快躲進樹林或山裡，或是讓步兵站到旁邊舉盾！`)}
/* 攻進寨門，或是他受了傷：響箭一響，後路殺出援軍 */
const skIn=t=>t.x>=18&&t.x<=26&&t.y<=8;
async function skWhistle(){const u=skU();if(!u||S.ev.skW||!(live(0).some(skIn)||men(u)<=SNP.low))return;S.ev.skW=1;bdf=S.diff||0;const l=[];for(const[k,x,y]of SKBACK.slice(0,3+bdf)){if(get(k))continue;const e=foeMake(ST(),S.lv,[k,x,y,{hold:0}]);[e.x,e.y]=freeNear(x,y,e);e.sx=e.x;e.sy=e.y;S.units.push(e);l.push(e)}
 say('一支響箭衝上天，山腳下殺出另一批山賊');if(speed>=50)return;sel=reach=aim=null;drawUnits();focusOn(u.x,u.y);window.Snd?.fx('ult');pop(u,'響箭','#ffcf4a');await sleep(700);await talk(u,'夏侯博','走到這裡的，你們是第一批。\n弟兄們，關門打狗！');if(l[0]){focusOn(l[0].x,l[0].y);for(const e of l)pop(e,'伏兵','#ff9d8a');await sleep(900)}await talk(who('jy'),'簡雍','後面也有人！他們早就埋伏在山腳下！\n後排的人小心背後！')}
{const old=team;team=async function(side){const u=side==1&&skU();if(!u)return old(side);if(!u.acted&&!u.conf&&await skFire(u))return;await old(side);if(!S||S.phase=='over'||!skU())return;await skTell(skPlan(u))}}
{const a=after;after=async function(u,k){if(k=='at1'&&S&&S.phase!='over')await skWhistle();return a(u,k)};const f=finish;finish=async function(u){if(S&&S.phase!='over')await skWhistle();return f(u)}}
{const old=drawHL;drawHL=function(){old();if(!S?.ska||!skU())return;const u=skU();$('hl').insertAdjacentHTML('beforeend',S.ska.map(get).filter(t=>t&&t.hp>0).map(t=>{const ok=!skOpen(u,t)||skBusy(u),g=!ok&&skShield(t),c=ok?'#5fd08a':g?'#5fb0ff':'#ff3a2a';return `<g transform="translate(${t.x*C+24} ${t.y*C+24})" fill="none" stroke="${c}" stroke-width="3"><path d="M${(u.x-t.x)*C} ${(u.y-t.y)*C}L0 0" stroke-width="2" stroke-dasharray="7 7" opacity=".55"/><circle r="21"/><path d="M0-27v12M0 27v-12M-27 0h12M27 0h-12"/></g>`}).join(''))}}
BRF.sk={how:['夏侯博站在高臺上，每回合瞄準一個沒有遮蔽的人，下一回合放重箭。','準星變綠就安全：躲進樹林、山地，或是離開他的射程。準星變藍，代表身旁的步兵會舉盾，傷害少一半多。','有人衝到他 2 格以內，他就不能這樣射。讓他混亂也可以。',[()=>!S.ev.skW&&known(),'攻進山寨，或是把他打傷，他會射響箭，山腳下殺出援軍。後排別落單。'],[()=>S.ev.skW,'山腳下殺出援軍，後排別落單。他現在一次多瞄準一個人。']],got:['夏侯博（弓兵）加入隊伍']};

/* ===== 1之11 山林救人 ===== */
const SJM=(()=>{const w=28,h=16,m=Array.from({length:h},()=>Array(w).fill('t')),y0=x=>x<6?9:x<12?8:7,set=(x,y,c)=>{if(m[y]?.[x])m[y][x]=c},R=(x,y)=>(x*37+y*91+x*y*13)%100;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const r=R(x,y);set(x,y,r<52?'t':r<92?'g':'m')}
 for(let x=0;x<w;x++)for(let y=0;y<h;y++){const a=y0(x);if(y>=a-1&&y<=a+2&&R(x,y)%7)set(x,y,'g')}
 for(let x=0;x<24;x++){const a=Math.min(y0(x),y0(Math.max(0,x-1))),b=Math.max(y0(x),y0(Math.max(0,x-1)))+1;for(let y=a;y<=b;y++)set(x,y,'p')}
 for(let y=0;y<h;y++)for(const x of[11,12])set(x,y,y==7||y==8||y==9?'B':y==3||y==13?'a':'r');
 for(let y=4;y<=11;y++)for(let x=19;x<=25;x++)if(Math.abs(x-23)+Math.abs(y-7)<=3&&m[y][x]!='p')set(x,y,'g');
 for(let x=0;x<w;x++){set(x,0,'M');set(x,h-1,'M')}for(let y=0;y<h;y++){set(w-1,y,'M');if(y<9||y>10)set(0,y,'M')}
 set(23,7,'D');set(24,7,'M');set(24,6,'M');set(24,8,'M');return m.map(r=>r.join(''))})();
const SJAT=[23,7], sjB=(k,x,y,o={})=>[k,x,y,{eq:{},es:{atk:0,mat:0,def:0,mdf:0,ab:[0,0,0,0,0],e:{...BST[PEOPLE[k].cls].e}},hold:0,hpx:.62,dl:0,...o}];
STAGES.sj={n:'山林救人',kind:'side',tag:'尋訪',at:'py',need:['s2'],lv:[3,9],cap:6,max:18,sjk:1,vip:{id:'lyan'},ban:['lyan'],field:'山林',goal:'趕到破廟救出劉琰，再護送他回山道口，或是打光野獸',
 desc:'劉備聽說魯國名士劉琰正在附近遊歷，特地去拜訪。走進山林，遠遠聽見狼嚎，一個讀書人被野獸圍在破廟裡。救出他，他就會加入。',
 map:SJM,us:[[4,9],[4,10],[3,9],[3,10],[2,9],[2,10]],allies:[['lyan',...SJAT]],
 foe:[sjB('wolf1',20,5),sjB('wolf2',20,10),sjB('wolf3',22,11),sjB('wolf4',22,3),sjB('wolf5',18,7),sjB('boar1',17,9),sjB('wolf6',15,6,{free:1,hold:2}),sjB('wolf7',15,10,{free:1,hold:2}),sjB('wolf8',9,5,{free:1,hold:2})],
 waves:[{t:3,say:['wolf1','（林子深處，又傳來一陣狼嚎。）'],foe:[sjB('wolf9',21,1),sjB('wolf10',21,14),sjB('wolf11',25,13)]},{t:5,foe:[sjB('wolf12',25,2),sjB('wolf13',19,14),sjB('boar2',18,1)]}],
 pre:[['','劉備聽說魯國名士劉琰正在附近遊歷，便帶人前去拜訪。'],['gy','兄長，你聽。是狼，而且不只一隻。'],['lyan','走、走開！別過來！……有沒有人在？救命啊！'],['lb','前面破廟裡有人！快！騎兵先走，其他人跟上！'],['jy','那廟只剩半面牆，撐不了多久。跑得快的先到，可是別一個人衝進狼群裡！']],
 post:[['lyan','琰讀了半輩子的書，今天才知道，書擋不住狼。'],['zf','哈哈哈！先生說話真有意思！'],['lb','先生受驚了。備正在四處尋訪賢才，不知道先生願不願意同行？'],['lyan','素不相識，玄德公卻肯拚命來救。這樣的主公，琰還要去哪裡找？'],['lyan','往後各位受了傷，就交給琰吧。']],
 win:{gold:500,iron:1,drop:[1],recruit:'lyan'}};
TIPS.sj='破廟離得很遠，他撐不了太久。誰先到、誰在後面接應，出發前先想好。';
BRF.sj={lose:['劉琰倒下'],how:['劉琰躲在破廟裡，三面都會被咬。野獸數量多，可是單獨一隻不難打。','有人走到他身旁，才算救到他，之後就能指揮他。','步兵站在他身旁會替他擋咬，叫陣也能把野獸引開。治療和傷藥對他有用。',[()=>S.ev.sj,'現在可以選：護送他回左邊的山道口，或是留下來打光所有野獸。'],[()=>S.ev.sj,'狼王帶著狼群堵在回去的路上。']],got:['劉琰（策士）加入隊伍','打倒越多野獸，拿到越多獸皮']};
const sjOn=()=>!!(S&&ST()?.sjk), lyU=()=>get('lyan');
{const old=dmgOf;dmgOf=(a,d,...x)=>{const n=old(a,d,...x);return sjOn()&&a.side&&beast(a)?Math.max(3,Math.floor(n*SJ.bite)):n}}
{const old=foesOf;foesOf=function(id,n,...z){return STAGES[id]?.sjk?STAGES[id].foe:old(id,n,...z)}}
{const old=wavePlus;wavePlus=w=>{if(!sjOn())return old(w);const k=['wolf14','wolf15','boar3','boar4'].filter(k=>!get(k)).slice(0,bdf);return [...w.foe,...k.map((k,i)=>sjB(k,24-i*4,w.t==3?2:13))]}}
{const old=build;build=function(id,t){const s=old(id,t);if(!STAGES[id].sjk)return s;const u=s.units.find(u=>u.id=='lyan');if(!u)return s;Object.assign(u,{sheep:1,acted:true,mv1:1,at1:1});
 const S0=S,M0=MAP;S=s;MAP=s.map;const w=s.units.find(e=>e.id=='wolf1');u.max=u.hp=Math.round(dmgOf(w,u)*SJ.hit[s.diff||0]/5)*5;S=S0;MAP=M0;return s}}
/* 走到他身旁：救到了，狼王從後面堵上來 */
async function sjSave(a){const u=sjOn()&&!S.ev.sj&&S.phase=='player'&&lyU();if(!u||u.hp<=0||!a||a.side||a==u||a.hp<=0||dist(a,u)!=1)return;S.ev.sj=S.turn;busy=true;delete u.sheep;u.acted=false;u.mv1=u.at1=0;u.sx=u.x;u.sy=u.y;u.mp=Math.min(u.mmp,Math.max(u.mp,SJ.mp));u.kit=['bean'];bdf=S.diff||0;
 const l=[];for(const[k,x,y,o]of[sjB('wolf0',13,7,{dl:2,hpx:1.7}),sjB('wolf16',13,4),sjB('wolf17',13,10),sjB('wolf18',10,11),...bdf?[sjB('wolf19',10,5)]:[]]){if(get(k))continue;const e=foeMake(ST(),S.lv,[k,x,y,{...o,free:k=='wolf0'?0:1}]);[e.x,e.y]=freeNear(x,y,e);e.sx=e.x;e.sy=e.y;S.units.push(e);l.push(e)}
 say(`${a.name} 趕到破廟，救到劉琰，可以指揮他了`);if(speed>=50){busy=false;return}sel=reach=aim=null;drawUnits();focusOn(u.x,u.y);pop(u,'得救了！','#8df0ae');await sleep(700);await talk(u,'劉琰',`是${a.id=='lb'?'玄德公':a.name+'將軍'}嗎？琰還以為今天要死在這裡了！\n我懂一點醫術，讓我幫忙！`);
 focusOn(l[0].x,l[0].y);window.Snd?.fx('ult');for(const e of l)pop(e,e.id=='wolf0'?'狼王':'狼','#ff9d8a');await sleep(900);await talk(who('jy'),'簡雍','狼王來了，正好堵在回去的路上！\n要嘛護著先生殺回山道口，要嘛守在這裡，把牠們全打跑！')}
{const a=after;after=async function(u,k){if(k=='at1')await sjSave(u);return a(u,k)};const f=finish;finish=async function(u){await sjSave(u);return f(u)}}
{const old=check;check=async function(){if(sjOn()&&S.phase!='over'&&S.phase!='story'&&hero().hp>0){const u=lyU();if(u&&u.hp<=0){await over(false,'劉琰倒在狼群裡，沒能救出來。');return true}if(S.ev.sj&&u&&u.x==0){await over(true,`劉琰平安走出山林，用了 ${S.turn} 回合。`);return true}}return old()}}
{const old=drawGoal;drawGoal=function(){let s=old();if(!sjOn())return s;if(S.ev.sj)for(const y of[9,10])s+=`<g transform="translate(0 ${y*C})"><path d="M3 3h42v42H3z" fill="#fff3c4" opacity=".3"/><path d="M3 3h42v42H3z" fill="none" stroke="#fff3c4" stroke-width="4"/><path d="M36 24H14m9-9l-9 9 9 9" stroke="#8b2a22" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;else s+=`<g transform="translate(${SJAT[0]*C} ${SJAT[1]*C})"><path d="M2 2h44v44H2z" fill="none" stroke="#8df0ae" stroke-width="4" stroke-dasharray="9 5"/></g>`;return s}}
{const old=raidWin;raidWin=function(st,got,L){const r=old(st,got,L);if(!st.sjk)return r;const n=k=>S.units.filter(u=>u.cls==k&&u.side&&u.hp<=0).length,a=Math.ceil(n('wolf')/2),b=n('boar');P.mats??={};if(a){P.mats.lang=(P.mats.lang||0)+a;got.push(`${MATS.lang} ${a} 張`)}if(b){P.mats.zhu=(P.mats.zhu||0)+b;got.push(`${MATS.zhu} ${b} 張`)}return r}}
/* 要保護的人，兵力上限是另外調過的；升級會把上限重算，突然少一大截，所以戰鬥中不升級（甘夫人也一樣） */
{const old=addExp;addExp=function(u,e){if(S&&u.guest&&ST()?.vip?.id==u.id)return;return old(u,e)}}
