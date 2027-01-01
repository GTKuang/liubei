'use strict';
/* ===== 剿匪任務隨機套用主線玩過的玩法 =====
 主線先碰過，山賊才會用；P.dens[id].tw 記住抽到哪一種，出戰前只聽得到傳聞 */
{const o={inf:[60,62,54,56,58]};PEOPLE.yaodao={id:'yaodao',name:'妖道賀良',flag:'妖',cls:'ce',st:[0,0,0,0,0]};POWER.yaodao=[60,40,58,78,72]}
const TWIST={
 gang:{need:'s1',say:'聽說這夥人不只一個頭目，手下各聽各的。'},
 bolt:{need:'s2',say:'附近的人說，那裡晴天也會打雷。'},
 raise:{need:'zz',say:'樵夫說，夜裡看見死人站起來走路。'},
 scat:{need:'x2',say:'那座山終年起霧，進去的人常常走散。'},
 amb:{need:'xw',say:'最近進去的商隊，沒有一個走出來。路倒是很平靜。'}};
const twPick=(b,R)=>{const l=Object.keys(TWIST).filter(k=>P.done[TWIST[k].need]);if(!l.length||!b.big&&R()<.35)return '';const f=l.filter(k=>k!=P.twLast),k=pickOf(f.length?f:l);return P.twLast=k};
/* 還沒被用到的名字 */
const twNames=(used,n)=>{const nm=new Set(used.map(k=>PEOPLE[k].name));return [...GANG,...SEA.wild,...SEA.huang].filter(k=>{const x=PEOPLE[k].name;if(nm.has(x))return false;nm.add(x);return true}).slice(0,n)};
/* 從 (x,y) 走得到的格子和步數 */
function twReach(map,x,y){const d=new Map([[x+','+y,0]]),q=[[x,y]];while(q.length){const[a,b]=q.shift();for(const[i,j]of DIR){const X=a+i,Y=b+j,k=X+','+Y,c=map[Y]?.[X];if(!c||!T[c].c||d.has(k))continue;d.set(k,d.get(a+','+b)+1);q.push([X,Y])}}return d}
const TWGO={
 gang(s){s.gang=1;const b=s.foe[0],c=s.foe[1],rest=s.foe.slice(2),add=twNames(s.foe.map(f=>f[0]),2),h=o=>({...o,hpx:(o?.hpx||1)*.6,dl:-1});c[3]={...c[3],hpx:(c[3]?.hpx||1)*1.05};rest.forEach((f,i)=>f[3]={...h(f[3]),of:i%2?b[0]:c[0]});
  const M=s.map,used=new Set([...s.foe,...s.us.map(u=>[0,...u])].map(f=>f[1]+','+f[2]));add.forEach((k,i)=>{const L=i?b:c,p=nearFree(M,L[1],L[2],used);if(p){used.add(p+'');s.foe.push([k,...p,{...h(L[3]),hold:L[3]?.hold,hpx:.6,of:L[0]}])}});s.goal=`打倒兩個頭目：${PEOPLE[b[0]].name}、${PEOPLE[c[0]].name}`},
 bolt(s){const b=s.foe[0],used=new Set([...s.foe,...s.us.map(u=>[0,...u])].map(f=>f[1]+','+f[2])),p=nearFree(s.map,b[1],b[2],used);if(!p)return;s.foe.push(['yaodao',...p,{post:'stay',hold:99,hpx:.9}]);s.bolt={by:'yaodao',n:[2,3,4],dmg:.22}},
 raise(s){const b=s.foe[0],us=s.us[0],d=twReach(s.map,b[1],b[2]),busy=[...s.foe,...s.us.map(u=>[0,...u])],m=s.map.map(r=>[...r]),pts=[];const L=d.get(us+'')||10;
  const c=[...d].map(([k,v])=>[...k.split(',').map(Number),v]).filter(([x,y,v])=>v>L*.25&&v<L*.75&&'gptw'.includes(m[y][x])&&busy.every(f=>Math.abs(f[1]-x)+Math.abs(f[2]-y)>0)&&[-1,0,1].every(i=>[-1,0,1].every(j=>T[m[y+j]?.[x+i]]?.c)));
  for(let n=0;n<2;n++){const p=c.filter(q=>pts.every(o=>Math.abs(o[0]-q[0])+Math.abs(o[1]-q[1])>4)).sort((p,q)=>((p[0]*31+p[1]*17)%11)-((q[0]*31+q[1]*17)%11))[0];if(p){pts.push(p);m[p[1]][p[0]]='Y'}}
  if(!pts.length)return;s.map=m.map(r=>r.join(''));s.raise=s.boss;s.night=1;b[3].hpx*=.9},
 scat(s){const M=s.map,H0=M.length,W0=M[0].length,b=s.foe[0],d=twReach(M,b[1],b[2]),cs=[...d.keys()].map(k=>k.split(',').map(Number)).filter(([x,y])=>!'rbBtm'.includes(M[y][x])&&!POSTS[M[y][x]]),mid=cs.filter(([x,y])=>x>1&&y>1&&x<W0-2&&y<H0-2).sort((p,q)=>Math.hypot(p[0]-W0*.55,p[1]-H0/2)-Math.hypot(q[0]-W0*.55,q[1]-H0/2))[0];if(!mid||s.def)return;
  const sp=[],far=(p,l,n)=>l.every(q=>Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])>=n),l=cs.filter(p=>far(p,[mid],4)&&far(p,[[b[1],b[2]]],7)).sort((p,q)=>((p[0]*37+p[1]*23)%29)-((q[0]*37+q[1]*23)%29));for(const g of[7,6,5,4])for(const p of l)if(sp.length<s.cap&&far(p,sp,g))sp.push(p);if(sp.length<s.cap)return;
  s.scatter={sp,boss:[[b[0],b[1],b[2],{...b[3],hold:6}]],n:[1,2],meet:mid,r:2,need:Math.max(3,Math.ceil(s.cap*.6)),fog:3,solo:80,meetGold:200,dl:-3,hs:.5,hw:.45,names:twNames([b[0]],s.cap*2)};s.us=sp;s.max=Math.max(18,s.max||0)},
 amb(s){const b=s.foe[0],n=twNames([b[0]],12),dec=n.splice(0,2),big=s.big?1:0,A=STAGES.xw;s.map=[...A.map];s.us=A.us.slice(0,s.cap);s.foe=[[b[0],2,5,{...b[3],hold:9,post:'stay'}],[dec[0],10,4,{hold:3,hpx:.65}],[dec[1],10,6,{hold:3,hpx:.65}]];delete s.def;delete s.gate;s.field='林間小路';s.max=20;const o=[-3,1,4],q=[-2,2,-5];
  s.amb={who:n[0],say:'等你們好久了！弟兄們，上！',tip:'兩旁的樹林裡殺出伏兵！',pool:SEA.huang,log:0,gold:300,dl:-1,hp:.6,rear:4,n:o.slice(0,2+big).map((d,i)=>[n[i],d,{}]),s:q.slice(0,2+big).map((d,i)=>[n[i+3],d,{}]),front:[],back:big?[[n[7],23,5,{}]]:[]}}};
{const old=denStage;denStage=function(id){const b=P.dens[id];if(b.tw===undefined)b.tw=twPick(b,Math.random);const s=old(id),k=b.tw;if(!k)return s;const base=s.desc.split('\n')[0];TWGO[k](s);
 const on=s[{gang:'gang',bolt:'bolt',raise:'raise',scat:'scatter',amb:'amb',fort:'fort'}[k]];if(!on)return s;s.tw=k;s.desc=base+'\n'+TWIST[k].say;if(k=='amb'||k=='scat'){TIPS['d_'+id]='';s.pre=[]}return s}}
