'use strict';
/* ===== 霧中失散：開場所有人被打散，各自面對兩三隊敵軍。位置每次隨機 =====
 主線淮陰之戰用 SCT，山賊的版本在 twist.js。st.scatter 是 1 或一份設定
 sp 出生點、boss 頭目那一隊、n [弱的人幾隊, 強的人幾隊]、meet 會合點、need 要幾個人 */
const SCT={sp:[[3,2],[4,12],[18,2],[18,12],[12,3],[9,11],[15,8]],boss:[['jil',1,7,{dl:1,hold:7,hpx:1.15}],['yanx',0,6,{hold:7,hpx:.8}],['yuan_6',0,8,{hold:7,hpx:.8}]],n:[2,3],meet:[11,7],r:2,need:5,fog:3,solo:200,dl:-4,hs:.32,hw:.25,meetGold:500};
Object.assign(STAGES.x2,{tag:'失散',scatter:1,sea:0,seaMul:.5,cap:7,max:24,hpx:1,waves:undefined,plug:undefined,goal:'擊退紀靈',
 desc:'紀靈率三萬人來奪徐州。沿著淮水南下迎擊他。江邊濕氣重，常有大霧。',
 map:['MgggggtrrgtmtggtggggtM','Mtgggggrrggvgmggggggmt','gwgppppbbpgggggppppgtt','ttggggtrrptgpgppmggggg','tgttgmmrrptgpppgggttgg','ttggtggrrppgpptggmtgtt','gggmgttrrtppptmgggggtt','tppppppbbppkggggggmggg','wggggwgrrgppppppggtgtg','gtggggtrrppgppggggtggg','gwgmtggrrpgtgppwggmggg','ttggggmrrpgtgtppgggggg','gtggpppbbpggggwppppgtg','ggwggggrrtgggvtgggggmg','MMtggggrrtgtmgttggggMM',],
 pre:[['','袁術稱霸淮南，命紀靈率三萬人來奪徐州。劉備領兵南下，留張飛守城。'],['','走到淮陰，江邊起了大霧。前後的隊伍，漸漸看不見彼此。'],['jil','三尖刀在此！織席的，你的兵馬在哪裡，我看得一清二楚！'],['','伏兵四起，隊伍被衝得七零八落。'],['lb','別慌！各自穩住，中央有一座軍營，走得到的就往那裡靠！'],['','各自戰：自己那一路的敵軍全由一個人擊退，傷兵歸隊一半，回復 20 MP，攻擊加 25%，過關多 200 金。\n會合：5 個人走到中央軍營 2 格內，全軍各有 200 名傷兵歸隊，回復 20 MP，防禦加 30%、攻擊加 15%，過關多 500 金。\n兩種都做得到，就兩種都拿。']]});
TIPS.x2='江邊的路不好走，探子看不清楚對岸。每個人都把物品帶好。';
const TIPS2={x2:'大霧裡會中埋伏，每個人都被打散。騎兵和步兵可以自己打贏，弓兵和策士先往中央的軍營靠，物品帶滿。',xw:'兩旁的樹林藏著伏兵。先派人進林子查看，或是放火燒林，可以逼他們提早現身。'};
/* 每一路的敵軍：先列的先上 */
const SCF=[['zhx','chj','yuan_1'],['lbo','yuan_2','cl'],['liux','yuan_8','mt'],['yh','bx','yuan_4'],['qr','yuan_0','yuan_5'],['yuej','yuan_7','yuan_9'],['lgang','yuan_3','hf']];
let scTeam=[];
const scWeak=u=>u.cls!='cav'&&u.cls!='inf';
const scC=(st=ST())=>st?.scatter===1?SCT:st?.scatter;
let scOrd=[];
/* 每次開打重新洗牌 */
const scShuffle=n=>scOrd=Array.from({length:n},(_,i)=>i).sort(()=>Math.random()-.5);
/* 劉備倒下就輸，讓他落在離會合點較近的三處之一 */
function scNearLb(t,c){const i=t.findIndex(u=>u.id=='lb'),d=n=>Math.abs(c.sp[n][0]-c.meet[0])+Math.abs(c.sp[n][1]-c.meet[1]),near=c.sp.map((_,n)=>n).sort((a,b)=>d(a)-d(b)).slice(0,3);if(i<0||near.includes(scOrd[i]))return;const j=scOrd.indexOf(pickOf(near));[scOrd[i],scOrd[j]]=[scOrd[j],scOrd[i]]}
const scPlan=l=>l.map((u,i)=>[u,scOrd[i]]);
/* 敵軍站在離他三、四格的位置，靠外側的那一邊，回中央的路留一條縫 */
function scFoes(l,st){const c=scC(st),M=st.map,nm=c.names,used=new Set(l.map(([,i])=>c.sp[i]+'')),out=c.boss.map(f=>[...f]);out.forEach(f=>used.add(f[1]+','+f[2]));let nx=0;
 for(const[u,i]of l){const[x,y]=c.sp[i],w=scWeak(u),n=c.n[w?0:1],cs=[];for(let Y=0;Y<M.length;Y++)for(let X=0;X<M[0].length;X++){const d=Math.abs(X-x)+Math.abs(Y-y);if(d<3||d>4||!T[M[Y][X]].c||'rbB'.includes(M[Y][X])||c.boss.some(b=>Math.abs(b[1]-X)+Math.abs(b[2]-Y)<2))continue;cs.push([X,Y,d+(Math.abs(X-c.meet[0])+Math.abs(Y-c.meet[1]))*-.15])}
  const got=[],q0=c=>c[2]-Math.min(5,...got.map(g=>Math.abs(g[0]-c[0])+Math.abs(g[1]-c[1])))*.8;for(let k=0;k<n;k++){const p=cs.filter(c=>!used.has(c[0]+','+c[1])).sort((p,q)=>q0(p)-q0(q))[0];if(!p)break;got.push(p);used.add(p[0]+','+p[1]);const id=nm?nm[nx++]:SCF[i][k];if(id)out.push([id,p[0],p[1],{hold:1+(k==2?1:0),dl:c.dl,hpx:w?c.hw:c.hs,grp:i}])}}
 return out}
{const old=foesOf;foesOf=function(id,n){const st=STAGES[id];if(st.scatter){const N=scC(st).sp.length;if(scOrd.length!=N)scShuffle(N);const l=scPlan(scTeam.slice(0,N));st.foe=scFoes(l,st);st.us=l.map(([,i])=>scC(st).sp[i])}return old(id,n)}}
{const old=build;build=function(id,t){const st=STAGES[id];if(!st.scatter)return old(id,t);const c=scC(st);scTeam=t;scShuffle(c.sp.length);scNearLb(t,c);st.us=[...c.sp];const s=old(id,t);for(const[u,i]of scPlan(t)){const m=s.units.find(v=>v.id==u.id&&!v.side),[x,y]=c.sp[i];Object.assign(m,{x,y,sx:x,sy:y,own:i})}
 for(const u of s.units)if(u.sea){const b=s.units.filter(v=>v.grp!=null).sort((p,q)=>dist(p,u)-dist(q,u))[0];if(b)u.grp=b.grp}s.dark=1;if(P&&speed<50&&id=='x2')(P.met??={}).x2=1;return s}}
{const old=scout,T1={...TIPS};scout=function(id){scTeam=P.party.filter(u=>pick.has(u.id));if(TIPS2[id])TIPS[id]=P.met?.[id]||P.done[id]?TIPS2[id]:T1[id]||TIPS1[id];const h=old(id);if(!STAGES[id].scatter)return h;const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('.scout circle[r="15"]').forEach(c=>c.remove());d.querySelector('.sc p').textContent='敵軍人數：大霧，看不清楚';d.querySelector('.sc p.dim').textContent='要換兵種，先到「武將」分頁。';return d.innerHTML}}
const TIPS1={xw:'路只有三格寬，隊伍會拉得很長。前面的敵軍看起來不多。'};
STAGES.x2.us=[...SCT.sp];STAGES.x2.foe=[['jil',1,7,{}]];
/* 霧還沒散，敵軍也看不遠：只追自己盯上的人，或 3 格內的人 */
const scSee=(u,l)=>{if(!u.side||!S.dark||u.grp==null||!ST().scatter)return l;const f=l.filter(e=>e.own===u.grp||dist(e,u)<=3);return f.length?f:l};
/* ----- 各自戰、會合 ----- */
const scNear=()=>live(0).filter(u=>dist(u,{x:scC().meet[0],y:scC().meet[1]})<=SCT.r), scLeft=i=>S.units.filter(u=>u.grp===i&&u.hp>0).length, scSolo=()=>Object.keys(S.ev).filter(k=>k.startsWith('solo')).length;
{const old=gain;gain=function(u,t,k){if(S?.stage&&ST().scatter&&!u.side&&k&&t.grp!=null&&u.own!==t.grp)S.ev['aid'+t.grp]=1;return old(u,t,k)}}
async function scCheck(){for(const u of live(0)){const i=u.own;if(i==null||S.ev['clr'+i]||scLeft(i))continue;S.ev['clr'+i]=1;if(S.ev['aid'+i])continue;S.ev['solo'+i]=1;const n=cureMen(u,u.inj/2);if(u.mmp)u.mp=Math.min(u.mmp,u.mp+20);addBf(u,'atk',25,4);pop(u,'獨力突圍','#ffe27a');say(`${u.name} 獨力打倒這一路敵軍，${n} 名傷兵歸隊，士氣大振`);if(speed<50){drawUnits();await sleep(500)}}
 if(!S.ev.meet&&scNear().length>=scC().need){S.ev.meet=S.turn;for(const u of live(0)){cureMen(u,200);if(u.mmp)u.mp=Math.min(u.mmp,u.mp+20);addBf(u,'def',30,6);addBf(u,'atk',15,4);pop(u,'會合','#8df0ae')}say('各路人馬在中央會合，全軍重整旗鼓');if(speed<50){drawUnits();await talk(who('lb'),'劉備','人都到了！重整隊伍，現在換我們反攻！')}}}
{const old=check;check=async function(){if(S&&S.phase!='over'&&S.phase!='story'&&ST().scatter)await scCheck();return old()}}
{const old=turnEv;turnEv=async function(){await old();if(!ST().scatter)return;if(S.turn==scC().fog+1){S.dark=0;say('霧散了');if(speed<50){drawUnits();await talk(null,'霧散了','太陽出來，看得見整個戰場了。'+(S.stage=='x2'?'\n紀靈的本隊還在西邊，第 7 回合會出動。':''))}}
 if(S.turn==7&&S.stage=='x2'&&get('jil').hp>0&&speed<50){focusOn(get('jil').x,get('jil').y);await talk(who('jil'),'紀靈','散兵也敢跟我糾纏？全軍壓上！')}}}
/* ----- 畫面 ----- */
const scTxt=()=>!ST().scatter?'':`　${S.ev.meet?'已會合':`會合 ${scNear().length} / ${scC().need}`}　獨力突圍 ${scSolo()}${S.dark?`　霧剩 ${scC().fog+1-S.turn} 回合`:''}`
{const old=drawGoal;drawGoal=function(){let s=old();if(ST().scatter&&!S.ev.meet){const[x,y]=scC().meet,r=SCT.r;let p='';for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(Math.abs(a)+Math.abs(b)<=r)p+=`<path d="M${(x+a)*C+1} ${(y+b)*C+1}h46v46h-46z" fill="#fff3c4" opacity=".22"/>`;s+=p+`<g transform="translate(${x*C} ${y*C})"><path d="M36 40V-14" stroke="#4a2c1a" stroke-width="3"/><path d="M36-14h24l-7 8 7 8H36z" fill="#2f7fc0" stroke="#fff" stroke-width="1.500"/><text x="45" y="-2" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">合</text></g>`}return s}}
