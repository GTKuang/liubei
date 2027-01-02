'use strict';
/* ===== 鍵盤操作（戰鬥中）=====
 1～5 指令、Q 下一隊、W 待命、E 取消、空白鍵 確認、T 結束回合、Tab 換目標、方向鍵移動游標＋Enter 點選
 法術、戰術、物品的清單依序用 A S D F G Z X C V B，再多就接著用其他字母
 看實體按鍵位置（e.code），所以開著注音輸入法也能用 */
const KSUB=[...'ASDFGZXCVBRYUIOPHJKLNM'];
/* 每次畫完選單，替按鈕標上按鍵 */
function kbMark(){let i=0,n=0;for(const b of $('act').querySelectorAll('button')){const a=b.dataset.a;if(b.closest('.cmd')){b.dataset.kb=++i;continue}const k='next'in b.dataset?'Q':a=='wait'?'W':a=='back'?'E':['go','yes','tgo','itgo','dgo','dpgo','ago'].includes(a)?'空白':KSUB[n++];if(k)b.dataset.kb=k}$('end').dataset.kb='T'}
/* 選好法術、戰法或戰術以後，下面列出選得到的目標，和普通攻擊一樣可以直接點 */
const DIRN={'0,-1':'往上','0,1':'往下','-1,0':'往左','1,0':'往右'};
function aimList(){const all=l=>l.length>1?`一次 ${l.length} 人`:'',hp=e=>`${beast(e)?'體力':'可戰'} ${e.hp}`,cut=(e,m)=>`預計打掉 ${Math.min(e.hp,Math.floor(dmgOf(sel,e)*m))}`,j=(...z)=>z.filter(Boolean).join('，'),many=(l,m)=>l.map(e=>`${e.side==sel.side?'自己人 ':''}${e.name}${m?' '+Math.min(e.hp,Math.floor(dmgOf(sel,e)*m)):''}`).join('、');
 if(art){const m=artMul(sel,art);if(art=='hit')return kbAims().map(e=>[e,e.name,hp(e),cut(e,volOf(sel)*m)]);if(artFix())return [];
  return DIR.map(([a,b])=>[{x:sel.x+a,y:sel.y+b},DIRN[a+','+b]]).map(([c,n])=>[c,n,artHits(sel,art,c).filter(shown)]).filter(z=>z[2].some(e=>e.side)).sort((a,b)=>b[2].filter(e=>e.side).length-a[2].filter(e=>e.side).length).map(([c,n,l])=>[c,n,`${l.filter(e=>e.side).length} 個敵軍`,many(l,volOf(sel)*m)])}
 if(spell){const s=SP[spell],l=kbAims();if(s.heal)l.sort((a,b)=>b.inj-a.inj);
  return l.map(e=>{const z=inArea(e,spell);return [e,e==sel?'自己':e.name,s.heal?`${e.hp} / ${e.max}`:hp(e),s.buff?j(bfTxt(s.buff,s.v),all(z)):s.clean?j('解除異常狀態',all(z)):s.heal?j(e.inj?`救回 ${Math.min(healOf(sel,spell),e.inj)}`:'沒有傷兵',all(z)):j(`命中 ${spHit(sel,e,spell)}%`,s.c?`預計打掉 ${Math.min(e.hp,spDmg(sel,e,spell))}`:'',all(z))]})}
 if(tac=='chg')return DIR.map(([a,b])=>[DIRN[a+','+b],chgRun(sel,{x:sel.x+a,y:sel.y+b})]).filter(z=>z[1]?.hits.some(q=>shown(q[0]))).map(([n,r])=>{const h=r.hits.filter(q=>shown(q[0]));return [h[0][0],`${n}衝 ${dist(sel,r.end)} 格`,`${h.length} 個敵軍`,'預計打掉：'+h.map(([e,k])=>`${e.name} ${chgEst(sel,e,k)}${chgEst(sel,e,k)>=e.hp?'（打倒）':''}`).join('、')]});
 if(tac){if(tac=='ult'&&ULT[sel.sub].now)return [];const l=tac=='ult'?live(1).filter(e=>shown(e)&&ultHits(sel,e).includes(e)):kbAims();
  return l.map(e=>{if(tac=='far')return [e,e.name,hp(e),j(cut(e,FAR.mul),`起火率 ${ignP(sel,e.x,e.y)}%`)];const h=(tac=='prc'?prcHits(sel,e):ultHits(sel,e)).filter(shown),m=tac=='prc'?PRC.mul:ULT[sel.sub].mul*(sel.sub=='cbw'?4:1);return [e,e.name,hp(e),h.length>1?'預計打掉：'+many(h,m):cut(e,m)]})}
 return []}
{const old=drawAct;drawAct=function(){old();if(S?.phase=='player'&&sel&&!sel.side&&!busy&&!aim&&!artAim&&(spell||art||tac)){const l=aimList();if(l.length){const h=`<div class="tcards">${l.map(([c,n,i,d])=>`<button class="tcard" data-a="tg" data-k="${c.x},${c.y}"><b>${n}</b><i>${i}</i><small>${d}</small></button>`).join('')}</div>`,b=$('act').querySelector('.cmd2');b?b.insertAdjacentHTML('beforebegin',h):$('act').insertAdjacentHTML('beforeend',h)}}kbMark()}}
$('act').addEventListener('click',e=>{const b=e.target.closest('[data-a=tg]');if(!b||busy)return;const[x,y]=b.dataset.k.split(',').map(Number);focusOn(x,y);tap(x,y)});
const kbKey=c=>/^(Digit|Numpad)\d$/.test(c)?c.slice(-1):/^Key[A-Z]$/.test(c)?c[3]:c=='Space'?'空白':'';
const kbGone=id=>!$(id)||$(id).hidden||!$(id).getClientRects().length;
/* Tab：輪流瞄準打得到的目標 */
function kbAims(){const o=eye;eye=1;try{return kbAims0()}finally{eye=o}}
function kbAims0(){if(!sel||sel.side||mode=='idle'||busy)return [];if(art)return artAims();if(spell)return live().filter(u=>shown(u)&&spOk(sel,u,spell));if(tac)return live(1).filter(e=>shown(e)&&(tac=='chg'?chgRun(sel,e):tac=='prc'?prcHits(sel,e).length:tac=='far'?can(sel,e)&&farOk(e):0));return sel.at1||menu=='tac'||menu=='item'?[]:live(1).filter(e=>shown(e)&&can(sel,e))}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=kbKey(e.code);
 if(!kbGone('loot')){if(k=='空白'||e.key=='Enter'){e.preventDefault();if(!e.repeat)$('ltgo').click()}return}
 /* 對話：空白鍵繼續；有好幾個選項時按數字 */
 if(!kbGone('talk')){const l=[...$('btns').querySelectorAll('button')].filter(b=>!b.disabled),b=k=='空白'?(l.length==1||l[0]?.textContent=='繼續')&&l[0]:l[+k-1];if(b){e.preventDefault();if(!e.repeat)b.click()}else if(k=='空白')e.preventDefault();return}
 if(!kbGone('intro')){if(k=='空白'){e.preventDefault();if(!e.repeat)$('intro').click()}return}
 if(document.body.dataset.scene!='battle'||!S||!kbGone('guide')||!kbGone('menu')||!kbGone('intro'))return;
 if(!kbGone('brf')){if(k=='E'||k=='空白'){e.preventDefault();$('brx').click()}return}
 if(!kbGone('inf')){if(k=='5'||k=='E'){e.preventDefault();$('infx').click()}return}
 if(e.code=='Tab'){const l=kbAims();if(!l.length)return;e.preventDefault();const i=l.findIndex(u=>aim&&u.x==aim.x&&u.y==aim.y),u=l[(i+(e.shiftKey?-1:1)+l.length)%l.length];if(i<0||l.length>1){focusOn(u.x,u.y);tap(u.x,u.y);curJump()}return}
 if(e.key.startsWith('Arrow')||e.key=='Enter'||e.key=='Escape'){if(e.target==$('board'))return;if(e.key=='Enter'&&e.target.closest?.('button,summary,a'))return;return $('board').onkeydown(e)}
 if(!k)return;const b=[...$('act').querySelectorAll('[data-kb]'),$('end')].find(b=>b.dataset.kb==k);if(!b&&k!='空白')return;e.preventDefault();if(b&&!b.disabled&&!e.repeat){document.activeElement?.blur?.();b.click();if(k=='Q')curJump()}});
/* 按過按鈕以後，空白鍵不要再觸發同一顆 */
addEventListener('keyup',e=>{if(e.code=='Space'&&document.body.dataset.scene=='battle'&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))e.preventDefault()});
