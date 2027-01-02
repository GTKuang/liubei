'use strict';
/* ===== 第一、二章補強：每關自己的玩法 =====
 1F 虎牢關　lvp　呂布三階段　　1之1 漁陽騎影　skirm　騎兵打完就跑
 1之3 黑山古墓　tomb　陷阱與崩塌　2之1 汝南白毦　守橋（只改地圖和敵軍）
 2之2 泰山臧霸　rock　滾石　　　2之3 淮南討逆　grain　燒糧倉
 S.rz 是預告的紅格 {k,cells,...}，下一次敵軍行動一開始就發動 */
const RW={lv:{kill:4.9,inf:3,lb:2.7,san:.5,p2:.7,p3:.3,dmg:[.3,.35,.4],rage:30,len:10},trap:{n:9,dmg:.22,see:1},tomb:{dmg:.35,step:2},rock:{dmg:[.25,.27,.32],push:2,n:[1,1,2]},grain:{cut:.12,loss:.04}};
const rzOn=(x,y)=>!!S?.rz?.cells.some(c=>c[0]==x&&c[1]==y);
const rwHit=(u,p,how,col='#ffb0a0',r=.22)=>{const q=u.hp,s=hurt(u,u.max*p*vary(),r);pop(u,q-u.hp,col);say(`${u.name} 被${how}，${s}`);if(u.hp<=0)say(`${u.name} ${gone(u)}`)};
const freeBy=(u,ok)=>{const o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=dist(u,{x,y});if(d&&d<4&&at(x,y).c&&!unitAt(x,y)&&ok(x,y))o.push([d+Math.random()*.5,x,y])}return o.sort((a,b)=>a[0]-b[0])[0]};
/* ----- 虎牢關：呂布 ----- */
const lvU=()=>ST()?.lvp&&get('lvb'), lvPh=u=>ST().lvc?(u.free?3:S.ev.lvR?2:1):men(u)<=RW.lv.p3?3:men(u)<=RW.lv.p2?2:1;
const san=u=>['lb','gy','zf'].map(get).every(t=>t&&t.hp>0&&dist(t,u)<=2);
function lvLine(u,[dx,dy]){const o=[];let x=u.x,y=u.y;for(let i=0;i<RW.lv.len;i++){x+=dx;y+=dy;if(x<0||y<0||x>=W||y>=H||!at(x,y).c||OBK[cell(x,y)])break;o.push([x,y])}return o}
async function lvPlan(u){const md=madAt(u);let b=null;for(const d of DIR4){const c=lvLine(u,d);if(c.length<2)continue;const h=live(0).filter(t=>c.some(([x,y])=>x==t.x&&y==t.y));/* 線上要有人才衝；在野戰時，線旁邊一格有人也算，逼人讓開。城門關著時線會被擋住，自然不會亂放 */if(!h.length&&(u.post=='stay'||!live(0).some(t=>c.some(([x,y])=>dist(t,{x,y})<=1))))continue;const v=h.length*2+(md&&h.includes(md)?9:0)+c.length*.1+Math.random()*.5;if(!b||v>b.v)b={v,c,d}}
 if(!b)return;S.rz={k:'lv',cells:b.c,d:b.d};say('呂布勒馬舉戟，準備衝陣');if(speed<50){drawHL();pop(u,'衝陣','#ffcf4a');await sleep(400);if(!S.ev.lvT){S.ev.lvT=1;await talk(who('jy'),'簡雍','他盯著那條路，要衝過來了！\n紅格上的人快讓開！')}}}
async function lvCharge(u){const z=S.rz;S.rz=null;if(!z)return false;await cutin(u,'方天衝陣');window.Snd?.fx('crit');const h=live(0).filter(t=>z.cells.some(([x,y])=>x==t.x&&y==t.y));
 fxG(z.cells.map(([x,y])=>`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#ffd2a0" fill-opacity=".6"/>`).join(''),600);
 for(const t of h){const p=freeBy(t,(x,y)=>!z.cells.some(c=>c[0]==x&&c[1]==y));if(p){t.x=p[1];t.y=p[2]}}
 const e=[...z.cells].reverse().find(([x,y])=>!unitAt(x,y));if(e){turnTo(u,e[0]);u.x=e[0];u.y=e[1];}if(speed<50){drawUnits();focusOn(u.x,u.y)}await sleep(420);
 for(const t of h)rwHit(t,RW.lv.dmg[S.diff||0],'畫戟掃開','#ffd0a0');if(!h.length)say('呂布衝了個空');await sleep(350);return check()}
/* 連斬（關卡 lvk[難度]=[平常,最後階段] 是一回合最多多動幾次）：在自己的回合打倒一隊人，馬上再行動一次。被劉關張圍住就使不出來。dbl 由 core 的 team() 處理 */
const lvKmax=()=>ST()?.lvk?.[S.diff||0]?.[S.ev.lvR?1:0]||0;
{const old=battle;battle=async function(a,d,o={}){await old(a,d,o);if(!S||a.id!='lvb'||S.phase!='enemy'||o.chain||o.again||d.side||d.hp>0||a.hp<=0||san(a)||a.free||(S.ev.lvN||0)>=lvKmax()||!live(0).length)return;
 S.ev.lvN=(S.ev.lvN||0)+1;a.dbl=1;lvFree(a);say(`呂布連斬！打倒 ${d.name}，馬上再行動一次`);if(speed<50){pop(a,'連斬','#ffcf4a');window.Snd?.fx('crit');await sleep(500);if(!S.ev.lvKT){S.ev.lvKT=1;await talk(a,'呂布','下一個！');await talk(who('jy'),'簡雍',`他打倒一隊人，就會馬上再動一次！\n殘兵快往後退，別讓他接著砍下去！`)}}}}
/* 單雙回合的招式（關卡 lvc:1，取代會預告的衝陣）。完全不預告，說明裡也不寫，讓玩家自己發現：
 雙數回合：直線衝 5 格再衝回原位，路上的人挨兩下，每下是普攻的 LVC.mul；之後還能普攻一次（如果是先走位才衝，就留在原地打）
 單數回合：畫戟橫掃，九宮格裡每個人都受一次普攻的傷害，之後也還能行動一次。這些招式不會被護衛、招架、反擊 */
const LVC={len:5,mul:.7};
const lvHit=(u,t,m,how)=>{const q=t.hp,s=hurt(t,dmgOf(u,t)*m*vary(),dieOf(u));pop(t,q-t.hp,'#ffd0a0');say(`${t.name} 被${how}，${s}`);if(t.hp<=0)say(`${t.name} ${gone(t)}`)};
const lvWorth=(u,l,m)=>{const md=madAt(u);return l.reduce((s,t)=>s+Math.min(1,dmgOf(u,t)*m/t.hp)*10+(t.id=='lb'?3:0)+(t==md?15:0)+1,0)};
async function lvSkill(u){u.lvS=0;if(u.free)u.dbl=1;if(u.hold&&S.turn<u.hold&&!live(0).some(t=>dist(t,u)<=3))return false;
 const even=S.turn%2==0,cs=cellsOf(u).filter(n=>!n.pass),me=cs.find(n=>n.x==u.x&&n.y==u.y)||{x:u.x,y:u.y,c:0};let b=null;
 const near=n=>live(0).filter(t=>cheb(t,n)<=1),line=(n,d)=>lvLine({x:n.x,y:n.y},d).slice(0,LVC.len),on=c=>live(0).filter(t=>c.some(([x,y])=>x==t.x&&y==t.y));
 for(const n of[me,...cs]){const opt=even?DIR4.map(d=>{const c=line(n,d);return{n,c,l:on(c)}}):[{n,c:[],l:near(n)}];for(const o of opt){if(!o.l.length)continue;o.v=lvWorth(u,o.l,even?LVC.mul*2:1)-(n==me?0:1.5)-n.c*.05;if(!b||o.v>b.v)b=o}}
 if(!b)return false;const go=b.n.x!=u.x||b.n.y!=u.y;look=u.id;focusOn(b.n.x,b.n.y);if(go)await walk(u,b.n);if(await check())return true;
 if(even){await cutin(u,'赤兔衝陣');window.Snd?.fx('crit');const x0=u.x,y0=u.y,e=[...b.c].reverse().find(([x,y])=>!unitAt(x,y))||b.c[b.c.length-1];
  for(const back of[0,1]){if(speed<50){fxG(b.c.map(([x,y])=>`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#ffd2a0" fill-opacity=".6"/>`).join(''),420);turnTo(u,back?x0:e[0]);if(!back){u.x=e[0];u.y=e[1];drawUnits()}}await sleep(360);u.x=x0;u.y=y0;for(const t of b.l)if(t.hp>0)lvHit(u,t,LVC.mul,back?'回馬掃中':'赤兔衝撞');if(speed<50)drawUnits();await sleep(420)}}
 else{await cutin(u,'畫戟橫掃');window.Snd?.fx('crit');if(speed<50)fxG(`<circle cx="${u.x*C+24}" cy="${u.y*C+24}" r="68" fill="#ffd2a0" fill-opacity=".35" stroke="#ffcf4a" stroke-width="6"/>`,520);await sleep(300);for(const t of b.l)lvHit(u,t,1,'畫戟橫掃');if(speed<50)drawUnits();await sleep(450)}
 if(go&&!u.free){u.lvS=1;u.lvP=u.post;u.post='stay'}
 return check()}
const lvFree=u=>{if(u?.lvS){u.post=u.lvP;u.lvS=0}};
/* 狂暴（關卡 rage：殺出來以後，兵力剩多少時發動）：招式不變，但是移動沒有距離限制，步兵也卡不住，一回合行動兩次（放完單雙回合的招式，再走位普攻兩次），但是不再連斬。只有上下左右都被人或障礙堵住才走不了 */
async function lvMad(u){say('呂布狂暴了！他想到哪裡，就到哪裡');if(speed>=50)return;focusOn(u.x,u.y);window.Snd?.fx('ult');await cutin(u,'狂暴');pop(u,'狂暴','#ff6a5a');await talk(u,'呂布','擋我者死！');await talk(who('jy'),'簡雍','赤兔馬跑起來了，躲到哪裡都沒有用！\n除非……他前後左右都站了人，一步也跑不出去！')}
/* 破門殺出（關卡 rush={n:躲幾回合就自己開門,with:親兵}）：退回關內只是喘口氣。城門一破，或是躲滿 n 回合，就帶親兵殺出來，進入最後階段，不再回堡壘 */
/* 兵力到 rage 那一刻當場狂暴，不等下一回合：那一下最多打到剛好剩 rage，多的不算；狂暴後到他下一次行動結束前，受到的傷害減半（S.ev.lvG）。
 退回關內、還沒殺出來的時候打不倒他，至少留 LVK；在關內挨打，下次敵軍行動就提早殺出來 */
const LVK=.3, lvOn=t=>S&&t.id=='lvb'&&ST()?.lvc&&ST().rage&&S.ev.back, lvCut=t=>lvOn(t)&&S.ev.lvG?.5:1;
function lvSet(u){if(!lvOn(u)||!S.ev.lvR||u.free||u.hp<=0||u.hp>Math.ceil(u.max*ST().rage))return;u.free=1;u.conf=u.mad=u.slow=u.seal=0;S.ev.lvG=1;S.ev.lvM=1}
{const old=hurt;hurt=function(t,n,r){if(!lvOn(t)||t.free)return old(t,n,r);const lo=Math.ceil(t.max*(S.ev.lvR?ST().rage:LVK));if(!S.ev.lvR)S.ev.lvW=99;
 if(t.hp<=lo)n=S.ev.lvR?n:0;else n=Math.min(n,t.hp-lo);if(n<=0)return '他躲在關內，傷不到他';const s=old(t,n,r);lvSet(t);return s}}
{const o=dmgOf,p=spDmg;dmgOf=(a,d,...x)=>{const n=o(a,d,...x);return lvCut(d)<1?Math.max(1,Math.floor(n*lvCut(d))):n};spDmg=(a,d,k)=>{const n=p(a,d,k);return n&&lvCut(d)<1?Math.max(1,Math.floor(n*lvCut(d))):n}}
async function lvTurn(){const u=S&&lvU();if(!u||u.hp<=0)return;lvSet(u);if(S.ev.lvM){S.ev.lvM=0;if(speed<50){drawUnits();drawInfo()}await lvMad(u)}}
{const old=fallBack;fallBack=async function(){await old();await lvTurn()}}
const gateUp=()=>{const g=ST().gate;return !!g&&cell(g[0],g[1])=='X'&&cell(g[0],g[1]+1)=='X'};
async function lvRush(){const st=ST(),u=lvU();if(!st.rush||!S.ev.back||S.ev.lvR||!u||u.hp<=0)return;S.ev.lvW=(S.ev.lvW||0)+1;const up=gateUp();if(up&&S.ev.lvW<=st.rush.n)return;S.ev.lvR=S.turn;S.rz=null;
 if(up)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(cell(x,y)=='X')setCell(x,y,'p');
 u.post=undefined;u.hold=0;u.conf=u.mad=u.slow=u.seal=u.psn=u.brn=u.bld=0;u.hp=u.max;u.inj=0;for(const e of live(1))if(e.hold<90)e.hold=0;const l=[];for(const[k,o]of st.rush.with){if(get(k))continue;const e=foeMake(st,S.lv,[k,u.x,u.y,o]);[e.x,e.y]=freeNear(u.x+1,u.y,e);S.units.push(e);l.push(e)}
 say(up?'呂布自己打開城門，殺了出來':'城門一破，呂布帶著親兵殺了出來');if(speed<50){drawUnits();focusOn(u.x,u.y);await sleep(300);await cutin(u,'人中呂布');window.Snd?.fx('ult');await talk(u,'呂布',up?'縮在關裡，算什麼呂布！開門！我一個一個殺！':'門破了？正好，省得我去找你們！');await talk(who('gy'),'關羽','大哥，三弟，一起上！');await talk(who('lb'),'劉備',`他的傷兵全都歸隊了，跟剛開打時一樣！\n重新列陣，殘兵往後退，別當他的刀下鬼！`)}}
/* ----- 游騎：打完就退 ----- */
const stuck=u=>live(0).filter(t=>dist(t,u)==1).length>=2;
async function skirmBack(){for(const u of live(1)){if(u.cls!='cav'||u.conf||madAt(u)||!live(0).some(t=>dist(t,u)<=1))continue;if(stuck(u)){pop(u,'被纏住','#8dffae');say(`${u.name} 被兩個人纏住，跑不掉`);continue}
  const c=[...paths(u).values()].filter(n=>!n.pass&&n.c<=5),v=n=>Math.min(6,...live(0).map(t=>dist(t,n)))*2-n.c*.1-(n.x>W-2||n.y<1||n.y>H-2?1.5:0),n=c.sort((a,b)=>v(b)-v(a))[0];if(n&&n.c>0){if(speed<50){focusOn(u.x,u.y);pop(u,'打了就跑','#ffcf9a');await sleep(350)}await walk(u,n);land(u);S.ev.skN=(S.ev.skN||0)+1}}
 if(speed<50&&S.ev.skN&&!S.ev.skT){S.ev.skT=1;{await talk(who('jy'),'簡雍','主公，他們不是要逃！\n烏桓騎兵打完就退開，讓我們打不到，等一下又會衝回來。');await talk(get('ty')?.hp>0?get('ty'):who('ty'),'田豫','一個人去追，只會被他們引走。\n要兩個人貼住一個，他就走不了；用步兵叫陣激怒他，他也不會退。')}}}
/* ----- 古墓：陷阱、崩塌 ----- */
const traps=()=>{if(!S.ev.tr){const o=[],bad=new Set([...ST().us,...ST().foe.map(f=>[f[1],f[2]]),...ST().chest].map(c=>c[0]+','+c[1]));for(let y=1;y<H-1;y++)for(let x=3;x<W-1;x++)if('pgw'.includes(cell(x,y))&&!bad.has(x+','+y))o.push([x,y]);S.ev.tr=o.sort(()=>Math.random()-.5).slice(0,RW.trap.n).map(([x,y])=>({x,y,s:0}))}return S.ev.tr};
const bearers=()=>S.units.filter(u=>!u.side&&u.bear), tombFall=()=>S.ev.fall?W-Math.max(0,(S.turn-S.ev.fall)*RW.tomb.step):99;
{const old=land;land=function(u){const b0=S?.chest?.filter(c=>c.open).length;old(u);if(!S||!ST())return;
 if(ST().tomb&&!u.side&&u.hp>0){if(S.chest.filter(c=>c.open).length>b0){u.bear=(u.bear||0)+1;const c=S.chest.find(c=>c.open&&c.x==u.x&&c.y==u.y);if(c)c.by=u.id}
  const t=traps().find(t=>t.s<2&&t.x==u.x&&t.y==u.y);if(t){t.s=2;if(speed<50)fxG(`<path d="M${u.x*C-30} ${u.y*C+12}l40 6M${u.x*C-34} ${u.y*C+28}l44 2M${u.x*C+80} ${u.y*C+20}l-42 4" stroke="#e8dcc0" stroke-width="4"/>`,500);rwHit(u,RW.trap.dmg,'牆上射出的暗箭射中')}
  for(const t of traps())if(!t.s&&dist(t,u)<=RW.trap.see){t.s=1;pop({x:t.x,y:t.y,hp:1},'機關','#ffe27a')}if(speed<50)drawHL()}
 if(ST().grain&&!u.side&&u.hp>0){const g=grains().find(g=>!g.b&&g.x==u.x&&g.y==u.y);if(g)burnG(g,u)}}}
/* 出口：最左邊兩排走得到的格子。崩塌之後才標出來，再替拿寶物的人畫出最近的路 */
const tombOut=()=>{const o=[];for(let y=0;y<H;y++)for(let x=0;x<2;x++)if(at(x,y).c)o.push([x,y]);return o};
function tombWay(u){const g=tombOut().filter(c=>c[0]==1).map(([x,y])=>({x,y,F:field(u,{x,y})})).sort((a,b)=>(a.F.get(key(u.x,u.y))??1e9)-(b.F.get(key(u.x,u.y))??1e9))[0];if(!g||!g.F.has(key(u.x,u.y)))return [];
 const l=[[u.x,u.y]];let c=[u.x,u.y];for(let i=0;i<60&&(c[0]!=g.x||c[1]!=g.y);i++){const n=DIR.map(([a,b])=>[c[0]+a,c[1]+b]).filter(p=>g.F.has(key(...p))).sort((a,b)=>g.F.get(key(...a))-g.F.get(key(...b)))[0];if(!n||g.F.get(key(...n))>=g.F.get(key(...c)))break;l.push(c=n)}return l}
function tombSvg(){if(!ST()?.tomb||!S.ev.fall||S.phase=='over')return '';const o=tombOut(),ys=[...new Set(o.filter(c=>c[0]==0).map(c=>c[1]))],mid=ys[ys.length>>1],my=((ys.filter(y=>!S.units.some(u=>u.hp>0&&u.x<2&&(u.y==y||u.y==y+1))).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0]??mid)+.5)*C;
 return o.map(([x,y])=>`<g transform="translate(${x*C} ${y*C})"><path d="M2 2h44v44H2z" fill="#58e08a" fill-opacity=".42" stroke="#c8ffd8" stroke-width="3"/><path d="M35 24H13m8-9l-9 9 9 9" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')
  +bearers().filter(u=>u.hp>0&&u.x>1).map(u=>{const l=tombWay(u);return l.length>1?`<path class="tway" d="M${l.map(([x,y])=>`${x*C+24} ${y*C+24}`).join('L')}" stroke="#c8ffd8" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`:''}).join('')
  +`<g transform="translate(${C} ${my})"><rect x="-34" y="-17" width="68" height="34" rx="5" fill="#0f4a2a" stroke="#c8ffd8" stroke-width="2.500"/><text text-anchor="middle" y="8" font-size="22" font-weight="900" fill="#fff">出口</text></g>`}
{const old=drawHL;drawHL=function(){old();if(!S||!ST())return;const s=tombSvg();if(s)$('hl').insertAdjacentHTML('afterbegin',s)}}
async function tombStart(){S.ev.fall=S.turn+1;say('古墓開始崩塌');if(speed<50){$('board').animate([{transform:'none'},{transform:'translate(-5px,3px)'},{transform:'translate(5px,-3px)'},{transform:'none'}],{duration:240,iterations:4});window.Snd?.fx('crit');await sleep(700);drawHL();const o=tombOut();focusOn(0,o[o.length>>1][1]);await sleep(600);await talk(who('jy'),'簡雍','地在搖！墓要塌了！\n出口在最左邊，綠色的格子就是。拿著寶物的人，快跟著路線跑！');const u=bearers().find(u=>u.hp>0);if(u)focusOn(u.x,u.y)}}
async function tombTurn(){const f=tombFall();for(const u of live())if(u.x>=f){rwHit(u,RW.tomb.dmg,'落石砸中');u.slow=3}if(speed<50){drawUnits();drawHL()}}
/* ----- 滾石 ----- */
const rockU=()=>ST()?.rock&&get(ST().rock);
function rockPlan(){const u=rockU();if(!u||u.hp<=0||u.conf)return;const rows=[...ST().rows].sort((a,b)=>live(0).filter(t=>t.y==b).length-live(0).filter(t=>t.y==a).length+(Math.random()-.5)*1.5).slice(0,RW.rock.n[S.diff||0]),c=[];for(const y of rows)for(let x=ST().rockX;x<W;x++)if(at(x,y).c)c.push([x,y]);S.rz={k:'rock',cells:c,rows};say(`${u.name}在山上推動巨石`)}
async function rockGo(){const z=S.rz;S.rz=null;if(!z)return false;window.Snd?.fx('crit');if(speed<50){drawHL();for(const y of z.rows)fxG(`<g><circle r="21" fill="#8a7e6c" stroke="#3a3228" stroke-width="3"/><path d="M-10-8l9 5-4 9M6-12l5 9" stroke="#3a3228" stroke-width="2.500" fill="none"/></g>`,760,[{transform:`translate(${ST().rockX*C}px,${y*C+24}px) rotate(0)`},{transform:`translate(${W*C+30}px,${y*C+24}px) rotate(900deg)`}]);await sleep(500)}
 const h=live(0).filter(t=>z.cells.some(([x,y])=>x==t.x&&y==t.y)).sort((a,b)=>b.x-a.x);for(const t of h){for(let i=0;i<RW.rock.push;i++)if(t.x+1<W&&at(t.x+1,t.y).c&&!unitAt(t.x+1,t.y))t.x++;rwHit(t,RW.rock.dmg[S.diff||0],'巨石撞下山','#e8d0a0')}if(!h.length)say('巨石滾過空蕩蕩的山路');if(speed<50)drawUnits();await sleep(350);
 if(speed<50&&!S.ev.rkT){S.ev.rkT=1;await talk(who('gaoy'),'高誘',`石頭是${rockU()?.name}放的，他就在高處。\n紅格先讓開。只要打倒他，就沒有人推石頭了！`)}return check()}
/* ----- 糧倉 ----- */
const grains=()=>S.ev.gr??=ST().grain.map(([x,y])=>({x,y,b:0})), burnt=()=>ST()?.grain?grains().filter(g=>g.b).length:0;
function burnG(g,u){g.b=1;forceFire(g.x,g.y);for(const[a,b]of DIR)if(Math.random()<.6&&FLAME[MAP[g.y+b]?.[g.x+a]])forceFire(g.x+a,g.y+b);pop(u||{x:g.x,y:g.y,hp:1},'糧倉燒了','#ffb04a');say(`${u?u.name+' 點燃':'火燒到'}糧倉，${grains().length-burnt()?`還有 ${grains().length-burnt()} 座`:'三座全毀了'}`);if(speed<50){window.Snd?.fx('fire');drawHL();drawOb()}}
{const o=dmgOf,p=spDmg;dmgOf=(a,d,...x)=>{const n=o(a,d,...x);return S&&a.side&&ST()?.grain?Math.max(5,Math.floor(n*(1-RW.grain.cut*burnt()))):n};spDmg=(a,d,k)=>{const n=p(a,d,k);return n&&S&&a.side&&ST()?.grain?Math.max(5,Math.floor(n*(1-RW.grain.cut*burnt()))):n}}
/* 代打（和自動測試）：派人開寶箱；開始崩塌以後，拿寶物的人先往出口跑，其他人斷後，附近沒有敵人就一起走 */
async function tombAI(){const near=(u,g)=>{const F=field(u,g);return [...paths(u).values()].filter(n=>!n.pass&&!(u.mv1&&n.c)).sort((a,b)=>(F.get(key(a.x,a.y))??1e9)-(F.get(key(b.x,b.y))??1e9)||a.c-b.c)[0]};
 const go=async(u,g)=>{const n=near(u,g);if(!n)return false;if(speed<50){look=u.id;focusOn(u.x,u.y)}if(n.c)await walk(u,n);land(u);if(await check())return true;
  if(u.hp>0&&!u.at1){const t=live(1).filter(e=>can(u,e)).sort((a,b)=>dmgOf(u,b)/b.hp-dmgOf(u,a)/a.hp)[0];if(t&&men(u)>.4)await battle(u,t)}u.acted=true;return await check()};
 const ok=u=>u.hp>0&&!u.acted&&!u.conf&&!u.mix;
 if(S.ev.fall){const out=tombOut(),exit=u=>out.filter(([x,y])=>{const v=unitAt(x,y);return !v||v==u}).map(([x,y])=>({x,y})).sort((a,b)=>{const d=c=>field(u,c).get(key(u.x,u.y))??1e9;return d(a)-d(b)})[0];
  for(const u of live(0).sort((a,b)=>!!b.bear-!!a.bear||a.x-b.x)){if(aHalt())return true;if(!ok(u))continue;if(!u.bear&&u.x<tombFall()-8&&live(1).some(e=>dist(e,u)<=mvOf(u)+2))continue;
   if(u.x<=1&&!u.bear){continue}const g=exit(u);if(g&&await go(u,g))return true}return S.phase=='over'}
 const used=new Set();for(const c of S.chest.filter(c=>!c.open&&!c.lost)){if(aHalt())return true;const u=live(0).filter(u=>ok(u)&&!used.has(u.id)).map(u=>[field(u,c).get(key(u.x,u.y))??1e9,u]).sort((a,b)=>a[0]-b[0]||(a[1]==hero())-(b[1]==hero()))[0];if(!u||u[0]>=1e9)continue;
  /* 太遠又還有很多敵人，先一起打，不要一個人衝 */
  if(u[0]>mvOf(u[1])&&live(1).some(e=>dist(e,u[1])<=6)&&S.turn<14)continue;used.add(u[1].id);if(await go(u[1],c))return true}
 return false}
/* ===== 接進回合 ===== */
{const old=team;team=async function(side){const st=S&&ST();if(!st)return old(side);
 if(side==0&&st.tomb&&(speed>40||autoRun)&&await tombAI())return;
 if(side==0&&speed>40&&st.grain){for(const u of live(0)){if(u.acted||u.conf||u.id=='lb')continue;const n=[...paths(u).values()].find(n=>!n.pass&&grains().some(g=>!g.b&&g.x==n.x&&g.y==n.y));if(n){await walk(u,n);land(u);u.acted=true;break}}}
 if(side==1){if(P&&speed<50&&(st.lvp||st.skirm||st.tomb||st.rock||st.grain))(P.met??={})[S.stage]=1;S.ev.lvN=0;S.ev.lvG2=S.ev.lvG;if(st.lvp)await lvRush();if(st.lvc){S.rz=null;const u=get('lvb');if(u&&u.hp>0&&!u.conf&&!u.mix&&await lvSkill(u))return}if(S.rz?.k=='lv'){const u=get('lvb');if(u&&u.hp>0&&!u.conf){if(await lvCharge(u))return}else S.rz=null}if(S.rz?.k=='rock'){if(rockU()?.hp>0){if(await rockGo())return}else S.rz=null}}
 const r=await old(side);if(side==1&&st.lvc&&S){lvFree(get('lvb'));if(S.ev.lvG2)S.ev.lvG=0}if(side!=1||!S||S.phase=='over')return r;if(st.skirm)await skirmBack();const u=lvU();if(u&&!st.lvc&&u.hp>0&&!u.conf&&lvPh(u)>1&&!(lvPh(u)==3&&san(u)))await lvPlan(u);if(st.rock)rockPlan();if(speed<50)drawHL();return r}}
{const old=turnEv;turnEv=async function(){await old();const st=ST();if(!st)return;const u=lvU();
 if(u&&u.hp>0){const p=lvPh(u);await lvTurn();if(!st.lvc&&p>1&&!S.ev.lv2){S.ev.lv2=1;if(speed<50){focusOn(u.x,u.y);await talk(u,'呂布',S.stage=='x4'?'虎牢關前，你們三個也攔不住我。今天一樣！':'有點意思。讓你們看看，什麼叫人中呂布！')}}
  if(!st.lvc&&p==3&&!S.ev.lv3){S.ev.lv3=1;if(speed<50){focusOn(u.x,u.y);window.Snd?.fx('ult');await talk(u,'呂布',S.stage=='x4'?'大耳賊，最無信義！我就是死，也要拉你墊背！':'擋我者死！');await talk(who('lb'),'劉備','他拚命了！二弟、三弟，一起圍住他！\n我們三個都在他兩格以內，他就使不開畫戟。')}}
  if(!st.lvc&&p==3){if(san(u)){delete u.bf.atk;S.rz=null;if(speed<50)pop(u,'被三英壓制','#8dffae');say('劉關張圍住呂布，他使不開畫戟')}else{u.bf.atk=[RW.lv.rage,2];if(speed<50)pop(u,'狂暴','#ff6a5a')}}}
 if(st.tomb&&S.ev.fall&&S.turn>S.ev.fall)await tombTurn();
 if(st.grain){for(const g of grains())if(!g.b&&burning(g.x,g.y))burnG(g);const n=burnt();if(n){for(const e of live(1))if(!e.boss||e.hp>e.max*.2){const q=Math.round(e.max*RW.grain.loss*n);if(e.hp>q+1){e.hp-=q}}say(`糧倉燒了 ${n} 座，敵軍餓著肚子，士兵開始逃跑`);if(speed<50){drawUnits();if(!S.ev.grT){S.ev.grT=1;await talk(get('ys')?.hp>0?get('ys'):who('ys'),'袁術','糧呢？朕的糧呢！……沒有飯，誰還肯打仗！')}}}
  if(n<grains().length&&S.turn>3&&S.turn%4==0){const l=[];for(let i=0;i<1+(S.diff?1:0);i++){const id=SEA.yuan.find(k=>!get(k));if(!id)break;const e=foeMake(st,S.lv,[id,0,5+i,{dl:-1,hpx:.6}]);[e.x,e.y]=freeNear(0,5+i,e);S.units.push(e);l.push(e)}if(l.length){say(`${l.map(e=>e.name).join('、')} 從糧倉補充的新兵趕到`);if(speed<50){drawUnits();for(const e of l)pop(e,'援軍','#ff9d8a');await sleep(400)}}}}}}
{const old=check;check=async function(){if(!S||S.phase=='over'||S.phase=='story'||!ST()?.tomb)return old();
 if(hero().hp<=0)return old();for(const c of S.chest)if(c.open&&c.by&&get(c.by)?.hp<=0){c.open=0;c.lost=1;c.x=-9;say(`${get(c.by).name}倒下，寶物被埋在墓裡`)}
 const got=S.chest.filter(c=>c.open||c.lost).length==S.chest.length;if(got&&!S.ev.fall)await tombStart();
 if(got){const b=bearers().filter(u=>u.hp>0&&S.chest.some(c=>c.open&&c.by==u.id));if(!b.length){await over(false,'寶物全都埋在墓裡了。');return true}if(b.every(u=>u.x<=1)){await over(true,`帶著寶物逃出古墓，用了 ${S.turn} 回合。`);return true}}return false}}
const rwTxt=()=>{const st=ST();if(!st)return '';const u=lvU();if(u&&u.hp>0&&S.phase!='story'){const p=lvPh(u);return p==1?'':p==2?(st.lvc?'':'　呂布：衝陣'):!st.lvc&&san(u)?'　呂布：被壓制':'　呂布：狂暴'}if(st.tomb)return S.ev.fall?`　崩塌中，帶著寶物跑到左邊`:`　寶箱 ${S.chest.filter(c=>c.open||c.lost).length} / ${S.chest.length}`;if(st.grain)return `　糧倉還有 ${grains().length-burnt()} 座`;return ''};
{const old=drawHL;drawHL=function(){old();if(!S||!ST())return;let s='';if(S.rz)s+=S.rz.cells.map(([x,y])=>`<path d="M${x*C+1} ${y*C+1}h46v46h-46z" fill="#ff2a10" fill-opacity=".3" stroke="#ff5a3a" stroke-width="2"/>`).join('');
 if(ST().tomb){for(const t of traps())if(t.s)s+=`<g transform="translate(${t.x*C} ${t.y*C})"><path d="M9 9h30v30H9z" fill="${t.s==2?'#3a3228':'#7a2a1c'}" fill-opacity=".75" stroke="#1c1410" stroke-width="2"/><path d="M16 16l16 16M32 16L16 32" stroke="${t.s==2?'#6a5e4c':'#ffcf9a'}" stroke-width="3"/></g>`;const f=tombFall();if(S.ev.fall){for(let y=0;y<H;y++)for(let x=Math.max(0,f-RW.tomb.step);x<W;x++)s+=x>=f?`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#1a120c" fill-opacity=".72"/>`:`<path d="M${x*C+1} ${y*C+1}h46v46h-46z" fill="#ff7a2a" fill-opacity=".22"/>`}}
 if(ST().grain)for(const g of grains())s+=`<g transform="translate(${g.x*C} ${g.y*C})">${g.b?'<path d="M8 40l6-14 8 6 7-12 11 20z" fill="#2a1c14"/>':'<path d="M7 40V22L24 8l17 14v18z" fill="#c89a4a" stroke="#4a2c10" stroke-width="2.500"/><path d="M4 23L24 6l20 17" fill="none" stroke="#7a4a1c" stroke-width="4"/><path d="M19 40V28h10v12z" fill="#5a3414"/><path d="M14 25h20" stroke="#4a2c10" stroke-width="2"/>'}</g>`;
 if(s)$('hl').insertAdjacentHTML('afterbegin',s)}}
/* ===== 關卡資料 ===== */
for(const[k,n,f,ab]of[['zlin2','骨進','骨',[62,70,70,30,40]],['fzx2','沙末汗','沙',[60,68,72,28,38]]]){PEOPLE[k]={id:k,name:n,flag:f,cls:'cav',st:[0,0,0,0,0]};POWER[k]=ab}
Object.assign(STAGES.s4,{lvp:1,hpx:1.1});Object.assign(STAGES.s4,{lvc:1,rage:.5,lvd:[{kill:1.65,inf:1.25,lb:1.2},{kill:2,inf:1.5,lb:1.4},{kill:2.5,inf:1.8,lb:1.7}],lvk:[[1,1],[1,2],[2,3]],rush:{n:6,with:[['chengl',{gr:1}],['weiyue',{gr:1}]]}});STAGES.s4.back.tip='他退回去了，城門也關上了。\n門一破，他一定會殺出來。打門的時候，別讓策士和弓兵站在門口。\n拖太久也不行，他等不及還會自己開門。';STAGES.s4.back.at=.5;
STAGES.s4.foe.find(f=>f[0]=='lvb')[3].hpx=4;
Object.assign(STAGES.a,{skirm:1,hpx:1.35,gr:1,waves:[{t:5,say:['qlj','繞到後面去，別跟他們硬碰！'],foe:[['zlin2',15,8,{}],['fzx2',12,0,{}]]}],tag:'游騎',max:16,desc:'烏桓騎兵南下，少年田豫死守漁陽。敵人來得快，去得也快。田豫撐到最後就會加入；他若撤退，可以再挑戰。過了虎牢關就錯過了。'});
{const s=STAGES.b;Object.assign(s,{tomb:1,tag:'古墓',max:24,goal:'打開兩口寶箱，把寶物帶出古墓',desc:'山谷裡有座古墓，藏著從前將軍陪葬的兩口寶箱。盜墓的人很多，走出來的很少。',
 pre:[['jy','聽說張燕也在找這座墓。墓裡有兩口寶箱，一口近，一口在最裡面。'],['zf','那還等什麼？搬了就走！'],['gaoy','等等，地上有幾塊石板顏色不對……走慢一點。']],
 post:[['','身後一聲悶響，整座墓塌成了平地。'],['zf','咳、咳……俺吃了一嘴的土！'],['lb','人都在就好。這些東西，總算重見天日。']]});TIPS.b='路窄，步兵可以擋住追兵。'}
Object.assign(STAGES.xb,{tag:'守橋',desc:'陳到帶著殘兵，一個人守著橋頭，不讓黃巾過河。賊兵一批接著一批，頭目劉辟在河對岸指揮。北邊有一處淺灘，可以繞過去。',max:22,
 map:['ttggggtaaatgggtttttt','tggggggaaaggggggtttt','ggggtttrrrtggggggttt','gggtttgrrrgttggggggt','ggttgggrrrggttgggggg','gpppgpgrrrggppggpppg','ppppppbbbbbpppppppgp','gpppgpbbbbbppgggpppg','ggttgggrrrggttgggggg','gggtttgrrrgttggggggt','ggggtttrrrttgggggttt','ttggggttrrrttttttttt'],
 us:[[18,6],[17,5],[17,7],[18,5],[18,7],[19,6]],guest:['chend',10,6],guestHp:1.7,
 foe:[['liup',1,6,{dl:1,hold:14,hpx:1.25}],['hey',6,6,{}],['hem',5,7,{}],['huangs',5,5,{hold:2}],['gongd',3,1,{hold:4}],['pyz',14,7,{}],['gh',14,4,{opt:6}]],
 waves:[{t:4,say:['liup','一個人也敢擋我？再上一批！'],foe:[['yuanc',0,6,{}],['zmc',0,7,{}]]},{t:7,say:['liup','輪流上，累死他！'],foe:[['bc',0,5,{}],['sz',0,7,{}]]},{t:10,say:['liup','怎麼還沒過橋！全都給我上！'],foe:[['pt',0,6,{}],['zn',0,5,{}]]}],
 pre:[['chend','三天了……這座橋，誰也別想過。'],['liup','陳到！你只有一個人，我有的是人，看你撐到什麼時候！'],['lb','好漢子。一隊去橋上幫他，另外找幾個人從北邊的淺灘繞過去！']]});TIPS.xb='橋只有兩格寬。敵軍一批接一批，打倒劉辟才會結束。';
Object.assign(STAGES.xc,{rock:'wud',rows:[5,6,7],rockX:7,desc:'臧霸據守泰山，山路一層比一層高。商旅都說，走到半山腰，山會自己動。'});
{const f=STAGES.xc.foe.find(f=>f[0]=='wud');f[1]=11;f[2]=4;TIPS.xc='正面的路短，北邊的路遠，但是沒什麼人守。拒馬可以用火燒。'}
Object.assign(STAGES.xa,{tag:'燒糧',grain:[[3,2],[2,10],[8,1]],desc:'袁術得了傳國玉璽，在壽春稱帝。他的兵多得打不完，可是十幾萬張嘴，每天都要吃飯。',
 pre:[['ys','朕乃天命所歸！織席販履之徒，也敢來見駕？'],['zf','呸！撿塊石頭就當皇帝，俺先敲碎你的牙！'],['sunq','他的兵一批接一批，硬打打不完。看到那三座糧倉了嗎？走過去點把火，或是放火計燒過去。'],['lb','兵分幾路。先斷他的糧！']]});TIPS.xa='走到糧倉上就能點火，火計也燒得到。注意風向，別燒到自己人。';

/* 各關可以用 lvd 換掉無雙的倍率 [普通,困難,修羅]，各是 {kill:一般,inf:步兵,lb:劉備} */
const lvDm=()=>ST().lvd?.[S.diff||0]||RW.lv;
/* 呂布的無雙：他主動攻擊時，除了步兵，誰都幾乎擋不住一下。劉關張都在兩格以內時減半 */
{const old=dmgOf;dmgOf=(a,d,...x)=>{const n=old(a,d,...x);return S&&a.id=='lvb'&&ST()?.lvp&&S.phase=='enemy'?Math.floor(n*(d.cls=='inf'?lvDm().inf:d.id=='lb'?lvDm().lb:lvDm().kill)*(san(a)?RW.lv.san:1)*(ST().lvm||1)):n}}
{const old=drawInfo;drawInfo=function(){old();const u=S&&get(look);if(u&&u.id=='lvb'&&ST()?.lvp&&u.hp>0)$('info').querySelector('.dim')?.insertAdjacentHTML('beforebegin','<p class="ult">無雙：他主動攻擊時，一擊就能打垮一隊人，只有步兵扛得住'+(u.free?'。狂暴中，移動沒有距離限制，四面都被堵住才走不了。每回合行動兩次'+(S.ev.lvG?'。剛狂暴，下次行動結束前受到的傷害減半':''):'')+(!u.free&&lvKmax()?`。連斬：打倒一隊人就馬上再行動，這回合最多再動 ${lvKmax()} 次。劉備、關羽、張飛都在他 2 格內就使不出來`:'')+'</p>')}}
STAGES.s4.pre.push(['gsy','聯軍派出去的幾員大將，都是一個照面就被他挑下馬。'],['zjg','騎兵弓兵挨他一戟就沒了。末將帶步卒舉盾叫陣，把他引過來，還能撐幾下。'],['jy','市集賣的護身散記得先喝。傷兵我來救，他一倒下，大家就完了。']);

/* 下邳的呂布：一樣是無雙，其他敵軍減一點，壓力集中在他身上 */
Object.assign(STAGES.x4,{lvp:1,lvm:1.35,hpx:1.25,sea:3});
STAGES.x4.pre.splice(-1,0,['zl','（溫侯的戟，挨一下就站不起來了。）'],['zjg','虎牢關那一戟，末將還記得。步卒舉盾叫陣，護身散先喝，把他引住。']);
/* ===== 難度標準：自動測試的勝率，普通 85%、困難 70%、修羅 20%；章末大魔王要更難（s4 呂布兵力由使用者指定加倍，電腦不懂得防連斬，勝率只能參考）=====
 [普通,困難,修羅] 是敵軍兵力的倍率。改了地圖或敵軍以後，用 t/tune.py 重新量過再填 */
const DXT={s1:[1.32,1.28,1.19],s2:[1.4,1.11,1.01],zz:[1.27,1,1.01],s3:[1.13,1.13,1.29],s4:[.6,.62,.62],a:[1.11,1,1.14],b:[1.1,1,.97],c:[1.64,1.44,1.25]};
for(const k in DXT)STAGES[k].dx=DXT[k];
