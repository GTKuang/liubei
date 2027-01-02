/* 劉備傳 新版戰鬥：兵力分成可戰、受傷、陣亡 */
const $=i=>document.getElementById(i), C=48, els=new Map();
/* 地圖大小跟著目前的地圖走 */
Object.defineProperty(globalThis,'W',{get:()=>MAP?MAP[0].length:16});Object.defineProperty(globalThis,'H',{get:()=>MAP?MAP.length:12});
let MAP=null,S=null,P=null,busy=false,mode='idle',sel=null,reach=null,aim=null,from=null,cur=null,look='lb',scene='title',speed=1,armed=false,spell=null,moving=false,hint=null,yell=false,tac=null,menu=null;
/* 我軍行動的機率：照「回合＋誰＋做什麼＋對誰」算出固定的結果（undo.js 在出手時設 rSt），回上一動再做同樣的事，結果一樣；其他時候照常隨機 */
/* fxHold：衝鋒先把所有傷害算完，數字先收著，再一次跳出來（charge.js） */
let fxHold=null;
let rSt=0;const rnd=()=>{if(!rSt||!S||S.phase!='player')return Math.random();rSt=(rSt+0x6D2B79F5)|0;let t=Math.imul(rSt^rSt>>>15,1|rSt);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ST=()=>S.dl?DUELST:STAGES[S.stage], roll=p=>rnd()*100<p, clip=(v,a,b)=>Math.max(a,Math.min(b,v)), DIR=[[1,0],[-1,0],[0,1],[0,-1]], key=(x,y)=>y*W+x;
/* eye：畫面和點選時打開，看不見的敵人就不會從畫面、按鈕或範圍漏出來 */
let eye=0;
const live=s=>S.units.filter(u=>u.hp>0&&(s===undefined||u.side==s)&&(!eye||!u.side||shown(u))), unitAt=(x,y)=>live().find(u=>onCell(u,{x,y})), get=id=>S.units.find(u=>u.id==id), gapX=(p,pb,q,qb)=>Math.max(0,q-p-(pb?1:0),p-q-(qb?1:0)), dist=(a,b)=>a.big||b.big?gapX(a.x,a.big,b.x,b.big)+gapX(a.y,a.big,b.y,b.big):Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
/* 大型敵人 big：佔 2×2，x、y 是左上角 */
const onCell=(u,c)=>u.big?c.x-u.x>=0&&c.x-u.x<2&&c.y-u.y>=0&&c.y-u.y<2:u.x==c.x&&u.y==c.y, cellsAt=u=>u.big?[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>({x:u.x+a,y:u.y+b})):[{x:u.x,y:u.y}], cheb=(a,b)=>Math.max(gapX(a.x,a.big,b.x,b.big),gapX(a.y,a.big,b.y,b.big));
const at=(x,y)=>T[MAP[y][x]], hero=()=>get(ST().lead||'lb')||S.units[0];
/* ===== 能力換算 ===== */
const tierLv=lv=>lv>=30?2:lv>=15?1:0, K=u=>SUB[u.sub]||KIND2[u.cls], jobN=u=>K(u).n[tierLv(u.lv)], mvOf=u=>u.free?99:u.chn&&typeof SPAR!='undefined'&&!u.side&&ST()?.spar?SPAR.step:u.re?HITRUN:Math.max(1,K(u).mv[tierLv(u.lv)]+fxv(u,'mv')+(u.bf?.mv?.[0]||0)-(u.slow?2:0)-(u.cls=='cav'&&raining()?1:0)), costAt=(u,x,y)=>fxv(u,'terr')?1:at(x,y).c?.[K(u).i]||1;
/* 能力依兵種自動成長：pt 是五種能力各長了多少。has：天賦裡的特殊本事 */
const spent=pt=>pt.reduce((s,a)=>{for(let i=0;i<a;i++)s+=PT.cost(i);return s},0), has=(u,i)=>!!fxv(u,'sk'+i);
const planPt=(cls,lv,pt=[0,0,0,0,0])=>{pt=[...pt];const w=PLAN[cls];let n=PT.per*(lv-1)-spent(pt);for(;;){let b=-1;w.forEach((v,i)=>{if(v&&pt[i]<PT.cap&&PT.cost(pt[i])<=n&&(b<0||(pt[i]+.5)/v<(pt[b]+.5)/w[b]))b=i});if(b<0)return pt;n-=PT.cost(pt[b]);pt[b]++}};
const maxOf=(ab,cls,lv,k=KIND2[cls])=>5*Math.round((ab[0]*6-70+lv*12)*k.hp/5), mmpOf=(ab,cls,lv)=>KIND2[cls].beast?0:KIND2[cls].sp?Math.round(8+ab[3]/4+ab[4]/4+lv):Math.round(14+ab[3]/6+ab[4]/6+lv/2);
/* 重算能力；上限變動時，可戰的兵跟著增減，陣亡數不變 */
function refit(u){if(!u.side)u.pt=planPt(u.cls,u.lv);u.tal??={};sumEq(u);if(typeof setFx=='function')setFx(u);u.ab=baseAb(u.id,u.cls).map((v,i)=>v+u.pt[i]+u.es.ab[i]+(u.pl?.[i]||0));const m=maxOf(u.ab,u.cls,u.lv,K(u));let d=m-u.max;u.max=m;u.hp+=d;if(u.hp<0){u.inj=Math.max(0,u.inj+u.hp);u.hp=0}u.hp=Math.min(u.hp,m-u.inj);const q=mmpOf(u.ab,u.cls,u.lv);u.mp=Math.max(0,u.mp+q-u.mmp);u.mmp=q;return u}
const make=(id,lv,side=0,o={})=>{const p=PEOPLE[id],cl=o.cls||p.cls,pt=o.pt||[0,0,0,0,0],eq=o.eq||basic(cl,lv,o.gr||0),es=sumEq({eq,lv,cls:cl,tal:o.tal}),ab=POWER[id].map((v,i)=>v+pt[i]+es.ab[i]),m=maxOf(ab,cl,lv,SUB[o.sub]||KIND2[cl]),q=mmpOf(ab,cl,lv);return {id,name:p.name,flag:p.flag,cls:cl,pt,eq,es,ab,side,lv,exp:0,max:m,hp:m,inj:0,mmp:q,mp:0,sp:[],bf:{},kit:o.guest&&!o.sheep?['bean']:[],...o}};
const pAtk=u=>Math.round(u.ab[1]*.7)+24+K(u).atk+u.lv*2+u.es.atk, pDef=u=>Math.round((Math.round((u.ab[0]+u.ab[1])/4)+K(u).def+u.lv*2+u.es.def)*(u.weak?.8:1)), mAtk=u=>u.ab[3]+u.lv*2+u.es.mat, mDef=u=>u.ab[4]+K(u).mdef+u.lv*2+u.es.mdf;
const men=u=>u.hp/u.max, facP=u=>{const l=RULE.lowP+(1-RULE.lowP)*Math.max(fxv(u,'brave')/100,u.side?dfOf().last:0);return l+(1-l)*men(u)}, facM=u=>RULE.lowM+(1-RULE.lowM)*men(u), dead=u=>u.max-u.hp-u.inj;
/* 這場戰鬥的難度；演武場不算 */
let bdf=0;const dfOf=()=>DIFF[S?.diff||0], dfm=a=>a.side?dfOf().dmg:1;
const curve2=([b,k,lo,hi],d,x=0)=>Math.round(clip(b+k*d+x,lo,hi+x));
/* 文官、歌姬和野獸不拿兵器擋，是閃開；機率算法相同，只是說法和動作不一樣 */
const dodger=u=>['sch','ce','sup','ge'].includes(u.cls)||beast(u)&&!u.big, pwd=u=>dodger(u)?'閃躲':'招架';
const parry=(a,d)=>d.conf||d.cls=='car'||fxv(a,'nopar')?0:curve2(d.cls=='cav'?RULE.parryC:RULE.parry,d.ab[2]-a.ab[2],fxv(d,'parry')), critP=(a,d)=>Math.round(curve2(RULE.critP,a.ab[2]-d.ab[2],(a.bf.crit?.[0]||0)+fxv(a,'crit'))*(1-Math.min(100,fxv(d,'critgd'))/100));
/* 寶物對物理傷害的影響 */
const fxPhys=(a,d,far)=>{const au=Math.max(0,...live(a.side).map(m=>m!=a&&fxv(m,'aura')&&dist(m,a)<=2?fxv(m,'aura'):0));return (1+((men(d)<.3?fxv(a,'exec'):0)+(d.cls=='cav'?fxv(a,'vcav'):0)+au)/100)*(1-Math.min(60,fxv(d,'phy')+(far?fxv(d,'rgd')+(K(d).rgd||0):0))/100)};
const eff=(u,x=u.x,y=u.y)=>at(x,y).e[K(u).i]/100;
const cover=(x,y)=>burning(x,y)?0:COVER[MAP[y][x]]||0;
/* 相剋：槍兵反過來剋騎兵，但怕弓兵 */
const advOf=(a,d)=>a.cls=='arc'&&d.sub=='icv'?1:a.sub=='pike'&&d.cls=='cav'?1.2:a.sub=='pike'&&d.cls=='arc'?1:d.sub=='pike'&&a.cls=='cav'?.9:d.sub=='pike'&&a.cls=='arc'?1.15:RULE.adv[a.cls+d.cls]||1, cutOf=u=>+((K(u).cut||YELL.cut)+fxv(u,'yellc')/100).toFixed(2), volOf=u=>K(u).vol?K(u).vol*2:1;
/* 卡位：槍兵卡八格，其他步兵卡四格 */
const zoc=(f,p)=>!meleeOk(f,p)?false:f.sub=='pike'?Math.max(Math.abs(f.x-p.x),Math.abs(f.y-p.y))==1:dist(f,p)==1;
let dmgOf=(a,d,ax=a.x,ay=a.y)=>Math.max(RULE.min,Math.floor((RULE.base+(pAtk(a)-pDef(d)*(1-Math.min(60,fxv(a,'pen'))/100))*RULE.phys)*advOf(a,d)*eff(a,ax,ay)/(cover(d.x,d.y)?Math.max(1,eff(d)):eff(d))*(1-cover(d.x,d.y))*(1+(a.bf.atk?.[0]||0)/100)*(1-(d.bf.def?.[0]||0)/100)*(d.shout?1-cutOf(d):1)*(d.sub=='lbw'&&Math.abs(d.x-ax)<=1&&Math.abs(d.y-ay)<=1?1.2:1)*(fxv(a,'aim')&&ax==(a.sx??-1)&&ay==(a.sy??-1)?1+fxv(a,'aim')/100:1)*dfm(a)*facP(a)*armOf(d,ax,ay)*fxPhys(a,d,Math.abs(d.x-ax)>1||Math.abs(d.y-ay)>1)));
const near=(t,c)=>[[0,0],...DIR].some(([x,y])=>c.includes(MAP[t.y+y]?.[t.x+x]||'-')), burning=(x,y)=>S.fire.find(f=>f.x==x&&f.y==y);
/* 下雨：S.rain 是雨下到第幾回合；大旱的關卡火燒得更快（sky.js） */
const raining=()=>!!S&&S.rain>=S.turn, dryF=f=>f&&ST()?.dry?{...f,ig:Math.min(95,f.ig*1.6),sp:f.sp*1.35,t:f.t+1}:f;
const wet=t=>raining()||[[0,0],...DIR].some(([x,y])=>WETS.includes(MAP[t.y+y]?.[t.x+x]||'-'));
let spDmg=(a,d,k)=>{const s=SP[k];return s.c&&!s.heal?Math.max(RULE.min,Math.floor((RULE.mbase+(mAtk(a)-mDef(d))*RULE.magic)*s.c*(s.el=='fire'&&MAP[d.y][d.x]=='t'?1.2:s.el=='water'&&(d.hot||MAP[d.y][d.x]=='a')?d.hot?1.5:1.25:s.el=='fire'&&d.hot?.3:1)*(1+(fxv(a,s.el)+(s.el=='fire'?fxv(d,'burn'):0))/100)*(1-fxv(d,'mdmg')/100)*spMul(jobKey(a),k)*facM(a)*dfm(a))):0};
const spHit=(a,d,k)=>Math.round(clip((SP[k].hit||88)+(a.ab[3]-(d.ab[3]+d.ab[4])/2)*.4+fxv(a,'sph'),20,100));
const healOf=(a,k)=>Math.floor((a.ab[4]+a.lv*2+a.es.mat)*SP[k].c*spMul(jobKey(a),k)*facM(a)*(1+fxv(a,'healup')/100));
/* 治療暴擊：看專注（ab[2]），暴擊率的裝備和加持也算，補回的傷兵變 1.5 倍。同一次法術一起判定 */
const HCR={from:50,per:.6,min:5,max:40,mul:1.5}, healCr=a=>Math.round(clip((a.ab[2]-HCR.from)*HCR.per+(a.bf.crit?.[0]||0)+fxv(a,'crit'),HCR.min,HCR.max));
const mpCut=(u,v)=>Math.ceil(v*(has(u,3)?.75:1)*(1-fxv(u,'mp')/100)), mpc=(u,k)=>mpCut(u,SP[k].mp);
/* 武將的戰法也花 MP：衝鋒、叫陣、火箭 */
const TACT={cav:CHG,inf:YELL,arc:FAR}, tacOf=u=>u.sub=='cbw'?PRC:TACT[u.cls], tcost=u=>u.cls=='inf'&&tank3(u)?0:mpCut(u,tacOf(u).mp), tacNo=u=>u.seal?'戰術被封':u.cls=='arc'&&u.sub!='cbw'&&raining()?'下雨，點不著火':u.mp<tcost(u)?'MP 不夠':'', ultCost=u=>mpCut(u,ULTMP), hasUlt=u=>!!ULT[u.sub]&&u.lv>=MASTER, ultNo=u=>u.seal?'戰術被封':u.ulted?'這場用過了':u.mp<ultCost(u)?'MP 不夠':u.sub=='ram'&&u.x!==undefined&&!obsOf(u).length?'身旁沒有城門或城牆':'';
const spells=u=>u.sp.filter(k=>(K(u).sp||SP[k]?.any)&&usable(jobKey(u),k)), healer=u=>u.cls=='sup', shoots=u=>!!K(u).rg, srOf=(u,k)=>k&&SP[k].heal?healR(u)+(SP[k].far||0):3+(tierLv(u.lv)>0?1:0);
/* 治療和增益的距離跟著等級變遠：1 級 3 格、8 級 4 格；軍醫 15 級 5 格、22 級 6 格、30 級 7 格 */
const HEALR=[[30,7],[22,6],[15,5],[8,4],[1,3]], healR=u=>{const n=HEALR.find(([l])=>u.lv>=l)[1];return u.cls=='sup'?n:Math.min(4,n)};
const nextHR=u=>{const x=[...HEALR].reverse().find(([l,r])=>l>u.lv&&r>healR(u)&&(r<=4||u.cls=='sup'));return x?`（${x[0]} 級變 ${x[1]} 格）`:''};
const bowTab=u=>u.sub=='lbw'?LBOW:u.sub=='cbw'?CBOW:BOW, bowOf=u=>bowTab(u).filter(b=>u.lv>=b.lv).pop()||bowTab(u)[0], bowNext=u=>bowTab(u).find(b=>u.lv<b.lv), bowR=u=>u.sub=='lbw'?LBOW.R(u.lv):u.lv>=10?3:2;
const can=(a,d,p=a)=>d.air&&!airOk(a)?false:a.air?false:a.big?(a.face!=null?azFront(a.x,a.y,a.face).some(([x,y])=>onCell(d,{x,y})):cheb({x:p.x,y:p.y,big:1},d)==1):d.big?cellsAt(d).some(c=>can1(a,c,p)):can1(a,d,p);
const can1=(a,d,p=a)=>{if(fxv(a,'reach')&&['inf','cav','ren'].includes(a.cls)&&(p.x==d.x||p.y==d.y)&&dist(p,d)==2&&meleeOk(p,d))return true;if(a.sub=='kin')return Math.max(Math.abs(p.x-d.x),Math.abs(p.y-d.y))==1&&meleeOk(p,d);if(a.cls=='inf')return (Math.max(Math.abs(p.x-d.x),Math.abs(p.y-d.y))==1||a.sub=='pike'&&(p.x==d.x||p.y==d.y)&&dist(p,d)==2)&&meleeOk(p,d);const r=K(a).rg||[1,1],n=dist(p,d);if(a.cls=='arc')return bowOf(a).f(Math.abs(p.x-d.x),Math.abs(p.y-d.y))||highP(p)&&n==bowR(a)+1;return n>=r[0]&&n<=r[1]+(a.cls=='car'&&!a.sub&&tierLv(a.lv)?1:0)&&(r[1]>1||meleeOk(p,d))};
/* 同一種增益不疊加：留強的；一樣強就把回合數補滿 */
const bfUp=(t,k,v,n)=>{const b=t.bf[k];return !b||v>b[0]||v==b[0]&&n>b[1]}, addBf=(t,k,v,n)=>bfUp(t,k,v,n)&&!!(t.bf[k]=[v,n]);
const need=(t,k)=>SP[k].clean?!!sick(t):SP[k].buff?bfUp(t,SP[k].buff,SP[k].v,3):t.inj>0;
const zone=(t,r)=>x=>r==2?cheb(x,t)<=1:dist(x,t)<=(r?1:0);
const inArea=(t,k)=>SP[k].el=='out'?[]:live(t.side).filter(zone(t,SP[k].r)).filter(x=>SP[k].heal?need(x,k):!SPST[SP[k].el]?.mind||!has(x,3));
/* 火計、火箭只能對燒得起來的地方用：樹林、草地、村莊、據點、木造的東西。黃土、荒地、石地、燒過或潑濕的地方都不行 */
const FIREG='tgvkDG', fireAt=(x,y)=>!!OBK[cell(x,y)]?.wood||FIREG.includes(cell(x,y))&&!S.ash.includes(key(x,y))&&!damp(x,y), fireOk=t=>cellsAt(t).some(c=>fireAt(c.x,c.y));
const spOk=(a,t,k,p=a)=>{const s=SP[k];return s.el!='out'&&s.el!='wx'&&!(s.el=='fire'&&raining())&&!a.seal&&a.mp>=mpc(a,k)&&dist(p,t)<=srOf(a,k)&&(s.heal?t.side==a.side&&(need(t,k)||s.r&&inArea(t,k).length>0):t.side!=a.side&&!geNo(t,k)&&(s.el!='water'||wet(p))&&(s.el!='mpd'||t.mp>0)&&(s.el!='rock'||near(t,'mMR'))&&!(SPST[s.el]&&(t[SPST[s.el].f]||SPST[s.el].mind&&has(t,3)))&&!(s.el=='fire'&&!fireOk(t)))};
/* 火計可以指定空地：範圍內有敵軍，或那一格燒得起來 */
const inZone=(x,y,r)=>{const o=[];for(let b=y-1;b<=y+1;b++)for(let a=x-1;a<=x+1;a++)if(a>=0&&b>=0&&a<W&&b<H&&zone({x,y},r)({x:a,y:b}))o.push([a,b]);return o};
const spTile=(a,x,y,k)=>SP[k].el=='out'?!a.seal&&a.mp>=mpc(a,k)&&dist(a,{x,y})<=srOf(a)&&inZone(x,y,SP[k].r).some(c=>burning(...c)||flam(...c))?{x,y,side:1-a.side,tile:1}:null:SP[k].el=='fire'&&!raining()&&!a.seal&&a.mp>=mpc(a,k)&&dist(a,{x,y})<=srOf(a)&&fireAt(x,y)&&!(e=>e&&(a.side||!e.side||shown(e)))(unitAt(x,y))&&(OBK[cell(x,y)]?.wood||ignP(null,x,y)>0||!a.side&&unseen()||SP[k].r>0&&live(1-a.side).some(e=>(a.side||shown(e))&&zone({x,y},SP[k].r)(e)))?{x,y,side:1-a.side,tile:1}:null;
const splashR=u=>u.sub=='treb'||u.sub=='lbw'?1:0, splash=(a,d)=>{if(splashR(a))return (a.sub=='treb'?live():live(d.side)).filter(zone(d,splashR(a))).filter(x=>x!=d);if(fxv(a,'pierce')){const e=unitAt(d.x*2-a.x,d.y*2-a.y);if(e&&e.side==d.side)return [e]}return []};
const fragile=u=>['arc','sch','ce','sup','car','ge'].includes(u.cls)||u.id=='lb';
/* 走路：只有敵方步兵能卡位 */
function paths(u){const i=K(u).i,hid=v=>!u.side&&v.side&&!shown(v),block=live(1-u.side).filter(f=>f.cls=='inf'&&!f.sol&&!f.conf&&!hid(f)),occ=new Map(live().filter(v=>!hid(v)).flatMap(v=>cellsAt(v).map(c=>[key(c.x,c.y),v]))),stop=(x,y)=>!u.free&&block.some(f=>zoc(f,{x,y}));/* u.free：狂暴，走多遠都行，也不怕步兵卡位 */
 const out=new Map([[key(u.x,u.y),{x:u.x,y:u.y,c:0,p:null}]]),q=u.big?[]:[out.get(key(u.x,u.y))];
 while(q.length){q.sort((a,b)=>a.c-b.c);const n=q.shift();if(n.done)continue;n.done=1;if(n.p&&stop(n.x,n.y)){n.stop=1;continue}
  for(const[dx,dy]of DIR){const x=n.x+dx,y=n.y+dy;if(x<0||y<0||x>=W||y>=H||!at(x,y).c||!canStep(n.x,n.y,x,y))continue;const o=occ.get(key(x,y));if(o&&o.side!=u.side)continue;const c=n.c+costAt(u,x,y)+(burning(x,y)?1:0),k=key(x,y),old=out.get(k);if(c>mvOf(u)||old&&old.c<=c)continue;const m={x,y,c,p:n};out.set(k,m);q.push(m)}}
 for(const[k,n]of out){const o=occ.get(k);if(o&&o!=u)n.pass=1}return out}
function field(u,goal,busy){const i=K(u).i,d=new Map([[key(goal.x,goal.y),0]]),q=[[goal.x,goal.y,0]];while(q.length){q.sort((a,b)=>a[2]-b[2]);const[x,y,c]=q.shift();if(c>d.get(key(x,y)))continue;for(const[dx,dy]of DIR){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H||!at(X,Y).c||at(x,y).c&&!canStep(x,y,X,Y))continue;const n=c+costAt(u,x,y)+(busy&&busy.has(key(x,y))?6:0),k=key(X,Y);if(!d.has(k)||d.get(k)>n){d.set(k,n);q.push([X,Y,n])}}}return d}

/* ===== 畫面 ===== */
/* 面向：平常看著最近的敵人，走路時看前方，出手時看目標。圖原本朝左，向右就左右翻面 */
const facing=new Map();
const turnTo=(u,x)=>{if(x==u.x)return;const d=x>u.x?1:-1;if(facing.get(u.id)!=d){facing.set(u.id,d);faceG(u)}};
let faceG=u=>els.get(u.id)?.querySelector('.fc')?.setAttribute('transform',facing.get(u.id)>0?'translate('+(u.big?96:48)+' 0) scale(-1 1)':'');
function faceFoe(u){if(u.face!=null)return;const l=live(1-u.side);if(!l.length)return;const k=e=>dist(u,e)*10-Math.abs(e.x-u.x),n=l.reduce((a,b)=>k(b)<k(a)?b:a);if(n.x!=u.x)return turnTo(u,n.x);if(!facing.has(u.id))turnTo(u,l.reduce((s,e)=>s+e.x,0)/l.length)}
let walking=null;
function drawUnits(){if(fxHold)return;drawOb();for(const u of S.units){let g=els.get(u.id);if(u.hp<=0){g?.remove();els.delete(u.id);continue}
  if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.classList.add('u');$('us').append(g);els.set(u.id,g);facing.delete(u.id);const f=!u.side;
   g.innerHTML=`<g class="body"><g class="fc">`+`<g class="wk">${sprite(u)}</g>`+`</g></g><g transform="translate(${f?29:1} 0)"><path d="M0 0h18v18H0z" fill="${u.side?'#a3231d':'#1f5f8a'}" stroke="#fbeedb"/><text x="9" y="14" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">${u.flag}</text></g><g class="st"></g><path d="M3 41h42v7H3z" fill="#1c0706"/><rect class="hp" x="5" y="42" height="5" fill="#5fd08a"/><rect class="inj" y="42" height="5" fill="#f0a23c"/><text class="num" x="24" y="48.500" text-anchor="middle"></text>`}
  if(u.big&&!g.dataset.big){g.dataset.big=1;g.innerHTML=`<g class="body"><g class="fc"><g class="wk big">${bigSvg(u)}</g></g></g><g transform="translate(2 2)"><path d="M0 0h24v24H0z" fill="#a3231d" stroke="#fbeedb"/><text x="12" y="18.500" font-size="17" font-weight="700" text-anchor="middle" fill="#fff">${u.flag}</text></g><g class="st" transform="translate(48 0)"></g><text class="num" x="48" y="87" text-anchor="middle" style="font-size:20px"></text><path d="M4 90h88v6H4z" fill="#1c0706"/><rect class="hp" x="5" y="91" height="4" fill="#5fd08a"/><rect class="inj" y="91" height="4" fill="#f0a23c"/>`}
  g.classList.toggle('stop',!!(u.conf||u.acted&&(u.side?S.phase=='enemy':1)));g.classList.toggle('run',u==walking);
  if(u!=walking)faceFoe(u);g.style.display=shown(u)?'':'none';
  g.style.transform=`translate(${u.x*C}px,${u.y*C}px)`;g.querySelector('.body').style.opacity=u.acted&&!u.side?.5:1;
  g.querySelector('.st').innerHTML=stMark(u);
  g.querySelector('.num').textContent=u.hp;if(u.big)g.querySelector('.num').setAttribute('y',u.face==1?22:87);if(u.big)g.querySelector('.num').setAttribute('x',u.face==1?60:48);const bw=u.big?86:38,a=bw*u.hp/u.max,b=beast(u)?0:bw*u.inj/u.max;g.querySelector('.hp').setAttribute('width',a);const j=g.querySelector('.inj');j.setAttribute('x',5+a);j.setAttribute('width',b)}drawDark();drawMini()}
function drawHL(){let s='';const box=(x,y,f,o=.45)=>s+=`<rect x="${x*C+1.5}" y="${y*C+1.5}" width="45" height="45" rx="4" fill="${f}" fill-opacity="${o}" stroke="${f}" stroke-width="2"/>`;
 if(reach&&mode!='act'&&mode!='aim')for(const n of reach.values())if(!n.pass){box(n.x,n.y,sel?.side?'#e0523c':'#3b8fe0',.36);if(n.stop)s+=`<path d="M${n.x*C+15} ${n.y*C+15}h18v18h-18z" fill="#fff" fill-opacity=".85"/><path d="M${n.x*C+19} ${n.y*C+19}h10v10h-10z" fill="#c8322c"/>`}
 if(sel&&!sel.side&&!sel.at1&&!spell&&!yell&&!tac&&menu!='tac'&&menu!='item')for(const o of obsOf(sel))box(o.x,o.y,'#e0361f',.45);
 if(sel&&mode=='sel'&&!sel.side&&!sel.at1)for(const e of live(1))if(can(sel,e))for(const c of cellsAt(e))box(c.x,c.y,'#e0361f',.6);
 if(sel&&itm)for(const t of itmTo(sel,itm))box(t.x,t.y,'#2f9f5a',itmNo(itm,t)?.14:t==aim?.75:.45);
 if(sel&&spell)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(dist(sel,{x,y})<=srOf(sel,spell)){const e=unitAt(x,y);box(x,y,SP[spell].heal?'#2f9f5a':'#a045d0',e&&spOk(sel,e,spell)?.6:spTile(sel,x,y,spell)?SP[spell].el=='out'&&burning(x,y)?.65:.34:.12)}
 if(sel&&!spell&&!yell&&!tac&&!sel.at1&&!itm&&menu!='tac'&&menu!='item'&&(mode=='act'||mode=='aim'))for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(can(sel,{x,y})){const e=unitAt(x,y);box(x,y,'#e0361f',e&&e.side?.6:.16)}
 if(speed<50)for(const[k,p]of risk())if(p>=8){const x=k%W,y=Math.floor(k/W);s+=`<rect x="${x*C+3}" y="${y*C+3}" width="42" height="42" rx="4" fill="none" stroke="#ff8a3c" stroke-width="2" stroke-dasharray="4 4"/><text x="${x*C+24}" y="${y*C+17}" font-size="12" font-weight="700" text-anchor="middle" fill="#fff" stroke="#7a2208" stroke-width="3" paint-order="stroke">${Math.round(p)}%</text>`}
 if(sel&&tac=='chg')for(const r of aim?[chgRun(sel,aim)]:chgDirs(sel)){const hs=r.hits.filter(h=>shown(h[0]));for(const c of lineTo(sel,r.end,dist(sel,r.end)))if(!hs.some(([e])=>e.x==c.x&&e.y==c.y))box(c.x,c.y,'#f0a020',.35);for(const[e]of hs)box(e.x,e.y,'#e0361f',.65);const X=r.end.x*C,Y=r.end.y*C;s+=`<path d="M${X+15} ${Y+10}v29M${X+15} ${Y+11}h20l-6 7 6 7h-20" fill="#fff3c4" stroke="#7a2208" stroke-width="2.5"/>`}
 if(sel&&tac=='far')for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(can(sel,{x,y})&&farOk({x,y}))box(x,y,'#ff7a2c',unitAt(x,y)?.side?.65:.35);
 if(sel&&(tac=='prc'||tac=='ult'))for(const[x,y,h]of tacCells(sel,tac,aim))box(x,y,h?'#e0361f':'#f0a020',h?.65:.25);
 if(sel&&yell)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(dist(sel,{x,y})<=yellR(sel)){const e=unitAt(x,y);box(x,y,'#f0a020',e?.side?.65:.18)}
 if(sel&&aim&&!itm)for(const e of tac||aim.ob?[]:spell?inArea(aim,spell):splash(sel,aim))box(e.x,e.y,spell?SP[spell].col:'#ff8a3c',.7);
 if(sel&&spell&&aim&&SP[spell].el=='out')for(const[x,y]of inZone(aim.x,aim.y,SP[spell].r))box(x,y,'#3aa0e8',.6);
 const p=aim||sel,pw=p?.big?92:44;if(p)s+=`<rect x="${p.x*C+2}" y="${p.y*C+2}" width="${pw}" height="${pw}" rx="4" fill="none" stroke="#fff3c4" stroke-width="3.5"/>`;
 $('hl').innerHTML=s}
function pop(u,t,c='#fff'){if(speed>50)return;if(fxHold){fxHold.p.push({x:u.x,y:u.y,big:u.big,hp:u.hp,t,c});return}const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('transform',`translate(${u.x*C+(u.big?48:24)} ${Math.max(34,u.y*C+(u.big?40:16))})`);g.innerHTML=`<text class="pop" fill="${c}">${t}</text>`;$('fx').append(g);setTimeout(()=>g.remove(),950/speed)}
const say=t=>{if(!S||speed>50)return;S.log.push(t);if(S.log.length>120)S.log.shift();drawLog()};
function drawLog(){$('log').innerHTML=S.log.map(t=>`<li>${t}</li>`).join('');$('log').scrollTop=1e6;$('loglast').textContent=S.log.at(-1)||''}
const bar3=u=>beast(u)?`<div class="bar3"><i style="width:${100*u.hp/u.max}%"></i></div><p class="tri"><span class="a">體力 ${u.hp} / ${u.max}</span></p>`:`<div class="bar3"><i style="width:${100*u.hp/u.max}%"></i><i class="j" style="width:${100*u.inj/u.max}%"></i></div><p class="tri"><span class="a">可戰 ${u.hp}</span><span class="b">受傷 ${u.inj}</span><span class="c">陣亡 ${dead(u)}</span></p><div class="bar3 mpb"><i style="width:${100*u.mp/Math.max(1,u.mmp)}%"></i></div><p class="tri"><span class="m">MP ${u.mp} / ${u.mmp}</span></p>`;
const pct=x=>Math.round(x*100)+'%';
/* 射程小圖 */
const reachBy=u=>{const i=Object.values(u.eq||{}).find(i=>i?.e?.reach);return i?`裝備「${itN(i)}」`:'天賦或裝備'};
const rangeFig=u=>{const n=Math.max(2,...[1,2,3,4,5,6].filter(d=>can(u,{x:d,y:0},{x:0,y:0,fig:1}))),r=splashR(u),z=12;let s='';for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++)s+=`<rect x="${(x+n)*z}" y="${(y+n)*z}" width="11" height="11" rx="2" fill="${!x&&!y?'#f0c65a':can(u,{x,y},{x:0,y:0,fig:1})?'#e0523c':'#6d2a24'}"/>`;return `<figure class="rg"><svg viewBox="0 0 ${(2*n+1)*z} ${(2*n+1)*z}" role="img" aria-label="攻擊範圍">${s}</svg><figcaption>紅格打得到${r?`<br>波及${r==1?'十字':'九宮格'}`:''}${u.sub=='pike'?'<br>槍兵：直線多打一格':fxv(u,'reach')&&['inf','cav','ren'].includes(u.cls)?`<br>${reachBy(u)}讓直線多打一格`:''}${u.cls=='arc'?'<br>站在丘陵或城樓上，射程加 1':''}${u.cls=='arc'&&bowNext(u)?`<br>Lv ${bowNext(u).lv}：${bowNext(u).t}`:''}</figcaption></figure>`};
const est=(n,t,r)=>{n=Math.min(n,t.hp);if(has(t,0))r*=.7;r*=1-fxv(t,'keep')/100;const k=Math.floor(n*r);return beast(t)?`損失約 <b>${n}</b> 體力`:`<b>${n}</b>（約陣亡 ${k}、受傷 ${n-k}）`};
const dieOf=a=>S.stage=='arena'?0:K(a).die, dieM=()=>S.stage=='arena'?0:RULE.dieM;
const draw=()=>{if(speed>50)return;drawUnits();drawHL();drawInfo();drawAct()}, sleep=ms=>speed>50||fxHold?Promise.resolve():new Promise(r=>setTimeout(r,ms/speed));
function focusOn(x,y){if(speed>50)return;const p=$('pan'),b=$('board'),w=b.clientWidth,h=w*H/W;if(y==null)y=S?.units.find(u=>u.id==look&&u.x==x)?.y;const o={behavior:'smooth'};if(w>p.clientWidth)o.left=(x+.5)/W*w-p.clientWidth/2;if(y!=null&&h>p.clientHeight+4)o.top=(y+.5)/H*h-p.clientHeight/2;if('left'in o||'top'in o)p.scrollTo(o)}
async function cutin(u,n){if(speed>50)return;const c=$('cut');c.className=u.side?'foe':'';c.innerHTML=`<svg viewBox="${faceBox(u)}" aria-hidden="true">${face(u)}</svg><div><span>${u.name}</span><b>${n}</b></div>`;c.hidden=false;await sleep(1000);c.hidden=true}
const who=id=>S?.units.find(u=>u.id==id)||{...PEOPLE[id]};
async function play(list,title){let quiet=false;for(const[n,l]of list.entries()){if(!Array.isArray(l)){const i=await talk(who(l.who),PEOPLE[l.who].name,l.ask,l.opts.map(o=>o[0])),o=l.opts[i];await talk(who(o[2][0]),PEOPLE[o[2][0]].name,o[2][1]);await choice?.(l,i);continue}
 if(quiet)continue;const b=await talk(l[0]?who(l[0]):null,l[0]?PEOPLE[l[0]].name:title||'',l[1],list.slice(n+1).some(Array.isArray)?['繼續','跳過']:['繼續']);if(b)quiet=true}}

/* ===== 傷亡 ===== */
function hurt(t,n,r){if(has(t,0))r*=.7;r*=1-fxv(t,'keep')/100;n=Math.max(1,Math.floor(n));let ex='';if(fxv(t,'mshield')&&t.mp>0){const c=Math.min(Math.floor(n*fxv(t,'mshield')/100),t.mp*5),m=Math.ceil(c/5);if(m){t.mp-=m;n=Math.max(1,n-c);ex+=`，${m} MP 擋下 ${c} 傷害`}}
 if(n>=t.hp&&fxv(t,'undy')&&!t.undy){t.undy=1;const q=Math.round(t.max*fxv(t,'undy')/100);t.inj=Math.min(t.inj,t.max-q);n=t.hp-1;t.hp=n+q;t.inj=Math.min(t.inj,t.max-t.hp);ex+=`，${(i=>i?itN(i):`天賦「${talOf(t).find(x=>x[2].undy)?.[0]}」`)(Object.values(t.eq).find(i=>i?.e.undy))}救了他一命`;pop(t,'死裡逃生','#ffe27a')}
 n=Math.min(n,t.hp);if(backNow(t))n=Math.min(n,Math.max(1,t.hp-Math.ceil(t.max*.3)));const k=Math.floor(n*r+rnd());t.hp-=n;t.inj+=n-Math.min(k,n);const e=els.get(t.id)?.querySelector('.body');if(e&&speed<50&&!fxHold){e.classList.remove('hit');void e.getBoundingClientRect();e.classList.add('hit')}S.sum[t.side].k+=Math.min(k,n);S.sum[t.side].j+=n-Math.min(k,n);if(!beast(t))ex+=raiseDead(t,Math.min(k,n));return beast(t)?`損失 ${n} 體力${ex}`:`損失 ${n} 兵（陣亡 ${Math.min(k,n)}、受傷 ${n-Math.min(k,n)}）${ex}`}
let cureMen=(t,n)=>{n=Math.min(Math.floor(n),t.inj);t.hp+=n;t.inj-=n;return n};
const vary=()=>.94+rnd()*.12;
function gain(u,t,kill){if(u.side||u.hp<=0||t.id&&t.side===u.side)return;const d=t.lv-u.lv;addExp(u,Math.round(Math.max(2,10+2*d)*(kill?4:1)*(kill&&t.boss?2:1)*(1+fxv(u,'exp')/100)))}
function addExp(u,e){if(u.lv>=CAP)return;u.exp+=e;while(u.exp>=100&&u.lv<CAP){u.exp-=100;u.lv++;refit(u);const m=u.max;const bw=u.cls=='arc'&&bowTab(u).find(b=>b.lv==u.lv);if(bw&&S&&u.x!==undefined)say(`${u.name}的射程提升：${bw.t}`);if(S&&u.x!==undefined){pop(u,bw?'射程提升':'升級','#ffe27a');say(`${u.name} 升到 Lv ${u.lv}，兵力上限 ${m}${TLV.includes(u.lv)?'，可以選新的天賦':''}`)}}}
/* 打中之後的寶物效果 */
function hitFx(a,d,n){if(n<=0||a.hp<=0)return;const v=k=>fxv(a,k),res=d.boss?.5:1;
 if(v('vamp')){const m=cureMen(a,n*v('vamp')/100);if(m){pop(a,'+'+m,'#8df0ae');say(`${a.name} 吸兵，${m} 名傷兵歸隊`)}}
 if(v('drain')){const got=d.mmp?Math.min(v('drain'),d.mp):Math.ceil(v('drain')/2);if(d.mmp)d.mp-=got;const t=a.mmp?a:live(a.side).filter(m=>m.mmp&&m.mp<m.mmp&&dist(m,a)<=5).sort((x,y)=>dist(x,a)-dist(y,a))[0];if(got&&t){t.mp=Math.min(t.mmp,t.mp+got);pop(t,`+${got} MP`,'#9ecbff')}if(got&&(t||d.mmp))say(`${a.name} ${d.mmp?`奪走 ${d.name} ${got} MP`:`打掉 ${d.name} 的士氣`}${t?`，${t==a?'自己':t.name}回復 ${got} MP`:''}`)}
 if(d.hp>0){if(v('stun')&&!d.conf&&!has(d,3)&&roll(v('stun')*res)){d.conf=2;pop(d,'混亂','#d6a5ff');say(`${d.name} 被打得陷入混亂`)}
  if(v('seal')&&d.mmp&&roll(v('seal')*res)){d.seal=3;pop(d,'封計','#9fb4e0');say(`${d.name} 被封住戰術`)}
  if(v('poison')&&!d.psn&&roll(v('poison')*res)){d.psn=3;pop(d,'中毒','#a6e06a');say(`${d.name} 中毒了`)}
  if(v('slow')&&roll(v('slow')*res)){d.slow=3;pop(d,'遲緩','#d8d8d8');say(`${d.name} 走不快了`)}}
 if(fxv(d,'thorns')&&Math.max(Math.abs(a.x-d.x),Math.abs(a.y-d.y))==1){const q=a.hp,m=hurt(a,n*fxv(d,'thorns')/100,.2);pop(a,q-a.hp,'#ffb27a');say(`${a.name} 被反刺，${m}`);if(a.hp<=0)say(`${a.name} ${gone(a)}`)}}
/* 護衛：身旁（前後左右）的步兵，替不是步兵的友軍擋下普通攻擊；每回合 1 次，重步兵 2 次。戰術、法術、波及擋不住 */
const GDM=.75, GDC=1.5, gdMax=u=>(u.sub=='hvy'?2:1)+fxv(u,'gdn'), gdLeft=u=>gdMax(u)-(u.gd||0);
const baiU=d=>!d.side&&d==hero()?live(0).find(g=>g!=d&&fxv(g,'bai')&&!g.conf&&!g.mix&&men(g)>.1&&dist(g,d)==1):null;
const guardOf=(d,a)=>a.side==d.side?null:baiU(d)||(d.cls=='inf'||beast(d)&&!d.sheep?null:live(d.side).filter(g=>g!=d&&g.cls=='inf'&&!g.clk&&!g.conf&&!g.mix&&men(g)>.2&&gdLeft(g)>0&&dist(g,d)==1).sort((x,y)=>dmgOf(a,x)/x.hp-dmgOf(a,y)/y.hp)[0]||null);
async function strike(a,d,o={}){if(!o.counter&&!o.mul&&!o.gd){const g=guardOf(d,a);if(g){g.gd=(g.gd||0)+1;pop(g,'護衛','#9ecbff');say(`${g.name} 挺身護住 ${d.name}`);await strike(a,g,{...o,gd:1,splashAt:d});gdBy??=g;if(g.hp<=0)gain(a,g,true);return}}if(speed<50){turnTo(a,d.x);turnTo(d,a.x)}/* 先判定招架和暴擊，暴擊才能在出手前發光 */const pr=roll(parry(a,d)),cr=!pr&&roll(critP(a,d));if(cr)await critCharge(a,d,o.counter||o.again?.65:1);const g=els.get(a.id)?.querySelector('.body'),dx=Math.sign(d.x-a.x)*9,dy=Math.sign(d.y-a.y)*9;if(g&&speed<50&&!cr&&!fxHold)g.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:260/speed});if(!cr)await sleep(130);
 const tag=o.tag?o.tag:o.counter?'反擊':o.again?'連擊':'攻擊',side=o.counter||o.again||o.mul?[]:splash(a,o.splashAt||d).filter(x=>x!=d).map(x=>[x,dmgOf(a,x)*RULE.splash*vary()]);
 if(pr){pop(d,pwd(d),dodger(d)?'#d9f7c8':'#bfe3ff');parryFx(a,d);say(`${a.name} ${tag} ${d.name}，被${pwd(d)}`)}
 else{const n=dmgOf(a,d)*(cr?RULE.crit:1)*(o.gd?GDM:1)*(o.counter?RULE.counter*ctrUp(a):o.again?.6:1)*(o.mul||1)*(o.vol||1)*vary(),q=d.hp;const s=hurt(d,n,dieOf(a));pop(d,(cr?'暴擊 ':'')+(q-d.hp),cr?'#ffcf4a':'#fff');if(cr)critHit(a,d);say(`${a.name} ${cr?'暴擊':tag} ${d.name}，${s}`);hitFx(a,d,Math.min(q,Math.floor(n)))}
 for(const[x,n]of side){const q=x.hp,s=hurt(x,n,dieOf(a));pop(x,q-x.hp,'#ffd0a0');say(`${x.name} 被波及，${s}`);if(x.hp<=0){say(`${x.name} ${gone(x)}`);gain(a,x,true)}}
 await sleep(520);if(d.hp<=0)say(`${d.name} ${gone(d)}`);if(speed<50){drawUnits();drawInfo()}}
/* 夾擊：友軍用普通攻擊時，敵人前後左右的輕騎跟著打一下，每回合每人最多 PIN 次 */
const PIN=2, PINM=.9, pinners=(a,d)=>a.side==d.side||a.mix?[]:live(a.side).filter(l=>l!=a&&l.sub=='lcv'&&!l.conf&&!l.mix&&!d.air&&(l.pin||0)<PIN&&dist(l,d)==1&&meleeOk(l,d)), pinDmg=(a,d)=>pinners(a,d).reduce((s,l)=>s+dmgOf(l,d)*PINM*(1-parry(l,d)/100),0);
/* 反擊的是真正挨打的人：有人護衛，就由護衛的人反擊（他擋在前面，距離從被護衛的人那一格算）；他倒下了就沒有反擊 */
let gdBy=null;
async function battle(a,d,o={}){const vol=K(a).vol;gdBy=null;await strike(a,d,vol?{...o,vol}:o);if(fxHold)await chgShow();const gd=gdBy,cb=gd||d,cp=gd?{x:d.x,y:d.y}:null;gdBy=null;if(vol&&d.hp>0&&a.hp>0)await strike(a,d,{...o,vol,tag:'第二箭射中'});if(d.hp>0&&a.hp>0&&!fxv(d,'no2')&&roll(fxv(a,'again')))await strike(a,d,{again:1});gain(a,d,d.hp<=0);if(!o.mul&&!o.tag&&!o.chain)for(const l of pinners(a,d)){if(d.hp<=0||l.hp<=0)continue;l.pin=(l.pin||0)+1;pop(l,'夾擊','#ffe27a');await strike(l,d,{mul:PINM,tag:'夾擊'});gain(l,d,d.hp<=0)}await pushGo(a,d);if(cb.hp>0&&a.hp>0&&!cb.conf&&can(cb,a,cp||cb)&&!fxv(a,'noctr')){await strike(cb,a,gd&&fxv(gd,'gdc')?{counter:1,mul:GDC}:{counter:1});gain(cb,a,a.hp<=0);if(a.hp>0&&cb.hp>0&&fxv(a,'ctr2')){await strike(a,cb,{again:1,tag:'還擊'});if(cb.hp<=0)gain(a,cb,true)}}
 if(d.hp<=0&&a.hp>0&&!o.chain&&fxv(a,'chain')&&!(ST().boss==d.id)){const n=live(d.side).filter(e=>can(a,e)).sort((x,y)=>dmgOf(a,y)/y.hp-dmgOf(a,x)/x.hp)[0];if(n){pop(a,'乘勝追擊','#ffe27a');await battle(a,n,{chain:1,tag:'追擊'})}}if(speed<50)drawUnits();await sleep(150)}
async function cast(a,t,k){if(speed<50)turnTo(a,t.x);const s=SP[k],l=inArea(t,k);a.mp-=mpc(a,k);if(s.r)await cutin(a,s.n);else{pop(a,s.n,s.col);await sleep(450)}let kills=0;const hc=s.heal&&s.c&&!s.buff&&!s.clean&&l.some(x=>x.inj>0)&&roll(healCr(a));if(hc)await healGlow(a);
 for(const x of l){
  if(s.buff){if(!addBf(x,s.buff,s.v,(s.t||3)+fxv(a,'bfl')))continue;pop(x,BUFF[s.buff][0]+'↑',s.col);say(`${a.name} 對 ${x.name} 用${s.n}，${bfTxt(s.buff,s.v)}`);continue}
  if(s.clean){if(x.conf)fresh(x);x.conf=x.mix=x.psn=x.seal=x.slow=x.brn=x.bld=0;pop(x,'解除',s.col);say(`${a.name} 用${s.n}，${x.name} 的異常狀態解除了`);continue}
  if(s.heal){const n=cureMen(x,healOf(a,k)*(hc?HCR.mul:1));pop(x,(hc?'暴擊 ':'')+'+'+n,hc?'#b6ffca':s.col);if(hc)healHit(x);if(fxv(a,'hclr')&&(x.conf||x.mix)){if(x.conf)fresh(x);x.conf=x.mix=0;pop(x,'解除',s.col);say(`${x.name} 恢復清醒`)}say(`${a.name} 用${s.n}${hc?'，治療暴擊':''}，${x.name} 有 ${n} 名傷兵歸隊`);continue}
  if(!roll(spHit(a,x,k))){pop(x,'失敗','#bfe3ff');say(`${a.name} 對 ${x.name} 用${s.n}，失敗`);continue}
  if(s.c){const q=x.hp,m=hurt(x,spDmg(a,x,k)*vary(),dieM());pop(x,q-x.hp,s.col);say(`${a.name} 對 ${x.name} 用${s.n}，${m}`);dotHit(a,x,s,q-x.hp)}else if(s.el=='mpd')mpSteal(a,x,s);else if(SPST[s.el]){const q=SPST[s.el];x[q.f]=q.v;pop(x,q.t,s.col);say(`${x.name} ${q.n}`)}
  if(x.hp<=0){say(`${x.name} ${gone(x)}`);gain(a,x,true);kills++}}
 if(s.el=='fire')for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(zone(t,s.r)({x,y})&&OBK[cell(x,y)]?.wood)harm({x,y},mAtk(a)*.8*s.c,`${a.name} 用火燒`);
 if(s.el=='fire')for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(zone(t,s.r)({x,y})&&roll(spIgn(a,x,y)*(x==t.x&&y==t.y?1:.5)))ignite(x,y);
 if(s.el=='water'||s.el=='out')douse(t,s.r,s.n);
 if(!kills)gain(a,s.heal||t.tile?{lv:a.lv}:t,false);if(speed<50){drawUnits();drawInfo()}await sleep(500)}
/* ===== 火與風 ===== */
const windTxt=()=>S.wind.s?`${WDIR[S.wind.d][0]}${WDIR[S.wind.d][1]}，${WIND[S.wind.s].n}`:'無風';
/* 潑過水的格子，2 回合內點不著 */
const damp=(x,y)=>raining()||S.damp?.[key(x,y)]>=S.turn;
const flam=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!raining()&&!burning(x,y)&&!S.ash.includes(key(x,y))&&!damp(x,y)?dryF(FLAME[MAP[y][x]]):null;
const ignP=(a,x,y)=>{const f=flam(x,y);return f?Math.min(95,f.ig+(a&&!f.stone?FAR.ign(a.lv)+fxv(a,'fmore'):0)):0};
/* 火計的起火率 */
const spIgn=(a,x,y)=>{const p=ignP(null,x,y);return p?Math.min(95,p+fxv(a,'fmore')):0};
function ignite(x,y){const f=flam(x,y);if(!f)return;S.fire.push({x,y,t:f.t});pop({x,y,hp:1},'起火','#ffb04a');say(`${at(x,y).n}起火了`);if(speed<50)drawOb()}
function douse(t,r,nm){const n=S.fire.length;S.fire=S.fire.filter(f=>!zone(t,r)(f));if(S.fire.length<n)say(`${nm}撲滅了 ${n-S.fire.length} 格火`);S.damp??={};for(const[x,y]of inZone(t.x,t.y,r))if(FLAME[MAP[y][x]]){S.damp[key(x,y)]=S.turn+2;if(speed<50)pop({x,y,hp:1},n>S.fire.length?'撲滅':'潑濕','#7fd0ff')}if(speed<50)drawOb()}
/* 下一回合每一格被蔓延的機率 */
function risk(){const m=new Map(),w=WIND[S.wind.s];for(const f of S.fire)DIR.forEach(([dx,dy],i)=>{const x=f.x+dx,y=f.y+dy,q=flam(x,y);if(!q)return;const k=!S.wind.s||i==S.wind.d?w.down:(i^1)==S.wind.d?w.up:w.side,p=Math.min(95,q.sp*k)/100;m.set(key(x,y),1-(1-(m.get(key(x,y))||0))*(1-p))});for(const[k,p]of m)m.set(k,p*100);return m}
function fireTurn(){const nw=[...risk()].filter(([,p])=>roll(p)).map(([k])=>k);let ch=0;for(const f of S.fire)if(--f.t<=0){if(MAP[f.y][f.x]=='b'){f.t=0;S.fire=S.fire.filter(g=>g!=f);collapse(f.x,f.y);continue}S.ash.push(key(f.x,f.y));if(MAP[f.y][f.x]=='t'){MAP[f.y]=MAP[f.y].slice(0,f.x)+'w'+MAP[f.y].slice(f.x+1);ch=1}}
 S.fire=S.fire.filter(f=>f.t>0);for(const k of nw)ignite(k%W,Math.floor(k/W));if(nw.length)say(`火勢蔓延了 ${nw.length} 格`);
 if(!(S.wk>=S.turn)&&roll(35)){const o=windTxt();S.wind=roll(25)?{d:Math.floor(Math.random()*4),s:S.wind.s}:{d:S.wind.d,s:clip(S.wind.s+(roll(50)?1:-1),0,2)};if(windTxt()!=o)say(`風向變了：${windTxt()}`)}
 if(ch&&speed<50)$('land').innerHTML=terrain()}
function scorch(u){const f=burning(u.x,u.y);if(!f||fxv(u,'nofire'))return;const q=u.hp,s=hurt(u,u.max*FLAME[MAP[u.y][u.x]].hurt,S.stage=='arena'?0:.2);pop(u,q-u.hp,'#ff8a3c');say(`${u.name} 被火燒，${s}`);if(u.hp<=0)say(`${u.name} ${gone(u)}`)}
/* ===== 衝鋒與火箭 ===== */
/* 沿直線一直衝，路上的敵軍都打到；停在最後一個空格。友軍、樹林、山、火會擋路，長槍兵也擋得住
   hits：[敵軍, 撞到他之前跑了幾格]；wall：停下來時擋在面前的那一個 */
const chgMax=u=>CHG.max(u.lv)+fxv(u,'chgl'), yellR0=u=>YELL.r(u.lv)+fxv(u,'yellr');
let yellR=yellR0;
/* 衝鋒進不去的地形：樹林、山地、村莊、水邊、沼澤、城樓、著火的格子。荒地是平的，可以衝過去 */
const chgBad=(u,x,y)=>cell(x,y)!='w'&&costAt(u,x,y)!=1||'sLO'.includes(cell(x,y))||burning(x,y);
function chgRun(u,t){if(!t||u.cls!='cav')return null;const hits=[];let end=null,p=u,wall=null,i=0;
 for(const c of lineTo(u,t,chgMax(u))){const{x,y}=c;if(!at(x,y).c||!meleeOk(p,c))break;const e=unitAt(x,y),bad=chgBad(u,x,y);if(e&&e.side==u.side)break;
  if(e?.air)break;if(e){hits.push([e,i]);wall??=e;if(e.big||bad||e.sub=='pike'&&!e.conf)break}else{if(bad)break;end=c;wall=null}p=c;i++}
 return end&&hits.length?{end,hits,wall}:null}
const chgDirs=u=>DIR.map(([a,b])=>chgRun(u,{x:u.x+a,y:u.y+b})).filter(Boolean);
const chgMul=(u,n)=>CHG.mul+n*(CHG.per+fxv(u,'chg')/100);
/* 先一口氣衝到底，路上的傷害算完再一起跳出來；擋在面前的人沒倒，最後才反擊 */
async function chgGo(u,t){const r=chgRun(u,t),ln=lineTo(u,t,chgMax(u)),m=new Map(r.hits);let kill=0;u.mp-=tcost(u);await cutin(u,CHG.n);if(speed<50)await chgDash(u,r.end,r.hits.map(q=>q[0]),r.wall);
 try{for(const c of ln){if(u.hp<=0)break;const e=[...m.keys()].find(e=>onCell(e,c));if(e){const mul=chgMul(u,m.get(e));m.delete(e);if(e==r.wall){if(fxHold&&soloPair())await chgShow();await battle(u,e,{mul,tag:'衝鋒攻擊'});kill=1;if(u.sub=='icv')shove(u,e)}else{await strike(u,e,{mul,tag:'衝鋒撞過'});if(e.hp<=0){gain(u,e,true);kill=1}}}
  else if(dist(u,c)&&dist(u,c)<=dist(u,r.end)&&!unitAt(c.x,c.y)){u.x=c.x;u.y=c.y}if(!m.size&&u.x==r.end.x&&u.y==r.end.y)break}}
 finally{if(fxHold)await chgShow()}
 if(!kill)gain(u,r.hits[0][0],false);if(speed<50)drawUnits()}
const farOk=t=>{const e=unitAt(t.x,t.y);return e?!!e.side&&fireOk(e):fireAt(t.x,t.y)};
/* 火箭點火的格子：長弓兵是十字，其他弓兵一格 */
const farCells=(u,x,y)=>u.sub=='lbw'?[[x,y],...DIR.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<W&&b<H&&!OBK[cell(a,b)]?.wood)]:[[x,y]];
async function farGo(u,t){const e=unitAt(t.x,t.y),x=t.x,y=t.y;u.mp-=tcost(u);await cutin(u,FAR.n);const p=ignP(u,x,y);if(e&&e.side!=u.side){await strike(u,e,{mul:FAR.mul,tag:'用火箭射'});gain(u,e,e.hp<=0)}else gain(u,{lv:u.lv},false);if(OBK[cell(x,y)]?.wood)harm({x,y},obDmg(u,cell(x,y))*2,`${u.name} 火燒`);else{let n=0;for(const[X,Y]of farCells(u,x,y))if(roll(X==x&&Y==y?p:ignP(u,X,Y))){ignite(X,Y);n++}if(!n){pop({x,y,hp:1},'沒點著','#bfe3ff');say('火沒有點著')}}await sleep(400)}
/* 叫陣 */
const yellAt=(u,p=u)=>live(1-u.side).filter(e=>dist(e,p)<=yellR(u)&&!e.conf);
async function shoutGo(u){const l=yellAt(u);u.mp-=tcost(u);u.shout=1;await cutin(u,YELL.n);let k=0;for(const e of l){if(roll(yellP(u,e))){e.mad=u.id;k++;pop(e,'激怒','#ffb27a')}else pop(e,'不理會','#bfe3ff')}
 say(`${u.name} 叫陣，${l.filter(e=>e.mad==u.id).map(e=>e.name).join('、')||'沒有人'}上當`);gain(u,{lv:u.lv},false);if(speed<50){drawUnits();drawInfo()}await sleep(700)}
const madAt=u=>{const t=u.mad&&get(u.mad);return t&&t.hp>0?t:null};
async function walk(u,n){const p=[];for(let k=n;k;k=k.p)p.unshift(k);const was=!u.side&&(unseen()||S.dark)?new Set(live(1).filter(shown)):0;for(const[i,k]of p.entries()){if(!i)continue;if(was&&bumpAt(u,p,i))break;if(speed<50){walking=u;turnTo(u,k.x)}u.x=k.x;u.y=k.y;if(speed<50){drawUnits();await sleep(110)}}walking=null;if(was&&live(1).some(v=>shown(v)&&!was.has(v)))u.bump=1;if(speed<50)drawUnits()}
async function duel([ia,ib,ls]){const a=get(ia),b=get(ib);S.ev[ib]=1;await talk(b,b.name,ls[0]);await talk(a,a.name,ls[1],['單挑']);const s=hurt(b,b.max*.35,.3);b.conf=2;pop(b,'混亂','#d6a5ff');say(`${a.name}單挑勝過${b.name}！${b.name}${s}，陷入混亂`);gain(a,b,b.hp<=0);draw();await talk(null,'單挑結果',`${a.name} 勝，${b.name} 敗。\n\n${b.name}${s}${b.hp>0?'。\n主將輸了，部隊亂成一團：下一次輪到敵軍時不能行動，這段時間被打也不會反擊，也不會招架。\n\n趁現在集中攻擊他！':'，部隊潰散。'}`)}
async function trio(){S.ev.trio=1;const b=get('lvb');say('三英戰呂布！');await talk(get('zf'),'張飛','大哥、二哥，圍住他！');await talk(get('gy'),'關羽','看刀！');await talk(b,'呂布','哼……三個打一個，倒有點意思！');b.weak=1;const s=hurt(b,b.max*.25,.3);pop(b,'氣勢被壓','#ffcf4a');say(`呂布${s}，物理防禦降低兩成`);draw();await talk(null,'三英戰呂布',`劉關張壓制了呂布！\n\n呂布${s}。\n這一場接下來，呂布的物理防禦都降低兩成。`)}
async function check(){if(!S||S.phase=='over')return true;if(S.stage=='arena'){if(!live(0).length){await over(false,'我軍全部倒下。');return true}}else if(hero().hp<=0){await over(false,`${hero().name}撤退，全軍潰散。`);return true}
 for(const d of ST().duel||[]){const a=get(d[0]),b=get(d[1]);if(speed<50&&a&&b&&!S.ev[d[1]]&&a.hp>0&&b.hp>0&&dist(a,b)==1)await duel(d)}
 if(ST().trio&&!S.ev.trio){const b=get('lvb'),t=['lb','gy','zf'].map(get);if(b.hp>0&&t.every(u=>u&&u.hp>0&&dist(u,b)<=2)){if(speed<50)await trio();else{S.ev.trio=1;b.weak=1;hurt(b,b.max*.25,.3)}}}
 await fallBack();if(ST().kind=='hunt')tryCatch();
 const lost=ST().flock&&S.units.find(u=>u.sheep&&u.hp<=0);if(lost){await over(false,`${lost.name}被狼叼走了。`);return true}
 const V=ST().vip,G=ST().keep;
 if(V){const v=get(V.id);if(v&&v.hp<=0){await over(false,`${v.name}落入敵手。`);return true}if(v&&V.exit?.some(([x,y])=>v.x==x&&v.y==y)){await over(true,`${v.name}平安出城，用了 ${S.turn} 回合。`);return true}}
 if(G){const e=live(1).find(u=>G.at.some(([x,y])=>u.x==x&&u.y==y));if(e){await over(false,`${e.name}衝進${G.n}，城破了。`);return true}}
 if(ST().boss?get(ST().boss).hp<=0&&!(ST().gang&&chiefs().some(c=>c.hp>0))&&!(ST().duo&&duoLeft())&&!(ST().twin&&twAlive()):!(V?.exit)&&!ST().conv&&!live(1).some(u=>!u.capt)&&!wavesLeft()&&!ambWait()){await over(true);return true}return false}
async function over(win,why){S.phase='over';S.result=win;draw();if(speed>50)return;busy=true;endStage(win,why)}

/* ----- 戰場事件：增援、水淹 ----- */
/* quick：場上的敵人清光了，下一批馬上來 */
const wavesLeft=()=>(ST().waves||[]).some((w,i)=>w.t>S.turn&&!S.ev['w'+i]), waveNow=(w,i)=>!S.ev['w'+i]&&(w.rain&&S.ev.qr||w.t==S.turn||ST().quick&&w.t>S.turn&&!live(1).length);
function freeNear(x,y,u){for(let d=0;d<9;d++)for(let a=-d;a<=d;a++)for(const b of new Set([d-Math.abs(a),Math.abs(a)-d])){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H||!at(X,Y).c||'rbL'.includes(cell(X,Y))||unitAt(X,Y)||burning(X,Y))continue;return [X,Y]}return [x,y]}
async function turnEv(){bdf=S.diff||0;for(const[wi,w]of(ST().waves||[]).entries())if(waveNow(w,wi)){S.ev['w'+wi]=1;const l=[];for(const f of wavePlus(w)){if(f[3]?.opt&&S.n<f[3].opt)continue;const u=foeMake(ST(),S.lv,f);if(get(u.id))continue;[u.x,u.y]=freeNear(u.x,u.y,u);S.units.push(u);l.push(u)}
  for(const[k,x,y]of w.ally||[]){if(get(k))continue;const u=allyMake(k,S.lv,x,y);[u.x,u.y]=freeNear(x,y,u);S.units.push(u);l.push(u)}
  if(!l.length)continue;say(`${l.map(u=>u.name).join('、')} ${l[0].side?'率敵軍':'率援軍'}趕到`);if(speed<50){drawUnits();focusOn(l[0].x);for(const u of l)pop(u,u.side?'敵軍增援':'援軍',u.side?'#ff9d8a':'#8df0ae');await sleep(700);if(w.say)await talk(who(w.say[0]),PEOPLE[w.say[0]]?.name||'',w.say[1])}}
 const F=ST().flood;if(F&&F.t==S.turn){S.ev.flood=1;if(speed<50)await play(F.say,'水淹');for(const[x,y,c]of F.cells())if(T[c].c||!unitAt(x,y)){MAP[y]=MAP[y].slice(0,x)+c+MAP[y].slice(x+1);delete S.ohp[key(x,y)]}S.fire=S.fire.filter(f=>FLAME[MAP[f.y][f.x]]);if(speed<50){$('land').innerHTML=terrain();drawOb()}
  for(const u of live(1))if(F.hit(u)){const n=hurt(u,u.max*F.dmg,.3);pop(u,'水淹','#7fd0ff');say(`${u.name} 泡在水裡，${n}`);if(u.hp<=0&&u.id==ST().boss)u.hp=1}say(F.log)}}
/* 聯軍出借的攻城車：轉職等級以下是投石車，以上才有衝撞車和巨型投石車可以選 */
const lendUp=()=>Math.round(live(0).reduce((s,u)=>s+u.lv,0)/live(0).length)+1>=PROMO;
const lender=()=>ST().lender||'baoxin';
function addCar(sub){const[x,y]=ST().lend,lv=Math.round(live(0).reduce((s,u)=>s+u.lv,0)/live(0).length);S.units.push(make(lender(),lv+1,0,{cls:'car',sub,x,y,guest:1,acted:false,tal:autoTal('car',lv+1),pt:planPt('car',lv+1)}))}
async function lend(){if(!lendUp()){await talk(who('baoxin'),'鮑信','濟北相鮑信，奉聯軍之命，帶來一台投石車，交給玄德公指揮。\n它打得到 3 到 5 格外的敵軍，城樓和城門也打得到，但是打不動城牆，貼身也不能還手。');addCar();return draw()}const L=lender(),i=await talk(who(L),PEOPLE[L].name,(ST().lendSay||'濟北相鮑信，奉聯軍之命帶來')+'兩種攻城車，只來得及推一種上陣。玄德公要哪一種？\n衝撞車：可以撞破城門，也能在城牆上撞出新入口，但是要貼著打。\n巨型投石車：距離 3 到 6 格，打十字範圍，不分敵我，打得到城樓，不過打不動城牆。',['衝撞車','巨型投石車']);addCar(i?'treb':'ram');draw()}

const chestN=k=>k.startsWith('plan:')?UNI[k.slice(5)].n+'圖紙':UNI[k].n;
/* 據點：停在還沒人佔的建築上就佔領，敵我都可以 */
const postAt=(x,y)=>S.vill.find(v=>v.x==x&&v.y==y), postOf=v=>POSTS[MAP[v.y][v.x]];
function land(u){if(u.hp<=0)return;const ch=!u.side&&S.chest.find(c=>!c.open&&c.x==u.x&&c.y==u.y);if(ch){ch.open=1;const t=chestN(ch.k);pop(u,t,'#ffe27a');say(`${u.name} 打開寶箱，得到${t}`);if(speed<50)drawUnits()}
 const v=postAt(u.x,u.y);if(!v||v.s)return;const p=postOf(v);v.s=u.side?2:1;const tx=[];
 if(p.gold){if(!u.side){S.loot+=p.gold;pop(u,`金 ${p.gold}`,'#ffe27a');tx.push(`得到 ${p.gold} 金`)}else{pop(u,'佔領','#ffb0a0');tx.push('財物被搶走')}}
 if(p.bean){if(!u.side){for(let i=0;i<p.bean;i++)if(!kitGive(u,'bean'))S.beans++;pop(u,`傷藥 ${p.bean}`,'#ffe27a');tx.push(`得到傷藥 ${p.bean} 份`)}else{pop(u,'佔領','#ffb0a0');tx.push('糧草被搶走')}}
 if(p.cure){let k=0;for(const m of live(u.side))if(dist(m,u)<=2){const n=cureMen(m,p.cure);k+=n;if(n)pop(m,'+'+n,'#8df0ae')}if(!k)pop(u,'佔領','#8df0ae');tx.push(`${k} 名傷兵歸隊`)}
 if(p.mp){let k=0;for(const m of live(u.side))if(m.mmp){const n=Math.min(p.mp,m.mmp-m.mp);m.mp+=n;k+=n;if(n)pop(m,`+${n} MP`,'#9ecbff')}if(!k)pop(u,'佔領','#9ecbff');tx.push(`共回復 ${k} MP`)}
 say(`${u.name} 佔領${p.n}，${tx.join('，')}`);if(speed<50)drawUnits()}

/* ===== 行動：每回合移動一次、行動一次，先後不拘；攻擊、戰術、物品三選一 ===== */
const fresh=u=>{if(u.sheep){u.acted=true;return}u.sx=u.x;u.sy=u.y;u.acted=false;u.mv1=u.at1=u.re=u.dbl=u.pin=u.gd=0};
const movedNow=()=>!!from&&(from.x!=sel.x||from.y!=sel.y);
async function after(u,kind){const two=kind=='at1'&&u.dbl;if(two)u.dbl=0;else u[kind]=1;if(from&&(from.x!=u.x||from.y!=u.y))u.mv1=1;if(two)u.mv1=u.re=0;else if(kind=='at1'&&u.sub=='lcv'&&u.mv1&&!u.re){u.re=1;u.mv1=0}if(u.hp<=0||u.mv1&&u.at1)return finish(u);
 land(u);aim=spell=from=sel=reach=menu=null;mode='idle';if(await check())return;if(u.hp<=0||u.acted)return finish(u);sel=u;look=u.id;mode='sel';reach=paths(u);busy=false;keep();draw()}
async function finish(u){land(u);u.acted=true;sel=reach=aim=from=spell=menu=null;mode='idle';if(await check())return;busy=false;keep();draw();if(live(0).every(v=>v.acted)){const me=S;await unHold();if(!busy&&S===me&&S.phase=='player'&&live(0).every(v=>v.acted))endTurn()}}
function rest(side){for(const u of live(side)){fresh(u);if(fxv(u,'clean')&&sick(u)){u.conf=u.mix=u.psn=u.seal=u.slow=u.brn=u.bld=0;{const i=Object.values(u.eq||{}).find(i=>i?.u&&UNI[i.u]?.e?.clean),n=i?UNI[i.u].n:'';pop(u,n?`${n} 解除`:'解除','#ffe27a');say(n?`${u.name} 的${n}解除了異常狀態`:`${u.name} 的異常狀態解除了`)}}for(const k of['seal','slow'])if(u[k])u[k]--;
 if(u.psn){u.psn--;const q=u.hp,s=hurt(u,u.max*(u.big?.02:.06),.1);pop(u,q-u.hp,'#a6e06a');say(`${u.name} 毒發，${s}`);if(u.hp<=0){say(`${u.name} ${gone(u)}`);continue}}u.shout=0;if(u.conf&&!--u.conf)say(`${u.name} 恢復秩序`);if(u.conf)u.acted=true;for(const k in u.bf)if(--u.bf[k][1]<=0)delete u.bf[k];
 scorch(u);if(u.hp<=0)continue;const n=cureMen(u,u.inj*u.ab[4]/100*RULE.regen*(has(u,4)?2:1)+(at(u.x,u.y).heal&&!burning(u.x,u.y)?HEAL[cell(u.x,u.y)]||40:0)+fxv(u,'regen'));if(n){pop(u,'歸隊 '+n,u.side?'#ffc9b8':'#e9f3d0');say(`${u.name} 有 ${n} 名傷兵自然歸隊`)}if(u.mmp&&S.turn>1)u.mp=Math.min(u.mmp,u.mp+RULE.mpBack(u.ab[4])+(MAP[u.y][u.x]=='D'?12:0)+fxv(u,'mpr')+chgPlus(u))}}
async function endTurn(){if(busy||S.phase!='player')return;const me=S;busy=true;armed=false;sel=reach=aim=null;mode='idle';S.phase='enemy';live(0).forEach(u=>u.acted=!!u.sheep);rest(1);draw();if(await check())return;await sleep(400);await team(1);if(S!==me||S.phase=='over')return;
 if(S.turn>=ST().max){if(ST().stand)await over(true,`守住了 ${S.turn} 回合，敵軍退兵。`);else await over(false,'期限已過，糧盡退兵。');return}S.turn++;await turnEv();S.phase='player';S.units.forEach(u=>u.mad=0);rest(0);if(await check())return;fireTurn();if(await mixTurn(0))return;look=hero().id;busy=false;keep();draw();focusOn(hero().x,hero().y)}

/* ===== 電腦：全隊一起算，集火快撐不住的 ===== */
const worth=t=>({ge:1.5,sch:1.35,ce:1.35,sup:1.35,car:1.3,arc:1.2}[t.cls]||1), threat=(f,n)=>!f.conf&&dist(f,n)<=mvOf(f)+(K(f).sp?srOf(f):f.cls=='arc'?bowR(f):f.cls=='inf'?2:K(f).rg?.[1]||1);
const cellsOf=u=>godCells(u,cellsOf0(u));
const cellsOf0=u=>{let c=[...paths(u).values()].filter(n=>!n.pass);if(!u.side&&u.mv1)return c.filter(n=>!n.c);if(!u.side&&speed>40&&S.bolt?.length){const k=c.filter(n=>!boltOn(n.x,n.y));if(k.length)c=k}if(!u.side&&speed>40&&ST().keep){const k=c.filter(n=>!n.c||ST().keep.at.some(([x,y])=>dist(n,{x,y})<=(ST().keep.r||6)));if(k.length)c=k}if(!u.side&&speed>40&&u.post=='stay')return c.filter(n=>!n.c);if(u.side&&!madAt(u)){if(u.post=='stay')c=c.filter(n=>!n.c);if(u.zone&&S.turn<u.hold){const[a,b,d,e]=u.zone;c=c.filter(n=>n.x>=a&&n.y>=b&&n.x<=d&&n.y<=e)}if(u.avoid){const g=get(u.avoid);if(g&&g.hp>0){const f=c.filter(n=>dist(n,g)>1);if(f.length)c=f}}}return c};
const heat=n=>burning(n.x,n.y)?30:(S.fire.length&&risk().get(key(n.x,n.y))||0)*.2;
function options(u,foes){const mad=madAt(u);foes=mad?[mad]:scSee(u,foes);const o=[],cells=cellsOf(u),mates=live(u.side),ex=new Map();if(fragile(u))for(const n of cells)ex.set(n,foes.filter(f=>threat(f,n)).length);const calm=Math.min(...ex.values(),9);
 /* 可以先移動再衝鋒：走得到的每一格都試一次（換位置時先把自己搬過去，才不會擋到自己） */
 if(u.cls=='cav'&&!tacNo(u)&&!(u.post||u.side&&u.zone&&S.turn<u.hold)){const X=u.x,Y=u.y;for(const c of cells){u.x=c.x;u.y=c.y;for(const r of chgDirs(u)){const D=r.hits.map(([e,n])=>[e,dmgOf(u,e)*chgMul(u,n)]),w=r.wall,back=w&&can(w,r.end)&&D.find(q=>q[0]==w)[1]<w.hp&&!fxv(u,'noctr')?dmgOf(w,u)*RULE.counter:0;for(const[t,d]of D)if(foes.includes(t))o.push({u,n:{...r.end,c:1},from:c,t,to:r.end,k:'chg',d,p:1-parry(u,t)/100,ex:0,back,more:D.reduce((q,[e,v])=>e==t?q:q+Math.min(1,v/e.hp)*70,0)-c.c*.05})}}u.x=X;u.y=Y}
 for(const n of cells){const x=fragile(u)?n.c?ex.get(n):calm:0;for(const t of foes){if(can(u,t,n)){const g=guardOf(t,u),d=g?dmgOf(u,g,n.x,n.y)*volOf(u)*GDM:dmgOf(u,t,n.x,n.y)*volOf(u)+pinDmg(u,t),p=1-parry(u,g||t)/100,ps=pushTo({...u,x:n.x,y:n.y},t),c=g?can(g,n,t)&&!g.conf&&d<g.hp&&!fxv(u,'noctr')?dmgOf(g,u)*RULE.counter*(fxv(g,'gdc')?GDC:1):0:can(ps?{...t,...ps}:t,n)&&!t.conf&&d<t.hp&&!fxv(u,'noctr')?dmgOf(t,u)*RULE.counter:0;o.push({u,n,t,g,k:'atk',d,p,ex:x,back:c,more:splash(u,t).reduce((q,e)=>q+Math.min(1,dmgOf(u,e)*RULE.splash/e.hp)*(e.side==u.side?-80:45),0)});
   if(u.cls=='arc'&&u.sub!='cbw'&&!tacNo(u)&&fireOk(t)){const g=ignP(u,t.x,t.y)/100;if(g>.2)o.push({u,n,t,k:'far',d:d*FAR.mul,p,ex:x,back:0,more:g*28-g*mates.filter(m=>dist(m,t)==1).length*9})}}
   for(const k of spells(u)){const s=SP[k];if(s.heal||!spOk(u,t,k,n))continue;const p=spHit(u,t,k)/100;if(s.el=='chm')o.push({u,n,t,k,d:0,p,ex:x,more:p*60});else if(SPST[s.el])o.push({u,n,t,k,d:0,p,ex:x,more:p*(s.el=='slow'?t.cls=='cav'?14:6:s.el=='seal'?K(t).sp&&t.mp>8?34:6:pAtk(t)*.55*facP(t)*(s.el=='conf'||live(t.side).some(m=>m!=t&&dist(m,t)<=3)?1:.3))});else o.push({u,n,t,k,d:spDmg(u,t,k),p,ex:x,more:inArea(t,k).filter(e=>e!=t).reduce((q,e)=>q+Math.min(1,spDmg(u,e,k)/e.hp)*60,0)-s.mp*.12+dotV(u,t,k)})}}
  if(!mad&&S.fire.length)for(const k of spells(u)){const s=SP[k];if(s.el!='out'||u.seal||u.mp<mpc(u,k))continue;for(const f of S.fire)if(dist(n,f)<=srOf(u)){const z=inZone(f.x,f.y,s.r),v=mates.reduce((q,m)=>q+(z.some(([a,b])=>a==m.x&&b==m.y&&burning(a,b))?55:z.some(([a,b])=>burning(a,b)&&Math.abs(a-m.x)+Math.abs(b-m.y)==1)?12:0),0);if(v>20)o.push({u,n,t:{x:f.x,y:f.y,side:1-u.side,tile:1},k,heal:v-s.mp*.12,ex:x})}}
  if(!mad)for(const k of spells(u)){const s=SP[k];if(!s.heal)continue;for(const t of mates)if(spOk(u,t,k,n)){const l=inArea(t,k),v=s.clean?l.reduce((q,e)=>q+(e.conf||e.mix?40:15),0):s.buff=='mv'?0:s.buff?l.filter(e=>foes.some(f=>threat(e,f))).length*24:l.reduce((q,e)=>q+Math.min(healOf(u,k),e.inj)/e.max*230*worth(e),0);if(v>12)o.push({u,n,t,k,heal:v-s.mp*.12,ex:x})}}}
 if(u.sub)subOpts(u,foes,cells,ex,calm,o);
 return o}
function rate(o,focus){const{u}=o,t=o.g||o.t;const ht=(S.fire.length?heat(o.n):0)-cover(o.n.x,o.n.y)*40;if(o.heal)return o.heal-o.ex*(u.id=='lb'?20:7)-ht;const hp=t.hp;return (o.d*.94>=hp?150*o.p*worth(t)*(t.id=='lb'?1.5:1):0)+75*Math.min(1,o.d*o.p/hp)*worth(t)+(t==focus?45:0)+(o.g?6:0)+(u.side&&ST().vip?.id==o.t.id?35:0)+(u.side&&o.t.sheep?70:0)+(!u.side&&S.chase?.id==t.id?60:0)+(!u.side&&speed>50&&ST().gang&&!t.of?25:0)-o.ex*(u.id=='lb'?20:7)+(o.more||0)-(u.side?Math.min(18,(o.back||0)/u.hp*18):(o.back||0)/u.hp*45+((o.back||0)>=u.hp?60:0))+(o.k!='atk'||shoots(u)?8:0)+(u.sub=='lcv'&&o.k=='atk'&&live(u.side).some(m=>m!=u&&!m.acted)?14:0)-ht+(o.k=='chg'&&u.side?chgWant(o):0)}
async function extra(u,moved,did){if(u.side&&!beast(u)&&men(u)<.5)return;if(u.hp<=0||madAt(u)||S.phase=='over')return;const foes=live(1-u.side);if(!foes.length||ST().boss&&!ST().gang&&get(ST().boss).hp<=0)return;
 if(moved&&u.sub=='lcv'){if(men(u)>.5&&live(u.side).some(m=>m!=u&&!m.acted&&!m.conf)&&foes.some(e=>dist(e,u)==1))return;u.re=1}else if(moved||u.hp<=0||!(fragile(u)||!u.side&&men(u)<.35))return;const f=live(1-u.side);if(!f.length)return;const c=x=>f.filter(e=>threat(e,x)).length*10+x.c*.1-Math.min(4,...f.map(e=>dist(e,x))),n=cellsOf(u).sort((a,b)=>c(a)-c(b))[0];if(n&&n.c>0&&c(n)<c({x:u.x,y:u.y,c:0})-5)await walk(u,n)}
/* 中了偽報：隨機攻擊走得到的部隊，不分敵我，四次有三次打自己人；附近沒有人就空轉一回合 */
async function mixTurn(side){for(const u of live(side)){if(!u.mix)continue;u.mix=0;if(u.conf||u.hp<=0)continue;const c=[...paths(u).values()].filter(n=>!n.pass),l=live().filter(t=>t!=u&&c.some(n=>can(u,t,n))),own=l.filter(t=>t.side==u.side),far=l.filter(t=>t.side!=u.side),g=own.length&&(!far.length||roll(75))?own:far,t=g[Math.floor(Math.random()*g.length)];pop(u,'偽報','#f0b85a');if(speed<50){look=u.id;focusOn(u.x);await sleep(500)}
 if(!t)say(`${u.name} 被偽報騙得團團轉`);else{say(`${u.name} 聽信偽報，攻擊${t.side==u.side?'自己人':''} ${t.name}`);await walk(u,c.filter(n=>can(u,t,n)).sort((a,b)=>a.c-b.c)[0]);if(u.hp>0)await battle(u,t,{chain:1})}
 if(u.hp>0){land(u);u.acted=true}if(await check())return true}return false}
/* 代打喊停（auto.js）：打完手上這一隊就收手 */
let aHalt=()=>false;
async function team(side){if(await mixTurn(side))return;const pend=new Set(live(side).filter(u=>!u.acted&&!u.conf)),done=async u=>{if(u.dbl&&u.hp>0){u.dbl=u.re=0;land(u);return await check()}u.re=0;pend.delete(u);land(u);u.acted=true;return await check()||!side&&aHalt()};
 if(side==0&&speed>50&&!window.noYell)for(const u of [...pend])if(u.cls=='inf'&&!tacNo(u)&&men(u)>.45){const b=cellsOf(u).map(n=>[yellAt(u,n).length+(ST().lvp&&yellAt(u,n).some(e=>e.id=='lvb'&&!e.mad)?2:0)-n.c*.01,n]).sort((a,b)=>b[0]-a[0])[0];if(b&&b[0]>1.5){await walk(u,b[1]);await shoutGo(u);if(await done(u))return}} // 自動測試用
 if(side==0&&speed>40&&await kitAI(pend))return;
 for(const u of [...pend])if(hasUlt(u)&&!ultNo(u)&&await ultFirst(u)&&await done(u))return;
 for(const u of [...pend])if(u.raid&&S.turn>=(u.hold||0)){const n=cellsOf(u).find(n=>{const v=postAt(n.x,n.y);return v&&!v.s&&postOf(v).gold});if(n){await walk(u,n);if(await done(u))return}}

 {const G=ST().keep;if(G&&side==1)for(const u of [...pend]){const n=cellsOf(u).find(n=>G.at.some(([x,y])=>n.x==x&&n.y==y));if(n){await walk(u,n);if(await check())return}}
  if((G||ST()).plug&&side==0)for(const[x,y]of(G||ST()).plug){const o=unitAt(x,y);if(o&&!o.side){o.post='stay';continue}const u=[...pend].filter(u=>!u.post&&!u.sheep&&(ST().flock||!fragile(u))&&cellsOf(u).some(n=>n.x==x&&n.y==y)).sort((a,b)=>(b.cls=='inf')-(a.cls=='inf')||b.hp-a.hp)[0];if(u){await walk(u,cellsOf(u).find(n=>n.x==x&&n.y==y));u.post='stay'}}
  const V=ST().vip,v=V&&side==0&&V.exit&&get(V.id),shut=V?.wait&&MAP.some(r=>r.includes('X'));
  if(shut&&side==0)for(const u of [...pend].filter(u=>u!=v&&!K(u).sp).sort((a,b)=>dist(a,{x:V.wait[0],y:V.wait[1]})-dist(b,{x:V.wait[0],y:V.wait[1]})).slice(0,2)){const X=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(cell(x,y)=='X')X.push({x,y});const h=X.flatMap(o=>cellsOf(u).filter(n=>can(u,o,n)).map(n=>[n,o])).sort((a,b)=>a[0].c-b[0].c)[0];if(h){await walk(u,h[0]);await hitOb(u,h[1]);if(await done(u))return}}
  if(v&&pend.has(v)){const ex=shut?V.wait:V.exit[0],F=field(v,{x:ex[0],y:ex[1]}),f=live(1),n=cellsOf(v).sort((a,b)=>(F.get(key(a.x,a.y))??1e9)+f.filter(e=>dist(e,a)<3).length-(F.get(key(b.x,b.y))??1e9)-f.filter(e=>dist(e,b)<3).length)[0];await walk(v,n);if(await done(v))return}}
 if(side==0&&speed>40&&ST().raise)for(const u of [...pend].filter(u=>!fragile(u))){const l=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(cell(x,y)=='Y')for(const n of cellsOf(u))if(can(u,{x,y},n))l.push([n,{x,y}]);const h=l.sort((a,b)=>a[0].c-b[0].c)[0];if(h){await walk(u,h[0]);await hitOb(u,h[1]);if(await done(u))return}} // 自動測試用
 for(const u of [...pend])if(u.sub=='ram'&&!(u.side&&u.side==ST().def)){const g=obGoal(u,live(1-side)),n=g&&cellsOf(u).filter(n=>can(u,g,n)).sort((a,b)=>a.c-b.c)[0];if(n){await walk(u,n);await hitOb(u,g);if(await done(u))return}}
 while(pend.size){const foes=foeSeen(side),all=[],pot=new Map();if(!live(1-side).length)return;for(const u of pend){if(u.hp<=0){pend.delete(u);continue}const o=options(u,foes),m=new Map();for(const x of o)if(!x.heal){const t=x.g||x.t;m.set(t,Math.max(m.get(t)||0,x.d*x.p))};for(const[t,e]of m)pot.set(t,(pot.get(t)||0)+e);all.push(...o)}
  let focus=null,fv=-1;for(const[t,e]of pot){const v=(e>=t.hp?100:0)+80*worth(t)*Math.min(1,e/t.hp)+(t.id=='lb'&&e>=t.hp?30:0);if(v>fv){fv=v;focus=t}}
  let best=null;for(const o of all){o.v=rate(o,focus);if(madAt(o.u))o.v=Math.max(o.v,1)+30;else if(!o.u.side&&men(o.u)<.25&&!o.u.boss&&o.d<o.t.hp&&!o.heal)o.v-=60;if(!best||o.v>best.v)best=o}if(!best||best.v<=0)break;
  const u=best.u;look=u.id;focusOn(best.n.x);if(best.k=='chg'){if(best.from?.c)await walk(u,best.from)}else if(!best.stay)await walk(u,best.n);if(await check())return;await sleep(160);if(best.k=='chg'){if(u.hp>0&&chgRun(u,best.to||best.t))await chgGo(u,best.to||best.t)}else if(best.k=='far')await farGo(u,best.t);else if(best.k=='prc')await prcGo(u,best.t);else if(best.k=='ult')await ultGo(u,best.t);else if(best.k=='atk')await battle(u,best.t);else await cast(u,best.at||best.t,best.k);await extra(u,best.n.c>0,best.heal?'heal':'atk');if(await done(u))return}
 for(const u of [...pend].sort((a,b)=>rankOf(a.cls)-rankOf(b.cls))){if(u.hp<=0)continue;const foes=foeSeen(side),cells=cellsOf(u);if(!live(1-side).length)return;if(!foes.length&&!madAt(u)){const n=lostGo(u,cells);if(n)await walk(u,n);if(await done(u))return;continue}let n;const mad=madAt(u),og=!mad&&(!u.hold||S.turn>=u.hold)&&!u.post?obGoal(u,foes):null;
  if(og){const F=field(u,og),h=cells.filter(c=>can(u,og,c)).sort((a,b)=>a.c-b.c)[0];if(h&&obDmg(u,cell(og.x,og.y))){await walk(u,h);await hitOb(u,og)}else if(!fragile(u)||S.turn>3)await walk(u,cells.sort((a,b)=>(F.get(key(a.x,a.y))??1e9)-(F.get(key(b.x,b.y))??1e9))[0]);if(await done(u))return;continue}
  if(mad){const F=field(u,mad);n=cells.sort((a,b)=>(F.get(key(a.x,a.y))??1e9)-(F.get(key(b.x,b.y))??1e9))[0]}
  else if(!side&&men(u)<.25&&!u.boss)n=cells.map(c=>[Math.min(...foes.map(f=>dist(f,c)))+(at(c.x,c.y).heal?6:0),c]).sort((a,b)=>b[0]-a[0])[0][1];
  else if(u.raid&&S.turn>=(u.hold||0)&&S.vill.some(v=>!v.s&&postOf(v).gold)){const g=S.vill.filter(v=>!v.s&&postOf(v).gold).sort((a,b)=>dist(u,a)-dist(u,b))[0],F=field(u,g);n=cells.sort((a,b)=>(F.get(key(a.x,a.y))??1e9)-(F.get(key(b.x,b.y))??1e9))[0]}
  else if(!u.hold||S.turn>=u.hold||u.hp<u.max&&!u.post){const mates=live(side).filter(m=>m!=u&&!fragile(m)),goal=side&&(ST().flock||ST().conv)&&preyOf(u)?preyOf(u):side&&u.rush&&ST().keep?{x:ST().keep.at[0][0],y:ST().keep.at[0][1]}:side&&ST().vip&&!u.free&&(!S.nt||foes.includes(get(ST().vip.id)))?get(ST().vip.id):u.cls=='sup'&&mates.length?mates.sort((a,b)=>dist(u,a)-dist(u,b))[0]:(!side&&chaseU()||scSee(u,foes).slice().sort((a,b)=>dist(u,a)/worth(a)-dist(u,b)/worth(b))[0]),F=field(u,goal,side&&ST().flock?new Set(live(0).filter(m=>!m.sheep).map(m=>key(m.x,m.y))):0),c=x=>(F.get(key(x.x,x.y))??1e9)+(fragile(u)?foes.filter(f=>threat(f,x)).length*2.5:0)+(S.fire.length?heat(x)*.3:0),near=x=>Math.min(...foes.map(f=>dist(f,x))),vg=mates.filter(m=>!m.post&&(!m.hold||S.turn>=m.hold)),wall=fragile(u)&&vg.length?Math.min(...vg.map(near))+(u.cls=='arc'?1:2):0;n=cells.sort((a,b)=>c(a)+Math.max(0,wall-near(a))*6-c(b)-Math.max(0,wall-near(b))*6)[0]}
  if(!mad&&!u.boss&&(!u.hold||S.turn>=u.hold)&&(side||men(u)>=.25)){const g=cells.filter(c=>{const v=postAt(c.x,c.y);return v&&!v.s&&(postOf(v).gold||postOf(v).bean||postOf(v).cure&&u.inj>40||postOf(v).mp&&live(side).some(m=>m.mmp-m.mp>10))})[0];if(g)n=g} // 打不到人時順路佔據點
  if(n)await walk(u,n);if(await done(u))return}}

/* ===== 操作 ===== */
function back(){if(busy)return;if(yell)yell=false;else if(itm){if(aim)aim=null;else itm=null;mode='act'}else if(tac){if(aim)aim=null;else tac=null;mode='act'}else if(mode=='aim'){mode='act';aim=null}else if(spell)spell=null;else if(mode=='act'&&menu&&movedNow())menu=null;else if(mode=='act'&&!sel.mv1){if(from){sel.x=from.x;sel.y=from.y}from=menu=null;mode='sel';reach=paths(sel)}else{mode='idle';sel=reach=menu=null}draw()}
async function tacGo(){busy=true;const a=sel,t=aim,k=tac;sel=reach=aim=tac=null;mode='idle';draw();if(k=='prc'){await prcGo(a,t);await after(a,'at1')}else if(k=='ult'){await ultGo(a,t);if(a.sub=='lcv'||a.sub=='hvy'){a.mv1=0;land(a);from=menu=null;sel=a;look=a.id;mode='sel';reach=paths(a);busy=false;keep();draw()}else if(a.sub=='icv'){a.mv1=1;await finish(a)}else await after(a,'at1')}else if(k=='chg'){await chgGo(a,t);a.mv1=1;await finish(a)}else{await farGo(a,t);await after(a,'at1')}}
async function commit(){busy=true;const a=sel,d=aim,k=spell;reach=aim=sel=spell=null;mode='idle';draw();$('act').innerHTML='<p>交戰中…</p>';if(k)await cast(a,d,k);else if(d.ob)await hitOb(a,obAt(d.x,d.y));else if(d.blind)await blindGo(a,d);else await battle(a,d);await after(a,'at1')}
async function tap(x,y){if(busy||!S)return;armed=false;let u=unitAt(x,y);if(u&&!shown(u))u=undefined;if(u)look=u.id;hint=u?null:postAt(x,y)||{x,y};if(S.phase!='player')return draw();if(yell){yell=false;return draw()}
 if(itm){if(u&&!u.side&&dist(sel,u)<=ITR&&!itmNo(itm,u)){if(aim==u)return useItm();aim=u;mode='aim'}else{aim=null;mode='act'}return draw()}
 if(tac){const t={x,y};if(aim&&aim.x==x&&aim.y==y)return tacGo();aim=(tac=='chg'?chgRun(sel,t):tac=='prc'?prcHits(sel,t).length:tac=='ult'?ULT[sel.sub].now||ultHits(sel,t).some(e=>e.side!=sel.side):can(sel,t)&&farOk(t))?t:null;mode=aim?'aim':'act';return draw()}
 if(spell){if(u&&spOk(sel,u,spell)){if(aim==u)return commit();aim=u;mode='aim'}else{const t=u&&SP[spell].el!='out'?null:spTile(sel,x,y,spell);if(t&&aim&&aim.tile&&aim.x==x&&aim.y==y)return commit();aim=t;mode=t?'aim':'act'}return draw()}
 if((mode=='act'||mode=='aim'||mode=='sel')&&sel&&!u&&!sel.side&&!sel.at1&&menu!='tac'&&menu!='item'&&OBK[cell(x,y)]&&can(sel,{x,y})&&obDmg(sel,cell(x,y))){if(aim?.ob&&aim.x==x&&aim.y==y)return commit();reach=null;aim=obAt(x,y);mode='aim';menu='atk';return draw()}
 if((mode=='act'||mode=='aim'||mode=='sel')&&u?.side&&sel.side==0&&!sel.at1&&can(sel,u)&&menu!='tac'&&menu!='item'){if(aim==u)return commit();reach=null;aim=u;mode='aim';menu='atk';return draw()}
 if(mode=='act'||mode=='aim'){if(mode=='aim'){aim=null;mode='act'}return draw()}
 if(mode=='sel'&&sel.side==0){const n=reach.get(key(x,y));if(n&&!n.pass){busy=true;menu=null;from={x:sel.x,y:sel.y};reach=null;drawHL();await walk(sel,n);if(sel.bump){/* 看見了新的敵人，不能再取消移動 */sel.bump=0;from=null;sel.mv1=1}busy=false;mode='act';return draw()}}
 menu=null;if(u&&!u.side&&!u.acted){sel=u;from=null;mode='sel';reach=paths(u)}else if(u&&u.side){sel=u;reach=paths(u);mode='idle'}else{sel=reach=null;mode='idle'}draw()}
$('end').onclick=()=>{if(live(0).some(u=>!u.acted&&!u.at1)&&!armed){armed=true;drawAct();return}endTurn()};
$('speed').onclick=()=>{speed=speed==1?2:speed==2?4:1;$('speed').textContent=`速度 ${speed}×`};
$('quit').onclick=async()=>{if(busy||S?.phase!='player')return;busy=true;const i=await talk(who('lb'),'撤退？','撤退算輸。這一場不算，回到出戰前的狀態。',['繼續作戰','撤退']);busy=false;if(i==1)over(false,'我軍撤退。')};

/* ===== 開戰 ===== */
const FOESP={ce:['fire1','con1','wat1','roc1'],sup:['sup1','atk1']}, FOE2={ce:['fire2','con2','wat2','roc2'],sup:['sup2','atk2']}, FOE3={ce:['fire3','con2','wat3','roc3'],sup:['sup3','def2']};
const allyMake=(k,lv,x,y,hx=1)=>{const u=make(k,lv,0,{x,y,guest:1,acted:false,sub:foeSub(k,PEOPLE[k].cls,lv),tal:autoTal(PEOPLE[k].cls,lv,k),pt:planPt(PEOPLE[k].cls,lv),gr:1});if(hx!=1)u.max=u.hp=Math.round(u.max*hx/5)*5;u.sp=bookSet(u);if(window.simArt)u.art=simArt(u);return u};
/* st.dx=[普通,困難,修羅]：每關每種難度的敵軍兵力倍率，照自動測試勝率 85／70／20 調 */
function foeMake(st,lv,[k,x,y,o={}]){const DF=DIFF[bdf],L=Math.max(1,lv+(o.dl||0)+DF.dl),b=k==st.boss,cl=o.cls||PEOPLE[k].cls,q=make(k,L,1,{tal:autoTal(cl,L,k),sub:foeSub(k,cl,L),...o,x,y,boss:b?1:0,gr:Math.min(2,(b?(L>=5?2:1):o.gr??st.gr??0)+DF.gr),pt:planPt(cl,1+Math.round((L-1)*RULE.foePt))});const hx=(o.hpx||1)*(typeof st.hpx=='function'?st.hpx(lv):st.hpx||1)*DF.hp*(st.dx?.[bdf]||1);if(hx!=1)q.max=q.hp=Math.round(q.max*hx/5)*5;q.sp=K(q).sp?[(L>=25?FOE3:L>=12?FOE2:FOESP)[q.cls]].flat():[];if(L<3&&q.cls=='ce')q.sp=['fire1'];if(k=='lr')q.sp=[...q.sp,'fak1','slo1'];if(q.cls=='ce'||q.cls=='sup')q.sp.push('out1');return q}
/* 敵軍等級：跟著我軍平均等級走，不超過這關的範圍；half 是超過這個等級以後只跟一半，讓玩家練強了回來真的比較好打 */
const stLv=(st,avg)=>clip(st.half&&avg>st.half?st.half+Math.floor((avg-st.half)/2):avg,st.lv[0],st.lv[1]);
function build(id,team){bdf=id=='arena'?0:P?.diff??window.simDiff??0;const st=STAGES[id],avg=Math.round(team.reduce((s,u)=>s+u.lv,0)/team.length),lv=stLv(st,avg),n=team.length;
 // 我軍也照兵種排：離敵軍近的位置給步兵、騎兵，遠的給弓兵、策士
 const cx=st.foe.reduce((q,f)=>q+f[1],0)/st.foe.length,cy=st.foe.reduce((q,f)=>q+f[2],0)/st.foe.length,spot=st.us.slice(0,team.length).sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy)),ord=[...team].sort((a,b)=>rankOf(a.cls)-rankOf(b.cls));
 const us=team.map(u=>({...u,bf:{},conf:0,mp:0,kit:P&&id!='arena'?[...kitOf(u)]:(K(u).sp?['cha','bean','mei']:['bean','bean','bean']).slice(0,kitN(u)),x:spot[ord.indexOf(u)][0],y:spot[ord.indexOf(u)][1],side:0,acted:false,mv1:0,at1:0,shout:0,mad:0,mix:0,seal:0,psn:0,slow:0,brn:0,bld:0,mist:0,undy:0,re:0,dbl:0,ulted:0}));
 if(st.guest){const[k,x,y]=st.guest;if(!us.some(u=>u.id==k))us.push(make(k,lv+1,0,{x,y,guest:1,acted:false,tal:autoTal(PEOPLE[k].cls,lv+1,k),pt:planPt(PEOPLE[k].cls,lv+1)}));if(st.guestHp){const u=us.at(-1);if(u.id==k)u.max=u.hp=Math.round(u.max*st.guestHp/5)*5}}
 for(const[k,x,y]of st.allies||[])if(!us.some(u=>u.id==k))us.push(allyMake(k,lv,x,y,st.vip?.id==k?st.vip.hpx:1));
 const foe=foesOf(id,n);
 const es=foe.map(f=>foeMake(st,lv,f));
 for(const u of[...us,...es]){u.sx=u.x;u.sy=u.y}
 return {stage:id,n,lv,diff:bdf,turn:1,phase:'story',units:[...us,...es],beans:P?P.beans:3,food:P?{...P.food}:{},loot:0,ohp:{},map:[...st.map],fire:[],ash:[],wind:{d:Math.floor(Math.random()*4),s:roll(25)?2:roll(70)?1:0},log:[],ev:{},chest:(st.chest||[]).map(([x,y,k])=>({x,y,k})),vill:st.map.flatMap((r,y)=>[...r].map((c,x)=>POSTS[c]?{x,y,s:es.find(e=>e.x==x&&e.y==y)?2:0}:0).filter(Boolean)),sum:[{k:0,j:0},{k:0,j:0}],result:null}}
async function startStage(id,team){S=build(id,team);if(STAGES[id].waves)(P.met??={})[id]=1;S.p0={ren:P.ren,men:P.men,gold:P.gold,beans:P.beans};busy=true;mode='idle';sel=reach=aim=spell=null;look=hero().id;show('battle');setBoard();drawLog();draw();if(!P.done[id])await play(ST().pre,ST().n);if(ST().lend)await lend();await deploy();S.phase='player';busy=false;keep();draw();focusOn(hero().x,hero().y)}
/* 自動對戰，用來調難度 */
window.sim=async(lv,n,ids,id='s1',gr=0)=>{const o=[S,P,speed];speed=99;P=null;const r={win:0,turn:0,k:0,j:0,lb:0,late:0,left:0,ek:0,men:0,vill:0,guest:0};for(let i=0;i<n;i++){S=build(id,ids.map(k=>{const ov=window.simOv?.[k]||{},u=make(k,lv,0,{gr,tal:window.simTal?simTal(ov.cls||PEOPLE[k].cls,lv):autoTal(ov.cls||PEOPLE[k].cls,lv),pt:planPt(ov.cls||PEOPLE[k].cls,lv),...ov});u.sp=bookSet(u);if(window.simArt)u.art=simArt(u);return u}));if(ST().lend)addCar(window.simCar);MAP=S.map;S.phase='player';while(S.phase!='over'){await team(0);if(S.phase=='over')break;busy=false;await endTurn()}r.k+=S.sum[0].k/n;r.j+=S.sum[0].j/n;r.turn+=S.turn/n;if(S.result){r.win++;r.left+=live(0).length;r.men+=live(1).reduce((s,u)=>s+u.hp,0);r.vill+=S.vill.filter(v=>v.s==1).length;r.guest+=live(0).some(u=>u.guest)}else hero().hp<=0?r.lb++:r.late++}r.left/=r.win||1;[S,P,speed]=o;busy=false;for(const k in r)r[k]=+r[k].toFixed(1);return r};
const bookSet=u=>Object.keys(SP).filter(k=>usable(jobKey(u),k)&&SP[k].price==0&&SP[k].lv<=u.lv);
