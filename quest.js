'use strict';
/* ===== 獵豹套裝的取得：每樣材料只要拿一次，每樣玩法都不同 =====
 P.yq：m 拿過的材料、silk 月蠶絲到手、sewn 縫好了（這時三件才會隱身） */
const YMAT={yzl:'朱雀翎',yms:'夜明砂',yhl:'火龍鱗',ycj:'寒鐵扣',ybj:'白虎筋',ysc:'無聲草'};
Object.assign(MATS,YMAT);
const YCRAFT={y_kui:{yin:1,yzl:1,yms:1},y_jia:{yin:1,yhl:1,ycj:1},y_ku:{yin:1,ybj:1,ysc:1}};
const YHINT={yin:['看不見的東西身上，才有看不見的皮。','壽春「無影豹」，打贏一次就有三張'],
 yzl:['會燒的鳥，死過一次才肯掉毛。','朱雀台，打倒朱雀'],yms:['熊睡覺的地方，最裡面會發光。人一多，光就不見了。','黑熊洞深處，獨自走過去拿，3 格內不能有隊友'],
 yhl:['牠飛累了落地的時候，鱗片是鬆的。','赤龍原，火龍飛走落地後，下一回合內打中牠，再打贏'],ycj:['海上的人拿它扣船纜。動作慢了，他們就把東西沉到海裡。','打贏任何一處海賊，10 回合以內'],
 ybj:['牠撲下來的時候，要是有人倒下，筋就斷了。','白虎嶺，打贏白虎，而且沒有人被「撲殺」打倒'],ysc:['長在蛇窩的爛泥裡，走到旁邊才看得到。','大澤蛇窟的泥沼，每次長在不同的地方']};
for(const k in YCRAFT){UNI[k].craft=YCRAFT[k];const i=CRAFT.indexOf(k);if(i>=0)CRAFT.splice(i,1);UNI[k].from='皮匠的「看不見的衣服」，材料要到各處去找'}
const yMine=()=>P.yq&&!P.yq.sewn, yNeed=k=>!!P?.yq&&!P.yq.m[k]&&!P.yq.sewn, yTest=()=>typeof TestReal!='undefined'&&!!TestReal, yWant=k=>yTest()||yNeed(k);
const ySewn=()=>!P||yTest()||!!P.yq?.sewn, yAll=()=>YSET.every(seen);
const yGive=(k,got,why='')=>{if(!yNeed(k))return;P.yq.m[k]=1;P.mats[k]=(P.mats[k]||0)+1;got.push(`得到${MATS[k]}${why}`)};
function yOpen(got){if(P.yq)return;P.yq={m:{}};got?.push('這皮在手上會變色。拿去給城裡的皮匠看看');for(const[k,id]of[['yzl','zque'],['yhl','drg'],['ybj','bhu']])if(P.done[id])yGive(k,got||[],'（之前打倒牠時留下的）')}
{const old=fixOld;fixOld=function(p){old(p);if(!p.yq&&(p.mats?.yin||YSET.some(k=>p.seen?.includes(k)))){const o=P;P=p;yOpen();if(YSET.every(k=>p.seen?.includes(k))){p.yq.sewn=1;p.done.si=1}P=o}}}
{const old=setFx;setFx=function(u){old(u);if(u.es?.e.cloak&&!ySewn()){u.es.e={...u.es.e};delete u.es.e.cloak}}}
EFF.yset=()=>`獵豹套裝：穿兩件招架、閃躲率再加 ${CLK.parry}%；${P?.yq?.sewn?'穿滿三件能隱身':'縫上月蠶絲以後，穿滿三件能隱身'}`;

/* ----- 戰場上的東西：S.item={k,x,y,alone,see}，停在上面就撿起來 ----- */
const flood=(map,[a,b])=>{const d=new Map([[a+','+b,0]]),q=[[a,b]];while(q.length){const[x,y]=q.shift();for(const[i,j]of DIR){const X=x+i,Y=y+j,k=X+','+Y;if(!T[map[Y]?.[X]]?.c||d.has(k))continue;d.set(k,d.get(x+','+y)+1);q.push([X,Y])}}return d};
{const old=build;build=function(id,t){const s=old(id,t),st=STAGES[id];if(speed>50)return s;const h=st.hk,F=()=>[...flood(s.map,st.us[0])].map(([k,d])=>[...k.split(',').map(Number),d]).filter(([x,y])=>!s.units.some(u=>u.x==x&&u.y==y));
 if(h=='bear'&&yWant('yms')){const l=F().filter(([x,y])=>DIR.filter(([a,b])=>T[s.map[y+b]?.[x+a]]?.c).length<=2).sort((a,b)=>b[2]-a[2]),c=pickOf(l.slice(0,4));if(c)s.item={k:'yms',x:c[0],y:c[1],alone:3}}
 if(h=='snake'&&yWant('ysc')){const c=pickOf(F().filter(([x,y,d])=>s.map[y][x]=='s'&&d>=9));if(c)s.item={k:'ysc',x:c[0],y:c[1],see:2}}return s}}
const itemSeen=()=>{const i=S?.item;return !!i&&!i.got&&(i.see?live(0).some(u=>dist(u,i)<=i.see):!S.dark||live(0).some(u=>S.cave?mzSee(u,i):dist(u,i)<=SIGHT))};
{const old=land;land=function(u){old(u);const i=S.item;if(!i||i.got||u.side||u.hp<=0||u.x!=i.x||u.y!=i.y)return;if(i.alone&&live(0).some(v=>v!=u&&dist(u,v)<=i.alone)){pop(u,'光不見了','#cfd8dc');say(`${u.name} 走近，光卻滅了。好像人一多就不亮`);return}
 i.got=1;pop(u,MATS[i.k]||'月蠶絲','#ffe27a');say(`${u.name} 拿到了${MATS[i.k]||'月蠶絲'}`);window.Snd?.fx('chest');if(i.k=='silk')silkGot();if(speed<50)draw()}}
{const old=markSvg;markSvg=function(){let s=old();if(itemSeen()){const i=S.item,c={yms:'#8ff0e0',ysc:'#a8d86a',silk:'#fff'}[i.k];s+=`<g transform="translate(${i.x*C+24} ${i.y*C+24})"><circle r="19" fill="${c}" opacity=".35"/><circle class="itg" r="13" fill="none" stroke="${c}" stroke-width="3"/>${i.k=='ysc'?'<path d="M-8 12q0-14-4-20M0 12V-14M8 12q0-12 5-18" stroke="#3f6a1c" stroke-width="4" fill="none" stroke-linecap="round"/>':i.k=='silk'?'<ellipse rx="9" ry="6" fill="#f4efff" stroke="#8a7ab8" stroke-width="2"/><path d="M-6-3q6 3 12 0M-7 0h14M-6 3q6-3 12 0" stroke="#b8a8e0" stroke-width="1.500" fill="none"/>':'<path d="M0-12l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#eafffb"/>'}</g>`}return s+snkSvg()}}
/* 火龍：落地後的下一回合內打中牠 */
{const old=drFly;drFly=async function(u){S.ev.flyT=S.turn;const r=await old(u);if(yWant('yhl')&&speed<50&&!S.ev.scale){pop(u,'鱗片鬆了','#ffcf4a');say('火龍重重落地，身上的鱗片鬆了')}return r}}
{const old=hurt;hurt=function(t,...z){const r=old(t,...z);if(t.cls=='drg'&&S.phase=='player'&&S.ev.flyT===S.turn-1&&!S.ev.scale){S.ev.scale=1;if(yWant('yhl')){pop(t,'鱗片掉了！','#ffe27a');say('一片火龍鱗掉了下來。打贏就能帶走')}}return r}}
/* 白虎：撲殺沒有打倒任何人 */
{const old=shareHit;shareHit=async function(u){const l=live(0),r=await old(u);if(l.some(m=>m.hp<=0))S.ev.shDie=1;return r}}
/* 打贏以後給材料 */
{const old=huntEnd;huntEnd=function(st,got,L){const n=P.mats.yin||0;old(st,got,L);if(st.hk=='yin'){P.mats.yin=n;const own=n+YSET.filter(seen).length;if(own<3){P.mats.yin=3-YSET.filter(seen).length;const i=got.findIndex(t=>t.includes('隱豹皮'));if(i>=0)got[i]=got[i].replace(/隱豹皮 \d+ 張/,`隱豹皮 ${3-own} 張`)}else{P.mats.bao=(P.mats.bao||0)+3;const i=got.findIndex(t=>t.includes('隱豹皮'));if(i>=0)got[i]=got[i].replace(/隱豹皮 \d+ 張/,'豹皮 3 張')}yOpen(got)}
 if(S.item?.got)yGive(S.item.k,got)}}
{const old=raidWin;raidWin=function(st,got,L){old(st,got,L);const id=S.stage;if(id=='zque')yGive('yzl',got);
 if(id=='drg'&&yNeed('yhl'))S.ev.scale?yGive('yhl',got):got.push('火龍鱗跟著身體一起燒掉了。要趁牠剛落地的時候打');
 if(id=='bhu'&&yNeed('ybj'))S.ev.shDie?got.push('有人被撲倒，白虎筋斷了'):yGive('ybj',got);
 if(st.kind=='den'&&DENS[st.at]?.sea&&yNeed('ycj'))S.turn<=10?yGive('ycj',got):got.push('海賊把寒鐵扣沉到海裡了。要更快一點');
 if(id=='si'){P.yq??={m:{}};P.yq.silk=1;got.push('得到月蠶絲。回去找皮匠，把三件縫在一起')}}}

/* ----- 皮匠的任務 ----- */
function yPanel(){const c=inCity(),L=Math.max(1,avgLv());if(!P.yq)return P.done.x3?`<h3 class="sep">看不見的衣服</h3><p class="dim">皮匠壓低聲音：「聽說壽春有一群看不見的豹子。要是能拿到牠的皮……」</p>`:'';
 const row=(k,own)=>{const h=own||P.yq.m[k]||k=='yin'&&(P.mats.yin||0)>0,n=P.mats[k]||0;return `<li class="${h?'on':''}"><b>${h?'✓ ':''}${MATS[k]}</b><br><span class="dim">「${YHINT[k][0]}」${h?`<br>${YHINT[k][1]}`:''}</span></li>`};
 const done=YSET.filter(seen).length;return `<h3 class="sep">看不見的衣服</h3><p>${P.yq.sewn?'皮匠：「我這輩子，就做過這麼一套。」三件穿在同一個人身上就能隱身。':`皮匠：「這種皮，光有皮不夠。你把這些東西找來，每樣一份就好。」`}</p>
 ${P.yq.sewn?'':`<ul class="yq">${YSET.map(k=>{const own=seen(k);return `<li>${itIcon(uniq(k,L))}<div><b style="color:${RAR[4].c}">${UNI[k].n}</b>${own?'　<span class="got">做好了</span>':''}<ul>${Object.keys(YCRAFT[k]).map(m=>row(m,own)).join('')}</ul></div>${own?'':`<button data-h="craft" data-k="${k}" ${!c||!canCraft(k)?'disabled':''}>製作</button>`}</li>`}).join('')}</ul>
 ${done<3?'':P.yq.silk?`<div class="rowb"><button class="main" data-h="ysew" ${c?'':'disabled'}>${c?'把三件縫在一起':'要回城裡找皮匠'}</button></div>`:'<p class="got">皮匠：「還缺一樣，月蠶絲。袁術的庫房裡有一卷。人去多了一定被發現，只能一個人去。」<br>壽春出現新的支線「盜絲」。</p>'}`}`}
{const old=hubHide;hubHide=function(){return yPanel()+old()}}
{const old=craftGo;craftGo=async function(k){await old(k);if(YSET.includes(k)&&yAll()&&yMine()){P.done.ysew=1;save();drawHub();await talk(null,'皮匠','三件都做好了。但是，總覺得少了什麼。\n是線。普通的線縫不住這種皮，要用月蠶絲。袁術的庫房裡有一卷，誰都不准碰。\n人去多了一定被發現。只能一個人去。')}}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-h=ysew]');if(!b||b.disabled)return;P.yq.sewn=1;P.party.forEach(refit);window.Snd?.fx('level');save();drawHub();await talk(null,'皮匠','最後一針縫下去，衣服從我手上不見了。\n……還在，我摸得到。\n\n獵豹套裝完成。三件穿在同一個人身上，敵人就看不見他。')});
/* 需要的地方優先出現；皮夠了，無影豹就不再來 */
const yHunt=k=>k=='bear'&&yNeed('yms')||k=='snake'&&yNeed('ysc')||k=='yin'&&!P.yq;

/* ===== 盜絲：一個人潛進庫房 =====
 巡邏的人走固定的路，看得到前方 3 格（牆會擋住視線）；站在火光裡，7 格外也看得到。被看見就會敲鑼，整座庫房的人都來抓 */
const SNK={near:3,far:7,me:9,step:3,mul:3};
const SNM=(()=>{const g=Array.from({length:13},()=>Array(21).fill('W'));for(const y of[1,4,7,8,11])for(let x=1;x<20;x++)g[y][x]='c';for(const x of[1,5,9,14,19])for(let y=1;y<12;y++)g[y][x]='c';for(const[x,y]of[[3,3],[7,5],[12,6],[16,5],[7,10],[12,9],[16,10],[3,6],[16,2],[11,3],[3,9],[7,2]])g[y][x]='c';return g.map(r=>r.join(''))})();
const SNR=[[[5,1],[9,1],[9,4],[5,4]],[[9,4],[14,4],[14,7],[9,7]],[[14,1],[19,1],[19,4],[14,4]],[[5,4],[9,4],[9,8],[5,8]],[[5,8],[14,8],[14,11],[5,11]],[[14,7],[19,7],[19,11],[14,11]],[[14,4],[19,4],[19,7],[14,7]]];
const snLoop=r=>{const o=[];r.forEach(([x,y],i)=>{const[a,b]=r[(i+1)%r.length];while(x!=a||y!=b){o.push([x,y]);x+=Math.sign(a-x);y+=Math.sign(b-y)}});return o};
STAGES.si={n:'盜絲',kind:'side',tag:'潛行',at:'sc',need:['ysew'],lv:[10,20],cap:1,max:34,sea:0,sneak:1,nt:1,goal:'偷到月蠶絲，再走回進來的地方',
 desc:'袁術把一卷月蠶絲鎖在庫房最裡面。只能一個人去。不用打倒任何人，別讓巡邏的人看見就好。\n每次去，巡邏的路線都不一樣。',map:SNM,us:[[1,11]],foe:[],torch:[[9,4],[14,7],[5,7]],exit:[[1,11],[1,10],[2,11]],
 pre:[['','三更。庫房的側門虛掩著，裡面有腳步聲，一來一回。'],['jy','我只能送到這裡了。看清楚他們往哪裡走，再動。']],
 post:[['','走出側門時，天還沒亮。沒有一個人知道你來過。']],win:{gold:0}};
TIPS.si='紅格是巡邏兵現在看得到的地方，白點是他們下一步要走的路。輪到他們走動時，被看見就會敲鑼。';
BRF.si={how:['紅格是現在看得到的地方，白點是每個巡邏兵下一回合要走的三步。停下來之前，先看他們會不會走過來。','牆會擋住視線，躲進牆邊的凹處。','停在火把那格就能弄熄它，暗了才好走。','沒發現你的巡邏兵，被你攻擊時受到三倍傷害。一次打不倒，他就會敲鑼。','拿到絲以後，巡邏的方向會全部反過來。']};
{const old=foesOf;foesOf=function(id,n){return STAGES[id]?.sneak?[]:old(id,n)}}
const sneakOn=()=>!!(S?.sneak&&!S.wake);
{const old=build;build=function(id,t){const st=STAGES[id],s=old(id,t);if(!st.sneak)return s;s.sneak=1;s.item={k:'silk',x:19,y:1};bdf=s.diff||0;const R=[...SNR.keys()].sort(()=>Math.random()-.5),need=[2,6].includes(R[0])||[2,6].includes(R[1])?R:[pickOf([2,6]),...R.filter(i=>i!=2&&i!=6)],n=4,h=s.units[0];
 for(let i=0;i<n;i++){const L=snLoop(SNR[need[i]]),d=Math.random()<.5?1:-1,ok=L.map((c,j)=>j).filter(j=>Math.abs(L[j][0]-1)+Math.abs(L[j][1]-11)>8&&!s.units.some(u=>u.x==L[j][0]&&u.y==L[j][1])),p=pickOf(ok),u=foeMake(st,s.lv,[SEA.yuan[i],...L[p],{cls:'inf',dl:0,tch:i<2+(s.diff>0?1:0)?1:0}]);Object.assign(u,{lp:L,li:p,ld:d,sx:u.x,sy:u.y});s.units.push(u)}return s}}
/* 看不看得到：直線上有牆就擋住 */
function snLos(a,b){let x=a.x,y=a.y;const dx=Math.abs(b.x-x),dy=Math.abs(b.y-y),sx=Math.sign(b.x-x),sy=Math.sign(b.y-y);let e=dx-dy;for(let i=0;i<40;i++){if(x==b.x&&y==b.y)return true;if(!at(x,y).c)return false;const q=2*e;if(q>-dy){e-=dy;x+=sx}if(q<dx){e+=dx;y+=sy}}return false}
const snSee=(g,c,L)=>{const d=dist(g,c);return (d<=SNK.near||d<=SNK.far&&litAt(c,L))&&snLos(g,c)};
const snSpot=c=>{const L=litBy();return live(1).find(g=>!g.conf&&snSee(g,c,L))};
const snNext=g=>{const o=[];for(let i=1;i<=SNK.step;i++)o.push(g.lp[((g.li+g.ld*i)%g.lp.length+g.lp.length)%g.lp.length]);return o};
nightSeeS=u=>sneakOn()?dist(hero(),u)<=SNK.me||litAt(u):nightSee0(u);
function silkGot(){for(const g of live(1))if(g.lp)g.ld*=-1;say('換班的鑼聲響了，巡邏的方向全部反過來');if(speed<50)talk(null,'月蠶絲','絲到手了。遠處敲了一聲換班的鑼，巡邏的人全部掉頭往回走。\n照原路回去，走到進來的白框就成功。')}
async function snAlarm(g){if(!sneakOn())return;S.wake=1;S.tr={x:hero().x,y:hero().y};if(speed<50){drawUnits();pop(g,'！','#ff4030');window.Snd?.fx('duel');focusOn(g.x,g.y);await sleep(500);await talk(g,g.name,'有賊！敲鑼！')}say(`${g.name} 發現了${hero().name}，鑼聲響遍庫房`);bdf=S.diff||0;
 for(const[i,[x,y]]of[[19,11],[14,1],[9,8],[5,1],[1,4]].entries()){const u=foeMake(ST(),S.lv,[SEA.yuan[4+i],x,y,{dl:1,tch:i%2}]);if(get(u.id))continue;[u.x,u.y]=freeNear(x,y,u);u.sx=u.x;u.sy=u.y;S.units.push(u)}if(speed<50)drawUnits()}
/* 巡邏：一步一步走，每一步都會看 */
async function snTurn(){let g=snSpot(hero());if(g){await snAlarm(g);return false}for(let i=0;i<SNK.step;i++){for(const u of live(1)){if(u.conf||!u.lp)continue;const n=((u.li+u.ld)%u.lp.length+u.lp.length)%u.lp.length,[x,y]=u.lp[n];if(onCell(hero(),{x,y})){await snAlarm(u);return false}if(speed<50)turnTo(u,x);u.x=x;u.y=y;u.li=n}if(speed<50){drawUnits();await sleep(230)}g=snSpot(hero());if(g){await snAlarm(g);return false}}for(const u of live(1))u.acted=true;return true}
{const old=team;team=async function(side){if(side==1&&sneakOn()&&await snTurn())return;if(!S||S.phase=='over')return;return old(side)}}
{const old=check;check=async function(){if(!S?.sneak)return old();if(S.phase=='over')return true;const h=hero();if(h.hp<=0){await over(false,`${h.name}被抓住了。庫房加派了人手，下次路線也會不一樣。`);return true}if(S.item?.got&&ST().exit.some(([x,y])=>h.x==x&&h.y==y)&&!walking){await over(true,`${h.name}帶著月蠶絲走出側門，用了 ${S.turn} 回合。${S.wake?'':'沒有人發現。'}`);return true}return false}}
/* 偷襲：沒發現你的人受到三倍傷害；打不倒就敲鑼 */
{const d=dmgOf;dmgOf=(a,t,...z)=>{const n=d(a,t,...z);return t.side&&!a.side&&t.lp&&sneakOn()?Math.floor(n*SNK.mul):n}}
{const old=battle;battle=async function(a,t,...z){const q=sneakOn()&&!a.side&&t.side;const r=await old(a,t,...z);if(q&&sneakOn()){const g=t.hp>0?t:live(1).find(u=>dist(u,t)<=4&&snLos(u,t));if(g)await snAlarm(g);else say(`${t.name} 無聲無息地倒下`)}return r}}
{const old=cast;cast=async function(a,t,k){const r=await old(a,t,k);if(sneakOn()&&!a.side&&SP[k]&&!SP[k].heal&&SP[k].el!='out'){const g=live(1).sort((p,q)=>dist(p,a)-dist(q,a))[0];if(g)await snAlarm(g)}return r}}
function snkSvg(){if(!S?.sneak)return '';let s='';for(const[x,y]of ST().exit)s+=`<path d="M${x*C+3} ${y*C+3}h42v42h-42z" fill="#fff3c4" opacity="${S.item.got?.35:.12}" stroke="#fff3c4" stroke-width="3"/>`;if(!sneakOn())return s;const L=litBy(),G=live(1).filter(shown);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(at(x,y).c&&G.some(g=>snSee(g,{x,y},L)))s+=`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#ff3020" opacity=".3"/>`;
 for(const g of G)snNext(g).forEach(([x,y],i)=>s+=`<circle cx="${x*C+24}" cy="${y*C+24}" r="${7-i}" fill="#fff" stroke="#3a0c0a" stroke-width="2"/>`);return s}
{const old=drawAct;drawAct=function(){old();if(!sneakOn()||S.phase!='player'||mode=='aim')return;const h=hero(),r=snSpot(h);if(r&&h&&!h.acted)$('act').insertAdjacentHTML('afterbegin',`<p class="bad">停在這裡會被${r.name}看見。</p>`)}}
/* 出戰名單：點誰就換誰去 */
STAGES.si.any=1;
