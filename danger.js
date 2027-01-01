'use strict';
/* ===== 危險格的醒目標記 =====
 地上的預告（落雷、大招紅格、落石、火羽……）會被站在上面的人和藍色移動格蓋住，這裡在最上層再畫一次：
 有人站著 → 粗框會閃，頭上掛警告牌；選到他時，下面也會寫出來。以後多了新的預告，在 dangers 加一行就好 */
const dangers=()=>{if(!S)return [];const o=[],add=(l,c,ic,t,both)=>{if(l?.length)o.push({l,c,ic,t,both})};
 add(S.bolt,'#ffe23a','bolt','下一回合開始會被雷劈',1);add(S.dz?.cells,'#ff4a2a','!',S.dz&&`等一下會被「${DZN[S.dz.k]||'大招'}」打中`);add(S.rz?.cells,'#ff4a2a','!','石頭會從這裡滾下來',1);add(S.twz,'#ff4a2a','bolt','等一下這裡會落雷');add(S.fea,'#ff8a3c','!','等一下這裡會起火');
 if(ST()?.tomb&&S.ev.fall){const f=tombFall(),l=[];for(let y=0;y<H;y++)for(let x=Math.max(0,f-RW.tomb.step);x<Math.min(W,f);x++)if(at(x,y).c)l.push([x,y]);add(l,'#ff8a3c','!','這裡快要塌了')}return o};
const dangerAt=u=>dangers().find(d=>(!u.side||d.both&&u.id!=ST().bolt?.by)&&!u.sheep&&cellsAt(u).some(c=>d.l.some(([x,y])=>x==c.x&&y==c.y)));
const DGI={bolt:'<path d="M3-9l-9 11h5l-3 8 10-12H1l4-7z" fill="#2a1600"/>','!':'<path d="M-2.500-8h5l-1.200 10h-2.600z" fill="#fff"/><circle cy="6" r="2.400" fill="#fff"/>'};
/* wru 在人物腳下：框和底色；wrn 在人物上面：只放警告牌，不擋兵力和旗號 */
function drawWarn(){const us=$('us');if(!us)return;const lay=(id,put)=>{let g=$(id);if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id=id;g.style.pointerEvents='none';put(g)}return g},lo=lay('wru',g=>us.before(g)),hi=lay('wrn',g=>us.after(g));
 if(speed>50||!S)return;const l=dangers();let s='',t='';
 for(const d of l)for(const[x,y]of d.l)if(!unitAt(x,y))s+=`<path d="M${x*C+2.5} ${y*C+2.5}h43v43h-43z" fill="none" stroke="${d.c}" stroke-width="3" stroke-dasharray="8 5"/>`;
 if(l.length)for(const u of live()){const d=shown(u)&&u!=walking&&dangerAt(u);if(!d)continue;const z=u.big?96:48,p=`M2.5 2.5h${z-5}v${z-5}h-${z-5}z`;
  s+=`<g transform="translate(${u.x*C} ${u.y*C})"><path d="${p}" fill="#2a0a06" fill-opacity=".35" stroke="#2a0a06" stroke-width="5"/><path class="wrb" d="${p}" fill="${d.c}" fill-opacity=".75" stroke="${d.c}" stroke-width="4"/></g>`;
  t+=`<g transform="translate(${u.x*C+(u.side?z-9:9)} ${u.y*C+7})"><circle r="11.500" fill="${d.ic=='bolt'?'#ffe23a':'#e0281c'}" stroke="#2a0a06" stroke-width="2.500"/>${DGI[d.ic]}</g>`}
 if(lo.innerHTML||s)lo.innerHTML=s;if(hi.innerHTML||t)hi.innerHTML=t}
{const a=drawHL;drawHL=function(){a();drawWarn()};const b=drawUnits;drawUnits=function(){b();drawWarn()}}
{const old=drawAct;drawAct=function(){old();if(S?.phase!='player'||!sel||sel.side||busy)return;const d=dangerAt(sel);if(d)$('act').insertAdjacentHTML('afterbegin',`<p class="bad"><b>小心：</b>${sel.name}站的地方，${d.t}。${mode=='sel'&&!sel.mv1?'可以先走開。':''}</p>`)}}
