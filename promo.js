/* ===== 二轉職業的本事：撞退、貫射、絕技 ===== */
const foeSub=(k,cls,L)=>{const l=subsOf(cls);return L>=PROMO&&l.length?l[[...k].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%l.length]:undefined};
/* 鐵騎衝鋒後把敵人撞退一格 */
function shove(u,t){if(t.big||t.hp<=0||u.hp<=0||dist(u,t)!=1)return;const x=t.x*2-u.x,y=t.y*2-u.y;if(x<0||y<0||x>=W||y>=H||!at(x,y).c||!canStep(t.x,t.y,x,y)||unitAt(x,y))return;t.x=x;t.y=y;pop(t,'撞退','#ffd0a0');say(`${t.name} 被撞退一格`);if(speed<50)drawUnits()}
/* 寶物的擊退：順著攻擊方向推一格。斜著打就斜著推；遠遠射的，看哪個方向比較偏 */
const pushTo=(a,d)=>{if(!fxv(a,'push')||a.side==d.side||d.cls=='car'||d.big)return null;let dx=d.x-a.x,dy=d.y-a.y;const p=Math.abs(dx),q=Math.abs(dy);if(p>=q*2)dy=0;else if(q>=p*2)dx=0;const x=d.x+Math.sign(dx),y=d.y+Math.sign(dy);return x<0||y<0||x>=W||y>=H||!at(x,y).c||!canStep(d.x,d.y,x,y)||unitAt(x,y)?null:{x,y}};
async function pushGo(a,d){if(d.hp<=0||a.hp<=0||!fxv(a,'push'))return;const p=pushTo(a,d);if(!p)return;Object.assign(d,p);pop(d,'擊退','#ffd0a0');say(`${d.name} 被${a.name}打退一格`);if(speed<50){drawUnits();await sleep(260)}}
/* 直線上的格子；t 決定方向 */
const lineTo=(u,t,len,p=u)=>{const dx=Math.sign(t.x-p.x),dy=Math.sign(t.y-p.y);if(dx&&dy||!dx&&!dy)return [];const c=[];for(let i=1;i<=len;i++){const x=p.x+dx*i,y=p.y+dy*i;if(x<0||y<0||x>=W||y>=H)break;c.push({x,y})}return c};
const foeAt=(u,c)=>{const e=unitAt(c.x,c.y);return e&&e.side!=u.side?e:null};
const prcHits=(u,t,p=u)=>dist(p,t)>PRC.len?[]:lineTo(u,t,PRC.len,p).map(c=>foeAt(u,c)).filter((e,i,l)=>e&&l.indexOf(e)==i);
async function volley(u,l,mul,tag){let kill=0;for(const e of l){if(e.hp<=0||u.hp<=0)continue;await strike(u,e,{mul,tag});if(e.hp<=0){gain(u,e,true);kill++}}if(!kill)gain(u,l[0]||{lv:u.lv},false)}
async function prcGo(u,t){const l=prcHits(u,t);u.mp-=tcost(u);await cutin(u,PRC.n);await volley(u,l,PRC.mul,'貫射');await sleep(150)}
/* 踏陣：回傳撞到誰、停在哪 */
function trample(u,t){let end=null,hits=[],pend=[];for(const c of lineTo(u,t,6)){if(!at(c.x,c.y).c||cell(c.x,c.y)=='L')break;const e=unitAt(c.x,c.y);if(e){if(e.side==u.side||e.big)break;pend.push(e)}else{end=c;hits=hits.concat(pend);pend=[]}}return end&&hits.length?{end,hits}:null}
const ultHits=(u,t,p=u)=>{const l=live(1-u.side);if(u.sub=='pike')return l.filter(e=>can(u,e,p));if(u.sub=='icv')return trample(u,t)?.hits||[];if(u.sub=='cbw')return l.filter(e=>onCell(e,t)&&can(u,e,p));if(u.sub=='lbw')return can(u,t,p)?l.filter(zone(t,2)):[];if(u.sub=='treb')return can(u,t,p)?[...l,...live(u.side)].filter(zone(t,2)):[];return []};
async function ultGo(u,t){const U=ULT[u.sub],l=ultHits(u,t);u.mp-=ultCost(u);u.ulted=1;await cutin(u,U.n);
 if(u.sub=='hvy'){for(const m of live(u.side))if(dist(m,u)<=2){addBf(m,'def',40,3);pop(m,'守↑','#9ecbff')}say(`${u.name} 擺出鐵壁，身旁的友軍物理傷害減 40%`);gain(u,{lv:u.lv},false);await sleep(500)}
 else if(u.sub=='kin'){for(const m of live(u.side))if(dist(m,u)<=3){const n=cureMen(m,m.inj*.5);m.conf=m.mix=m.psn=m.seal=m.slow=0;pop(m,n?'+'+n:'解除','#8df0ae');if(n)say(`${m.name} 有 ${n} 名傷兵歸隊`)}gain(u,{lv:u.lv},false);await sleep(500)}
 else if(u.sub=='ram'){const o=obsOf(u).sort((a,b)=>'XWx'.indexOf(a.k)-'XWx'.indexOf(b.k))[0];harm(o,9999,`${u.name} 撞毀`);for(const e of live(1-u.side))if(Math.max(Math.abs(e.x-o.x),Math.abs(e.y-o.y))<=1&&!e.conf&&!has(e,3)&&roll(e.boss?25:50)){e.conf=2;pop(e,'混亂','#d6a5ff');say(`${e.name} 陷入混亂`)}gain(u,{lv:u.lv},false);await sleep(500)}
 else if(u.sub=='lcv'){u.dbl=1;pop(u,'疾風','#ffe27a');say(`${u.name} 快如疾風，這回合可以行動兩次`);await sleep(400)}
 else if(u.sub=='icv'){const r=trample(u,t);if(speed<50)await chgDash(u,r.end,r.hits);for(const e of r.hits){await strike(u,e,{mul:U.mul,tag:'踏過'});if(e.hp>0&&!e.conf&&!has(e,3)&&roll(e.boss?25:50)){e.conf=2;pop(e,'混亂','#d6a5ff');say(`${e.name} 陷入混亂`)}gain(u,e,e.hp<=0)}if(u.hp>0){u.x=r.end.x;u.y=r.end.y}if(fxHold)await chgShow();if(speed<50)drawUnits();await sleep(300)}
 else if(u.sub=='cbw'){const e=l[0];for(let i=0;i<4&&e.hp>0&&u.hp>0;i++)await strike(u,e,{mul:U.mul,tag:`第${'一二三四'[i]}箭射中`});gain(u,e,e.hp<=0)}
 else await volley(u,l,U.mul,u.sub=='pike'?'橫掃':u.sub=='treb'?'巨石砸中':'箭雨射中')}
/* 畫範圍：[x, y, 會不會打到] */
function tacCells(u,k,t){const o=[],mark=(c,h)=>o.push([c.x,c.y,h]);
 if(k=='prc')for(const d of DIR)for(const c of lineTo(u,{x:u.x+d[0],y:u.y+d[1]},PRC.len)){const same=!t||Math.sign(t.x-u.x)==d[0]&&Math.sign(t.y-u.y)==d[1];mark(c,!!foeAt(u,c)&&same)}
 else if(u.sub=='icv')for(const d of DIR){const r=trample(u,{x:u.x+d[0],y:u.y+d[1]});if(r&&(!t||Math.sign(t.x-u.x)==d[0]&&Math.sign(t.y-u.y)==d[1])){for(const c of lineTo(u,r.end,dist(u,r.end)))mark(c,!!foeAt(u,c))}}
 else for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c={x,y};if(u.sub=='hvy'||u.sub=='kin'){if(dist(u,c)<=(u.sub=='kin'?3:2))mark(c,0)}else if(u.sub=='ram'){if(OBK[cell(x,y)]&&can(u,c))mark(c,1)}else if(u.sub!='lcv'){const lb=u.sub=='lbw'||u.sub=='treb',area=lb&&t&&zone(t,2)(c);if(area||can(u,c))mark(c,area?1:lb?0:!!foeAt(u,c)&&(u.sub=='pike'||!t||t.x==x&&t.y==y))}}
 return o}
/* 選單裡的說明與確認 */
const tacTxt=u=>{const s=TACS[u.cls]?.(u.lv,u.cls=='cav'?chgMax(u):u.cls=='inf'?yellR(u):0).replace(/^.*?：/,'')||'';return u.sub=='cbw'?`直線 ${PRC.len} 格內的敵軍都射中，威力 ${PRC.mul*100}%`:u.sub=='icv'?s+'，並把擋在面前的敵軍撞退一格':s};
const ownT=(u,e)=>e.side==u.side?`<b class="own">我軍 ${e.name}</b>`:e.name;
function tacHtml(){const prc=tac=='prc',U=prc?PRC:ULT[sel.sub],now=U.now;if(!aim)return `<p>${U.n}：${prc?'點直線上的敵軍，後面的也會一起射中。':sel.sub=='icv'?'點想衝的方向，路上的敵軍都會受到攻擊。':sel.sub=='treb'?'點射得到的格子，九宮格內的人都會被砸中，<b class="own">我軍也會</b>。':sel.sub=='lbw'?'點射得到的格子，九宮格內的敵軍都會受到攻擊。':'點紅格裡的敵軍。'}</p><div class="cmd2">${btn('back','取消',0,'quiet')}</div>`;
 const l=prc?prcHits(sel,aim):ultHits(sel,aim),m=prc?PRC.mul:sel.sub=='cbw'?U.mul*4:U.mul;
 return `<div class="fc"><span>${sel.name}：<b>${U.n}</b><br>消耗 MP ${prc?tcost(sel):ultCost(sel)}（現有 ${sel.mp}）${prc?'':'<br>每場只能用一次'}</span><span>${now&&sel.sub!='pike'?U.d:l.map(e=>`${ownT(sel,e)}　${est(Math.floor(dmgOf(sel,e)*m),e,dieOf(sel))}`).join('<br>')||'範圍內沒有敵軍'}</span></div><div class="cmd2">${btn('tgo','確認'+U.n,now&&sel.sub!='pike'?0:!l.length,'main')}${btn('back','取消',0,'quiet')}</div>`}
/* 電腦：貫射與絕技 */
function subOpts(u,foes,cells,ex,calm,o){const xOf=n=>n.c?ex.get(n)||0:ex.size?calm:0,sum=(l,t,m)=>l.filter(e=>e!=t).reduce((q,e)=>q+Math.min(1,dmgOf(u,e)*m/e.hp)*(e.side==u.side?-120:70),0);
 if(u.sub=='cbw'&&!tacNo(u))for(const n of cells)for(const t of foes){const l=prcHits(u,t,n);if(l.length>1)o.push({u,n,t,k:'prc',d:dmgOf(u,t,n.x,n.y)*PRC.mul,p:1-parry(u,t)/100,ex:xOf(n),back:0,more:sum(l,t,PRC.mul)})}
 if(!hasUlt(u)||ultNo(u)||madAt(u))return;const m=ULT[u.sub].mul;
 if(u.sub=='icv'){for(const d of DIR){const r=trample(u,{x:u.x+d[0],y:u.y+d[1]});if(r&&r.hits.length>1){const t=r.hits[0];o.push({u,n:{x:u.x,y:u.y,c:0},stay:1,t,k:'ult',d:dmgOf(u,t),p:.9,ex:0,back:0,more:sum(r.hits,t,1)+20})}}return}
 if(!['pike','cbw','lbw','treb'].includes(u.sub))return;
 for(const n of cells)for(const t of foes){if(!can(u,t,n))continue;const l=ultHits(u,t,n);if(u.sub!='cbw'&&l.filter(e=>e.side!=u.side).length<2)continue;o.push({u,n,t,k:'ult',d:dmgOf(u,t,n.x,n.y)*m*(u.sub=='cbw'?4:1),p:1-parry(u,t)/100,ex:xOf(n),back:0,more:u.sub=='cbw'?0:sum(l,t,m)})}}
/* 回合一開始就用的絕技；用完還能行動 */
async function ultFirst(u){const foes=live(1-u.side);
 if(u.sub=='kin'&&live(u.side).filter(m=>dist(m,u)<=3).reduce((s,m)=>s+m.inj*.5,0)>u.max*.7){look=u.id;await ultGo(u,u);return true}
 if(u.sub=='hvy'&&live(u.side).filter(m=>dist(m,u)<=2).length>2&&foes.filter(f=>dist(f,u)<=4).length>2){look=u.id;await ultGo(u,u);return false}
 if(u.sub=='lcv'&&men(u)>.4&&cellsOf(u).some(n=>foes.some(f=>can(u,f,n)))){look=u.id;await ultGo(u,u)}return false}
