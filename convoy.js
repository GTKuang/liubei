'use strict';
/* ===== 護送商隊：三輛馬車自己沿著林道走，獵豹躲在路旁，馬車靠近才撲出來 =====
 馬車在每次輪到我軍之前走 CV.mv 格；旁邊（前後左右）有野獸，馬不敢走。
 獵豹現身後，先輪到我軍，才換牠們攻擊。我軍先走到藏身處 CV.see 格以內，就會提早發現，牠們會亂一回合。
 位置每次隨機。最後一批前後夾擊。翻兩輛就輸；到得越多，謝禮越多 */
const CV={mv:4,see:2,near:3,hit:3,gold:300,lose:2,
 /* x 範圍、幾隻；pair：同時從後面再來一批 */
 dens:[{x:[9,11],n:2},{x:[15,17],n:2},{x:[24,26],n:3},{x:[31,32],n:3,king:1,pair:[22,2]}]};
const CVM=(()=>{const w=36,h=14,m=Array.from({length:h},()=>Array(w).fill('t')),top=x=>x<8?6:x<11?5:x<16?4:x<24?5:x<27?7:x<31?8:7,set=(x,y,c)=>{if(m[y]?.[x])m[y][x]=c};
 for(let x=0;x<w;x++){const a=Math.min(top(x),top(Math.max(0,x-1))),b=Math.max(top(x),top(Math.max(0,x-1)))+1;for(let y=a-1;y<=b+1;y++)set(x,y,'g');for(const y of[a-2,b+2])if((x*7+y*3)%5<2)set(x,y,'g')}
 for(let x=0;x<w;x++){const a=Math.min(top(x),top(Math.max(0,x-1))),b=Math.max(top(x),top(Math.max(0,x-1)))+1;for(let y=a;y<=b;y++)set(x,y,'p')}
 for(let x=0;x<w;x++){set(x,0,'M');set(x,h-1,'M');if((x*5)%7<3){set(x,1,'m');set(x,h-2,'m')}}
 for(let y=1;y<h-1;y++)for(const x of[20,21])set(x,y,y==5||y==6?'B':y==10?'s':'r');
 for(const[x,y]of[[13,9],[14,9],[14,10],[28,4],[29,4],[28,3],[5,10],[6,10],[18,8]])set(x,y,'m');return m.map(r=>r.join(''))})();
STAGES.cv={n:'護送商隊',kind:'side',tag:'護衛',at:'zhuo',need:'s2',lv:[3,9],cap:6,max:24,sea:0,conv:1,field:'林道',goal:'護送馬車走到右邊的出口，最多只能翻一輛',
 desc:'村民湊了三車乾貨，要拉到鄰縣去賣。路要穿過一大片林子，最近進去的人，有好幾個沒出來。馬車到得越多，謝禮越多。',
 map:CVM,us:[[7,6],[7,7],[4,5],[4,8],[2,5],[2,8]],foe:[],
 pre:[['','村民：「將軍，這三車貨是全村湊出來的。賣掉了，冬天才有米下鍋。」'],['zf','不就是趕車嗎？俺一個人就行！'],['','村民：「林子裡不太平……上個月進去的人，只有馬自己跑回來。」'],['lb','車走得慢，我們前後都要有人。大家打起精神。']],
 post:[['','馬車出了林子，遠遠看得到市集的炊煙。'],['','村民：「多虧各位將軍！這點心意，請一定要收下。」'],['lb','快去吧，趕得上早市。']],
 win:{gold:400,iron:1,drop:[1]}};
TIPS.cv='車隊拉得很長，走得又慢。想一想誰走前面探路，誰留在車旁邊。';
BRF.cv={lose:['翻了兩輛馬車','天黑前沒有走出林子'],how:['馬車每回合自己往前走 4 格，旁邊有野獸時，馬不敢走。','馬車大約撐得住兩三次攻擊。可以治療，也可以給傷藥。','步兵貼在車旁邊，會替馬車擋下攻擊。',[()=>S.ev.cva,'派人走在前面搜路旁的樹林，能先把獵豹找出來，牠們會亂一回合。'],[()=>S.ev.cvb,'獵豹也會從後面追上來，尾車旁邊要留人。']],got:['三輛都到：得到坐騎白鹿，還有白鹿皮、鹿茸和神行散']};
const wagOf=()=>S.units.filter(u=>u.cls=='wag'&&u.hp>0), cvLost=()=>S.cv.n-S.ev.cvin-wagOf().length;
{const old=build;build=function(id,t){const s=old(id,t),st=STAGES[id];if(!st.conv)return s;s.ev.cvin=0;s.cv={n:3,dens:[]};const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const road=x=>{const l=[];for(let y=0;y<s.map.length;y++)if('pB'.includes(s.map[y][x]))l.push(y);return l},spot=(x,up)=>{const r=road(x);return [x,up?r[0]-3:r.at(-1)+3]};
 CV.dens.forEach((d,i)=>{const x=ri(...d.x),up=Math.random()<.5,p=spot(x,up);s.cv.dens.push({x:p[0],y:p[1],n:d.n,king:d.king||0,g:i});if(d.pair){const q=spot(ri(d.pair[0],d.pair[0]+2),!up);s.cv.dens.push({x:q[0],y:q[1],n:d.pair[1],g:i,back:1})}});
 [[5,6],[3,7],[1,6]].forEach(([x,y],i)=>{const u=make('wag'+i,s.lv,0,{x,y,eq:{},es:{atk:0,mat:0,def:0,mdf:0,ab:[0,0,0,0,0],e:{}},guest:1,sheep:1,acted:true,mv1:1,at1:1,sx:x,sy:y});s.units.push(u)});
 const S0=S,M0=MAP;S=s;MAP=s.map;bdf=s.diff||0;const w=foeMake(st,s.lv,cvLeo(1,0,0)),e=wagOf();for(const u of e)u.max=u.hp=Math.round(dmgOf(w,u)*CV.hit/5)*5;S=S0;MAP=M0;return s}}
const cvLeo=(i,x,y,o={})=>['leo'+i,x,y,{eq:{},es:{atk:0,mat:0,def:0,mdf:0,ab:[0,0,0,0,0],e:{...BST.leo.e}},hold:0,hpx:.85,...o}];
/* 獵豹撲出來。seen：我軍先發現 */
async function cvGo(d,seen){bdf=S.diff||0;const l=[],n=d.n+(d.g>1?DIFF[bdf].wave||0:0);d.done=1;for(let k=0;k<n;k++){let i=d.king&&!k?0:1;while(get('leo'+i))i++;if(!PEOPLE['leo'+i])break;const u=foeMake(ST(),S.lv,cvLeo(i,d.x,d.y,d.king&&!k?{dl:2,hpx:1.9}:{}));[u.x,u.y]=freeNear(d.x,d.y,u);u.sx=u.x;u.sy=u.y;if(seen)u.conf=2;S.units.push(u);l.push(u)}
 const first=!S.ev.cva;S.ev.cva=1;if(d.back)S.ev.cvb=1;say(seen?'在路旁的林子裡發現了獵豹':d.back?'獵豹從後面追上來了':'路旁的林子裡撲出獵豹');
 if(speed<50){sel=reach=aim=null;window.Snd?.fx(seen?'conf':'duel');drawUnits();focusOn(d.x,d.y);for(const u of l)pop(u,seen?'被發現！':'獵豹！',seen?'#8df0ae':'#ff9d8a');await sleep(900);
  if(first)await talk(who('jy'),'簡雍',seen?'找到了！是獵豹！牠們還沒站穩，快動手！':'是獵豹！牠們一直躲在林子裡等車經過！\n別讓牠們咬到馬車！');else if(d.back)await talk(who('zf'),'張飛','後頭也有！這些畜生還懂得前後夾擊？！')}}
/* 馬車靠近哪一處 */
async function cvTrig(){for(const d of S.cv.dens)if(!d.done&&!d.back&&wagOf().some(w=>Math.abs(w.x-d.x)<=CV.near)){for(const e of S.cv.dens.filter(e=>e.g==d.g&&!e.done))await cvGo(e)}}
/* 我軍搜到 */
async function cvSee(a){if(!S||S.phase!='player'||!ST()?.conv||!a||a.side||a.sheep||a.hp<=0)return;const d=S.cv.dens.find(d=>!d.done&&dist(a,d)<=CV.see);if(!d)return;busy=true;await cvGo(d,1)}
async function cvMove(){const ex=[];for(let y=0;y<H;y++)if(cell(W-1,y)=='p')ex.push({x:W-1,y});
 for(const u of wagOf().sort((a,b)=>b.x-a.x)){look=u.id;focusOn(u.x,u.y);if(live(1).some(e=>dist(e,u)==1)){if(speed<50)pop(u,'馬不敢走','#ffd0a0');say(`${u.name} 旁邊有野獸，馬不敢走`);await sleep(350);continue}
  const F=ex.map(e=>field(u,e)),v=n=>Math.min(...F.map(f=>f.get(key(n.x,n.y))??1e9)),on=n=>'pB'.includes(cell(n.x,n.y)),n=[...paths(u).values()].filter(n=>!n.pass&&on(n)).sort((a,b)=>v(a)-v(b)||a.c-b.c)[0];
  if(n&&v(n)<v(u))await walk(u,n);else if(speed<50)pop(u,'路被擋住','#ffd0a0');u.sx=u.x;u.sy=u.y;
  if(u.x==W-1){S.ev.cvin++;say(`${u.name} 平安走出林子`);if(speed<50){pop(u,'到了！','#8df0ae');await sleep(700)}S.units=S.units.filter(q=>q!=u);els.get(u.id)?.remove();els.delete(u.id);look=hero().id;if(speed<50)drawUnits()}}}
{const old=turnEv;turnEv=async function(){await old();if(!S||S.phase=='over'||!ST()?.conv)return;await cvMove();if(await check())return;await cvTrig()}}
{const old=check;check=async function(){if(S&&S.phase!='over'&&S.phase!='story'&&ST()?.conv&&S.cv&&hero().hp>0){if(cvLost()>=CV.lose){await over(false,'翻了兩輛馬車，村民的貨全毀了。');return true}
 if(!wagOf().length){const n=S.ev.cvin;await over(true,`${n==3?'三輛馬車都':n+' 輛馬車'}平安走出林子，用了 ${S.turn} 回合。`);return true}}return old()}}
{const a=after;after=async function(u,k){if(k=='at1')await cvSee(u);return a(u,k)};const f=finish;finish=async function(u){await cvSee(u);return f(u)}}
{const old=over;over=function(w,y,...z){if(!w&&S&&ST()?.conv&&/^期限已過/.test(y||''))y='天黑了，馬車還困在林子裡。';return old(w,y,...z)}}
{const old=drawGoal;drawGoal=function(){let s=old();if(!ST()?.conv)return s;for(let y=0;y<H;y++)if(cell(W-1,y)=='p')s+=`<g transform="translate(${(W-1)*C} ${y*C})"><path d="M3 3h42v42H3z" fill="#fff3c4" opacity=".3"/><path d="M3 3h42v42H3z" fill="none" stroke="#fff3c4" stroke-width="4"/><path d="M12 24h22m-9-9l9 9-9 9" stroke="#8b2a22" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;return s}}
{const old=raidWin;raidWin=function(st,got,L){const r=old(st,got,L);if(!st.conv)return r;const n=S.ev.cvin,g=n*CV.gold,d=S.units.filter(u=>u.cls=='leo'&&u.hp<=0).length;P.gold+=g;P.ren+=n>2?2:1;got.push(`${n} 輛馬車到達，村民多給 ${g} 金，仁德加 ${n>2?2:1}`);
 if(d){const q=d;(P.mats??={}).bao=(P.mats.bao||0)+q;got.push(`${MATS.bao} ${q} 張`)}P.food??={};P.food.baodan=(P.food.baodan||0)+2;got.push('豹子膽 2 份');if(n==3){if(!seen('m_deer0'))gotIt(uniq('m_deer0',L),got);else gotIt(forge(teamKind(),2,L),got);P.mats??={};P.mats.lu=(P.mats.lu||0)+1;P.food.lurong=(P.food.lurong||0)+1;P.food.shenxing=(P.food.shenxing||0)+2;got.push('村民的謝禮：白鹿皮 1 張、鹿茸 1 份、神行散 2 份')}return r}}
{const old=scout;scout=function(id){const s=old(id);return STAGES[id]?.conv?s.replace(/敵軍 <b>0<\/b> 隊：/,'路上看不到敵人').replace('紅點是敵軍，',''):s}}
/* 開場沒有敵人，「敵人海」不用補人 */
{const old=foesOf;foesOf=function(id,n,...z){return STAGES[id]?.conv?[]:old(id,n,...z)}}
