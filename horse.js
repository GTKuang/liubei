'use strict';
/* ===== 1之6 草原追馬：正方形的草原，馬王在中間，跑到任何一邊就抓不到了 =====
 ・沒有固定路線。敵軍回合：牠看哪一邊的人少，就往那一邊跑，加上隨機，偶爾還會亂繞；每次跑的格數也不一樣
 ・我軍回合：有人在 HR.ear 格以內行動完，牠當場閃開（每回合 HR.dodge 次）。閃的方向是背對那個人，所以從外側靠近，能把牠趕回裡面
 ・混亂、遲緩、偽報、叫陣都能留住牠；步兵能卡位。逃不掉就拼命
 ・其他野馬 HR.herd 匹，滿場亂跑、擋路；只有被打過或有人貼著，才會踢人 */
const HR={n:27,herd:[14,16,18],ear:2,bolt:4,run:[4,5,6],kick:45,kicks:[3,4,5],rest:18,wild:22,slow:3,hpx:2.3,dodge:[1,2,2]};
['黃驃野馬','雪蹄野馬','赤鬃野馬','灰斑野馬','烏蹄野馬','白額野馬','栗色野馬','長鬃野馬','雲斑野馬','鐵灰野馬','金鬃野馬','花蹄野馬','墨鬃野馬','土黃野馬','銀鬃野馬'].forEach((n,i)=>{const id='horse'+(7+i);PEOPLE[id]={...PEOPLE.horse3,id,name:n};POWER[id]=POWER.horse3});
{const old=beastSvg;beastSvg=u=>{const m=/^horse(\d+)$/.exec(u.id);return old(m&&m[1]>6?{...u,id:'horse'+(3+(m[1]-7)%4)}:u)}}
{const D=HF.horse;delete D.chase;D.max=16;D.cap=HUNTS.horse.cap=8;
 D.d='馬王帶著一大群野馬，停在草原中間。人一靠近牠就閃開，哪一邊沒有人，就往哪一邊跑，沒有人猜得到牠的下一步。把體力打到四成以下，再兩個人圍住就能活捉；讓牠跑到場地的邊上，就追不上了。';
 D.tip='別全部衝上去。牠專挑沒有人的那一邊跑，四面都要留人。能讓牠慢下來、停下來的辦法，比追得快更有用。';HUNTS.horse.d=D.d;
 const old=huntStage;huntStage=function(k){const s=old(k);if(k!='horse')return s;const N=HR.n,c=N>>1;let r=P.hunts.horse.seed*6151+17;const R=()=>(r=(r*48271)%2147483647)/2147483647;R();R();
  const m=Array.from({length:N},()=>Array(N).fill('g')),us=[[c,4],[c,N-5],[4,c],[N-5,c],[7,7],[N-8,N-8],[N-8,7],[7,N-8]],used=new Set([...us,[c,c]].map(String));
  for(let i=0;i<50;i++){const x=1+Math.floor(R()*(N-2)),y=1+Math.floor(R()*(N-2));if(used.has(x+','+y)||Math.abs(x-c)+Math.abs(y-c)<2)continue;const q=R();m[y][x]=q<.45?'t':q<.7?'m':q<.85?'w':'p'}
  const kf=s.foe.find(f=>f[0]==s.king),base=s.foe.find(f=>f[0]!=s.king),ids=Object.keys(PEOPLE).filter(k=>/^horse\d+$/.test(k)&&+k.slice(5)>2),foe=[[s.king,c,c,{...kf[3],hold:99,hpx:HR.hpx}]];
  for(const id of ids.slice(0,HR.herd[P.diff||0]))for(let t=0;t<60;t++){const a=R()*6.283,d=2+R()*7,x=Math.round(c+Math.cos(a)*d),y=Math.round(c+Math.sin(a)*d),key=x+','+y;if(used.has(key)||!T[m[y][x]].c)continue;used.add(key);foe.push([id,x,y,{...base[3],es:JSON.parse(JSON.stringify(base[3].es)),dl:0,hpx:.75,hold:1+Math.floor(R()*4)}]);break}
  delete s.chase;return Object.assign(s,{map:m.map(l=>l.join('')),us,foe,cap:8,max:D.max,herd:1,boss:s.king,field:'大草原',goal:`活捉或打倒馬王「${PEOPLE[s.king].name}」，別讓牠跑到場地的邊上`})}
 TIPS.h_horse=D.tip}
const hrU=()=>{const u=S&&ST()?.herd&&get(ST().boss);return u&&u.hp>0?u:null}, hrEdge=n=>Math.min(n.x,n.y,W-1-n.x,H-1-n.y);
/* 每一格離場邊多遠：旁邊有我軍的格子當作比較難走，所以牠會挑沒有人的那一邊 */
function hrField(u){const us=live(0),cost=(x,y)=>{if(!at(x,y).c)return 99;let c=costAt(u,x,y);for(const t of us){const d=dist(t,{x,y});if(d<5)c+=(5-d)*(t.cls=='inf'?1.1:.8)}return c},d=Array(W*H).fill(1e9),q=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!x||!y||x==W-1||y==H-1){d[y*W+x]=cost(x,y);q.push([x,y])}
 while(q.length){let b=0;for(let i=1;i<q.length;i++)if(d[q[i][1]*W+q[i][0]]<d[q[b][1]*W+q[b][0]])b=i;const[x,y]=q.splice(b,1)[0],v=d[y*W+x];for(const[a,e]of DIR){const X=x+a,Y=y+e;if(X<0||Y<0||X>=W||Y>=H)continue;const n=v+cost(X,Y),k=Y*W+X;if(n<d[k]){d[k]=n;q.push([X,Y])}}}
 return n=>d[n.y*W+n.x]}
const hrReach=(u,run)=>{const o=u.bf.mv;delete u.bf.mv;u.bf.mv=[Math.max(1,run-(u.slow?HR.slow:0))-mvOf(u),2];const l=[...paths(u).values()].filter(n=>!n.pass);if(o)u.bf.mv=o;else delete u.bf.mv;return l};
const hrNear=n=>Math.min(9,...live(0).map(t=>dist(t,n)));
/* 我軍有人行動完：當場閃開 */
async function hrSpook(a){const u=hrU();if(!u||S.phase!='player'||!a||a.side||brHeld(u)||dist(a,u)>HR.ear)return;const k=S.ev.hrt==S.turn?S.ev.hrn||0:0;if(k>=HR.dodge[S.diff||0])return;S.ev.hrt=S.turn;S.ev.hrn=k+1;busy=true;
 const l=hrReach(u,HR.bolt).filter(n=>hrEdge(n)>1),n=l.map(n=>[n,Math.min(hrNear(n),5)*2+dist(n,a)*1.5+rnd()*4]).sort((a,b)=>b[1]-a[1])[0]?.[0];look=u.id;
 if(!n||n.x==u.x&&n.y==u.y){say(`${u.name} 想閃，但是被堵住了`);return}if(speed<50){focusOn(u.x,u.y);pop(u,'閃開！','#ffcf4a');window.Snd?.fx('crit')}await sleep(240);await walk(u,n);if(speed<50)focusOn(u.x,u.y);say(`${u.name} 閃開了`);
 if(speed<50&&!S.ev.hrk){S.ev.hrk=1;await talk(who('jy'),'簡雍',`牠會閃人！每回合第一個靠近的人，多半會撲空。\n先讓一個人去逼牠動，其他人再圍上去。四邊都要留人！`)}}
/* 敵軍回合：往人少的那一邊跑 */
async function hrTurn(u){look=u.id;if(speed<50)focusOn(u.x,u.y);await sleep(250);const r=Math.random()*100,rest=r<HR.rest&&u.hp<u.max,wild=!rest&&r>100-HR.wild&&hrEdge(u)>6,run=rest?2:pickOf(HR.run);
 if(rest){pop(u,'喘氣','#cfe6ff');say(`${u.name} 停下來喘氣`)}
 const F=hrField(u),l=hrReach(u,run),sc=n=>wild?Math.min(hrNear(n),6)*1.5+Math.random()*9-(hrEdge(n)<2?9:0):-F(n)*1.2+Math.min(hrNear(n),4)*1.2+Math.random()*3.5,n=l.map(n=>[n,sc(n)]).sort((a,b)=>b[1]-a[1])[0]?.[0],x=u.x,y=u.y;
 if(n&&(n.x!=x||n.y!=y))await walk(u,n);
 if(hrEdge(u)<=0){S.fled=1;pop(u,'逃走了','#ffd0a0');say(`${u.name} 跑出草原了`);if(speed<50){drawUnits();await sleep(800)}await over(false,`${u.name}從沒有人的那一邊跑掉，追丟了。`);return}
 if(u.x!=x||u.y!=y)say(`${u.name} ${wild?'繞了一圈':'往外跑'}，離場邊還有 ${hrEdge(u)} 格`);
 if(hrNear(u)<=1&&(l.length<5||u.x==x&&u.y==y)){const t=brNext(u);if(t){say(`${u.name} 被圍住，拼命掙扎`);await battle(u,t)}}}
/* 野馬群：一起跑，不一匹一匹演；被打過或有人貼著的，才可能踢人 */
async function hrHerd(){const b=ST().boss,l=live(1).filter(h=>h.id!=b&&!h.acted&&!h.conf&&!h.mix&&!madAt(h));let k=0;const kick=[];
 for(const h of l){h.acted=true;const t=(h.hp<h.max||hrNear(h)<=1)&&k<HR.kicks[S.diff||0]&&roll(HR.kick)&&brNext(h);if(t){k++;kick.push([h,t]);continue}
  const c=hrReach(h,2+Math.floor(Math.random()*5)).filter(n=>hrEdge(n)>0&&(n.x!=h.x||n.y!=h.y)),n=c.map(n=>[n,Math.min(hrNear(n),3)*1.2+Math.random()*6+n.c*.4]).sort((a,b)=>b[1]-a[1])[0]?.[0];if(n){h.x=n.x;h.y=n.y;h.sx=n.x;h.sy=n.y}}
 if(speed<50){drawUnits();await sleep(320)}
 for(const[h,t]of kick){if(h.hp<=0||t.hp<=0||!can(h,t))continue;look=h.id;if(speed<50)focusOn(h.x,h.y);say(`${h.name} 抬腿就踢`);await battle(h,t);if(await check())return}}
{const old=team;team=async function(side){const u=side==1&&hrU();if(u&&!brHeld(u)&&!u.acted){await hrTurn(u);if(!S||S.phase=='over'||await check())return;u.acted=true}if(side==1&&S&&ST()?.herd)await hrHerd();return old(side)}}
{const a=after;after=async function(u,k){if(k=='at1')await hrSpook(u);return a(u,k)};const f=finish;finish=async function(u){await hrSpook(u);return f(u)}}
/* 馬多了一倍，馬皮減半 */
{const old=huntEnd;huntEnd=function(st,...z){if(!st.herd)return old(st,...z);const m=P.mats??={},a=m.ma||0;old(st,...z);const got=z[0],n=(m.ma||0)-a,h=Math.ceil(n/2);if(n>1){m.ma=a+h;const i=got.findIndex(t=>t.includes(`${MATS.ma} ${n} 張`));if(i>=0)got[i]=got[i].replace(`${MATS.ma} ${n} 張`,`${MATS.ma} ${h} 張`)}}}
/* 畫面：場地的邊、牠會受驚的範圍、離場邊幾格 */
{const old=drawHL;drawHL=function(){old();const u=hrU();if(!u||S.phase=='story')return;const w=W*C,h=H*C;let s=`<path d="M0 0h${w}v${h}H0zM48 48v${h-96}h${w-96}V48z" fill="#ff5a3a" fill-opacity=".16" fill-rule="evenodd"/><path d="M48 48h${w-96}v${h-96}H48z" fill="none" stroke="#ff7a5a" stroke-width="3.500" stroke-dasharray="12 8"/>`;
 if(!brHeld(u)){const r=HR.ear;let p='';for(let y=u.y-r;y<=u.y+r;y++)for(let x=u.x-r;x<=u.x+r;x++)if(dist(u,{x,y})<=r)for(const[a,b]of DIR)if(dist(u,{x:x+a,y:y+b})>r)p+=a?`M${(x+(a>0))*C} ${y*C}v48`:`M${x*C} ${(y+(b>0))*C}h48`;s+=`<path d="${p}" stroke="#fff3c4" stroke-width="3.500" stroke-dasharray="9 7" stroke-linecap="round" fill="none" opacity=".9"/>`}
 $('hl').insertAdjacentHTML('beforeend',s)}}
{const old=drawAct;drawAct=function(){old();const u=hrU();if(u&&$('turn'))$('turn').textContent+=`　馬王離場邊 ${hrEdge(u)} 格`}}
{const old=drawInfo;drawInfo=function(){old();const u=hrU();if(u&&look==u.id)$('info').querySelector('.dim')?.insertAdjacentHTML('beforebegin','<p class="ult">虛線裡有人行動，牠就會閃開。跑到紅色的邊上，就抓不到了</p>')}}
