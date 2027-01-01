'use strict';
/* ===== 版本編號和更新日期：每次要上傳正式網站時改這裡。標題畫面右下角和選單最下面都會顯示 ===== */
const VER={no:'1.5',date:'2027/1/1'};
{const t=`版本 ${VER.no}　${VER.date} 更新`,a=document.querySelector('#title .by'),s=document.createElement('span');s.className='ver';s.textContent=t;a.prepend(s);
 const m=document.createElement('p');m.className='ver';m.innerHTML=`版本 ${VER.no}<br>${VER.date} 更新`;$('menu').append(m)}
