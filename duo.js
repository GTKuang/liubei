'use strict';
/* ===== 雙將：st.duo=[甲,乙]。3A 白馬雙將（顏良、文醜）=====
 兩人靠近時互相護衛（傷害減半）又會恢復；拉開之後才好打。先倒一個，另一個會發怒。
 拉開的方法：叫陣引走一個，或踩上輜重車，讓貪心的文醜離隊去搶。想調強弱改 DUO */
const DUO={r:3,cut:.5,heal:.05,bait:2,atk:40,gold:1200};
const duoOf=()=>ST()?.duo?.map(get)||[], duoMate=u=>{const l=duoOf();return l.includes(u)?l.find(v=>v!=u):null};
const duoNear=()=>{const[a,b]=duoOf();return !!a&&!!b&&a.hp>0&&b.hp>0&&dist(a,b)<=DUO.r}, duoCov=d=>S&&ST()?.duo?.includes(d.id)&&duoNear();
const duoLeft=()=>duoOf().some(u=>u&&u.hp>0);
const baits=()=>(ST()?.baits||[]).filter(([x,y])=>!(S.ev.bt||[]).includes(x+','+y));
{const o=dmgOf,p=spDmg;dmgOf=(a,d,...x)=>{const n=o(a,d,...x);return duoCov(d)?Math.max(1,Math.floor(n*DUO.cut)):n};spDmg=(a,d,k)=>{const n=p(a,d,k);return n&&duoCov(d)?Math.max(1,Math.floor(n*DUO.cut)):n}}
/* 電腦走位：文醜被輜重引走；兩人平常會走回對方身邊，除非有人被激怒或被引走 */
function duoCells(u,c){const m=duoMate(u);if(m){if(S.bait&&u.id==ST().duo[1]&&!madAt(u)){const d=n=>dist(n,S.bait),k=Math.min(...c.map(d)),l=c.filter(n=>d(n)<=Math.max(k,1));return l.length?l:c}
  /* 文醜去搶糧的時候，顏良不會跟過去 */
  if(S.bait&&m.hp>0&&!madAt(u)){const l=c.filter(n=>dist(n,S.bait)>DUO.r+1&&dist(n,m)>DUO.r);return l.length?l:c}
  if(m.hp>0&&!madAt(u)&&!madAt(m)&&!S.bait){const l=c.filter(n=>dist(n,m)<=DUO.r);if(l.length)return l;const k=Math.min(...c.map(n=>dist(n,m)));return c.filter(n=>dist(n,m)<=k+1)}return c}
 if(!u.side&&speed>40&&u.id!='gy'&&duoNear()&&!S.bait){const q=baits(),n=c.find(n=>q.some(([x,y])=>x==n.x&&y==n.y));if(n&&!live(0).some(v=>v!=u&&baits().some(([x,y])=>v.x==x&&v.y==y)))return [n]}return c}
/* 我軍停在輜重車上：打開糧袋，文醜就會過去搶 */
{const old=land;land=function(u){old(u);if(!S||!ST()?.duo||u.side||u.hp<=0||S.bait)return;const w=get(ST().duo[1]);if(!w||w.hp<=0)return;const b=baits().find(([x,y])=>x==u.x&&y==u.y);if(!b)return;(S.ev.bt??=[]).push(b+'');S.bait={x:b[0],y:b[1],t:DUO.bait};pop(u,'打開輜重','#ffe27a');say(`${u.name} 打開輜重車，糧袋撒了一地，${w.name}會過來搶`);if(speed<50){drawHL();if(!S.ev.btT){S.ev.btT=1;pop(w,'糧草！','#ffe27a')}}}}
{const old=turnEv;turnEv=async function(){await old();if(!ST().duo)return;const[a,b]=duoOf();if(!a||!b)return;
 if(S.bait&&--S.bait.t<=0){S.bait=null;if(b.hp>0)say(`${b.name}搶夠了糧草，回頭找${a.name}`)}
 if(duoNear()){let n=0;for(const u of[a,b]){const k=cureMen(u,u.max*DUO.heal);if(k){n+=k;pop(u,'+'+k,'#8df0ae')}}if(n)say(`${a.name}、${b.name} 互相照應，${n} 名傷兵歸隊`);
  if(speed<50&&!S.ev.duoT&&S.turn>1){S.ev.duoT=1;await sleep(300);await talk(who('jy'),'簡雍',`他們兩個站在一起，互相擋刀，還能包紮傷兵！\n得把他們拉開。步兵去叫陣，或是用場上的輜重車。${b.name}那個人，看到糧草就走不動路。`)}}}}
/* 一個先倒，另一個發怒；關羽在兩人分開時斬顏良，另有獎賞 */
{const old=check;check=async function(){if(S&&S.phase!='over'&&S.phase!='story'&&ST()?.duo){const[a,b]=duoOf();
  if(a&&b&&a.hp<=0!=b.hp<=0&&!S.ev.duoR){S.ev.duoR=1;const v=a.hp>0?a:b,d=v==a?b:a;S.bait=null;v.mad=0;v.bf.atk=[DUO.atk,99];v.bf.mv=[1,99];say(`${v.name} 見${d.name}倒下，發怒了`);if(speed<50){drawUnits();focusOn(v.x,v.y);await sleep(400);await talk(v,v.name,v==b?'顏良兄！……誰幹的？出來！':'文醜！我要你們一個一個陪葬！');pop(v,'發怒','#ff6a5a')}}}return old()}}
{const old=battle;battle=async function(a,d,...x){const near=duoCov(d),r=await old(a,d,...x);if(S&&ST()?.duo&&d.id==ST().duo[0]&&a.id=='gy'&&d.hp<=0&&!S.ev.zhan){S.ev.zhan=near?2:1;if(!near){say('關羽於萬軍之中，斬了顏良');if(speed<50){pop(a,'萬軍斬將','#ffcf4a');window.Snd?.fx('ult');await sleep(400);await talk(a,'關羽','顏良，不過插標賣首。')}}}return r}}
const duoTxt=()=>{if(!ST()?.duo)return '';const[a,b]=duoOf();if(!duoLeft()||a.hp<=0||b.hp<=0)return '';return S.bait?`　文醜去搶糧，剩 ${S.bait.t} 回合`:duoNear()?'　兩人互相護衛中':'　兩人分開了'};
/* 畫面 */
{const old=drawHL;drawHL=function(){old();if(!S||!ST()?.duo)return;let s='';for(const[x,y]of baits())s+=`<g transform="translate(${x*C} ${y*C})"><path d="M8 26h30l-3 9H11z" fill="#8a5a2c" stroke="#3a2010" stroke-width="2"/><path d="M12 26q0-10 8-10t8 10M22 26q1-9 7-9t7 9" fill="#e8d09a" stroke="#6a4a1c" stroke-width="2"/><path d="M18 16l4 0M27 17l4 0" stroke="#a8321e" stroke-width="2.500"/><circle cx="16" cy="37" r="5.500" fill="#5a3418" stroke="#2a140a" stroke-width="2"/><circle cx="32" cy="37" r="5.500" fill="#5a3418" stroke="#2a140a" stroke-width="2"/></g>`;
 if(S.bait)s+=`<g transform="translate(${S.bait.x*C} ${S.bait.y*C})"><path d="M8 36q4-9 9 0zM20 38q5-11 11 0zM32 34q4-8 8 0z" fill="#e8d09a" stroke="#6a4a1c" stroke-width="1.500"/></g>`;
 if(duoNear()){const[a,b]=duoOf();s+=`<path d="M${a.x*C+24} ${a.y*C+30}L${b.x*C+24} ${b.y*C+30}" stroke="#ffe27a" stroke-width="4" stroke-dasharray="3 7" stroke-linecap="round" opacity=".9"/>`}
 if(s)$('hl').insertAdjacentHTML('afterbegin',s)}}
{const old=drawAct;drawAct=function(){old();if(S&&aim&&sel&&!sel.side&&aim.id&&duoCov(aim))$('act').insertAdjacentHTML('afterbegin',`<p class="got">${duoMate(aim).name}在旁邊護衛，傷害減半。先把他們拉開到 ${DUO.r+1} 格以上。</p>`)}}
/* ===== 武將 ===== */
{const add=o=>{for(const k in o){const[name,flag,cls,ab]=o[k];PEOPLE[k]={id:k,name,flag,cls,st:[0,0,0,0,0]};POWER[k]=ab}};
add({yanl:['顏良','顏','cav',[84,94,80,42,50]],wchou:['文醜','醜','cav',[88,91,74,38,52]],lvk:['呂曠','曠','inf',[74,76,58,46,52]],lvx2:['呂翔','翔','inf',[72,76,60,46,50]],hanm:['韓猛','猛','cav',[72,80,72,44,48]],mayan:['馬延','延','arc',[66,74,66,48,52]],zhyi:['張顗','顗','arc',[64,74,64,46,52]],gtu:['郭圖','圖','ce',[52,40,58,82,68]],jiangq:['蔣奇','奇','cav',[70,78,70,46,50]],szj:['眭元進','眭','inf',[72,74,56,42,50]]})}
Object.assign(LOOK,{yanl:{robe:'#8a2a1e',trim:'#e8c25a',skin:'#d8a078',beard:'#1c1410',b:3,horse:'#3a2a24'},wchou:{robe:'#2e4a3a',trim:'#d8d0b8',skin:'#c89068',beard:'#1c1410',b:2,horse:'#8a7a6a'}});
{const B={inf:[70,74,58,42,50],cav:[68,74,68,44,50],arc:[62,72,64,46,52],ce:[56,42,58,74,66]};
SEA.shao=[['inf','蔣義渠','渠'],['cav','焦觸','觸'],['arc','張南','南'],['inf','韓莒子','莒'],['cav','呂威璜','璜'],['inf','趙叡','叡'],['ce','辛評','評'],['arc','高幹','幹'],['cav','郭援','援'],['inf','陶升','升']].map(([c,n,g],i)=>{const id=`shao_${i}`;PEOPLE[id]={id,name:n,flag:g,cls:c,st:[0,0,0,0,0]};POWER[id]=B[c].map((v,k)=>v+(i*7+k*5)%9-4);return id});SEAF.yw='shao'}
/* ===== 第三章　千里尋兄（先做第一關）===== */
Object.assign(NODES,{baima:Object.assign(ndp('白馬',115.35,35.6),{need:'x4',c:3})});delete NODES.baima.den;ROADS.push(['baima','sz'],['baima','xp']);
STAGES.yw={ch:3,kind:'main',n:'白馬雙將',tag:'雙將',at:'baima',need:['x4'],lv:[16,22],cap:8,max:28,sea:0,gr:1,lead:'gy',ban:['lb','zf'],boss:'yanl',duo:['yanl','wchou'],baits:[[9,1],[10,11],[16,1]],goal:'擊退顏良和文醜',
 desc:'兄弟在徐州失散，關羽保護著嫂嫂，暫時留在曹營。河北名將顏良、文醜渡河攻打白馬，曹操請關羽出戰。',
 map:['rrrrggtggggggggtggrrrr','ggggggggggggggggggggrr','gggmmgggggttgggggggggg','ggmmggggggttggggpppggg','ggggggggggggggppggpggg','gggtgggpppppppggggpptg','ppppppppggggggggggpppp','gggtggpgggggggggggpgtg','ggggggpppggggggpppgggg','ggmmggggppppppppgggggg','gggmmggggggggggggttggg','ggggggggggggggggggggrr','rrrrggggtgggggtgggrrrr'],
 us:[[18,6],[17,5],[17,7],[17,6],[18,5],[18,7],[19,5],[19,7],[19,6]],
 foe:[['yanl',7,6,{dl:1,hold:5,hpx:1.35}],['wchou',7,7,{dl:1,hold:5,hpx:1.35}],['lvk',9,5,{hold:2}],['lvx2',9,8,{hold:2}],['mayan',6,4,{hold:3}],['gtu',4,6,{hold:4}],['hanm',9,3,{hold:3,dl:-1}]],
 waves:[{t:7,say:['gtu','將軍莫慌，援軍到了！'],foe:[['jiangq',0,5,{}],['szj',0,7,{opt:7}]]}],
 pre:[['','下邳之後，劉備與曹操決裂，兵敗徐州，兄弟三人各奔東西。'],['','關羽護著嫂嫂，暫居曹營。只有一個條件：一知道兄長的下落，立刻就走。'],['cao','雲長，顏良連斬我兩員大將，文醜又到了。這一陣，非你不可。'],['gy','那兩面大旗底下的，就是顏良、文醜？'],['zl','兩人形影不離，一個受傷，另一個就擋上來。末將試過，砍不動。'],['gy','既然如此，就讓他們走不到一塊。']],
 post:[['','河北兩員名將倒下，袁軍大亂，退回北岸。'],['cao','雲長真乃神人也！'],['gy','某何足道哉。我三弟張翼德，於百萬軍中取上將之首，如探囊取物。'],['','這時候，一封信從河北送到關羽手上。信上的字，他一眼就認了出來。'],['gy','……是大哥的字。大哥還活著！']],
 win:{gold:4200,iron:3,drop:[3,2,2]}};
{const old=foeMake;foeMake=function(st,lv,f){const q=old(st,lv,f);if(st.duo?.includes(f[0]))q.boss=1;return q}}
/* 掉落：兩人各帶一件；關羽單獨斬顏良，得漢壽亭侯印 */
for(const[id,o]of Object.entries({
 yanldao:{n:'顏良大刀',k:'槍',r:3,ab:[4,7,0,0,0],e:{pen:12,crit:8},ic:'刀',foe:['yw','yanl'],d:'連斬曹營兩將的那把刀。'},
 wenqiang:{n:'文醜鐵槍',k:'槍',r:3,ab:[2,5,5,0,0],e:{again:18,brave:40},foe:['yw','wchou'],d:'槍桿比別人的粗一圈，拿得動的人不多。'},
 shouting:{n:'漢壽亭侯印',k:'玉',r:4,ab:[8,8,4,0,8],e:{nopar:1,terr:1,aura:12},only:'gy',col:'#e0b84a',from:'主線「白馬雙將」，兩人分開時由關羽斬殺顏良',d:'曹操請天子封的。關羽只在意最前面那個「漢」字。'}})){UNI[id]={c:3,...o};UKEY.push(id);CH1.push(id)}
{const old=plotWin;plotWin=function(got,L){old(got,L);if(S.stage!='yw')return;if(S.ev.zhan==1){P.gold+=DUO.gold;got.push(`萬軍斬顏良，多得 ${DUO.gold} 金`);if(!seen('shouting'))gotIt(uniq('shouting',L),got)}else got.push('沒有趁兩人分開時由關羽斬顏良，錯過了一件神武')}}
