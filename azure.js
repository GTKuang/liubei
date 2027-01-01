'use strict';
/* ===== 支線「青龍潭」 =====
 青龍佔 2×2，會移動、會轉向。正面和側面有鱗甲，物理傷害只剩一半，要繞到背後打。
 每 3 回合招 6 隻小龍；每 3 回合吐一次毒霧；超過 rage 回合就狂暴。想調強弱，改 AZ 就好 */
const AZ={hp:[3000,3500,4000],up:[14,.13,.06],mv:3,act:2,arm:.5,claw:1.15,rage:12,rageAtk:150,every:3,sumAt:0,mistAt:2,cub:[180,240],cap:12,heal:70,bolt:.95,gold:1500};
KIND2.azu={n:['青龍','青龍','青龍'],mv:[3,3,3],hp:1,atk:20,def:30,mdef:34,die:.25,i:2,s:'身體佔 4 格。正面和兩側的鱗甲擋掉一半物理傷害，背後沒有鱗甲，從背後打也不會被反擊。每回合會轉身，可以用叫陣引牠回頭',beast:1};
KIND2.azw={n:['戰龍','戰龍','戰龍'],mv:[5,5,5],hp:1,atk:4,def:12,mdef:8,die:.25,i:2,s:'小龍裡的戰士，貼身咬人',beast:1};
KIND2.azm={n:['術龍','術龍','術龍'],mv:[4,4,4],hp:1,atk:-10,def:4,mdef:20,die:.25,i:2,s:'小龍裡的術士，3 格外就能吐水彈',beast:1};
KIND2.azh={n:['醫龍','醫龍','醫龍'],mv:[4,4,4],hp:1,atk:-14,def:4,mdef:16,die:.25,i:2,s:'小龍裡的補師，3 格內替青龍回復體力。先打牠',beast:1};
for(const[k,n]of[['azu','青龍'],['azw','戰龍'],['azm','術龍'],['azh','醫龍']]){PLAN[k]=[1,2,1,1,0];BSTN[k]=n}
PEOPLE.azu0={id:'azu0',name:'青龍',flag:'青',cls:'azu',st:[0,0,0,0,0]};POWER.azu0=[92,94,58,88,84];
['裂濤','吐霧','回春','斷流','喚雨','凝露','驚瀾','行雲','甘霖','破浪','鳴雷','潤澤'].forEach((n,i)=>{const c=['azw','azm','azh'][i%3];PEOPLE['azc'+i]={id:'azc'+i,name:n,flag:'戰術醫'[i%3],cls:c,st:[0,0,0,0,0]};POWER['azc'+i]=c=='azw'?[56,56,74,30,36]:[46,36,66,62,58]});
const AZP=['#2f9a72','#0f4a3a','#c8e8a0','#f0d060'], AZC={azw:['#3a9a5a','#12482a','#d8f0a0','#ffcf4a'],azm:['#3a7ac0','#143a6a','#c0e0f8','#bfe3ff'],azh:['#7ac0a0','#2a6a52','#fff','#ffb0c0']};
{const old=beastSvg;beastSvg=u=>{const c=PEOPLE[u.id].cls;return c=='azu'?`<g transform="scale(.5)">${DRSVG(...AZP)}</g>`:AZC[c]?`<g transform="translate(3 4) scale(.44)">${DRSVG(...AZC[c])}</g>`:old(u)}}
/* 從上往下看的青龍，頭朝上；轉向時整張圖跟著轉 */
const AZTOP=`<ellipse cx="48" cy="54" rx="42" ry="38" fill="#0a1a1440"/>
<path d="M74 34L92 22l-3 9 7 1-7 6 2 8-14-4zM26 30L8 18l3 9-8 1 7 6-3 8 16-5zM22 78L6 90l9-1 0 8 7-6 7 4 0-13z" fill="#1c6a50" stroke="#0f4a3a" stroke-width="2" stroke-linejoin="round"/>
<path d="M48 26C84 24 90 50 58 52C24 54 8 58 18 74C28 90 58 84 74 78Q86 74 88 86" fill="none" stroke="#0f4a3a" stroke-width="25" stroke-linecap="round"/><path d="M48 26C84 24 90 50 58 52C24 54 8 58 18 74C28 90 58 84 74 78Q86 74 88 86" fill="none" stroke="#e0b088" stroke-width="20" stroke-linecap="round"/><path d="M48 26C84 24 90 50 58 52C40 53 28 54 22 58" fill="none" stroke="#2f9a72" stroke-width="20" stroke-linecap="round"/>
<path d="M48 26C84 24 90 50 58 52C40 53 28 54 22 58" fill="none" stroke="#58c49a" stroke-width="13" stroke-dasharray="3 5"/><path d="M48 26C84 24 90 50 58 52C24 54 8 58 18 74C28 90 58 84 74 78Q86 74 88 86" fill="none" stroke="#0f4a3a" stroke-width="7" stroke-dasharray="6 4"/><path d="M48 26C84 24 90 50 58 52C24 54 8 58 18 74C28 90 58 84 74 78Q86 74 88 86" fill="none" stroke="#f0d060" stroke-width="4.500" stroke-dasharray="5 5"/>
<path d="M82 82l12-6-3 10 5 8-12-2z" fill="#f0a060" stroke="#8a4a1a" stroke-width="1.500"/>
<path d="M36 20Q20 14 18-2q8 8 20 10zM60 20Q76 14 78-2q-8 8-20 10z" fill="#f0d060" stroke="#7a5a14" stroke-width="1.800" stroke-linejoin="round"/><path d="M34 24l-10 4 9 3-5 7 12-3zM62 24l10 4-9 3 5 7-12-3z" fill="#c8e8a0" stroke="#0f4a3a" stroke-width="1.500"/>
<path d="M48-6q8 1 9 10 8 6 7 16-2 14-16 14T32 20q-1-10 7-16 1-9 9-10z" fill="#0f4a3a"/><path d="M48-3q6 1 7 9 7 5 6 14-2 11-13 11T35 20q-1-9 6-14 1-8 7-9z" fill="#3aa87e"/><path d="M43 1q5-5 10 0l1 7H42z" fill="#8fe0b8"/><circle cx="45.500" cy="1.500" r="1.200" fill="#0f2a20"/><circle cx="50.500" cy="1.500" r="1.200" fill="#0f2a20"/>
<path d="M37 13q5-3 8 2-3 5-8 3zM59 13q-5-3-8 2 3 5 8 3z" fill="#fff3a0" stroke="#0f4a3a" stroke-width="1.200"/><path d="M41.500 13v4M54.500 13v4" stroke="#10140c" stroke-width="2"/><path d="M42 3Q30 0 28-9M54 3q12-3 14-12" stroke="#f0d060" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const AZROT=[0,180,270,90];
bigSvg=(old=>u=>u.cls=='azu'?AZTOP:old(u))(bigSvg);
faceG=(old=>u=>{if(u.face==null)return old(u);els.get(u.id)?.querySelector('.fc')?.setAttribute('transform',`rotate(${AZROT[u.face]} 48 48)`)})(faceG);
{const old=drawUnits;drawUnits=function(){old();for(const u of S.units)if(u.face!=null&&u.hp>0)faceG(u)}}
/* ----- 面向：0 上 1 下 2 左 3 右 ----- */
const azFront=(x,y,f)=>[0,1].map(k=>f<2?[x+k,f?y+2:y-1]:[f==2?x-1:x+2,y+k]), azOpp=[1,0,3,2];
/* 從 (ax,ay) 看是不是在背後：背後的 90 度範圍，斜角也算 */
const isBack=(d,ax,ay)=>{const[,fx,fy]=DRD[d.face],vx=ax-d.x-.5,vy=ay-d.y-.5,b=-(vx*fx+vy*fy),s=Math.abs(fx?vy:vx);return b>=s};
/* 利爪的傷害倍率，也算進等級成長 */
{const old=dmgOf;dmgOf=(a,d,ax=a.x,ay=a.y)=>{const n=old(a,d,ax,ay);return a.cls=='azu'?Math.floor(n*AZ.claw*azUp()):n}}
const armOf=(d,ax,ay)=>d.face==null||isBack(d,ax,ay)?1:AZ.arm;
const azUp=()=>1+Math.max(0,S.lv-AZ.up[0])*AZ.up[2];
/* ----- 移動：2×2 的身體要整個站得下 ----- */
function azPaths(u){const ok=(x,y)=>[[0,0],[1,0],[0,1],[1,1]].every(([a,b])=>{const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H||!at(X,Y).c)return false;const o=unitAt(X,Y);return !o||o==u}),out=new Map([[key(u.x,u.y),{x:u.x,y:u.y,c:0,p:null}]]),q=[out.get(key(u.x,u.y))];while(q.length){const n=q.shift();if(n.c>=AZ.mv)continue;for(const[a,b]of DIR){const x=n.x+a,y=n.y+b,k=key(x,y);if(out.has(k)||!ok(x,y))continue;const m={x,y,c:n.c+1,p:n};out.set(k,m);q.push(m)}}return[...out.values()]}
function azPlan(u){const l=live(0),mad=madAt(u),ps=azPaths(u);let best=null;for(const n of ps)for(let f=0;f<4;f++){const fr=azFront(n.x,n.y,f),h=l.filter(t=>fr.some(([x,y])=>x==t.x&&y==t.y));if(!h.length||mad&&!h.includes(mad))continue;const v=h.reduce((s,t)=>s+Math.min(1,dmgOf(u,t)/t.hp)*(t.id=='lb'?1.15:1),0)-n.c*.03+Math.random()*.15;if(!best||v>best.v)best={n,f,h,v}}
 if(best)return best;const t=mad||l.sort((a,b)=>dist(u,a)-dist(u,b))[0],n=ps.sort((a,b)=>dist({...a,big:1},t)-dist({...b,big:1},t)||a.c-b.c)[0],dx=t.x-n.x-.5,dy=t.y-n.y-.5;return{n,f:Math.abs(dx)>Math.abs(dy)?dx<0?2:3:dy<0?0:1,h:[]}}
async function azMove(u,n,f){const p=[];for(let k=n;k;k=k.p)p.unshift(k);for(const k of p.slice(1)){const dx=k.x-u.x,dy=k.y-u.y;u.face=dx?dx<0?2:3:dy<0?0:1;u.x=k.x;u.y=k.y;if(speed<50){drawUnits();await sleep(160)}}u.face=f;if(speed<50){drawUnits();drawHL();await sleep(200)}}
/* ----- 毒霧：3×3，中毒 3 回合；每回合開始時傳染給前後左右的友軍 ----- */
async function azMist(u){const l=live(0),near=t=>l.filter(v=>cheb(v,t)<=1),t=[...l].sort((a,b)=>near(b).length-near(a).length||Math.random()-.5)[0];if(!t)return;await cutin(u,'毒霧');S.ev.mist=(S.ev.mist||0)+1;if(speed<50)focusOn(t.x,t.y);
 fxG(inZone(t.x,t.y,2).map(([x,y],i)=>`<circle cx="${x*C+24}" cy="${y*C+24}" r="${26+i%3*3}" fill="#7ac04a" fill-opacity=".5"/><circle cx="${x*C+14+i%2*18}" cy="${y*C+16}" r="13" fill="#b8e070" fill-opacity=".45"/>`).join(''),1100);await sleep(450);
 for(const v of near(t)){v.psn=3;v.mist=S.ev.mist;pop(v,'中毒','#a6e06a')}say(`青龍吐出毒霧，${near(t).map(v=>v.name).join('、')} 中毒 3 回合，會傳染給身旁的友軍`);if(speed<50)drawUnits();await sleep(500);
 if(S.ev.mist==1&&speed<50)await talk(null,'毒霧','中毒的人每回合損失兵力，還會傳染給站在他前後左右的友軍。\n綠色的格子就是會被傳染的地方，把他們隔開，或是用解毒的物品和法術。')}
function mistSpread(){const sick=live(0).filter(u=>u.psn&&u.mist),l=[];for(const u of sick)for(const v of live(0))if(dist(u,v)==1&&!v.psn&&v.mist!=u.mist&&!l.some(q=>q[0]==v))l.push([v,u]);for(const[v,u]of l){v.psn=3;v.mist=u.mist;pop(v,'傳染','#a6e06a');say(`${v.name} 被 ${u.name} 傳染，中毒了`)}}
/* ----- 招小龍：戰士、術士、補師各兩隻 ----- */
async function azCall(u){S.units=S.units.filter(v=>!AZC[v.cls]||v.hp>0);const l=[];await cutin(u,'召喚小龍');const f=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(at(x,y).c&&!unitAt(x,y)&&!burning(x,y)&&dist(u,{x,y})<=5)f.push([x,y]);
 for(let i=0;i<12&&l.length<6&&f.length&&live(1).length<=AZ.cap;i++){if(get('azc'+i))continue;const[x,y]=f.splice(Math.floor(Math.random()*f.length),1)[0],c=foeMake(ST(),S.lv,['azc'+i,x,y,{dl:-1,...hotEs({nofire:0}),hot:0}]);c.max=c.hp=5*Math.round((AZ.cub[0]+Math.random()*(AZ.cub[1]-AZ.cub[0]))*azUp()/5);c.sx=x;c.sy=y;c.acted=true;S.units.push(c);l.push(c)}
 if(!l.length)return;say(`青龍招來 ${l.length} 隻小龍`);if(speed<50){drawUnits();for(const c of l)pop(c,KIND2[c.cls].n[0],'#9ff0d0');await sleep(800)}}
async function azGo(u){if(P&&speed<50)(P.met??={}).azu=1;look=u.id;if(speed<50)focusOn(u.x+1,u.y+1);await sleep(300);const m=S.turn%AZ.every;
 if(S.turn>1&&m==AZ.sumAt)await azCall(u);if(m==AZ.mistAt)await azMist(u);if(await check())return true;
 for(let k=0;k<AZ.act;k++){const p=azPlan(u);await azMove(u,p.n,p.f);if(!p.h.length)break;p.h.sort((a,b)=>a.hp-b.hp);for(const[i,t]of p.h.entries()){if(t.hp<=0||u.hp<=0)continue;if(i)await strike(u,t,{tag:'利爪掃過'});else await battle(u,t,{tag:'利爪攻擊'});if(await check())return true}if(!live(0).length)return true}
 u.acted=true;await sleep(200)}
/* 術龍：走到 3 格內吐水彈；醫龍：跟著青龍補體力，離敵人遠一點 */
async function azSmall(u){const l=live(0),cs=cellsOf(u),b=live(1).find(v=>v.cls=='azu'),far=n=>Math.min(...l.map(t=>dist(t,n)));if(!l.length)return;look=u.id;
 if(u.cls=='azm'){const o=[];for(const n of cs)for(const t of l)if(dist(n,t)<=3)o.push([n,t,Math.min(1,drFire(u,t,AZ.bolt)/t.hp)*2+dist(n,t)*.12-n.c*.01+(t.id=='lb'?.1:0)]);const h=o.sort((p,q)=>q[2]-p[2])[0];
  if(h){await walk(u,h[0]);const t=h[1];if(speed<50){focusOn(u.x,u.y);fxG('<circle r="10" fill="#3a9ae0"/><circle r="5" fill="#dff2ff"/>',360,[{transform:`translate(${u.x*C+24}px,${u.y*C+24}px)`},{transform:`translate(${t.x*C+24}px,${t.y*C+24}px)`}])}await sleep(360);drHurt(u,t,drFire(u,t,AZ.bolt)/drUp()*azUp(),`${u.name}的水彈打中`)}
  else await walk(u,cs.sort((a,c)=>far(a)-far(c))[0])}
 else{const hurtd=[b,...live(1).filter(v=>v!=b)].filter(v=>v&&v.hp<v.max).sort((x,y)=>(y==b)-(x==b)||men(x)-men(y));let done=0;for(const t of hurtd){const n=cs.filter(n=>dist(t,n)<=3).sort((a,c)=>far(c)-far(a)||a.c-c.c)[0];if(!n)continue;await walk(u,n);const v=Math.min(t.max-t.hp,Math.round(AZ.heal*azUp()));t.hp+=v;t.inj=Math.max(0,t.inj-v);pop(t,'+'+v,'#8df0ae');say(`${u.name} 替 ${t.name} 回復 ${v} 體力`);done=1;break}
  if(!done){const F=b&&cs.sort((a,c)=>dist(b,a)-dist(b,c)||far(c)-far(a))[0];if(F)await walk(u,F)}}
 u.acted=true;if(speed<50)drawUnits();await sleep(260);return await check()}
{const old=team;team=async function(side){if(side==1&&ST().boss=='azu0'){const b=get('azu0');if(b.hp>0&&await azGo(b))return;for(const u of live(1))if((u.cls=='azm'||u.cls=='azh')&&!u.acted&&!u.conf&&!madAt(u)&&await azSmall(u))return}return old(side)}}
/* ----- 傳染和狂暴 ----- */
{const old=turnEv;turnEv=async function(){await old();mistSpread();const b=ST().boss=='azu0'&&get('azu0');if(!b||b.hp<=0)return;if(S.turn==AZ.rage-2&&speed<50)say('青龍的鱗片開始發紅');
 if(S.turn>AZ.rage&&!b.rage){b.rage=1;b.bf.atk=[AZ.rageAtk,99];say('青龍狂暴了，攻擊力暴增');if(speed<50){drawUnits();focusOn(b.x,b.y);window.Snd?.fx('ult');await talk(who('jy'),'簡雍',`青龍發狂了！現在每一爪都要命，快點解決牠！`)}}}}
/* ----- 畫面：只標毒霧會傳染的格子；面向看龍頭的方向就知道 ----- */
{const old=drawHL;drawHL=function(){old();if(!S)return;let s='';
 for(const v of live(0))if(v.psn&&v.mist)for(const[a,b]of DIR){const x=v.x+a,y=v.y+b;if(x>=0&&y>=0&&x<W&&y<H)s+=`<path d="M${x*C+3} ${y*C+3}h42v42h-42z" fill="#8fd84a" fill-opacity=".2" stroke="#8fd84a" stroke-width="1.500" stroke-dasharray="3 5"/>`}
 if(s)$('hl').insertAdjacentHTML('afterbegin',s)}}
{const old=drawAct;drawAct=function(){old();if(aim&&aim.face!=null&&sel&&!spell&&!itm)$('act').insertAdjacentHTML('afterbegin',isBack(aim,sel.x,sel.y)?'<p class="got">在青龍背後：傷害照常，也不會被反擊。</p>':'<p class="got">鱗甲擋掉一半傷害，繞到尾巴那一側再打。</p>')}}
const azTxt=()=>{const b=ST().boss=='azu0'&&get('azu0');return !b||b.hp<=0?'':b.rage?'　青龍狂暴中':`　狂暴倒數 ${AZ.rage+1-S.turn}`};
/* ----- 關卡 ----- */
Object.assign(NODES,{azt:Object.assign(ndp('青龍潭',118.75,36.35),{need:'x1',c:2})});delete NODES.azt.den;ROADS.push(['azt','lw'],['azt','xz']);
STAGES.azu={n:'青龍潭',kind:'raid',tag:'支線',at:'azt',need:['x1'],lv:[10,50],cap:10,max:30,sea:0,boss:'azu0',goal:'打倒青龍',rn:'青龍',loot:'yanyue',
 map:['rrrggttpppppppttggrr','rrggpppppppppppppggr','rggppppppppppppppppg','gppppMpppppppppMpppg','ppppppppppppppppppgg','tpppppppppppppppppgg','tpppppppppppppppppgt','pppppppppppppppppppt','pppppppppppppppppppp','gppppMpppppppppMpppg','rggppppppppppppppppg','rrggpppppppppppppggr','rrrggttpppppppttggrr'],
 us:[[17,6],[17,5],[17,7],[17,4],[17,8],[18,6],[18,5],[18,7],[18,8],[16,6]],foe:[['azu0',7,5,{dl:3,hold:0,big:1,face:3,...hotEs({brave:100,nofire:0,terr:1}),hot:0}]],
 desc:'泰山東邊有一口深潭，水面整年泛著青光。漁夫說，潭底插著一把大刀，有條龍守著它。',
 pre:[['','潭水忽然從中間分開。一條青龍慢慢爬上岸，鱗片像一面一面的盾。'],['gy','那片鱗……刀砍上去，恐怕也只留一道白印。'],['gaoy','正面和兩側都是鱗甲，打不痛！繞到牠背後，從尾巴那邊攻擊！\n鱗甲只擋刀箭，擋不住法術。軍師站在哪裡放都一樣痛。'],['lb','各隊散開，別讓牠盯著同一個方向太久！']],
 post:[['','青龍沉回潭裡，水退了下去。潭底的石頭上，立著一把長刀。'],['gy','……好刀。'],['lb','二弟，看來它等的就是你。']],win:{gold:AZ.gold,iron:3}};
Object.assign(STAGES.drg,{rn:'火龍',loot:'huoshen'});
foeMake=(old=>function(st,lv,f){const q=old(st,lv,f);if(q.cls=='azu'){q.max=q.hp=10*Math.round(AZ.hp[bdf]*(1+Math.max(0,lv-AZ.up[0])*AZ.up[1])/10);q.big=1;q.face=f[3].face;q.sub=undefined}return q})(foeMake);
