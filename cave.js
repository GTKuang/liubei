'use strict';
/* ===== 山洞：看得到 5 格，但是看不穿岩壁；沒走過的地方全黑，走過的地方留著淡淡的樣子 =====
 虎穴、黑熊洞共用。S.cave 開著；S.cvx 是一串 0/1，記每一格探過沒有 */
const mzAt=(x,y)=>S.cvx?.[y*W+x]=='1', mzHid=(x,y)=>!!S?.cave&&speed<50&&!mzAt(x,y);
/* 兩點之間有沒有岩壁擋住（終點是岩壁的話，看得到它的表面） */
function mzLos(a,b){const dx=b.x-a.x,dy=b.y-a.y,n=Math.max(Math.abs(dx),Math.abs(dy))*2;let px=a.x,py=a.y;for(let i=1;i<n;i++){const x=Math.round(a.x+dx*i/n),y=Math.round(a.y+dy*i/n);if(x==b.x&&y==b.y)break;if(x==px&&y==py)continue;if(!at(x,y).c)return false;if(x!=px&&y!=py&&!at(px,y).c&&!at(x,py).c)return false;px=x;py=y}return true}
const mzSee=(u,c)=>dist(u,c)<=SIGHT&&mzLos(u,c);
function mzLook(){const v=new Set(),l=live(0),r=SIGHT;for(const u of l)for(let y=u.y-r;y<=u.y+r;y++)for(let x=u.x-r;x<=u.x+r;x++)if(x>=0&&y>=0&&x<W&&y<H&&!v.has(y*W+x)&&mzSee(u,{x,y}))v.add(y*W+x);
 const a=(S.cvx||'0'.repeat(W*H)).split('');let c=0;for(const k of v)if(a[k]!='1'){a[k]='1';c=1}if(c||!S.cvx)S.cvx=a.join('');return v}
const mzWake=u=>{const F=field(u,u);return live(0).some(v=>(F.get(key(v.x,v.y))??99)<=9)};
{const old=build;build=function(id,t){const s=old(id,t),st=STAGES[id];if(st.dark&&!st.scatter){s.cave=1;if(st.maze)s.item=st.maze.need?{k:'yms',x:st.maze.at[0],y:st.maze.at[1]}:null}return s}}
{const old=drawDark;drawDark=function(){if(!S?.cave||S.nt)return old();const g=$('dk');if(!g)return;const v=mzLook();let a='',b='';for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x;if(v.has(k))continue;const p=`M${x*C-.5} ${y*C-.5}h49v49h-49z`;if(mzAt(x,y))b+=p;else a+=p}g.innerHTML=`<path d="${a}" fill="#050303"/><path d="${b}" fill="#0a0706" opacity=".58"/>`}}
{const old=paths;paths=function(u){const o=old(u);if(S?.cave&&!u.side&&speed<50&&S.cvx)for(const[k,n]of o)if(!mzAt(n.x,n.y))o.delete(k);return o}}
{const old=drawMini;drawMini=function(){old();const m=$('mini');if(!S?.cave||speed>50||!m||m.hasAttribute('hidden')||!S.cvx)return;let p='';for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!mzAt(x,y))p+=`M${x} ${y}h1.04v1.04h-1.04z`;m.querySelector('#mv')?.insertAdjacentHTML('beforebegin',`<path d="${p}" fill="#050303"/>`)}}
{const old=drawAct;drawAct=function(){if(S?.cave&&hint&&mzHid(hint.x,hint.y))hint=null;old();if(S?.item&&ST()?.maze&&$('turn')&&!S.item.got)$('turn').textContent+='　找夜明珠'}}
/* 醒來的野獸照實際走得到的路去追，不會隔著岩壁繞大圈 */
{const old=team;team=async function(side){if(side==1&&S.cave)for(const u of live(1)){if(u.lair||u.acted||u.conf||u.mix||madAt(u))continue;const F=field(u,u),t=live(0).map(v=>[F.get(key(v.x,v.y))??1e9,v]).sort((a,b)=>a[0]-b[0])[0];if(!t||t[0]>=1e9||t[0]<=mvOf(u)+3)continue;const G=field(u,t[1]),n=cellsOf(u).sort((a,b)=>(G.get(key(a.x,a.y))??1e9)-(G.get(key(b.x,b.y))??1e9))[0];if(n){if(speed<50&&shown(u)){look=u.id;focusOn(u.x,u.y)}await walk(u,n)}u.acted=true;if(await check())return}return old(side)}}

/* ===== 2之11 黑熊洞：三條互不相通的岔路，像迷宮；只有一條的盡頭有夜明珠 =====
 ・每次進去，路都重新長過；夜明珠不會跟上一次在同一條路（記在這台裝置的 liubei-cv）
 ・另外兩條的盡頭有礦脈（鑌鐵）。拿到夜明珠就可以走，也可以繼續打熊
 ・MZ.max 回合到了還沒找到，就空手出來，打到的熊皮照拿，之後還能再來 */
const MZ={max:18,cols:8,rows:3,bears:[2,2,3],hpx:.8,king:1.25,iron:2,far:[18,33]};
['灰毛熊','獨眼熊','斑臉熊','老黑熊','瘸腿熊','黃爪熊','缺耳熊'].forEach((n,i)=>{const id='bear'+(4+i);PEOPLE[id]={...PEOPLE.bear1,id,name:n};POWER[id]=POWER.bear1});
{const old=beastSvg;beastSvg=u=>{const m=/^bear(\d+)$/.exec(u.id);return old(m&&m[1]>3?{...u,id:'bear'+(1+m[1]%3)}:u)}}
MATS.yms=YMAT.yms='夜明珠';YHINT.yms=['熊睡覺的地方，最裡面會發光。洞裡有三條路，只有一條是對的，而且每次都不一樣。','黑熊洞，分頭找三條岔路，盡頭有夜明珠。沒找到可以再去'];
const mzMem=()=>{try{return JSON.parse(localStorage.getItem('liubei-cv')||'{}')}catch{return {}}}, mzPut=o=>{try{localStorage.setItem('liubei-cv',JSON.stringify(o))}catch{}};
function mzMake(seed){let r=(seed*48271+7919)%2147483647||1;const R=()=>(r=(r*48271)%2147483647)/2147483647,I=n=>Math.floor(R()*n);for(let i=0;i<5;i++)R();const N=MZ.cols,Q=MZ.rows,w=N*3+6,h=(Q*3+1)*3,m=Array.from({length:h},()=>Array(w).fill('R')),road=[];
 for(let y=1;y<h-1;y++)for(let x=w-5;x<w-1;x++)m[y][x]='e';
 for(let k=0;k<3;k++){const y0=1+k*(Q*3+1),X=c=>1+c*3,Y=q=>y0+q*3;let best=null;
  for(let tr=0;tr<60;tr++){const s=I(Q),seen=new Set([(N-1)+','+s]),st=[[N-1,s]],ed=[],D={[(N-1)+','+s]:0},P={};while(st.length){const[c,q]=st.at(-1),o=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[c+a,q+b]).filter(([a,b])=>a>=0&&b>=0&&a<N&&b<Q&&!seen.has(a+','+b));if(!o.length){st.pop();continue}const n=o[I(o.length)];seen.add(n+'');ed.push([[c,q],n]);D[n+'']=D[c+','+q]+1;P[n+'']=[c,q];st.push(n)}
   const e=Object.keys(D).sort((a,b)=>D[b]-D[a])[0],d=D[e]*3;if(!best||Math.abs(d-27)<Math.abs(best.d-27))best={s,ed,D,P,e:e.split(',').map(Number),d};if(d>=MZ.far[0]&&d<=MZ.far[1]&&tr>3)break}
  const B=best;for(let c=0;c<N;c++)for(let q=0;q<Q;q++)for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])m[Y(q)+b][X(c)+a]=R()<.07?'j':'e';
  for(const[[a,b],[c,d]]of B.ed){const one=R()<.3?I(2):-1;for(const i of[0,1])if(i!=one){if(b==d)m[Y(b)+i][X(Math.min(a,c))+2]='e';else m[Y(Math.min(b,d))+2][X(a)+i]='e'}}
  for(const i of[0,1])m[Y(B.s)+i][w-6]='e';
  const pth=[];for(let p=B.e;p;p=B.P[p+''])pth.unshift(p);road.push({end:[X(B.e[0]),Y(B.e[1])],door:Y(B.s),cell:([c,q])=>[X(c),Y(q)],pth,all:Object.keys(B.D).filter(z=>B.D[z]>2).sort((a,b)=>B.D[a]-B.D[b]).map(z=>z.split(',').map(Number)),d:B.d})}
 return {map:m.map(l=>l.join('')),road,w,h,R,I}}
{const old=huntStage;huntStage=function(k){const s=old(k);if(k!='bear')return s;const M=mzMem(),G=mzMake(P.hunts.bear.seed*31+(M.n||0)*977),{road,w,I}=G,l=[0,1,2].filter(i=>i!==M.r),pr=l[I(l.length)],foe=[],base=s.foe.find(f=>f[0]!=s.king)||s.foe[0],kf=s.foe.find(f=>f[0]==s.king)||s.foe[0],opt=(f,o)=>({...f[3],es:JSON.parse(JSON.stringify(f[3].es)),hold:99,lair:1,...o});let id=1;const used=new Set(),put=(r,c,i,o)=>{let[x,y]=r.cell(c);for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])if(!used.has((x+a)+','+(y+b))&&(x+a!=r.end[0]||y+b!=r.end[1])){x+=a;y+=b;break}used.add(x+','+y);foe.push([i,x,y,o])};
  const nB=MZ.bears[P.diff||0];road.forEach((r,ri)=>{const L=r.pth;for(let j=0;j<nB;j++){const c=j%2&&r.all.length?r.all[I(r.all.length)]:L[Math.min(L.length-2,Math.round(L.length*(.4+.3*j/Math.max(1,nB-1))))];put(r,c,'bear'+id++,opt(base,{dl:0,hpx:MZ.hpx}))}if(ri==pr)put(r,L[L.length-2],s.king,opt(kf,{hpx:MZ.king}))});
  foe.sort((a,b)=>(b[0]==s.king)-(a[0]==s.king));
  const us=[];for(let i=0;i<4;i++)for(const k of[0,1,2])us.push([w-5+i%2,road[k].door+(i>>1)]);
  Object.assign(s,{map:G.map,foe,us,cap:8,max:MZ.max,field:'三岔山洞',goal:'在三條岔路裡找到夜明珠',waves:[{t:999,foe:[]}],maze:{at:road[pr].end,r:pr,need:1,ore:road.filter((_,i)=>i!=pr).map(r=>r.end)},
   desc:'黑熊的洞裡有三條岔路，互相不通，彎來彎去像迷宮。村民說，其中一條的盡頭有一顆會發光的夜明珠。時間不多，得分頭去找。每次進去，路都不一樣，夜明珠也會換地方。'});return s}}
Object.assign(HUNTS.bear,{cap:8,pre:['那個熊洞裡有三條岔路，我爹年輕時進去過，說有一條的盡頭，夜裡會發光。可是洞裡全是熊，沒有人敢再進去。','會發光的石頭……說不定就是我們要找的東西。大家分頭走，找到就喊一聲。']});HF.bear.tip=TIPS.h_bear='三條路互相不通，一條一條找會來不及。分成三隊，每隊要有人擋在前面，也要有人能補血。';
{const old=huntStage;huntStage=function(k){const s=old(k);if(k=='bear')TIPS.h_bear=HF.bear.tip;return s}}
BRF.h_bear={lose:['劉備倒下'],how:['三條岔路互相不通，只有一條的盡頭有夜明珠。18 回合要找到，最好分成三隊。','看得到 5 格，但是看不穿岩壁。沒走過的地方全是黑的，轉角後面可能就有熊。','走到夜明珠上就拿到了，可以馬上離開，也可以繼續打熊。','另外兩條路的盡頭有礦脈，走上去得到鑌鐵 2 塊。','時間到了還沒找到也沒關係，熊皮照拿，下次再來。夜明珠不會在同一條路。'],got:['夜明珠（獵豹套裝的材料）','熊皮、熊心、鑌鐵']};
/* 排陣的「電腦排」：平均分到三個路口，每一隊都有能打的人 */
{const old=dpAuto;dpAuto=function(){if(!ST()?.maze)return old();const C=dpCells(),l=[...dpMine()].sort((a,b)=>DPR[a.cls]-DPR[b.cls]||pDef(b)-pDef(a)),g=[[],[],[]];for(const c of C)g[ST().us.findIndex(u=>u[0]==c[0]&&u[1]==c[1])%3].push(c);l.forEach((u,i)=>{const q=i%6<3?i%3:2-i%3,c=(g[q].length?g[q]:g.find(x=>x.length)).shift();dpPut(u,c)})}}
/* 每次出戰前重新長一次路 */
{const old=startStage;startStage=async function(id,t){if(id=='h_bear'&&P?.hunts?.bear)huntStage('bear');return old(id,t)}}
const mzOn=()=>!!(S&&ST()?.maze);
/* 礦脈 */
{const old=land;land=function(u){old(u);if(!mzOn()||u.side||u.hp<=0)return;const i=ST().maze.ore.findIndex(([x,y])=>u.x==x&&u.y==y);if(i<0||S.ev['ore'+i])return;S.ev['ore'+i]=1;S.ev.iron=(S.ev.iron||0)+MZ.iron;pop(u,`鑌鐵 ${MZ.iron}`,'#ffe27a');say(`${u.name} 在岩壁上挖到鑌鐵 ${MZ.iron} 塊，這條路走到底了`);window.Snd?.fx('chest');if(speed<50)drawOb()}}
{const old=check;check=async function(){if(mzOn()&&S.phase!='over'&&S.phase!='story'&&hero().hp>0&&S.item?.got){const n=live(1).length;if(!n){await over(true,`找到夜明珠，熊也全部趕跑了，用了 ${S.turn} 回合。`);return true}
  if(!S.ev.pa){S.ev.pa=1;const i=speed<50?await talk(who('jy'),'簡雍',`找到了！夜明珠亮得像月亮！\n洞裡還有 ${n} 隻熊。要現在離開，還是繼續打？\n（時間到了也會自動離開，東西都不會少）`,['帶著夜明珠離開','繼續打熊']):0;if(!i){await over(true,`找到夜明珠，用了 ${S.turn} 回合。`);return true}}}return old()}}
{const old=over;over=function(w,y,...z){if(mzOn()){const t=!w&&/^期限已過/.test(y||'');mzPut({n:(mzMem().n||0)+1,r:ST().maze.r});if(t){w=true;y=S.item?.got?'帶著夜明珠，平安走出山洞。':'火把快燒完了，只好先退出山洞。這次沒有找到夜明珠，下次再來，它會換一條路。';if(!S.item?.got)S.ev.miss=1}}return old(w,y,...z)}}
{const old=huntEnd;huntEnd=function(st,got,L){old(st,got,L);if(!st.maze)return;if(S.ev.iron){P.iron+=S.ev.iron;got.push(`鑌鐵 ${S.ev.iron} 塊`)}if(S.ev.miss)got.push('沒有找到夜明珠，可以再來一次')}}
/* 畫面：礦脈 */
{const old=drawOb;drawOb=function(){old();if(!mzOn()||S.phase=='story')return;$('ob').insertAdjacentHTML('beforeend',ST().maze.ore.map(([x,y],i)=>S.ev['ore'+i]||speed<50&&!mzAt(x,y)?'':`<g transform="translate(${x*C+24} ${y*C+26})"><path d="M-17 13l5-16 9-9 11 3 9 12-3 11z" fill="#4a4a54" stroke="#1c1a20" stroke-width="2"/><path d="M-7-3l5-6 5 4-3 6zM4 6l5-5 4 5-4 5zM-11 9l4-4 4 4-4 3z" fill="#bfe0f0" stroke="#5a7a90" stroke-width="1"/></g>`).join(''))}}
