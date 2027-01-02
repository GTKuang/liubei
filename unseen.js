'use strict';
/* ===== 看不見的敵人 =====
 S.inv 隱形獵豹；S.nt 夜戰。shown(u) 決定玩家看不看得到，foeSeen(side) 決定電腦看不看得到
 u.rv 露出行蹤（到下一次輪到敵軍）、u.vis 正在撲咬、u.clk 我軍隱身 */
{const w=f=>function(...z){const o=eye;eye=1;try{return f(...z)}finally{eye=o}};drawHL=w(drawHL);drawAct=w(drawAct);drawInfo=w(drawInfo);drawUnits=w(drawUnits);
 /* 點選時先用看得到的資訊判斷；一真的動手就恢復 */
 const t=tap;tap=(x,y)=>{eye=1;try{return tap1(x,y,t)}finally{eye=0}};
 const off=f=>function(...z){eye=0;return f(...z)};walk=off(walk);commit=off(commit);tacGo=off(tacGo);artDo=off(artDo);useItm=off(useItm)}
/* 看不見的敵人身上不跳字 */
{const old=pop;pop=function(u,t,c){if(u.id&&u.side&&S&&!shown(u))return;return old(u,t,c)}}
/* 電腦看得到誰：隱身的人看不到；全部的人都隱身就藏不住了 */
const foeSeen=side=>{let l=live(1-side);if(side){const f=l.filter(u=>!u.clk);if(f.length)l=f;if(S.nt)l=l.filter(nightSpot)}else if(unseen())l=l.filter(shown);return l};
/* 走路撞上看不見的敵人：停在前一個空格 */
function bumpAt(u,p,i){const k=p[i],e=live(1).find(v=>onCell(v,k));/* 一開始看不見、走近才現身的也算，不能疊在一起 */if(!e)return false;const sn=shown(e);let j=i-1;while(j>0&&live().some(v=>v!=u&&onCell(v,p[j])))j--;u.x=p[j].x;u.y=p[j].y;u.bump=1;if(sn){pop(u,'前面有人','#ffcf4a');say(`${u.name} 發現${e.name}擋在前面，停了下來`)}else{e.rv=1;pop(e,'撞到了！','#ffcf4a');say(`${u.name} 撞上了看不見的${e.name}`)}return true}
/* ----- 攻擊空氣 ----- */
const blindT=(x,y)=>({x,y,side:1,blind:1,hp:1,max:1,bf:{},ab:[0,0,0,0,0],name:'空格',cls:'',eq:{}});
const blindOk=(u,x,y)=>!!at(x,y)?.c&&can(u,blindT(x,y));
const blindOn=()=>unseen()&&sel&&!sel.side&&!sel.at1&&S.phase=='player'&&menu=='atk'&&!spell&&!tac&&!art&&!itm&&!yell;
async function blindGo(a,t){const e=live(1).find(v=>onCell(v,t)&&!shown(v));if(e){e.rv=1;if(speed<50){drawUnits();pop(e,'找到了！','#ffcf4a');await sleep(420)}say(`${a.name} 猜對了，${e.name}就在那裡`);return battle(a,e)}
 if(a.clk)unclk(a);if(speed<50){turnTo(a,t.x);window.Snd?.fx(shoots(a)?'bow':'swing');const g=els.get(a.id)?.querySelector('.body');g?.animate([{transform:'none'},{transform:`translate(${Math.sign(t.x-a.x)*11}px,${Math.sign(t.y-a.y)*11}px)`},{transform:'none'}],{duration:260/speed})}await sleep(160);
 /* 會波及的兵種，旁邊的格子也算打到 */
 const n=splashR(a);let hit=0;if(n)for(const v of live(1).filter(zone(t,n))){v.rv=1;await strike(a,v,{mul:RULE.splash,tag:'波及'});gain(a,v,v.hp<=0);hit=1}
 if(!hit){pop({x:t.x,y:t.y,hp:1},'撲空','#cfd8dc');say(`${a.name} 打在空氣上，什麼都沒有`)}if(S.nt)noise(t);await sleep(420)}
function tap1(x,y,old){if(!busy&&S&&!(unitAt(x,y)?.side)&&blindOn()&&!(unitAt(x,y))&&!OBK[cell(x,y)]){if(blindOk(sel,x,y)){if(aim?.blind&&aim.x==x&&aim.y==y)return commit();aim=blindT(x,y);mode='aim';reach=null;return draw()}}
 /* 橫掃：看不見敵人也可以選方向 */
 if(!busy&&S&&unseen()&&art=='swp'&&sel&&!artFix()&&ARTS[sel.cls].swp[2]=='fan'&&cheb({x,y},sel)<=1&&!(x==sel.x&&y==sel.y)){if(artAim&&artAim.x==x&&artAim.y==y)return artDo();artAim={x,y};return draw()}
 return old(x,y)}
{const old=drawHL;drawHL=function(){old();if(!S)return;let s=markSvg();if(blindOn()&&!aim)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(blindOk(sel,x,y)&&!unitAt(x,y))s+=`<rect x="${x*C+1.5}" y="${y*C+1.5}" width="45" height="45" rx="4" fill="#e0533b" fill-opacity=".3" stroke="#e0533b" stroke-width="2"/>`;if(s)$('hl').innerHTML+=s}}
{const old=drawAct;drawAct=function(){if(aim?.blind&&mode=='aim'&&sel){const a=aim;aim=null;mode='act';old();aim=a;mode='aim';$('act').innerHTML=`<div class="fc"><span>${sel.name}：<b>攻擊看不見的地方</b><br>賭敵人就在這一格</span><span>猜錯就浪費這次攻擊${splashR(sel)?'<br>旁邊的格子也會波及':''}</span></div><div class="cmd2">${btn('go','確認攻擊',0,'main')}${btn('back','取消',0,'quiet')}</div>`;$('end').disabled=true;return}
 old();if(!unseen()||!sel||S.phase!='player')return;const p=$('act').querySelector('.cmd');
 if(blindOn()&&p)p.insertAdjacentHTML('beforebegin','<p class="got">看不見的敵人也打得到：點紅格，賭他在那裡。猜錯就浪費這次攻擊。</p>');
 if(art=='swp'&&ARTS[sel.cls].swp[2]!='rnd'&&(artFix()||artAim)&&!$('act').querySelector('[data-a=ago]:not([disabled])'))$('act').innerHTML=`<div class="fc"><span>${sel.name}：<b>${ARTS[sel.cls].swp[0]}</b><br>消耗 MP ${artMP(sel,art)}（現有 ${sel.mp}）</span><span>看不到敵人，但是紅格全部都會打到</span></div><div class="cmd2">${btn('ago',`確認${ARTS[sel.cls].swp[0]}`,0,'main')}${btn('back','取消',0,'quiet')}</div>`;
 if(yell&&mode=='act'){const b=$('act').querySelector('[data-a=yes]');if(b?.disabled){b.disabled=false;$('act').querySelector('.fc span:last-child').textContent='看不到敵人，但是聽得到的都可能衝過來'}}}}
{const old=tacList;tacList=u=>{const l=old(u);if(unseen()&&!u.side)for(const c of l)if(c[5]=='範圍內沒有敵軍'&&(c[0]=='yell'||c[0]=='art'&&c[1]=='swp'&&ARTS[u.cls].swp[2]!='rnd'))c[5]='';return l}}
{const old=artGo;artGo=async function(u,t,k){if(!u.side&&unseen()&&k=='swp'&&!artHits(u,k,t).length){u.mp-=artMP(u,k);await cutin(u,ARTS[u.cls][k][0]);pop(u,'撲空','#cfd8dc');say(`${u.name} 用${ARTS[u.cls][k][0]}，什麼都沒打中`);return sleep(300)}return old(u,t,k)}}
{const old=hurt;hurt=function(t,...z){const r=old(t,...z);if(t.side&&S?.inv&&t.cls=='yin'&&t.hp>0){t.rv=1;t.wd=2}return r}}

/* ===== 獵豹套裝：兩件加招架，三件能隱身 ===== */
const YSET=['y_jia','y_kui','y_ku'], CLK={mp:15,parry:10};
Object.assign(EFF,{yset:()=>`獵豹套裝：穿兩件招架、閃躲率再加 ${CLK.parry}%；穿滿三件能隱身`,cloak:()=>`隱身：一開戰就是隱形的，敵人不會攻擊他。出手攻擊就會現形，也會被反擊；補血、增益、用物品不會現形。現形以後，用戰術「隱身」可以再藏起來`});
MATS.yin='隱豹皮';
for(const[id,o]of Object.entries({
 y_jia:{n:'獵豹戰甲',k:'鎧',ab:[5,5,5,4,4],col:'#6a6478',d:'皮毛的顏色一直在變。掛在牆上，一轉眼就找不到了。'},
 y_kui:{n:'獵豹頭盔',k:'頭',ic:'盔',ab:[4,4,4,4,4],col:'#7d768c',d:'戴上它的人說，連自己的影子都看不見。'},
 y_ku:{n:'獵豹長褲',k:'褲',ab:[4,4,6,4,4],col:'#5a5468',d:'走在落葉上，沒有聲音。'}})){UNI[id]={...o,r:4,c:2,any:1,e:{yset:1},craft:{yin:1}};UKEY.push(id);CH1.push(id);CRAFT.push(id)}
function setFx(u){const n=Object.values(u.eq||{}).filter(i=>YSET.includes(i?.u)).length;if(n<2||!u.es)return;u.es.e={...u.es.e,parry:(u.es.e.parry||0)+CLK.parry};if(n>2)u.es.e.cloak=1}
const unclk=u=>{if(!u.clk)return;u.clk=0;pop(u,'現形','#ffcf4a');say(`${u.name} 出手，現出身形`)};
{const old=build;build=function(id,t){const s=old(id,t);for(const u of s.units)if(!u.side)u.clk=fxv(u,'cloak')?1:0;return s}}
{const s=strike,c=cast,f=farGo,y=shoutGo,h=hitOb;strike=async function(a,...z){if(a.clk)unclk(a);if(S.nt)noise(z[0],a);return s(a,...z)};
 cast=async function(a,t,k){if(a.clk&&SP[k]&&!SP[k].heal&&SP[k].el!='out')unclk(a);if(S.nt&&SP[k]?.el=='fire'){S.flr.push({x:t.x,y:t.y,t:S.turn+1});noise(t,a)}return c(a,t,k)};
 farGo=async function(a,t){if(a.clk)unclk(a);if(S.nt){S.flr.push({x:t.x,y:t.y,t:S.turn+1});noise(t,a)}return f(a,t)};
 shoutGo=async function(a){if(a.clk)unclk(a);if(S.nt)noise(a);return y(a)};hitOb=async function(a,...z){if(a.clk)unclk(a);if(S.nt)noise(a);return h(a,...z)}}
const hideNo=u=>u.clk?'已經隱身了':u.seal?'戰術被封':u.mp<mpCut(u,CLK.mp)?'MP 不夠':'';
{const old=tacList;tacList=u=>fxv(u,'cloak')?[['hide','','隱身',`MP ${mpCut(u,CLK.mp)}`,'敵人看不見他，不會攻擊他。出手攻擊才會現形，補血和增益不會',hideNo(u)],...old(u)]:old(u)}
$('act').addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.a!='hide'||b.disabled||busy||!sel)return;e.stopPropagation();busy=true;const a=sel;sel=reach=menu=null;mode='idle';a.mp-=mpCut(a,CLK.mp);a.clk=1;window.Snd?.fx('miss');pop(a,'隱身','#c8c0e8');say(`${a.name} 隱去身形`);draw();sleep(350).then(()=>after(a,'at1'))},true);
{const old=stList;stList=u=>u.clk?[{c:'隱',s:'隱身',t:'敵人看不見他。出手攻擊就會現形；範圍攻擊還是會波及',g:1,n:1},...old(u)]:old(u)}
{const old=drawUnits;drawUnits=function(){old();if(S)for(const u of live(0))if(u.clk){const b=els.get(u.id)?.querySelector('.body');if(b)b.style.opacity=u.acted?.3:.45}}}

/* ===== 狩獵「無影豹」 ===== */
{const B=BST.yin={n:'無影豹',mv:[6,6,7],hp:.8,atk:22,def:16,mdef:4,p:[62,90,90,20,36],e:{crit:18,parry:4,burn:30},mat:'yin',food:'baodan',s:'平常看不見，撲咬的時候才會現形，咬完就跳開',m:['無影豹王','灰影','薄霧','殘月','夜霜','無聲']};
 KIND2.yin={n:[B.n,B.n,B.n],mv:B.mv,hp:B.hp,atk:B.atk,def:B.def,mdef:B.mdef,die:.25,i:2,s:B.s,beast:1};PLAN.yin=[1,2,1,0,0];BSTN.yin=B.n;
 B.m.forEach((n,i)=>{const id='yin'+i;PEOPLE[id]={id,name:n,flag:'影',cls:'yin',st:[0,0,0,0,0]};POWER[id]=B.p});
 const old=beastSvg;beastSvg=u=>PEOPLE[u.id].cls!='yin'?old(u):old({...u,id:'leo0'}).replaceAll('#d8a848',u.id=='yin0'?'#8f86a8':'#a8a2b8').replaceAll('#9a6e24','#55506a').replaceAll('#fbf0d4','#e6e2f0').replaceAll('#3a2210','#3c3650').replaceAll('#ffd84a','#8ff0ff')}
HUNTS.yin={cap:6,n:'無影豹',at:'sc',need:'x2',ty:'field',c:5,d:'',pre:['將軍，不是人，也不是鬼。牛一頭一頭倒下，誰都沒看見是什麼咬的！','看不見？……大家背靠著背。它咬了誰，就往誰身邊打。']};
HF.yin={n:'枯草坡',cap:6,max:18,d:'一群會隱形的豹子躲在長草裡。牠們只有撲咬的那一瞬間看得見，咬完就跳開。只能從誰被咬、哪裡的草在動，去猜牠現在躲在哪一格。猜錯了，那一刀就砍在空氣上。',
 tip:'草在動的地方，豹子就在裡面某一格。旋風斬、橫掃、火計一次能打好幾格；叫陣能把牠們引過來。打中一次就會流血，順著血跡找。',
 m:['gggggghhhggggggggg','ggNgghhhhhgggtgggg','ggggghhhhhggggNggg','gghhhghhhggggggggg','ghhhhhggggg@gghhgg','ghhhhhgggg@g@hhhhg','gKhhhggggg@g@hhhhg','gghhggggggg@gghhgg','ggggggghhggggggggg','gggtgghhhhhgggNggg','ggggghhhhhhggggggg','gggggghhhhgggggtgg']};
{const old=huntStage;huntStage=function(k){const s=old(k);if(k!='yin')return s;s.inv=1;s.max=HF.yin.max;s.n=s.n.replace(HUNTS.yin.n,'無影豹');s.goal='打倒所有的無影豹';for(const f of s.foe){f[3].hold=0;f[3].dl=f[0]=='yin0'?2:1;f[3].hpx=f[0]=='yin0'?2.6:1.9}return s}}
BRF.h_yin={how:['每回合敵軍行動完，草在動的格子裡就藏著一隻。淡黃色的範圍越小，越好猜。','按「攻擊」再點空格，就能打看不見的地方。猜錯會浪費這次攻擊。','打中的豹子到下一次輪到敵軍前都看得見，大家趕快集火。受傷的會流血，牠就在血跡旁邊一格。','豹王會弄出假的動靜騙人。']};
Object.defineProperty(T.h,'n',{get:()=>S?.inv?'長草':'粟田',configurable:true});
{const old=terrain;terrain=function(...z){const s=old(...z);return STAGES[S?.stage]?.inv?s.replaceAll('#f0d070','#b4c65a').replaceAll('#a8802a','#5a7a2a').replaceAll('#d2b04a','#7f9c42'):s}}
/* 豹子的回合：找落單、好咬的撲上去，咬完跳開兩格 */
const okCell=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!!at(x,y).c;
const near1=(u,r,cz)=>{const o=[];for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const c={x:u.x+a,y:u.y+b};if(okCell(c.x,c.y)&&(cz?cheb(c,u)<=r:dist(c,u)<=r))o.push(c)}return o};
async function yinTurn(){S.mk=[];const L=live(1).filter(u=>u.cls=='yin');for(const u of L)u.rv=u.vis=0;if(speed<50)draw();let bit=0;const got=new Map();
 for(const u of L){if(u.hp<=0||u.acted||u.mix)continue;if(u.conf){u.acted=true;u.rv=1;continue}const mad=madAt(u),F=mad?[mad]:foeSeen(1),cs=[...paths(u).values()].filter(n=>!n.pass&&!burning(n.x,n.y));let best=null,hitn=0;
  for(const t of F)for(const n of cs)if(can(u,t,n)){const d=dmgOf(u,t,n.x,n.y),v=(d>=t.hp?90:0)+60*Math.min(1,d/t.hp)*worth(t)+(t.id=='lb'?12:0)-live(0).filter(m=>m!=t&&dist(m,n)<=1).length*7-(got.get(t)||0)*8+Math.random()*16;if(!best||v>best.v)best={v,t,n}}
  if(best){const{t,n}=best;got.set(t,(got.get(t)||0)+1);if(speed<50)await sleep(260);u.x=n.x;u.y=n.y;u.vis=1;look=t.id;if(speed<50){drawUnits();focusOn(t.x,t.y);turnTo(u,t.x)}bit++;hitn=1;await battle(u,t);if(await check())return true;u.vis=0;if(u.hp<=0){u.acted=true;continue}
   if(mad){u.rv=1;u.acted=true;continue}u.rv=0;
   const j=[...paths(u).values()].filter(c=>!c.pass&&dist(c,u)>0&&dist(c,u)<=2&&!burning(c.x,c.y)),w=c=>live(0).filter(m=>dist(m,c)<=1).length*2-(cell(c.x,c.y)=='h'?1:0)+Math.random()*1.6;j.sort((a,b)=>w(a)-w(b));if(j[0]){u.x=j[0].x;u.y=j[0].y}if(speed<50){drawUnits();await sleep(200)}}
  else{const g=F.slice().sort((a,b)=>dist(u,a)-dist(u,b))[0],f=g&&field(u,g),n=g&&cs.sort((a,b)=>(f.get(key(a.x,a.y))??1e9)-(f.get(key(b.x,b.y))??1e9)).filter(c=>dist(c,g)>1)[0];if(n){u.x=n.x;u.y=n.y}}
  u.acted=true;
  /* 線索：流血的留血跡（旁邊一格就是牠）；剛咬過人的，十字五格；只是走動的，九宮格 */
  if(u.wd){u.wd--;const b=pickOf(near1(u,1).filter(c=>dist(c,u)==1&&!live().some(v=>onCell(v,c)))||[]);if(b){S.mk.push({k:'b',x:b.x,y:b.y});continue}}
  const o=pickOf(near1(u,1,!hitn).filter(c=>dist(c,u)<=(hitn?1:2)));S.mk.push({k:hitn?'p':'q',x:o.x,y:o.y})}
 const K=get('yin0');if(K?.hp>0&&live(1).length){const t=pickOf(live(0)),c=pickOf(near1(t,2).filter(c=>!live().some(v=>onCell(v,c))));if(c)S.mk.push({k:'p',x:c.x,y:c.y,fake:1})}
 S.mk.sort(()=>Math.random()-.5);if(S.mk.length)say(`${bit?'豹子咬完就不見了，':''}有 ${S.mk.length} 個地方有動靜`);return false}
{const old=team;team=async function(side){if(S?.inv&&side==1&&await yinTurn())return;if(S?.inv&&side==0&&speed>40)await yinAI();if(!S||S.phase=='over')return;return old(side)}}
const mkCells=m=>m.k=='b'?near1(m,1).filter(c=>dist(c,m)==1):near1(m,1,m.k=='q');
let markSvg=function(){let s='';if(S.inv)for(const m of S.mk||[]){if(m.k=='b'){s+=`<g transform="translate(${m.x*C} ${m.y*C})" fill="#b8141c"><path d="M14 20q6-9 11 0 1 9-6 9-7-1-5-9z"/><circle cx="31" cy="31" r="5"/><circle cx="21" cy="37" r="3"/><circle cx="34" cy="17" r="2.500"/></g>`;continue}
  const cs=mkCells(m);s+=cs.map(c=>`<path d="M${c.x*C} ${c.y*C}h48v48h-48z" fill="#fff0a0" opacity="${m.k=='p'?.34:.2}"/>`).join('')+cs.map(c=>`<path class="grs" d="M${c.x*C+12} ${c.y*C+40}q-2-12 -7-16m9 16q0-14 2-20m1 20q4-11 9-14m2 14q0-10-3-17m6 17q3-9 8-12" stroke="#5a6a1c" stroke-width="2.400" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}
 return s}
/* 自動測試用的玩家：照線索猜 */
async function yinAI(){for(const u of live(0)){if(u.acted||u.conf||u.sheep||u.mix)continue;const vis=live(1).filter(shown),cs=[...paths(u).values()].filter(n=>!n.pass);if(vis.some(e=>cs.some(n=>can(u,e,n))))continue;const w=new Map();for(const m of S.mk||[]){const c=mkCells(m);for(const p of c)w.set(key(p.x,p.y),(w.get(key(p.x,p.y))||0)+1/c.length)}
  let b=null;for(const[k,v]of w){const t=blindT(k%W,Math.floor(k/W));if(unitAt(t.x,t.y)&&shown(unitAt(t.x,t.y)))continue;for(const n of cs)if(can(u,t,n)){const q=v-n.c*.002;if(!b||q>b.q)b={q,t,n,k}}}
  if(!b)continue;await walk(u,b.n);if(u.bump)u.bump=0;if(can(u,b.t)){const e=unitAt(b.t.x,b.t.y);await blindGo(u,b.t);if(!e)w.delete(b.k),S.mk.forEach(m=>{});}u.acted=true;if(await check())return}}

/* ===== 夜戰 =====
 只看得到 4 格內；火把、燃燒的地方、剛放過火計或火箭的地方會照亮。敵軍也一樣看不遠：沒看到人，就往最後聽到動靜的地方找 */
const NS={see:4,lit:2};
const litBy=()=>[...(S.torch||[]).filter(t=>!t.off),...S.fire,...(S.flr||[]).filter(f=>f.t>=S.turn),...S.units.filter(u=>u.tch&&u.hp>0)];
const litAt=(c,l=litBy())=>l.some(t=>dist(t,c)<=NS.lit);
let nightSeeS=null;const nightSee0=u=>!!u.rv||live(0).some(v=>dist(u,v)<=NS.see)||litAt(u), nightSee=u=>nightSeeS?nightSeeS(u):nightSee0(u);
const nightSpot=v=>S.units.some(u=>u.side&&u.hp>0&&dist(u,v)<=NS.see)||litAt(v);
/* 打鬥的聲音會把人引過來 */
function noise(t,a){S.tr={x:t.x,y:t.y};if(a?.side)a.rv=1}
{const old=team;team=async function(side){if(S?.nt&&side==1){for(const u of live(1)){u.rv=0;if(u.hold<90&&!u.post&&foeSeen(1).some(v=>dist(u,v)<=7))u.hold=0}const v=ST().vip&&get(ST().vip.id),l=foeSeen(1),t=l.includes(v)?v:l[0];if(t){S.tr={x:t.x,y:t.y};S.wp=0}else S.tr??={x:v?.x??hero().x,y:v?.y??hero().y}}return old(side)}}
/* 看不到人的時候：先去最後的動靜，找不到再沿著街往下找；巡邏兵照路線走 */
function lostGo(u,cells){let g;if(!u.side){const v=ST().vip&&get(ST().vip.id),m=live(0).filter(x=>x!=u);g=v&&v!=u?v:S.inv?hero():m.sort((a,b)=>dist(u,a)-dist(u,b))[0]}
 else{if(u.post||u.hold&&S.turn<u.hold)return null;const pt=ST().patrol?.[u.id];if(pt&&!S.wake){u.pi??=0;if(dist(u,{x:pt[u.pi][0],y:pt[u.pi][1]})<=1)u.pi=(u.pi+1)%pt.length;g={x:pt[u.pi][0],y:pt[u.pi][1]}}
  else{const wp=ST().search||[];if(dist(u,S.tr)<=2&&wp.length){u.si=((u.si??wp.findIndex(p=>p[0]>u.x))+wp.length)%wp.length;g={x:wp[u.si][0],y:wp[u.si][1]};if(dist(u,g)<=1){u.si=(u.si+1)%wp.length;g={x:wp[u.si][0],y:wp[u.si][1]}}}else g=S.tr}}
 if(!g)return null;const F=field(u,g),n=cells.slice().sort((a,b)=>(F.get(key(a.x,a.y))??1e9)-(F.get(key(b.x,b.y))??1e9))[0];return n&&(F.get(key(n.x,n.y))??1e9)<(F.get(key(u.x,u.y))??1e9)?n:null}
/* 走到火把那一格停下來，就把它弄熄 */
{const old=land;land=function(u){old(u);if(S.nt&&u.hp>0&&!u.side){const t=S.torch.find(t=>!t.off&&t.x==u.x&&t.y==u.y);if(t){t.off=1;pop(u,'熄滅火把','#ffb04a');say(`${u.name} 把火把弄熄了，這一帶暗了下來`);if(speed<50)drawUnits()}}}}
const flame=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-2 2h4l-1 22h-2z" fill="#5a3418"/><path d="M-6 3h12l-2 6h-8z" fill="#8a5a2c"/><g class="tfl"><path d="M0-17c8 7 9 13 6 18-2 4-10 4-12 0-3-5 2-9 6-18z" fill="#ff8a2a"/><path d="M0-8c4 4 4 7 3 9-2 3-5 3-6 0-1-3 1-5 3-9z" fill="#ffe27a"/></g></g>`;
function nightSvg(){const L=litBy(),l=live(0);let s='';for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c={x,y},b=litAt(c,L),d=Math.min(...l.map(u=>dist(u,c)));const R=S.sneak&&!S.wake?SNK.me:NS.see;s+=`<path d="M${x*C} ${y*C}h48.500v48.500h-48.500z" fill="${b?'#ff9a3a':'#070c22'}" opacity="${b?.16:d>R?.8:d>R-1?.5:.34}"/>`}
 for(const t of S.torch)s+=t.off?`<path d="M${t.x*C+39} ${t.y*C+16}h4l-1 22h-2z" fill="#4a3a30"/>`:flame(t.x*C+41,t.y*C+18,.85);return s}
{const old=drawUnits;drawUnits=function(){old();if(!S?.nt)return;for(const u of live(1))if(u.tch&&shown(u)){const g=els.get(u.id);if(g&&!g.querySelector('.tch'))g.insertAdjacentHTML('beforeend',`<g class="tch">${flame(42,14,.7)}</g>`)}}}

/* 2D 徐州夜變：街上有火把，看得清楚也容易被發現；小巷很暗，可以摸黑走 */
Object.assign(STAGES.x3,{night:0,nt:1,torch:[[4,5],[13,6],[19,5]],patrol:{haom:[[5,1],[8,4],[8,1],[5,3]],caox:[[13,10],[16,8],[19,10],[13,7]]},search:[[5,5],[8,6],[9,3],[9,8],[13,5],[16,3],[16,8],[19,5]],
 desc:'張飛醉酒，曹豹開門放呂布進城。劉備和關羽都不在，由張飛帶隊，護送甘夫人從東門出城。東門鎖著，要先打破。\n夜裡只看得到 4 格內的敵人。大街上有火把，走在火光裡，遠處的敵人也看得見你；小巷很暗，可以摸黑過去。'});
STAGES.x3.foe=STAGES.x3.foe.filter(f=>f[0]=='caob');STAGES.x3.foe.push(['haom',8,1,{cls:'inf',tch:1,dl:-2,hpx:.7}],['caox',16,10,{tch:1,dl:-2,hpx:.7}]);
{const w=STAGES.x3.waves;w[1].foe[0][3].tch=1;w[0].say=['gsh','陷陣營，追。火把都熄了，不要出聲。']}
BRF.x3.how=['東門鎖著，先派一兩個人去打破。打門的聲音會把敵人引過來。','走到火把那一格停下來，就能把它弄熄。','火計和火箭會照亮四周 2 回合，可以拿來探路。','敵軍也看不遠。沒被看見的時候，他們只會往有聲音的地方找。','張飛醉酒，前 3 回合移動力減 2。'];
TIPS.x3='夜戰。沿著暗巷走，會打的步兵斷後，派一兩個人先去打東門。';

/* 看不清楚的關卡：探到新地方，就不能取消移動，免得先走去看一眼再退回來。
   夜戰、山洞、濃霧：這回合全隊已經看過的範圍內，走錯了還能取消。隱形的敵人（無影豹）：每一步都在試探，一律不能取消 */
let fogM={k:'',s:new Set()};
const fogR=()=>S.nt?ST().sneak?SNK.me:NS.see:SIGHT;
const fogAdd=(c,r,s)=>{let n=0;for(let a=-r;a<=r;a++)for(let b=-(r-Math.abs(a));b<=r-Math.abs(a);b++){const x=c.x+a,y=c.y+b;if(okCell(x,y)&&!s.has(key(x,y))&&(!S.cave||mzLos(c,{x,y}))){s.add(key(x,y));n++}}return n};
{const old=walk;walk=async function(u,n){const on=S&&speed<50&&!u.side&&(S.nt||S.dark||S.inv),x=u.x,y=u.y;if(!on)return old(u,n);const k=S.stage+S.turn+P?.day,r=fogR();if(fogM.k!=k)fogM={k,s:new Set()};for(const v of live(0))fogAdd(v,r,fogM.s);const p=[];for(let c=n;c;c=c.p)p.push(c);await old(u,n);if(u.x==x&&u.y==y)return;
 let w=S.inv?1:0;if(!S.inv)for(const c of p)w+=fogAdd(c,r,fogM.s);if(w&&!u.bump){u.bump=1;if(!S.ev.fogTip){S.ev.fogTip=1;pop(u,'不能回頭','#ffe08a');say(S.inv?'看不見的敵人就在附近，走出去就不能取消移動':'探到新的地方，不能取消移動')}}}}
