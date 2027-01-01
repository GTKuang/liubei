'use strict';
/* ===== 戰場縮放：按鈕、兩指、滑鼠滾輪、鍵盤＋－ ===== */
/* Z：寬螢幕 1 是看得到整張地圖；手機 1 是一格 44 點，zmin 才是整張地圖；Zf：自動填滿寬度（預設）。wide 是有右欄的寬螢幕 */
let Z=1,Zf=true;try{const v=localStorage.getItem('liubei-zoom2');if(v&&v!='fill'){Z=Math.max(.2,+v||1);Zf=false}}catch{}
const wide=()=>innerWidth>=1000;let zbase=880;const zmin=()=>wide()?1:Math.min(1,$('pan').clientWidth/zbase);const zmax=()=>Math.max(1.6,W*118/zbase), zsave=()=>{try{localStorage.setItem('liubei-zoom2',Zf?'fill':Z.toFixed(2))}catch{}};
function fitZoom(){const p=$('pan'),b=$('board');if(!MAP||!p.offsetWidth)return;
 // 寬螢幕：小地圖和縮放鈕搬到右欄，高度讓給戰場
 const home=wide()?document.querySelector('#fight aside'):p.parentNode,r=$('zrow');if(r.parentNode!=home)wide()?home.prepend(r):home.insertBefore(r,$('act'));
 const top=p.getBoundingClientRect().top+scrollY,av=Math.max(340,wide()?innerHeight-top-126:innerHeight*.58),pw=p.clientWidth;
 zbase=wide()?Math.min(pw,Math.max(W*44,av*W/H)):Math.max(pw,W*44);if(Zf)Z=wide()?Math.min(zmax(),Math.max(1,pw/zbase)):1;Z=clip(Z,zmin(),zmax());
 const h=zbase*Z*H/W,cap=wide()||Z>1.01;p.style.maxHeight=cap&&h>av+2?Math.round(av)+'px':'';p.classList.toggle('zoomed',cap&&h>av+2);
 let w=zbase*Z;if(Zf&&wide()&&Z>1.001)w=Math.min(w,p.clientWidth);b.style.width=b.style.minWidth=Math.floor(w)+'px';
 const lo=zmin();$('zout').disabled=Z<=lo+.01;$('zin').disabled=Z>=zmax()-.01;$('znum').textContent=Z<=lo+.01?'全圖':Math.round(Z*100)+'%'}
/* 以畫面上的一點為中心縮放；沒給就用框的中心 */
function zoomTo(z,cx,cy){const p=$('pan'),b=$('board'),r=p.getBoundingClientRect();z=clip(z,zmin(),zmax());if(Math.abs(z-Z)<.004)return;const mx=(cx??r.left+r.width/2)-r.left,my=(cy??r.top+r.height/2)-r.top,q=b.getBoundingClientRect(),fx=(mx+r.left-q.left)/q.width,fy=(my+r.top-q.top)/q.height;Z=z;Zf=false;fitZoom();const w=b.clientWidth,h=w*H/W;p.scrollLeft=fx*w-mx;p.scrollTop=fy*h-my;drawMini();zsave()}
/* 按鈕：對準正在看的那個人 */
function zoomBtn(z){zoomTo(z);const u=S&&get(look);if(u&&Z>zmin()+.01)focusOn(u.x,u.y)}
$('zin').onclick=()=>zoomBtn(Z+.25);$('zout').onclick=()=>zoomBtn(Z-.25);
/* 中間的按鈕：全圖和填滿寬度互換；兩個差不多時，換成放大 */
$('znum').onclick=()=>{if(Z>zmin()+.01)return zoomBtn(zmin());if(!wide()&&zmin()<.95)return zoomBtn(1);const f=$('pan').clientWidth/zbase;if(wide()&&f>1.06){Zf=true;fitZoom();zsave();const u=S&&get(look);if(u)focusOn(u.x,u.y);drawMini()}else zoomBtn(1.6)};
/* 滾輪直接縮放；已經到最遠還往外滾，就讓整頁捲動 */
$('pan').addEventListener('wheel',e=>{if(e.shiftKey)return;const z=clip(Z*Math.exp(-e.deltaY*(e.deltaMode?.05:e.ctrlKey?.004:.0016)),zmin(),zmax());if(Math.abs(z-Z)<.004)return;e.preventDefault();zoomTo(z,e.clientX,e.clientY)},{passive:false});
{let d=0,z=1;const p=$('pan'),gap=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 p.addEventListener('touchstart',e=>{if(e.touches.length==2){d=gap(e.touches);z=Z}},{passive:true});
 p.addEventListener('touchmove',e=>{if(e.touches.length!=2||!d)return;e.preventDefault();const t=e.touches;zoomTo(z*gap(t)/d,(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)},{passive:false});
 p.addEventListener('touchend',e=>{if(e.touches.length<2)d=0})}
$('board').addEventListener('keydown',e=>{if(e.key=='+'||e.key=='=')zoomBtn(Z+.25);else if(e.key=='-')zoomBtn(Z-.25)});
{const old=setBoard;setBoard=function(){old();fitZoom()}}
addEventListener('resize',()=>{if(scene=='battle'){fitZoom();drawMini()}});
