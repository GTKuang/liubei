'use strict';
/* ===== 衝鋒可以移動之後再用，所以點敵軍騎兵時，多畫出「下回合衝得到」的格子（橘色虛線） =====
 只看地形和擋路的人，不管他想衝誰；步兵卡位會讓他停下來，起跑的位置就少了 */
function chgZone(u){const o=new Set(),red=new Set(),L=chgMax(u);for(const n of paths(u).values()){red.add(key(n.x,n.y));if(n.pass)continue;for(const[a,b]of DIR){let p=n;for(let i=1;i<=L;i++){const x=n.x+a*i,y=n.y+b*i;if(x<0||y<0||x>=W||y>=H)break;const c={x,y};if(!at(x,y).c||!meleeOk(p,c))break;const e=unitAt(x,y),bad=costAt(u,x,y)!=1||'sLO'.includes(cell(x,y))||burning(x,y);if(e&&e!=u&&e.side==u.side)break;o.add(key(x,y));if(bad||e&&e.sub=='pike'&&!e.conf)break;p=c}}}
 for(const k of red)o.delete(k);return o}
const chgSoon=u=>u.side&&u.cls=='cav'&&!u.seal&&!u.post&&u.mp+(S.turn>1?RULE.mpBack(u.ab[4])+fxv(u,'mpr'):0)>=tcost(u);
{let memo='',cells=null;const old=drawHL;drawHL=function(){old();if(!S||!sel||!sel.side||!reach||mode=='act'||mode=='aim'||!shown(sel)||!chgSoon(sel))return;
 const k=[S.stage,S.turn,sel.id,S.units.map(u=>u.hp>0?u.x+','+u.y:'').join(';')].join('|');if(k!=memo){memo=k;cells=chgZone(sel)}
 $('hl').insertAdjacentHTML('beforeend',[...cells].map(c=>{const x=c%W,y=Math.floor(c/W);return `<rect x="${x*C+4}" y="${y*C+4}" width="40" height="40" rx="4" fill="#f0a020" fill-opacity=".16" stroke="#ffb02e" stroke-width="2.5" stroke-dasharray="6 5"/>`}).join(''))}}
