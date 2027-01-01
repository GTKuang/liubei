'use strict';
/* ===== 戰場游標 =====
 滑鼠移到哪一格，框就跟到哪一格；按方向鍵從同一格繼續走，Enter 等於點一下。兩邊共用 core.js 的 cur
 顏色：金＝空地、藍＝我軍、紅＝敵軍。觸控不顯示。放在自己的圖層，移動時不用重畫戰場 */
const CURC=['#ffd84a','#4db8ff','#ff5040'];
let curXY='';
function curDraw(){const b=$('board');let g=$('cu');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='cu';b.insertBefore(g,$('us'))}
 if(!cur||!S){g.style.display='none';return}
 if(!g.firstChild)g.innerHTML='<rect x="2" y="2" width="44" height="44" rx="5" class="cb"/><rect x="2" y="2" width="44" height="44" rx="5" class="cf"/>';
 const u=unitAt(cur.x,cur.y),c=CURC[u&&shown(u)?u.side?2:1:0],was=g.style.display=='none';if(was)g.style.transition='none';
 g.style.transform=`translate(${cur.x*C}px,${cur.y*C}px)`;g.style.setProperty('--cc',c);g.style.display='';if(was){g.getBoundingClientRect();g.style.transition=''}}
function curTo(x,y){if(cur&&cur.x==x&&cur.y==y)return;cur={x,y};curDraw()}
{const old=setBoard;setBoard=function(){cur=null;curXY='';const r=old();curDraw();return r}}
{const old=drawHL;drawHL=function(){old();curDraw()}}
const curCell=e=>{const r=$('board').getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*W),y=Math.floor((e.clientY-r.top)/r.height*H);return x>=0&&y>=0&&x<W&&y<H?[x,y]:null};
/* 用鍵盤捲動畫面時，瀏覽器會補送「滑鼠沒動」的事件，要略過，框才不會被搶回去 */
$('board').addEventListener('pointermove',e=>{if(e.pointerType=='touch'||!S)return;const k=e.clientX+','+e.clientY;if(k==curXY)return;curXY=k;const c=curCell(e);if(c)curTo(...c)});
let curT=false;$('board').addEventListener('pointerdown',e=>{curT=e.pointerType=='touch'});
$('board').onclick=e=>{const c=curCell(e);if(!c)return;if(curT)cur=null;else curTo(...c);tap(...c)};
/* 游標快走出畫面時才捲動 */
function curSee(){const p=$('pan'),b=$('board'),w=b.clientWidth/W,h=b.getBoundingClientRect().height/H,o={behavior:'smooth'},mx=Math.min(1.5*w,p.clientWidth/3),my=Math.min(1.5*h,p.clientHeight/3),x=cur.x*w,y=cur.y*h;
 if(x-mx<p.scrollLeft)o.left=x-mx;else if(x+w+mx>p.scrollLeft+p.clientWidth)o.left=x+w+mx-p.clientWidth;
 if(y-my<p.scrollTop)o.top=y-my;else if(y+h+my>p.scrollTop+p.clientHeight)o.top=y+h+my-p.clientHeight;
 if('left'in o||'top'in o)p.scrollTo(o);
 const t=b.getBoundingClientRect().top+y;if(t<70||t+h>innerHeight-10)scrollBy({top:t<70?t-90:t+h-innerHeight+30,behavior:'smooth'})}
$('board').onkeydown=e=>{const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
 if(d){e.preventDefault();if(document.activeElement!=$('board'))document.activeElement?.blur?.();const u=cur||aim||sel||hero();if(!u)return;curTo(clip(u.x+d[0],0,W-1),clip(u.y+d[1],0,H-1));curSee()}
 if(e.key=='Enter'&&cur){e.preventDefault();if(!e.repeat)tap(cur.x,cur.y)}if(e.key=='Escape')back()};
/* 用按鍵換人（Q）或換目標（Tab）時，框跟過去 */
const curJump=()=>{const u=aim||sel;if(u&&u.x!=null)curTo(u.x,u.y)};
