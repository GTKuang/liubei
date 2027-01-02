'use strict';
/* ===== 教學關卡：給第一次玩戰棋的人，放在第一關之前，可以跳過 =====
 一課一個小場面。前五課只能點發光的地方（tu.cells 格子、tu.sel 按鈕），最後一課自己打。
 用的是另外準備的隊伍：TestReal 佔住時不存檔、不上天下榜；打完換回原本的進度 */
const TUF=[['tu_0','孫輕','輕','cav'],['tu_1','王當','當','inf'],['tu_2','杜長','長','arc'],['tu_3','劉郡','郡','cav'],['tu_4','卜己','己','inf']];
for(const[id,name,flag,cls]of TUF){PEOPLE[id]={id,name,flag,cls,st:[0,0,0,0,0]};POWER[id]={cav:[60,62,50,30,40],inf:[64,60,48,28,40],arc:[54,58,56,34,42]}[cls];HUANG.push(id)}
/* 不列舉：關卡清單、成就都不會算到它 */
Object.defineProperty(STAGES,'tut',{value:{n:'教學',kind:'main',at:'zhuo',lv:[1,3],max:30,goal:'打倒所有賊兵',us:[[1,2],[2,1],[2,4],[0,3],[1,4]],foe:[['tu_0',6,1]],need:['-'],pre:[],post:[],cap:5,
 map:['MtggggtM','tgppppgt','gpppppgt','pppppppg','gpppptgg','tggpgttg','MtggggtM']}});
let tu=null,tuN=0;const tuOn=()=>!!tu&&S?.stage=='tut', tuWait=ms=>new Promise(r=>setTimeout(r,ms));
const TUL=['移動和攻擊','傷兵和治療','戰法：衝鋒','步兵護衛','火計和地形','實戰'];

/* ----- 說明框、發光的格子和按鈕 ----- */
{const d=document.createElement('section');d.id='tut';d.hidden=true;d.setAttribute('aria-live','polite');d.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"></svg><div><div class="tuh"><b id="tuh"></b><button id="tusk" class="quiet">跳過教學</button></div><p id="tup"></p><button id="tugo" class="main" hidden>繼續</button></div>';$('pan').before(d);
 d.addEventListener('animationend',()=>d.classList.remove('no'))}
const tuNo=()=>{const d=$('tut');d.classList.remove('no');void d.offsetWidth;d.classList.add('no')};
function tuPaint(){if(!tu)return;let g=$('tug');const b=$('board');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='tug';g.setAttribute('pointer-events','none')}if(g!==b.lastElementChild)b.append(g);
 const on=!tu.free&&!busy,k=on?tu.cells.join(';'):'';if(g.dataset.k!==k){g.dataset.k=k;g.innerHTML=on?tu.cells.map(([x,y])=>`<g transform="translate(${x*C} ${y*C})"><rect class="tur" x="2" y="2" width="44" height="44" rx="6"/><path class="tua" d="M24 ${y?-2:60}l-11 ${y?-15:15}h7v${y?-12:12}h8v${y?12:-12}h7z"/></g>`).join(''):''}
 for(const q of $('act').querySelectorAll('button')){const h=on&&!!tu.sel&&q.matches(tu.sel);if(h&&!q.classList.contains('tuhot'))q.scrollIntoView({block:'nearest',behavior:'smooth'});q.classList.toggle('tuhot',h)}
 $('tusk').disabled=busy&&S?.phase!='over'}
/* 換一段話；btn 有字就出現按鈕 */
function tuSay(t,btn){$('tuh').textContent=`教學 ${tu.n+1} / ${TUL.length}　${TUL[tu.n]}`;$('tup').innerHTML=t;const b=$('tugo');b.hidden=!btn;document.body.classList.toggle('tun',!!btn);if(btn)b.textContent=btn;fitZoom()}
/* 等玩家做到：cells 可點的格子、sel 可按的按鈕、ok 做到了沒有 */
async function tuStep(t,o,ok){const me=tu;tuSay(t);Object.assign(tu,{cells:o.cells||[],sel:o.sel||'',free:false,ok});tuPaint();while(!(ok()&&(o.any||!busy))){await tuWait(50);if(tu!==me)throw 'tut';tuPaint()}tu.cells=[];tu.sel='';tu.ok=null;tuPaint()}
async function tuNext(t,btn='繼續'){const me=tu;tuSay(t,btn);Object.assign(tu,{cells:[],sel:'',free:false,go:0});while(!me.go){await tuWait(50);if(tu!==me)throw 'tut';tuPaint()}me.go=0;$('tugo').hidden=true;document.body.classList.remove('tun')}
$('tugo').onclick=()=>{if(tu)tu.go=1};

/* ----- 只能點發光的地方 ----- */
const tuGate=()=>tuOn()&&!tu.free;
{const old=tap;tap=async function(x,y){if(tuGate()&&tu.ok?.())return;/* 已經做到了，多點的一下不算 */if(tuGate()&&!(tu.cells.some(c=>c[0]==x&&c[1]==y)))return busy?undefined:tuNo();return old(x,y)}}
{const old=back;back=function(){if(tuGate())return;return old()}}
{const old=endTurn;endTurn=async function(){if(tuGate())return;return old()}}
addEventListener('click',e=>{if(!tuGate()||!e.target.closest)return;const b=e.target.closest('button');if(!b||!b.closest('#act,.tools')||b.closest('.mnw')||b.closest('#act')&&tu.sel&&b.matches(tu.sel))return;e.stopPropagation();e.preventDefault();if(!busy)tuNo()},true);
/* 教學不分勝負，也不記戰況 */
{const old=check;check=async function(){if(!tuOn())return old();if(S.phase=='over')return true;if(!tu.free)return false;const r=!live(1).length?'win':hero().hp<=0?'lose':'';if(r){tu.res=r;S.phase='over';return true}return false}}
{const old=over;over=async function(w,...z){if(!tuOn())return old(w,...z);tu.res=w?'win':'lose';S.phase='over'}}
{const old=rSave;rSave=function(){if(tuOn()){rTimer=0;return}return old()}}
{const old=testBack;testBack=function(){if(tu)return tuEnd(1);return old()}}

/* ----- 場面 ----- */
function tuSet(us,foes){els.forEach(e=>e.remove());els.clear();S.units=S.units.filter(u=>!u.side);S.fire=[];S.ash=[];S.phase='player';S.un=0;unCur=unPrev=null;
 for(const u of S.units){const p=us[u.id];if(!p){u.x=u.y=-9;u.hp=0;u.inj=0;continue}Object.assign(u,{x:p[0],y:p[1],sx:p[0],sy:p[1],hp:u.max,inj:0,mp:Math.min(u.mmp,24),acted:false,mv1:0,at1:0,re:0,gd:0,mad:0,shout:0,conf:0,bf:{},exp:-999});u.es.e={...u.es.e,nopar:1}}
 for(const[id,x,y,hx=1]of foes){const u=make(id,2,1,{x,y,sx:x,sy:y,boss:0});u.hp=u.max=Math.round(u.max*hx/5)*5;u.es.e={...u.es.e,nopar:1};S.units.push(u)}
 sel=reach=aim=from=spell=null;tac=itm=null;menu=null;mode='idle';busy=false;look='lb';drawOb();draw();scrollTo(0,0)}
/* 讓某人這一下剛好打得倒 */
const tuWeak=(a,e,m=.85)=>{e.hp=e.max=Math.max(5,Math.floor(dmgOf(a,e)*m/5)*5)};
const tuAt=(id,x,y)=>{const u=get(id);return u.x==x&&u.y==y};
async function tuWalk(e,x,y){const n=paths(e).get(key(x,y));if(n)await walk(e,n);else{e.x=x;e.y=y;drawUnits()}land(e)}
async function tuFoe(f){const me=tu;tu.cells=[];tu.sel='';busy=true;sel=reach=aim=null;mode='idle';S.phase='enemy';draw();tuPaint();await tuWait(500);await f();if(tu!==me)throw 'tut';S.phase='player';for(const u of live(0)){u.acted=false;u.mv1=u.at1=u.gd=0}busy=false;draw()}
const tuPick=(id,t)=>{const u=get(id);return tuStep(t||`點一下<b>${u.name}</b>。`,{cells:[[u.x,u.y]]},()=>sel==u)};

const TUS=[
async()=>{tuSet({lb:[1,2],gy:[1,3],zf:[1,4],jy:[0,3]},[['tu_0',6,3],['tu_1',6,1]]);const a=get('gy'),e=get('tu_0');tuWeak(a,e);draw();
 await tuNext('玄德公，村外來了一夥賊兵，正好練練手。<b>藍旗是我軍，紅旗是敵軍。</b>照我說的點發光的地方就好。','開始');
 await tuPick('gy');
 await tuStep('<b>藍色的格子</b>是他走得到的地方。走到發光的那一格，靠近敵人。',{cells:[[5,3]]},()=>mode=='act'&&tuAt('gy',5,3));
 await tuStep('走到了。按下面的<b>「攻擊」</b>。',{sel:'[data-a=m-atk]',cells:[[6,3]]},()=>menu=='atk'||aim);
 await tuStep(`選要打的人：<b>${e.name}</b>。`,{sel:'[data-a=t]',cells:[[6,3]]},()=>aim);
 await tuStep('出手前會先告訴你<b>預計打掉多少兵、會不會被反擊</b>。看過再決定，這裡按「確認攻擊」。',{sel:'[data-a=go]',cells:[[6,3]]},()=>e.hp<=0);
 await tuNext('漂亮！每個人一回合可以<b>移動一次、行動一次</b>，誰先誰後都行。先打完再退開，也可以。')},
async()=>{tuSet({lb:[1,1],gy:[1,5],zf:[3,3],jy:[0,3]},[['tu_1',6,2],['tu_3',6,4]]);const z=get('zf'),j=get('jy');
 await tuNext('我軍都動過以後，就輪到敵軍。看，他們盯上翼德了！','看敵軍行動');
 await tuFoe(async()=>{for(const[id,x,y]of[['tu_1',4,2],['tu_3',4,3]]){const e=get(id);look=id;await tuWalk(e,x,y);z.hp=Math.max(z.hp,Math.round(z.max*.5));await battle(e,z);e.hp=Math.max(e.hp,20);await tuWait(350)}
  const lost=Math.round(z.max*.45);z.hp=Math.min(z.hp,z.max-lost);z.inj=Math.max(z.inj,Math.round(z.max*.35));if(z.hp+z.inj>z.max)z.inj=z.max-z.hp;look='zf';drawUnits()});
 await tuNext('翼德挨打，兵變少了。<b>血條就是兵力，兵越少，攻擊越弱。</b><br>橘色是<b>傷兵</b>，救得回來；暗掉的是陣亡，打完仗要花錢徵兵。');
 await tuPick('jy','我會治療。點一下<b>簡雍</b>，就是我。');
 if(dist(j,z)>healR(j))await tuStep('離太遠補不到，先走近一點，停在翼德後面。',{cells:[[1,3]]},()=>mode=='act'&&tuAt('jy',1,3));
 await tuStep('法術都在<b>「戰術」</b>裡。',{sel:'[data-a=m-tac]'},()=>menu=='tac');
 await tuStep('選<b>「治療一」</b>。右邊寫的是要用掉的 MP。',{sel:'[data-k=sup1]'},()=>spell=='sup1');
 await tuStep('要治療誰？點<b>張飛</b>。',{cells:[[3,3]]},()=>aim==z);
 await tuStep('確認施放。',{sel:'[data-a=go]',cells:[[3,3]]},()=>j.at1||j.acted);
 if(!j.acted)await tuStep('傷兵歸隊了！我還可以移動，不過站這裡就好。按<b>「待命」</b>，結束這個人的行動。',{sel:'[data-a=wait]'},()=>j.acted);
 await tuNext('<b>MP 每一場都從 0 開始</b>，每回合慢慢回，所以開場不能馬上放法術。教學先幫你補好了。')},
async()=>{tuSet({lb:[1,1],gy:[1,5],zf:[1,3],jy:[0,2]},[['tu_0',3,3],['tu_1',4,3],['tu_3',5,3]]);const z=get('zf'),l=live(1);l.forEach(e=>tuWeak(z,e,CHG.mul*.9));draw();
 await tuNext('每個兵種都有自己的<b>戰法</b>。騎兵會<b>衝鋒</b>：直直衝過去，路上的敵人全部打到。你看，他們排成一排了！');
 await tuPick('zf');
 await tuStep('不用移動，直接按<b>「戰術」</b>。',{sel:'[data-a=m-tac]'},()=>menu=='tac');
 await tuStep('選<b>「衝鋒」</b>。',{sel:'[data-a=chg]'},()=>tac=='chg');
 await tuStep('要往哪邊衝？點前面的敵人。',{cells:[[3,3]]},()=>tac=='chg'&&aim);
 await tuStep('三個都衝得到。確認衝鋒！',{sel:'[data-a=tgo]',cells:aim?[[aim.x,aim.y]]:[]},()=>z.acted||z.at1);
 await tuNext('一次衝垮一排！<b>起跑越遠，威力越大</b>，樹林和山會擋路。<br>弓兵的戰法是火箭，步兵是叫陣。更多戰法在城裡的商店學。')},
async()=>{tuSet({lb:[0,1],gy:[0,5],zf:[1,5],jy:[1,3],zjg:[1,4]},[['tu_0',6,2],['tu_2',6,3]]);const g=get('zjg'),j=get('jy'),e=get('tu_0'),a=get('tu_2');
 await tuNext('鄒靖帶<b>步兵</b>來了！敵人最愛繞過前排，去打我這種不耐打的。步兵就是用來保護後排的。');
 await tuPick('zjg');
 await tuStep('讓他站到簡雍前面。',{cells:[[2,3]]},()=>mode=='act'&&tuAt('zjg',2,3));
 await tuStep('按<b>「待命」</b>，守在這裡。',{sel:'[data-a=wait]'},()=>g.acted);
 await tuNext('步兵有兩個本事，看敵軍怎麼打就知道。','看敵軍行動');
 await tuFoe(async()=>{look=e.id;await tuWalk(e,2,2);pop(e,'被卡住！','#ffe27a');window.Snd?.fx('tick');await tuWait(1100)});
 await tuNext('第一個本事是<b>卡位</b>：敵人一走到步兵的<b>前後左右</b>，就得停下來。他本來想衝去打我，走到這裡就過不來了。');
 await tuFoe(async()=>{look=a.id;await tuWalk(a,3,3);g.gd=0;await battle(a,j);await tuWait(500)});
 await tuNext('第二個是<b>擋刀</b>：弓箭明明射向我，鄒靖替我挨了，還打了回去。站在步兵前後左右的友軍，每回合會被保護一次。<br><b>法術和戰法擋不住，要小心。</b>')},
async()=>{tuSet({lb:[1,1],gy:[1,5],zf:[0,4],jy:[3,4],zjg:[1,3]},[['tu_1',5,4],['tu_4',5,5]]);const j=get('jy'),e=get('tu_1');S.wind={d:0,s:1};draw();
 await tuNext('那兩個躲進了<b>樹林</b>。樹林裡不好打，可是最怕火！');
 await tuPick('jy');
 await tuStep('按<b>「戰術」</b>。',{sel:'[data-a=m-tac]'},()=>menu=='tac');
 await tuStep('選<b>「火計一」</b>。',{sel:'[data-k=fire1]'},()=>spell=='fire1');
 await tuStep('點樹林裡的敵人。',{cells:[[5,4]]},()=>aim&&aim.x==5&&aim.y==4);
 await tuStep('這裡會寫<b>起火率和風向</b>。確認施放！',{sel:'[data-a=go]',cells:[[5,4]]},()=>j.at1||j.acted);
 for(const[x,y]of[[5,4],[5,5]])if(!burning(x,y))ignite(x,y);drawUnits();
 await tuNext('燒起來了！站在火裡，每回合都會損失兵力。<b>火會順著風往樹林和草地燒，自己人也會被燒到</b>，放火前先看風向。')},
async()=>{for(;;){tu.res='';tuSet({lb:[1,3],gy:[2,2],zf:[2,4],jy:[0,3],zjg:[3,3]},[['tu_1',6,3,.6],['tu_0',6,1,.55],['tu_3',6,5,.55],['tu_2',5,2,.55]]);
  await tuNext('換你指揮了，把剩下的賊兵全部打倒！<br>・步兵在前，我和玄德公在後<br>・幾個人一起打同一個，少一個是一個<br>・點空地，會說明那是什麼地形<br>・按錯了，可以「回上一動」','我來！');
  const me=tu;tu.free=true;document.body.classList.add('tuf');tuSay('打倒所有賊兵。全部的人都動過，就換敵軍。');draw();
  let t=0;while(!tu.res){await tuWait(60);if(tu!==me)throw 'tut';tuPaint();if(S.turn!=t&&S.phase=='player'&&!busy){t=S.turn;if(t>1)tuSay(['有人受傷了嗎？簡雍和玄德公都會治療。','打不到人的時候，先站好位置，等敵人自己過來。','衝鋒能打一排，MP 夠了就用。'][(t-2)%3]+`<br>還剩 ${live(1).length} 個賊兵。`)}}
  while(moving)await tuWait(50);await tuWait(500);tu.free=false;document.body.classList.remove('tuf');busy=true;S.phase='over';draw();
  if(tu.res=='win')break;S.turn=1;await tuNext('玄德公倒下，就算輸了。平常打仗要記得顧好他。再來一次！','再試一次')}
 await tuNext('打贏了！該會的都會了。接下來是真正的第一仗：<b>大興山</b>。<br>忘了什麼，右上角「選單」裡有遊戲指南；標題畫面也能再玩一次教學。','出發')}];

/* ----- 開始和結束 ----- */
let tuReal=null,tuDone=null;
async function tuStart(){if(tu)return;tuReal={P,pick,scene,z:[Z,Zf]};Z=1;Zf=false;TestReal={P,pick};P=newGame();P.day=0;const t=['lb','gy','zf','jy','zjg'].map(id=>{const u=join(id,3);refit(u);u.hp=u.max;return u});P.party=t;P.diff=0;pick=new Set(t.map(u=>u.id));
 $('title').hidden=true;$('tut').querySelector('svg').innerHTML=face(PEOPLE.jy);$('tut').querySelector('svg').setAttribute('viewBox',faceBox(PEOPLE.jy));
 S=build('tut',t);S.wind={d:0,s:0};busy=true;mode='idle';look='lb';$('tut').hidden=false;document.body.classList.add('tu');show('battle');setBoard();drawLog();tu={n:0,cells:[],sel:'',free:false,id:++tuN};const me=tu,fin=new Promise(r=>tuDone=r);
 try{for(const[i,f]of TUS.entries()){tu.n=i;await f();if(tu!==me)throw 'tut'}tuEnd()}catch(e){if(e!='tut'){console.error(e);if(tu===me)tuEnd();throw e}}
 return fin}
/* home：從選單回標題畫面，那邊自己會換畫面 */
function tuEnd(home){if(!tu)return;const r=tuReal,d=tuDone;tu=null;tuReal=tuDone=null;TestReal=null;$('tut').hidden=true;$('tug')?.remove();document.body.classList.remove('tu','tuf','tun');[Z,Zf]=r.z;P=r.P;pick=r.pick;S=null;busy=moving=false;sel=reach=aim=from=spell=null;tac=itm=null;menu=null;mode='idle';els.forEach(e=>e.remove());els.clear();unCur=unPrev=null;
 if(home||r.scene=='title'){scene='title';document.body.dataset.scene='map';$('title').hidden=false;$('title').scrollTop=0}else show('map');scrollTo(0,0);if(!home)d?.()}
$('tusk').onclick=async()=>{const me=tu;if(!me)return;if(busy&&S?.phase!='over')return;const i=await talk(who('jy'),'跳過教學？','之後想學，標題畫面的「教學」隨時可以再玩。',['繼續教學','跳過']);if(i&&tu===me){for(let k=0;k<200&&S&&S.phase=='enemy';k++)await tuWait(50);if(tu===me)tuEnd()}};
{const b=document.createElement('button');b.id='ttut';b.className='quiet';b.textContent='教學';b.onclick=()=>tuStart();$('tvet').before(b)}
/* 新遊戲開場後問一次 */
vetAsk=async function(){const i=await talk(who('jy'),'簡雍','玩過戰棋遊戲嗎？\n第一次玩的話，我陪你打一場小仗，幾分鐘就學會，隨時可以跳過。\n玩過《三國志曹操傳》的話，有十個地方不一樣，先看一眼比較不會吃虧。',['第一次玩，教我','玩過曹操傳','直接開始']);if(i==0)await tuStart();else if(i==1)await vetShow()};
