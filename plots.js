'use strict';
/* ===== 每關一個主花樣（第一章）=====
 大興山：擒賊先擒王　gang:1，foe 欄位 of:頭目 id
 廣宗之戰：落雷預告　bolt:{by,n,dmg}，標記存在 S.bolt
 汜水關：溫酒斬華雄　wine:{by,to,t,gold,uni} */

/* ----- 一、擒賊先擒王：頭目倒下，他的部下就潰散 ----- */
Object.assign(STAGES.s1,{gang:1,goal:'打倒三個頭目：程遠志、鄧茂、韓忠',
 desc:'黃巾賊程遠志領兵犯涿郡，人多，但是分成三夥。三個頭目都打倒就贏。頭目一倒，他手下的人就會潰散投降，不用一個一個打完。',
 foe:[['cyz',13,2,{hold:8,hpx:.9}],['dm',9,4,{hold:3,hpx:.9}],['yz',10,3,{hold:3,of:'dm',hpx:.6,dl:-1}],['gs',11,4,{hold:3,of:'dm',hpx:.55,dl:-1}],['hzh',10,7,{hold:5,hpx:.9,cls:'inf'}],['sz',12,8,{hold:5,of:'hzh',hpx:.55,dl:-1}],['huang_1',11,8,{hold:5,of:'hzh',hpx:.6,dl:-1}],['tangz',14,4,{hold:8,of:'cyz',hpx:.55,dl:-1}],['mayy',14,3,{hold:8,of:'cyz',hpx:.55,dl:-1}]]});
STAGES.s1.pre.splice(-2,0,['gaoy','賊兵分成三夥，頭上有金冠的是頭目。這些人都是被逼來的，頭目一倒，手下就散了。'],['gy','擒賊先擒王。與其跟小卒糾纏，不如直取頭目。']);
TIPS.s1='頭上有金冠的是頭目，同一夥人腳下顏色一樣。打倒頭目，他的部下就潰散投降，還會加入兵源。';
const GANGC=['#f2c230','#b45cf0','#38a8f0','#40c890'], chiefs=()=>S.units.filter(u=>u.side&&S.units.some(v=>v.of==u.id)), chiefOf=u=>u.of&&S.units.find(v=>v.id==u.of), gangN=u=>S.units.filter(v=>v.of==u.id&&v.hp>0).length;
const gangCol=u=>{const i=chiefs().findIndex(c=>c.id==(u.of||u.id));return i<0?null:GANGC[i%4]};
const ROUTMEN=25;
async function routGo(){for(const c of chiefs())if(c.hp<=0){const l=S.units.filter(u=>u.of==c.id&&u.hp>0);if(!l.length)continue;
  if(speed<50){focusOn(l[0].x,l[0].y);await sleep(250);for(const u of l){pop(u,'潰散','#ffe27a');const e=els.get(u.id);e?.animate([{opacity:1},{opacity:0}],{duration:600/speed})}await sleep(620)}
  for(const u of l){u.hp=0;u.rout=1}S.ev.rout=(S.ev.rout||0)+l.length;say(`${c.name}一倒，${l.map(u=>u.name).join('、')}丟下兵器投降`);for(const m of live(0))addExp(m,8*l.length);if(speed<50)drawUnits()}}

/* ----- 二、落雷預告：這回合標記，下回合開始時落下，敵我都劈 ----- */
Object.assign(STAGES.s2,{bolt:{by:'zj3',n:[3,4,5],dmg:.25},
 desc:'盧植圍張角於廣宗。張角每回合會先標出落雷的位置，下一回合才劈下來，站在裡面的不分敵我都會受傷。躲開，或是把敵人引進去。'});
STAGES.s2.pre.splice(-1,1,['jy','張角會召落雷。地上先出現黃色記號，下一回合雷才劈下來。'],['gaoy','雷不認人。自己走開，讓黃巾賊追進來，就是他們挨劈。要是能讓張角陷入混亂，這一回合就召不出雷。']);
TIPS.s2='黃色記號是下一回合的落雷，敵我都劈，每次損失兵力上限的四分之一。離開記號，讓敵人追進來。城門口很窄，用步兵頂住。';
const boltOn=(x,y)=>!!S.bolt?.some(([a,b])=>a==x&&b==y);
function boltMark(){const B=ST().bolt,z=get(B.by);S.bolt=[];if(!z||z.hp<=0||z.conf)return z?.conf?-1:0;
 const pool=live(0).filter(u=>dist(u,z)>2).sort(()=>Math.random()-.5),n=B.n[S.diff||0],out=new Set();
 for(const u of pool.slice(0,n))for(const[a,b]of[[0,0],...DIR]){const x=u.x+a,y=u.y+b;if(x>=0&&y>=0&&x<W&&y<H&&T[cell(x,y)].c&&dist(z,{x,y})>1)out.add(x+','+y)}
 S.bolt=[...out].map(s=>s.split(',').map(Number));return S.bolt.length}
function boltArt(x,y){const g=document.createElementNS('http://www.w3.org/2000/svg','g'),X=x*C+24,Y=y*C+40;g.innerHTML=`<path d="M${X+10} ${Math.max(-20,Y-230)}l-22 84 18-6-20 70 16-5-6 ${Y>230?77:77}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" opacity=".55"/><path d="M${X+10} ${Math.max(-20,Y-230)}l-22 84 18-6-20 70 16-5-6 77" fill="none" stroke="#ffe85a" stroke-width="3.500" stroke-linejoin="round"/><ellipse cx="${X}" cy="${Y}" rx="24" ry="9" fill="#fff6b0" opacity=".8"/>`;$('fx').append(g);g.animate([{opacity:0},{opacity:1,offset:.12},{opacity:.3,offset:.3},{opacity:1,offset:.45},{opacity:0}],{duration:620/speed}).onfinish=()=>g.remove()}
async function boltFall(){const l=S.bolt||[];S.bolt=[];if(!l.length)return;const hit=live().filter(u=>u.id!=ST().bolt.by&&l.some(([x,y])=>x==u.x&&y==u.y));
 if(speed<50){drawHL();const c=hit[0]||{x:l[0][0],y:l[0][1]};focusOn(c.x,c.y);l.forEach(([x,y],i)=>setTimeout(()=>S&&boltArt(x,y),i%5*50/speed));window.Snd?.fx('fire');await sleep(420)}
 for(const u of hit){const q=u.hp,s=hurt(u,u.max*ST().bolt.dmg*(raining()?SKY.bolt:1),.15);pop(u,q-u.hp,'#ffe85a');say(`${u.name} 被雷劈中，${s}`);S.ev['bolt'+u.side]=(S.ev['bolt'+u.side]||0)+1;if(u.hp<=0)say(`${u.name} ${gone(u)}`)}
 if(!hit.length)say('落雷劈在空地上');if(speed<50){drawUnits();await sleep(350)}}

/* ----- 三、溫酒斬華雄：酒涼之前讓關羽斬了華雄 ----- */
Object.assign(STAGES.s3,{hpx:1.1,seaMul:1.2,wine:{by:'gy',to:'hx',t:11,gold:600,uni:'lvpao'},prize:'酒還溫著就讓關羽斬了華雄：鸚哥綠戰袍、600 金',
 desc:'華雄連斬聯軍數將。關羽出戰前放下一杯熱酒，酒涼之前只要走到華雄身旁，一刀就能斬了他。關門有兩隊步兵擋著，得有人替關羽開路。'});
UNI.lvpao={n:'鸚哥綠戰袍',k:'鎧',r:3,ab:[4,5,0,0,0],e:{critgd:50,crit:10},col:'#3f8a4a',from:'汜水關，酒還溫著就讓關羽斬了華雄',d:'那天關羽出帳時，身上穿的就是這一件。'};UKEY.push('lvpao');CH1.push('lvpao');
for(const f of STAGES.s3.foe)if(f[0]=='nf'||f[0]=='dy')f[3].hpx=1.3;
STAGES.s3.pre.splice(-2,0,['','曹操斟了一杯熱酒，遞到關羽面前。'],['gy','酒且斟下，某去便來。'],['jy','酒涼之前，只要雲長走到華雄身旁，一刀就夠了。大家先替他打開關門，別讓敵將纏住他。']);
TIPS.s3='標題列有酒的溫度。酒涼之前讓關羽走到華雄身旁，直接斬殺，另外有獎。先搶下河對岸的空地，再集中攻破關門的步兵，讓關羽衝進去。過河有石橋、木橋和最南邊的淺灘。';
STAGES.s3.post=[['','關羽提著華雄的首級回營。'],['lb','二弟之勇，天下皆知了。但董卓身邊，還有一個人。']];
const wineLeft=()=>{const w=ST().wine,a=w&&get(w.by),b=w&&get(w.to);return !w||!a||a.side||a.hp<=0||!b?null:Math.max(0,w.t-S.turn+1)};
async function wineCut(a,b){S.ev[b.id]=1;S.ev.wine=S.turn;if(speed<50){await talk(b,b.name,'無名小卒，也敢來送死？');await talk(a,a.name,'酒還溫著，沒空與你多說。',['斬！']);Snd?.fx('duel');turnTo(a,b.x);pop(b,'斬！','#ffcf4a');await sleep(500)}
 hurt(b,b.hp,.4);b.hp=0;gain(a,b,true);say(`關羽一刀斬了${b.name}，案上的酒還是溫的`);if(speed<50){drawUnits();await talk(null,'溫酒斬華雄',`兩馬交錯，刀光一閃，華雄落馬。\n用了 ${S.turn} 回合，案上的酒還是溫的。`)}}
{const old=gain;gain=function(u,t,k){if(k&&S?.stage&&ST().wine&&u.id==ST().wine.by&&t.id==ST().wine.to&&wineLeft())S.ev.wine??=S.turn;return old(u,t,k)}}

/* ----- 接進回合流程 ----- */
{const old=check;check=async function(){if(!S||S.phase=='over')return true;if(ST().gang)await routGo();
  if(wineLeft()&&!ST().solo){const a=get(ST().wine.by),b=get(ST().wine.to);if(b.hp>0&&!a.conf&&dist(a,b)==1)await wineCut(a,b)}return old()}}
{const old=turnEv;turnEv=async function(){await old();if(ST().bolt){await boltFall();const n=boltMark();if(n>0){if(!S.ev.bsay){S.ev.bsay=1;if(speed<50){drawHL();await talk(who(ST().bolt.by),PEOPLE[ST().bolt.by].name,'雷公電母，聽我號令！');await talk(null,'落雷預告','地上的黃色記號，下一回合開始時會落雷，敵我都劈。\n\n走開，讓敵人追進來。')}}say(`${PEOPLE[ST().bolt.by].name}作法，地上出現落雷記號`)}else if(n<0)say(`${PEOPLE[ST().bolt.by].name}心神大亂，這回合召不出雷`)}
  if(ST().wine&&speed<50){const n=wineLeft();if(n==3)say('案上的酒，熱氣越來越淡');if(n===0&&!S.ev.cold){S.ev.cold=1;say('酒涼了');await talk(who('jy'),'簡雍','酒涼了。華雄還在關裡，還是得拿下他。')}}}}
/* ----- 畫面 ----- */
const plotTxt=()=>{let s='';if(ST().gang){const n=chiefs().filter(c=>c.hp>0).length;s+=`　頭目剩 ${n} 個`}if(ST().bolt&&S.bolt?.length)s+='　下回合落雷';const w=wineLeft();if(w!==null)s+=w?`　酒${w>5?'正熱':w>2?'還溫':'快涼了'}，剩 ${w} 回合`:'　酒涼了';return s};
{const old=drawHL;drawHL=function(){old();if(S.bolt?.length)$('hl').insertAdjacentHTML('afterbegin',S.bolt.map(([x,y])=>`<g transform="translate(${x*C} ${y*C})"><path d="M2 2h44v44H2z" fill="#ffe23a" fill-opacity=".34" stroke="#ffe23a" stroke-width="3" stroke-dasharray="8 5"/><path d="M37 3l-8 11h5l-4 9 11-13h-5l4-7z" fill="#fff6b0" stroke="#5a3a00" stroke-width="1.500"/></g>`).join(''));
  if(ST().gang&&sel?.side&&gangCol(sel)){const c=sel.of||sel.id;$('hl').insertAdjacentHTML('beforeend',S.units.filter(u=>u.hp>0&&(u.id==c||u.of==c)).map(u=>`<rect x="${u.x*C+2}" y="${u.y*C+2}" width="44" height="44" rx="4" fill="none" stroke="${gangCol(sel)}" stroke-width="4"/>`).join(''))}}}
{const old=drawUnits;drawUnits=function(){old();if(!ST()?.gang)return;for(const u of S.units){const g=els.get(u.id),c=u.side&&gangCol(u);if(!g||!c||g.querySelector('.gang'))continue;const m=document.createElementNS('http://www.w3.org/2000/svg','g');m.setAttribute('class','gang');m.innerHTML=`<ellipse cx="24" cy="39" rx="21" ry="6" fill="${c}" fill-opacity=".45" stroke="${c}" stroke-width="2.500"/>`;g.prepend(m);
  if(!u.of){const k=document.createElementNS('http://www.w3.org/2000/svg','g');k.innerHTML='<path d="M15-1l-2-12 6 5 5-8 5 8 6-5-2 12z" fill="#ffd23a" stroke="#5a3400" stroke-width="1.800" stroke-linejoin="round"/>';g.append(k)}}}}
/* 案上那杯酒 */
{const old=drawGoal;drawGoal=function(){let s=old();const w=wineLeft();if(w!==null)s+=`<g transform="translate(${22*C} ${5*C})"><ellipse cx="24" cy="43" rx="20" ry="4" fill="#0004"/><path d="M5 28h38v5H5z" fill="#7a4a26"/><path d="M9 33v10M39 33v10" stroke="#5a3418" stroke-width="4"/><path d="M15 15h18q0 9-6 10v2h4v2H17v-2h4v-2q-6-1-6-10z" fill="#c9a04a" stroke="#5a3a12" stroke-width="1.500"/><ellipse cx="24" cy="15" rx="9" ry="2.500" fill="${w?'#a83a2a':'#5a4038'}"/>${Array.from({length:w>5?3:w>2?2:w?1:0},(_,i)=>`<path class="steam" style="animation-delay:${-i*.6}s" d="M${18+i*6} 11q-4-4 0-8t0-8" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round"/>`).join('')}</g>`;return s}}
{const old=infoHtml;infoHtml=function(u,...a){const c=S&&u.side&&ST()?.gang&&gangCol(u),t=!c?'':u.of?`<p class="got">${chiefOf(u)?.name}的部下。打倒${chiefOf(u)?.name}，他就潰散投降。</p>`:`<p class="got">頭目，手下還有 ${gangN(u)} 隊。打倒他，手下全部潰散。</p>`;return t+old(u,...a)}}
const gangTip=u=>!ST()?.gang||!u.side||!gangCol(u)?'':u.of?`　${chiefOf(u).name}的部下，打倒${chiefOf(u).name}就會潰散。`:gangN(u)?`　頭目，打倒他，手下 ${gangN(u)} 隊就會潰散。`:'　頭目，手下已經沒人了。';
/* 過關時的額外獎勵 */
function plotWin(got,L){if(S.ev.spot){P.gold+=ambC().gold;got.push(`識破伏兵，多得 ${ambC().gold} 金`)}if(ST().scatter){const n=scSolo();if(n){const v=scC().solo;P.gold+=n*v;got.push(`${n} 人獨力突圍，多得 ${n*v} 金`)}if(S.ev.meet){P.gold+=scC().meetGold;got.push(`全軍會合，多得 ${scC().meetGold} 金`)}}
 if(S.ev.rout){const n=S.ev.rout*ROUTMEN;P.men+=n;got.push(`${S.ev.rout} 隊賊兵投降，兵源加 ${n}`)}
 const w=ST().wine;if(w){if(S.ev.wine){P.gold+=w.gold;got.push(`溫酒斬華雄，曹操贈 ${w.gold} 金`);gotIt(uniq(w.uni,L),got)}else got.push('酒涼了才斬華雄，錯過了鸚哥綠戰袍')}
 if(S.ev.bolt1)got.push(`引雷劈中敵軍 ${S.ev.bolt1} 次`)}
