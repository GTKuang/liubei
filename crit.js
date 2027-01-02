'use strict';
/* ===== 暴擊動畫 =====
 蓄力：戰場變暗，出手的人全身變白發亮、光往身上收，再往後一拉
 命中：衝出去（遠距是一道光飛過去），對手閃白停格，斬光、衝擊環、火星，畫面震一下
 k 是長短倍率：反擊和連擊用短版。speed 大於 50 是自動對戰，整段跳過 */
const SVGN='http://www.w3.org/2000/svg', calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const midOf=u=>{const r=u.big?48:24;return [u.x*C+r,u.y*C+r]};
const svgG=(h,to,before)=>{const g=document.createElementNS(SVGN,'g');g.innerHTML=h;before?to.insertBefore(g,before):to.append(g);return g};
/* 白色剪影：複製一份人物，用濾鏡把每個像素變成白的 */
function whiteOf(u,glow){const b=els.get(u.id)?.querySelector('.body'),f=b?.querySelector('.fc');if(!f)return null;
 if(!$('wht')){const d=document.createElementNS(SVGN,'defs');const fl=(id,c)=>`<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feColorMatrix in="SourceGraphic" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0" result="w"/><feGaussianBlur in="w" stdDeviation="3.500" result="b"/><feColorMatrix in="b" values="${c} 0 0 0 1.900 0" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="w"/></feMerge></filter>`;
  d.innerHTML=fl('wht','0 0 0 0 1 0 0 0 0 .86 0 0 0 0 .36')+fl('whr','0 0 0 0 1 0 0 0 0 .35 0 0 0 0 .2')+fl('whg','0 0 0 0 .4 0 0 0 0 1 0 0 0 0 .6');$('board').prepend(d)}
 const w=document.createElementNS(SVGN,'g');w.setAttribute('filter',`url(#${glow||'wht'})`);w.append(f.cloneNode(true));w.style.opacity=0;b.append(w);return w}
let crDim=null, crGo=null;
async function critCharge(a,d,k=1){if(speed>50||fxHold||!shown(a))return;const el=els.get(a.id),b=el?.querySelector('.body');if(!b)return;const T=440*k/speed,[x,y]=midOf(a),[X,Y]=midOf(d),L=Math.hypot(X-x,Y-y)||1,ux=(X-x)/L,uy=(Y-y)/L,far=shoots(a)&&L>C*1.2,R=a.big?60:34,no=calm();
 el.classList.add('crg');const op=b.style.opacity;b.style.opacity=1;const w=whiteOf(a,a.side?'whr':'wht');window.Snd?.fx('charge');
 crDim=svgG(`<rect width="${W*C}" height="${H*C}" fill="#12040a"/>`,$('board'),$('us'));crDim.animate([{opacity:0},{opacity:.55}],{duration:T*.5,fill:'forwards'});
 /* 全身閃兩下，再整個變白 */
 w?.animate([{opacity:0},{opacity:.85,offset:.2},{opacity:.25,offset:.36},{opacity:.95,offset:.56},{opacity:.5,offset:.68},{opacity:1,offset:.86},{opacity:1}],{duration:T,fill:'forwards'});
 if(!no){const col=a.side?'#ff9a80':'#fff0a8',g=svgG(Array.from({length:12},(_,i)=>`<g transform="translate(${x} ${y}) rotate(${i*30+7})"><path class="ray" d="M0-${R+22}l1.800 ${14}h-3.600z" fill="${i%2?'#fff':col}"/></g>`).join('')+`<circle class="rg" cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${col}" stroke-width="3"/>`,$('fx'));
  g.querySelectorAll('.ray').forEach((r,i)=>r.animate([{transform:'translateY(-14px)',opacity:0},{opacity:1,offset:.35},{transform:`translateY(${R}px)`,opacity:0}],{duration:T*.62,delay:T*.026*(i%6),fill:'both',easing:'ease-in'}));
  const rg=g.querySelector('.rg');rg.style.transformOrigin=`${x}px ${y}px`;rg.animate([{transform:'scale(1.7)',opacity:0},{opacity:.9,offset:.5},{transform:'scale(.35)',opacity:0}],{duration:T,fill:'both',easing:'ease-in'});setTimeout(()=>g.remove(),T+60);
  b.animate([{transform:'none'},{transform:`translate(${-ux*3}px,${-uy*3}px)`,offset:.6},{transform:`translate(${-ux*9}px,${-uy*9}px)`}],{duration:T,fill:'forwards',easing:'ease-out'})}
 await sleep(440*k);
 /* 出手 */
 window.Snd?.fx('slash');const D=90/speed,n=Math.min(L-C*.45,C*.7);
 if(far&&!no){const g=svgG(`<g transform="translate(${x} ${y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})"><g class="sh"><path d="M-54 0L6-5 24 0 6 5z" fill="${a.side?'#ff9a80':'#ffe27a'}"/><path d="M-34 0L10-2.500 22 0 10 2.500z" fill="#fff"/></g></g>`,$('fx'));g.querySelector('.sh').animate([{transform:'translateX(10px)'},{transform:`translateX(${L-8}px)`}],{duration:D*1.5,fill:'forwards',easing:'ease-in'});setTimeout(()=>g.remove(),D*1.5)}
 const go=no?null:b.animate(far?[{transform:`translate(${-ux*9}px,${-uy*9}px)`},{transform:`translate(${-ux*2}px,${-uy*2}px)`}]:[{transform:`translate(${-ux*9}px,${-uy*9}px)`},{transform:`translate(${ux*n}px,${uy*n}px)`}],{duration:D,fill:'forwards',easing:'ease-in'});
 crGo={a,el,b,w,go,op,ux,uy,n:far?-2:n,no};await sleep(far?135:90)}
function critHit(a,d){if(fxHold){const p=fxHold.p.at(-1);if(p)p.cr=1;return}const q=crGo,dim=crDim;crGo=crDim=null;if(speed>50)return;$('fx').lastElementChild?.querySelector('.pop')?.classList.add('cr');{const p=$('fx').lastElementChild,m=p?.getAttribute('transform')?.match(/-?[\d.]+/g);if(m)p.setAttribute('transform',`translate(${m[0]} ${Math.max(30,m[1]-(d.big?30:22))})`)}if(!q)return;const s=speed,[X,Y]=midOf(d),big=d.big?1.7:1,ang=Math.atan2(q.uy,q.ux)*180/Math.PI,db=els.get(d.id)?.querySelector('.body'),dw=whiteOf(d,'whr'),st=95/s;
 /* 對手閃白、停格，再被震退 */
 dw?.animate([{opacity:1},{opacity:1,offset:.3},{opacity:0}],{duration:330/s,fill:'forwards'}).finished.then(()=>dw.remove(),()=>{});
 if(!q.no){db?.animate([{transform:'none'},{transform:`translate(${q.ux*13}px,${q.uy*13}px)`,offset:.3},{transform:'none'}],{duration:330/s,delay:st,easing:'ease-out'});
  const g=svgG(`<g transform="translate(${X} ${Y}) scale(${big})"><g transform="rotate(${ang})"><path class="s1" d="M-12-40Q34 0-12 40 14 0-12-40z" fill="#fff" stroke="#ffd84a" stroke-width="2.500"/><path class="s2" d="M-38-18Q2 16 42 14 0 4-38-18z" fill="#fff" stroke="#ff7a3a" stroke-width="2"/></g><circle class="r1" r="14" fill="none" stroke="#fff6cc" stroke-width="5"/>${Array.from({length:10},(_,i)=>`<g transform="rotate(${ang-70+i*15.500})"><path class="sp" d="M14-1.600L30 0 14 1.600z" fill="${i%3?'#ffd84a':'#fff'}"/></g>`).join('')}</g>`,$('fx')),
   an=(c,kf,ms,dl=0)=>g.querySelectorAll(c).forEach(e=>e.animate(kf,{duration:ms/s,delay:dl/s,fill:'both',easing:'ease-out'}));
  an('.s1',[{transform:'scale(.5,.2)',opacity:1},{transform:'scale(1.15,1.1)',opacity:1,offset:.35},{transform:'scale(1.3,1.25)',opacity:0}],360);an('.s2',[{transform:'scale(.2,.5)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.4},{transform:'scale(1.35)',opacity:0}],360,70);
  an('.r1',[{transform:'scale(.4)',opacity:1},{transform:'scale(3.200)',opacity:0}],420,40);an('.sp',[{transform:'translateX(-6px)',opacity:1},{transform:'translateX(36px)',opacity:0}],440,60);setTimeout(()=>g.remove(),560/s);
  $('board').animate([[0,0],[-6,3],[6,-4],[-4,-3],[3,2],[0,0]].map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),{duration:280/s,delay:st})}
 dim?.animate([{opacity:.55},{opacity:0}],{duration:260/s,delay:st,fill:'both'}).finished.then(()=>dim.remove(),()=>{});
 /* 出手的人停一下，光退掉，回原位 */
 const{b,w,n,ux,uy,el,op}=q,bk=b.animate(q.no?[{opacity:1},{opacity:1}]:[{transform:`translate(${ux*n}px,${uy*n}px)`},{transform:'none'}],{duration:200/s,delay:170/s,fill:'both',easing:'ease-in-out'});
 w?.animate([{opacity:1},{opacity:0}],{duration:260/s,delay:120/s,fill:'both'});
 setTimeout(()=>{b.getAnimations().forEach(x=>x.cancel());w?.remove();el.classList.remove('crg')},400/s)}
/* 治療暴擊：施法的人全身發白、泛綠光，被補的人升起一圈光 */
async function healGlow(a){if(speed>50||!shown(a))return;const el=els.get(a.id),w=whiteOf(a,'whg');if(!w)return;el.classList.add('crg');window.Snd?.fx('charge');const T=420/speed;
 const d=svgG(`<rect width="${W*C}" height="${H*C}" fill="#04140c"/>`,$('board'),$('us'));d.animate([{opacity:0},{opacity:.45,offset:.4},{opacity:.45,offset:.75},{opacity:0}],{duration:T*2.1,fill:'both'});setTimeout(()=>d.remove(),T*2.2);
 w.animate([{opacity:0},{opacity:.85,offset:.25},{opacity:.3,offset:.42},{opacity:1,offset:.8},{opacity:1}],{duration:T,fill:'forwards'});await sleep(420);
 w.animate([{opacity:1},{opacity:0}],{duration:300/speed,fill:'forwards'}).finished.then(()=>{w.remove();el.classList.remove('crg')},()=>{})}
function healHit(x){if(speed>50)return;$('fx').lastElementChild?.querySelector('.pop')?.classList.add('cr');window.Snd?.fx('heal');if(calm())return;const[X,Y]=midOf(x),g=svgG(`<g transform="translate(${X} ${Y})"><circle class="h1" r="18" fill="none" stroke="#8dffb4" stroke-width="5"/>${Array.from({length:7},(_,i)=>`<path class="hp1" transform="translate(${(i-3)*7} ${14-(i%3)*5})" d="M-1.500-5h3v3.500h3.500v3h-3.500V5h-3V1.500h-3.500v-3h3.500z" fill="${i%2?'#fff':'#8dffb4'}"/>`).join('')}</g>`,$('fx'));
 g.querySelector('.h1').animate([{transform:'scale(.4)',opacity:1},{transform:'scale(2)',opacity:0}],{duration:520/speed,fill:'both',easing:'ease-out'});g.querySelectorAll('.hp1').forEach((e,i)=>{const t=e.getAttribute('transform').match(/-?[\d.]+/g);e.animate([{transform:`translate(${t[0]}px,${t[1]}px)`,opacity:0},{opacity:1,offset:.25},{transform:`translate(${t[0]}px,${t[1]-38}px)`,opacity:0}],{duration:700/speed,delay:i*40/speed,fill:'both'})});setTimeout(()=>g.remove(),1050/speed)}
/* 招架：往後一頓，兵器相交冒一點火花。閃躲：往旁邊讓開再回來，原地留一個淡影子 */
function parryFx(a,d){if(fxHold){fxHold.par.push([a,d]);return}if(speed>50||calm()||!shown(d))return;const b=els.get(d.id)?.querySelector('.body');if(!b)return;const[x,y]=midOf(a),[X,Y]=midOf(d),L=Math.hypot(X-x,Y-y)||1,ux=(X-x)/L,uy=(Y-y)/L,R=d.big?40:18;
 if(dodger(d)){const s=Math.abs(ux)>.3?(Y>H*C-C*.8?1:-1)*Math.sign(ux):X+uy*20>C*.6&&X+uy*20<W*C-C*.6?1:-1,mx=uy*20*s+ux*6,my=-ux*20*s+uy*6,f=b.querySelector('.fc');
  if(f){const g=document.createElementNS(SVGN,'g');g.append(f.cloneNode(true));b.parentNode.insertBefore(g,b);const t=b.getAttribute('transform');if(t)g.setAttribute('transform',t);g.animate([{opacity:.45},{opacity:0}],{duration:380/speed,fill:'both'});setTimeout(()=>g.remove(),400/speed)}
  b.animate([{transform:'none'},{transform:`translate(${mx}px,${my}px)`,offset:.28,easing:'linear'},{transform:`translate(${mx}px,${my}px)`,offset:.62,easing:'ease-in-out'},{transform:'none'}],{duration:430/speed,easing:'ease-out'});return}
 b.animate([{transform:'none'},{transform:`translate(${ux*7}px,${uy*7}px)`,offset:.25},{transform:`translate(${ux*5}px,${uy*5}px)`,offset:.5},{transform:'none'}],{duration:340/speed,easing:'ease-out'});
 const g=svgG(`<g transform="translate(${X-ux*R} ${Y-uy*R})"><g class="pk">${[0,50,100,155,205,260,310].map((r,i)=>`<path transform="rotate(${r})" d="M0-${i%2?11:16}l1.600 ${i%2?8:12}h-3.200z" fill="${i%2?'#fff':'#ffe9a0'}"/>`).join('')}<circle r="4" fill="#fff"/></g></g>`,$('fx'));
 g.querySelector('.pk').animate([{transform:'scale(.3)',opacity:1},{transform:'scale(1.1)',opacity:1,offset:.45},{transform:'scale(1.35)',opacity:0}],{duration:300/speed,fill:'both'});setTimeout(()=>g.remove(),320/speed)}
