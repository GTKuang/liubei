'use strict';
/* ===== 衝鋒可以移動之後再用，所以點敵軍騎兵時，多畫出「下回合衝得到」的格子（橘色虛線） =====
 只看地形和擋路的人，不管他想衝誰；步兵卡位會讓他停下來，起跑的位置就少了 */
function chgZone(u){const o=new Set(),red=new Set(),L=chgMax(u);for(const n of paths(u).values()){red.add(key(n.x,n.y));if(n.pass)continue;for(const[a,b]of DIR){let p=n;for(let i=1;i<=L;i++){const x=n.x+a*i,y=n.y+b*i;if(x<0||y<0||x>=W||y>=H)break;const c={x,y};if(!at(x,y).c||!meleeOk(p,c))break;const e=unitAt(x,y),bad=chgBad(u,x,y);if(e&&e!=u&&e.side==u.side)break;o.add(key(x,y));if(bad||e&&e.sub=='pike'&&!e.conf)break;p=c}}}
 for(const k of red)o.delete(k);return o}
const chgSoon=u=>u.side&&u.cls=='cav'&&!u.seal&&!u.post&&u.mp+(S.turn>1?RULE.mpBack(u.ab[4])+fxv(u,'mpr')+chgPlus(u):0)>=tcost(u);
{let memo='',cells=null;const old=drawHL;drawHL=function(){old();if(!S||!sel||!sel.side||!reach||mode=='act'||mode=='aim'||!shown(sel)||!chgSoon(sel))return;
 const k=[S.stage,S.turn,sel.id,S.units.map(u=>u.hp>0?u.x+','+u.y:'').join(';')].join('|');if(k!=memo){memo=k;cells=chgZone(sel)}
 $('hl').insertAdjacentHTML('beforeend',[...cells].map(c=>{const x=c%W,y=Math.floor(c/W);return `<rect x="${x*C+4}" y="${y*C+4}" width="40" height="40" rx="4" fill="#f0a020" fill-opacity=".16" stroke="#ffb02e" stroke-width="2.5" stroke-dasharray="6 5"/>`}).join(''))}}

/* ===== 衝鋒動畫：往後一拉，一直線衝到底，中間不停；被撞到的人往兩旁彈開，衝完以後傷害一次全部跳出來 =====
 chgDash 只演畫面，演完打開 fxHold；接著 core.js 把傷害全部算完（數字先收在 fxHold.p），再由 chgShow 一起放出來 */
const CHF={wind:190,cell:62,min:230,hold:90,show:640};
let chgFx=null;
async function chgDash(u,end,hits,wall){const el=els.get(u.id),X0=u.x*C,Y0=u.y*C,X1=end.x*C,Y1=end.y*C,n=Math.max(1,dist(u,end)),dx=Math.sign(end.x-u.x),dy=Math.sign(end.y-u.y),no=calm(),vis=hits.filter(shown);fxHold={p:[],par:[],hits:vis.map(e=>({e,el:els.get(e.id),x:e.x,y:e.y,hp:e.hp}))};chgFx=null;
 if(!el||!shown(u))return;focusOn(end.x,end.y);if(dx)turnTo(u,end.x);el.parentNode.append(el);el.style.transition='none';
 const T=Math.max(CHF.min,n*CHF.cell+80)/speed,at2=(x,y)=>`translate(${x}px,${y}px)`,wt=ms=>new Promise(r=>setTimeout(r,ms)),B=no?0:10;el.classList.add('crg');chgFx={el,an:[],ben:[],dx,dy};
 /* 往後拉 */
 chgFx.an.push(el.animate([{transform:at2(X0,Y0)},{transform:at2(X0-dx*B,Y0-dy*B)}],{duration:CHF.wind/speed,fill:'forwards',easing:'ease-out'}));window.Snd?.fx('charge');await wt(CHF.wind/speed);
 /* 衝：速度線、殘影、塵土 */
 const L=wall&&!no?15:0;chgFx.an.push(el.animate([{transform:at2(X0-dx*B,Y0-dy*B)},{transform:at2(X1+dx*L,Y1+dy*L)}],{duration:T,fill:'forwards',easing:'cubic-bezier(.45,.05,.85,.75)'}));
 const f=el.querySelector('.fc'),sp=(t,k)=>setTimeout(k,t);
 if(!no){const col=u.side?'#ff9a80':'#ffe9a0',a=Math.atan2(dy,dx)*180/Math.PI;
  for(let i=1;i<=Math.min(9,n*2);i++){const p=i/Math.min(9,n*2);sp(T*(.25+.75*p)*.92,()=>{const x=X0+(X1-X0)*(p-.06),y=Y0+(Y1-Y0)*(p-.06),g=svgG('',$('fx'));if(f){const w=document.createElementNS(SVGN,'g');w.setAttribute('transform',`translate(${x} ${y})`);w.append(f.cloneNode(true));g.append(w)}
   g.insertAdjacentHTML('beforeend',`<g transform="translate(${x+24} ${y+24}) rotate(${a})">${[-15,-5,7,17].map((o,j)=>`<path d="M-${46+j%2*22} ${o}H${-12+j*3}" stroke="${j%2?'#fff':col}" stroke-width="${j%2?2:3.5}" stroke-linecap="round"/>`).join('')}</g><ellipse cx="${x+24-dx*10}" cy="${y+42}" rx="13" ry="5" fill="#d9c08c"/>`);g.animate([{opacity:.6},{opacity:0}],{duration:300/speed,fill:'forwards'}).onfinish=()=>g.remove()})}
  /* 經過的時候撞開，彈開的人等傷害跳出來才回原位 */
  fxHold.hits.forEach((h,i)=>{const b=h.el?.querySelector('.body');if(!b)return;const k=Math.min(1,(Math.abs(h.x-u.x)+Math.abs(h.y-u.y))/(n+(wall?1:0))),s=i%2?1:-1,W2=h.e==wall,mx=W2?dx*9:dy*15*s+dx*5,my=W2?dy*9:-dx*13*s+dy*5;
   sp(T*(.18+.8*k),()=>{const w=whiteOf(h.e,'whr');w?.animate([{opacity:1},{opacity:0}],{duration:240/speed,fill:'forwards'}).finished.then(()=>w.remove(),()=>{});chgFx?.ben.push([b,b.animate([{transform:'none'},{transform:`${at2(mx,my)} rotate(${W2?0:s*9}deg)`}],{duration:110/speed,fill:'forwards',easing:'ease-out'}),`${at2(mx,my)} rotate(${W2?0:s*9}deg)`]);window.Snd?.fx('swing')})})}
 for(let i=0;i<n;i+=1.5)sp(T*i/n,()=>window.Snd?.fx('hoof'));
 await wt(T+CHF.hold/speed)}
/* 傷害一次全部跳出來 */
async function chgShow(){const h=fxHold,F=chgFx;fxHold=null;chgFx=null;if(!h||speed>50)return;const no=calm(),s=speed;
 /* 倒下的人留一個影子飛出去 */
 for(const q of h.hits)if(q.e.hp<=0&&q.el){const c=q.el.querySelector('.body')?.cloneNode(true);if(!c)continue;const g=svgG(`<g transform="translate(${q.x*C} ${q.y*C})"></g>`,$('fx')),i=svgG('',g.firstChild);i.append(c);c.style.opacity=1;i.style.transformBox='fill-box';i.style.transformOrigin='50% 50%';const d=F||{dx:0,dy:0};i.animate([{transform:'none',opacity:1},{transform:no?'none':`translate(${d.dx*34+(d.dy?24:0)}px,${d.dy*34-(d.dx?30:0)}px) rotate(${(d.dx||1)*70}deg)`,opacity:0}],{duration:520/s,fill:'forwards',easing:'ease-out'}).onfinish=()=>g.remove()}
 drawUnits();if(F){const el=F.el;void el.getBoundingClientRect();F.an.forEach(a=>a.cancel());el.classList.remove('crg');requestAnimationFrame(()=>{el.style.transition=''});for(const[b,a,t]of F.ben){a.cancel();b.animate([{transform:t},{transform:'none'}],{duration:260/s,easing:'ease-out'})}}
 if(!no){for(const q of h.hits)if(!h.par.some(p=>p[1]==q.e)){const g=svgG(`<g transform="translate(${q.x*C+24} ${q.y*C+24}) scale(${q.e.big?1.7:1})"><g class="cb">${[0,40,85,130,175,220,265,310].map((r,i)=>`<path transform="rotate(${r})" d="M-3-9L0-${i%2?25:33} 3-9z" fill="${i%2?'#ffd84a':'#fff'}"/>`).join('')}<circle r="11" fill="#fff6cc"/></g></g>`,$('fx'));g.querySelector('.cb').animate([{transform:'scale(.3)',opacity:1},{transform:'scale(1.15)',opacity:1,offset:.4},{transform:'scale(1.35)',opacity:0}],{duration:300/s,fill:'both'});setTimeout(()=>g.remove(),320/s)}
  if(h.p.length)$('board').animate([[0,0],[-7,3],[7,-4],[-4,-3],[3,2],[0,0]].map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),{duration:300/s})}
 window.Snd?.fx('crit');for(const[a,d]of h.par)parryFx(a,d);
 /* 同一格有好幾個字的，後面的晚一點再跳 */
 const n={},row=[...new Set(h.p.map(q=>q.x+','+q.y))].map(k=>k.split(',').map(Number)).sort((a,b)=>a[0]-b[0]);let mx=0;for(const q of h.p){const k=q.x+','+q.y,i=n[k]=(n[k]??-1)+1,o=F?.dy?0:row.findIndex(c=>c+''==k)%2*.58;mx=Math.max(mx,i);const go=()=>{pop({...q,y:o?Math.max(q.y-o,.05):q.y+(row.length>1&&!F?.dy?.12:0)},q.t,q.c);if(/\d/.test(q.t)||q.cr){const e=$('fx').lastElementChild?.querySelector('.pop');e?.classList.add('cr');if(!q.cr)e?.classList.add('chp')}};i?setTimeout(go,i*330/s):go()}
 drawInfo();await sleep(CHF.show+Math.min(mx,3)*330)}

/* ===== 敵軍騎兵愛衝鋒：一上場就有 MP、回得比較快，能衝就衝，撞得到越多人越想衝。[普通,困難,修羅]
 1A 是熱身關、1D 是比武、單挑另外算，都不套用 */
const CAI={mp:[10,16,22],add:[3,5,7],want:[18,30,42],more:[14,18,22]}, chgKeen=u=>!!(S&&u.side&&u.cls=='cav'&&!S.dl&&!['s1','m','tut'].includes(S.stage)),
 chgPlus=u=>chgKeen(u)?CAI.add[S.diff||0]:0, chgWant=o=>chgKeen(o.u)?CAI.want[S.diff||0]+(chgHitN(o)-1)*CAI.more[S.diff||0]:0;
function chgHitN(o){const u=o.u,X=u.x,Y=u.y;u.x=o.from.x;u.y=o.from.y;const r=chgRun(u,o.to);u.x=X;u.y=Y;return r?.hits.length||1}
{const old=foeMake;foeMake=function(st,...z){const q=old(st,...z);if(q.cls=='cav'&&q.mmp&&st!=STAGES.s1&&st!=STAGES.m)q.mp=Math.min(q.mmp,Math.max(q.mp||0,CAI.mp[bdf||0]));return q}}

/* ===== 衝鋒被擋住時，在擋路的那一格打叉並寫原因。只有那個方向看得到敵人才畫 ===== */
function chgWhy(u){const o=[],L=chgMax(u);for(const[a,b]of DIR){let p=u,foe=0,end=0,w=null;const ln=[];for(let i=1;i<=L;i++){const x=u.x+a*i,y=u.y+b*i;if(x<0||y<0||x>=W||y>=H)break;ln.push({x,y})}
  for(const[i,c]of ln.entries()){const{x,y}=c,e0=unitAt(x,y),e=e0&&shown(e0)?e0:null;if(!at(x,y).c||!meleeOk(p,c))w=at(x,y).c?'高低差':at(x,y).n||'有阻擋';else if(e&&e.side==u.side)w='自己人';else if(chgBad(u,x,y)&&!e)w=burning(x,y)?'著火':at(x,y).n;else if(e?.air)w='飛在空中';
   if(w){w={x,y,t:w,i};break}if(e){foe=1;if(e.big||chgBad(u,x,y)||e.sub=='pike'&&!e.conf){w={x,y,t:e.big?'體型太大':e.sub=='pike'&&!e.conf?'槍兵擋住':at(x,y).n,i,hit:1};break}}else end=1;p=c}
  const later=w&&ln.slice(w.i).some(c=>{const e=unitAt(c.x,c.y);return e&&e.side!=u.side&&shown(e)});
  if(w&&(foe||later))o.push(w);else if(!w&&foe&&!end&&ln.length)o.push({...ln.at(-1),t:'沒地方停',hit:1})}return o}
{const old=drawHL;drawHL=function(){old();let g=$('cwy'),h='';if(S&&sel&&!sel.side&&!busy&&tac=='chg')for(const q of chgWhy(sel)){const X=q.x*C,Y=q.y*C,w=q.t.length*13+8;h+=`${q.hit?'':`<path d="M${X+14} ${Y+8}l20 20m0-20l-20 20" stroke="#1c0d0b" stroke-width="9" stroke-linecap="round"/><path d="M${X+14} ${Y+8}l20 20m0-20l-20 20" stroke="#ff6a50" stroke-width="5" stroke-linecap="round"/>`}<rect x="${X+24-w/2}" y="${Y+31}" width="${w}" height="17" rx="3" fill="#1c0d0b" fill-opacity=".92"/><text x="${X+24}" y="${Y+44}" text-anchor="middle" font-size="13" font-weight="700" fill="#ffc0b0">${q.t}</text>`}
 if(!g){if(!h)return;g=document.createElementNS(SVGN,'g');g.id='cwy';g.setAttribute('pointer-events','none')}g.innerHTML=h;$('board').insertBefore(g,$('fx'))}}

/* ===== 選衝鋒時，每個會撞到的敵人頭上直接標出預計打掉多少 ===== */
const chgEst=(u,e,n)=>Math.min(e.hp,Math.floor(dmgOf(u,e)*chgMul(u,n)));
{const old=drawHL;drawHL=function(){old();let g=$('cdm'),h='';if(S&&sel&&!sel.side&&!busy&&tac=='chg')for(const r of aim?[chgRun(sel,aim)]:chgDirs(sel))for(const[e,n]of r?.hits||[])if(shown(e)){const d=chgEst(sel,e,n),k=d>=e.hp,x=e.x*C+(e.big?C:24),y=Math.max(e.y*C+4,13);h+=`<g transform="translate(${x} ${y})"><rect x="-24" y="-13" width="48" height="20" rx="4" fill="${k?'#8c1f14':'#1c0d0b'}" fill-opacity=".92" stroke="#ffd84a" stroke-width="1.5"/><text text-anchor="middle" y="3" font-size="16" font-weight="900" fill="${k?'#fff':'#ffd84a'}">${k?'打倒':'−'+d}</text></g>`}
 if(!g){if(!h)return;g=document.createElementNS(SVGN,'g');g.id='cdm';g.setAttribute('pointer-events','none')}g.innerHTML=h;$('board').insertBefore(g,$('fx'))}}
