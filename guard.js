'use strict';
/* ===== 選擇攻擊目標時，畫出敵方步兵的護衛範圍 =====
 綠色格子：步兵前後左右四格（移動階段只畫框，不蓋住藍格）。站在裡面、會被步兵擋下普通攻擊的敵人，頭上有盾牌，並有線連到替他擋的那個人。
 只有普通攻擊會被擋，選戰術、法術、物品時不畫。這回合護衛次數用完、混亂、兵力太低的步兵不會擋，也就不畫 */
const gdShow=()=>{if(!S||speed>=50||S.phase!='player'||busy||!sel||sel.side||sel.at1||sel.conf||spell||yell||tac||itm||menu=='tac'||menu=='item'||typeof art!='undefined'&&art||typeof dance!='undefined'&&dance||aim?.ob||aim?.blind||!['sel','act','aim'].includes(mode))return [];
 const far=(mode=='sel'&&!sel.mv1?Math.min(mvOf(sel),12):0)+5;return live(1).filter(t=>shown(t)&&(mode=='sel'?dist(sel,t)<=far:can(sel,t))).map(t=>[t,guardOf(t,sel)]).filter(q=>q[1]&&shown(q[1]))};
/* 我軍步兵的護衛範圍（藍色）：選了人要走位、或剛走到定點時畫，方便站位；選攻擊目標、戰術、物品時收起來 */
const gdOwn=()=>{if(!S||speed>=50||S.phase!='player'||busy||!sel||sel.side||spell||yell||tac||itm||aim||['atk','tac','item'].includes(menu)||typeof art!='undefined'&&art||typeof dance!='undefined'&&dance||!['sel','act'].includes(mode))return [];
 const far=mode=='sel'&&!sel.mv1?Math.min(mvOf(sel),12)+1:2;return live(0).filter(g=>g.cls=='inf'&&!g.clk&&!g.conf&&!g.mix&&men(g)>.2&&(g==sel||dist(g,sel)<=far))};
const gdSafe=(t,own)=>t.cls!='inf'&&(!beast(t)||t.sheep)&&own.find(g=>g!=t&&dist(g,t)==1);
function drawGuard(){const b=$('board');if(!b)return;let g=$('gdl');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='gdl';g.setAttribute('pointer-events','none')}if(g!==b.lastElementChild)b.append(g);
 const l=gdShow(),cells=new Set,hot=aim&&l.find(q=>q[0]==aim);let lo='',hi='';
 for(const q of new Set(l.map(q=>q[1])))for(const[dx,dy]of DIR){const x=q.x+dx,y=q.y+dy;if(x>=0&&y>=0&&x<W&&y<H&&at(x,y).c&&unitAt(x,y)!=sel)cells.add(x+','+y)}
 for(const c of cells){const[x,y]=c.split(',');lo+=`<rect x="${x*C+3}" y="${y*C+3}" width="42" height="42" rx="5" fill="#16e07c" fill-opacity="${mode=='sel'?.08:.5}" stroke="${mode=='sel'?'#2dff95':'#eafff2'}" stroke-width="3" stroke-dasharray="7 4"/>`}
 $('hl').insertAdjacentHTML('beforeend',lo);
 const own=gdOwn(),oc=new Set;let os='';for(const q of own)for(const[dx,dy]of DIR){const x=q.x+dx,y=q.y+dy;if(x>=0&&y>=0&&x<W&&y<H&&at(x,y).c&&!unitAt(x,y)?.side)oc.add(x+','+y)}
 for(const c of oc){const[x,y]=c.split(',');os+=`<rect x="${x*C+6}" y="${y*C+6}" width="36" height="36" rx="5" fill="#1f8fff" fill-opacity="${mode=='sel'?.1:.3}" stroke="#08305e" stroke-width="5" opacity=".9"/><rect x="${x*C+6}" y="${y*C+6}" width="36" height="36" rx="5" fill="none" stroke="#7fe0ff" stroke-width="2.5" stroke-dasharray="6 4"/>`}
 $('hl').insertAdjacentHTML('beforeend',os);
 for(const[t,q]of l){const on=hot&&hot[0]==t,v=t.x==q.x&&!t.big?15:0,X=t.x*C+(t.big?48:24)+v,Y=t.y*C+24,x0=q.x*C+24+v,y0=q.y*C+24,x=x0+(X-x0)*.34,y=y0+(Y-y0)*.34,X2=x0+(X-x0)*.66,Y2=y0+(Y-y0)*.66;
  hi+=`<path d="M${x} ${y}L${X2} ${Y2}" stroke="#0b3d24" stroke-width="${on?9:7}" stroke-linecap="round" opacity=".85"/><path d="M${x} ${y}L${X2} ${Y2}" stroke="#3dffa0" stroke-width="${on?5:3.5}" stroke-linecap="round"/>`}
 const sh=(x,y,k,f='#12a85c')=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-10l9 3v6q0 8-9 12-9-4-9-12v-6z" fill="${f}" stroke="#fff" stroke-width="2"/><path d="M0-5.500v11M-5 0h10" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></g>`;
 for(const[t]of l)hi+=sh(t.x*C+(t.big?84:39),t.y*C+10,hot&&hot[0]==t?1.25:1);
 if(own.length)for(const t of live(0))if(shown(t)&&gdSafe(t,own))hi+=sh(t.x*C+9,t.y*C+10,1,'#1f7fe8');
 if(hot){const q=hot[1];hi+=`<rect x="${q.x*C+2}" y="${q.y*C+2}" width="44" height="44" rx="5" fill="none" stroke="#3dffa0" stroke-width="4"/><text x="${q.x*C+24}" y="${q.y*C-5+(q.y?0:20)}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" stroke="#0b3d24" stroke-width="4" paint-order="stroke">由他擋</text>`}
 g.innerHTML=hi}
{const a=drawHL;drawHL=function(){a();drawGuard()};const b=drawUnits;drawUnits=function(){b();if(!gdShow().length&&!gdOwn().length&&$('gdl'))$('gdl').innerHTML=''}}
