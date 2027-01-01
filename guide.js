'use strict';
/* ===== 遊戲指南：分類、標籤、搜尋 ===== */
{const G=[...document.querySelectorAll('.gde')], CAT=['全部','入門','兵種','戰術','地形','裝備','養成'];let cat='全部',q='';
$('spl').innerHTML=[['攻擊計策',b=>b.c&&!b.heal],['擾敵計策',b=>SPST[b.el]||b.el=='mpd'],['治療',b=>b.heal&&!b.buff],['增益',b=>b.buff],['滅火（每個武將都能學）',b=>b.any],['天變（只有策士，打過關卡才學得到）',b=>b.wx]].map(([n,f])=>`<tr><th colspan="2">${n}</th></tr>`+Object.entries(SP).filter(([,b])=>b.w!='ge'&&f(b)).map(([k,b])=>`<tr><td><b>${b.n}</b><br><small>Lv ${b.lv}，${b.w=='ce'?'智力':'精神力'} ${b.ab}</small></td><td>${spTxt(k)}</td></tr>`).join('')).join('');
const txt=new Map(G.map(d=>[d,d.textContent.toLowerCase()]));
function paint(open){const w=q.toLowerCase().split(/\s+/).filter(Boolean);let n=0;for(const d of G){const ok=(!d.dataset.st||P?.done?.[d.dataset.st]||P?.met?.[d.dataset.st])&&(cat=='全部'||d.dataset.c==cat)&&w.every(x=>txt.get(d).includes(x));d.hidden=!ok;if(ok)n++}
 $('gucat').innerHTML=CAT.map(c=>`<button data-gc="${c}" aria-pressed="${c==cat}">${c}</button>`).join('');
 // 標題或標籤符合的排前面，搜尋結果少時直接展開
 const hit=d=>w.length&&w.every(x=>(d.querySelector('summary').textContent+d.querySelector('.gtags').textContent).toLowerCase().includes(x))?0:1;for(const d of[...G].sort((a,b)=>hit(a)-hit(b)||G.indexOf(a)-G.indexOf(b)))d.parentNode.append(d);
 if(open)for(const d of G)d.open=!d.hidden&&n<=2;$('gun').textContent=q?n?`「${q}」找到 ${n} 篇`:`找不到「${q}」，換個字試試，或看看上面的分類。`:''}
globalThis.openGuide=()=>{$('guide').hidden=false;$('menu').hidden=true;paint();$('gux').focus({preventScroll:true})};
const close=()=>{$('guide').hidden=true};
$('gub').onclick=$('tgu').onclick=openGuide;$('gux').onclick=close;
$('guq').oninput=e=>{q=e.target.value.trim();if(q)cat='全部';paint(1)};
$('guide').addEventListener('click',e=>{const c=e.target.closest('[data-gc]'),t=e.target.closest('[data-gt]');if(c){cat=c.dataset.gc;q=$('guq').value='';paint(1);$('gucat').querySelector('[aria-pressed=true]').focus({preventScroll:true})}if(t){cat='全部';q=$('guq').value=t.dataset.gt;paint(1);$('guide').scrollTo(0,0)}});
/* 右上選單：不常用的按鈕收在這裡 */
const menu=(v=$('menu').hidden)=>{$('menu').hidden=!v;$('menub').setAttribute('aria-expanded',v)};
$('menub').onclick=e=>{e.stopPropagation();menu()};document.addEventListener('click',e=>{if(!$('menu').hidden&&!e.target.closest('#menub'))menu(false)});
addEventListener('keydown',e=>{if(e.key!='Escape')return;if(!$('guide').hidden){e.stopPropagation();close()}else if(!$('menu').hidden){e.stopPropagation();menu(false);$('menub').focus()}},true);
paint()}
