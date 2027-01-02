'use strict';
/* ===== 更新說明：每次有變動，就在最上面加一筆（版本、日期、時間、改了什麼）=====
 標題畫面右下角和選單的版本編號，都是讀最上面那一筆。c2:1 的項目，只開第一章的版本不會顯示 */
const LOG=[
 {v:'3.5',d:'2027/1/2',t:'22:34',l:['存讀檔會寫出登入的帳號、雲端上是哪一份進度、這台是哪一份，兩邊一不一樣一看就知道','可以自己決定「把這台的傳上去」或「把雲端的拿下來」，被換掉的那份會留著']},
 {v:'3.4',d:'2027/1/2',t:'22:12',l:['雲端存檔修正：手機存完換電腦，不用重新整理就會拿到新的進度。切回遊戲頁面、打開存讀檔、按「繼續遊戲」時都會先問雲端','自己按存檔會馬上上傳，切到別的 App 時也會趕快傳完。存讀檔多了「立即同步」']},
 {v:'3.3',d:'2027/1/2',t:'22:07',l:['選衝鋒時，每個會撞到的敵人頭上直接標出預計打掉多少兵，打得倒的會寫「打倒」','下面的清單改成一個方向一張卡，寫出每個人會被打掉多少。貫射、踏陣、箭雨也補上數字']},
 {v:'3.2',d:'2027/1/2',t:'21:43',l:['1A 大興山改簡單：敵軍兵力減少，三夥人一夥一夥來，打倒前一個頭目下一夥才會動（修羅除外）','程遠志被打到才開始叫人，普通難度要再過 2 回合才叫，最多 2 次。回合上限放寬到 22 回合']},
 {v:'3.1',d:'2027/1/2',t:'21:35',l:['火計和火箭只能對草地、樹林、村莊、據點和木造的東西用。黃土、荒地、丘陵、城內，還有燒過或潑濕的地方都不行，敵軍也一樣','這些地方可以改用別的：丘陵和山邊用山崩，水邊用水計，毒霧哪裡都能用']},
 {v:'3.0',d:'2027/1/2',t:'21:25',l:['每一關都標上難度，一到五顆星，主線、支線、狩獵、山賊都有。星星越多越難，以普通難度來比']},
 {v:'2.9',d:'2027/1/2',t:'21:18',l:['敵軍騎兵更愛衝鋒：一上場就有 MP，回得也比較快，難度越高越兇（1A 大興山和 1D 酸棗會盟不變）','別讓隊伍排成一直線。點一下敵軍騎兵，可以看到他衝得到哪裡']},
 {v:'2.8',d:'2027/1/2',t:'21:06',l:['火燒山寨的開場說明改清楚：步兵中箭只受一半的傷','修正：手機上對話視窗的人物頭像，右下角被蓋掉一塊']},
 {v:'2.7',d:'2027/1/2',t:'15:37',l:['修正：黑山古墓交給電腦代打，會自己去開寶箱，拿到寶物後往左邊出口跑，不再站著不動']},
 {v:'2.6',d:'2027/1/2',t:'13:01',l:['把遊戲網址貼到 Threads、LINE 或臉書時，會出現預覽圖和簡介']},
 {v:'2.5',d:'2027/1/2',t:'10:17',l:[
  {c2:1,s:'測試版的演武場可以直接選「教學」來打'},
  '騎兵衝鋒的動畫重做：一直線衝到底，中間不會停，衝完以後所有人的傷害一次跳出來']},
 {v:'2.3',d:'2027/1/2',t:'09:33',l:[
  '新增教學：給第一次玩戰棋的人，簡雍一步一步帶著打，學移動、攻擊、治療、衝鋒、步兵護衛和火計，最後自己打一場',
  '開新遊戲時會問要不要玩，隨時可以跳過；標題畫面的「教學」也能再玩']},
 {v:'2.2',d:'2027/1/2',t:'08:50',l:[
  '修正：戰利品太多時，勝利畫面超出手機螢幕，按不到「回地圖」。現在文字可以往下捲，按鈕固定在最下面',
  '一打贏就先存檔，看戰利品時不小心關掉頁面也不會白打']},
 {v:'2.1',d:'2027/1/2',t:'05:16',l:[
  '山洞裡看不穿岩壁：轉角後面要走過去才看得到，沒走過的地方是全黑的',
  {c2:1,s:'黑熊洞重做：三條互不相通的岔路，像迷宮，只有一條的盡頭有夜明珠。每次進去路都不一樣，可以帶 8 個人分頭找'}]},
 {v:'2.0',d:'2027/1/2',t:'05:05',l:[
  '草原追馬重做：場地變成很大的正方形，馬王沒有固定路線，會閃人，跑到場邊就失敗。野馬變多，可以帶 8 個人',
  '夜守羊圈變難：三波狼從四面一起來，每邊 1、3、5 隻，每波多一隻狼王。可以帶 8 個人',
  '選單加上「更新說明」']},
 {v:'1.9',d:'2027/1/2',t:'04:12',l:[
  '新法術「喚風」：打贏 1C 以後，策士能學，可以自己選風向',
  {c2:1,s:'新關卡 2之13「大旱求雨」，過關後策士能學「祈雨」'},
  '酸棗會盟不能再拿來練裝備']},
 {v:'1.7',d:'2027/1/2',t:'00:30',l:['酸棗會盟的小兵打不完，倒幾隊就補幾隊，只能搶帥旗']},
 {v:'1.6',d:'2027/1/2',t:'00:00',l:[
  '新增「代打」：電腦幫你打，隨時可以收回來。用過的那一場不上天下榜',
  '還沒選天賦、要補兵的時候，左上角會有紅點',
  '步兵護衛以後，由擋刀的步兵反擊；他倒了就沒有反擊']},
 {v:'1.5',d:'2027/1/1',t:'23:30',l:[
  '新的山賊玩法「火燒山寨」：點著糧草，炸開木牆',
  '剿匪賞金提高',
  '排陣的時候可以直接撤退，選單可以回標題畫面']},
 {v:'1.4',d:'2027/1/1',t:'22:06',l:[
  '兩個新支線：山中神射、山林救人，可以招募夏侯博和劉琰',
  '平原救民：賊兵會放火燒村，要帶會滅火的人',
  '騎兵移動之後，也能再用衝鋒',
  '天下榜會直接跳到剛打贏的關卡']}];
const VER={no:LOG[0].v,date:LOG[0].d};
{const K='liubei-log',get=()=>{try{return localStorage.getItem(K)}catch{return VER.no}},t=`版本 ${VER.no}　${VER.date} 更新`;
 const o=document.createElement('div');o.id='ulog';o.className='over';o.style.zIndex=9;o.hidden=true;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','ulh');
 o.innerHTML=`<div style="max-width:720px"><div class="bar2"><h2 id="ulh">更新說明</h2><button id="ulx" class="quiet">關閉</button></div>${LOG.map(e=>{const l=e.l.map(x=>typeof x=='string'?x:x.c2&&window.NO2?'':x.s).filter(Boolean);return `<section class="ule"><h3>版本 ${e.v}<small>${e.d}　${e.t}</small></h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></section>`}).join('')}</div>`;document.body.append(o);
 const b=document.createElement('button');b.id='ulb';b.textContent='更新說明';$('menu').append(b);
 const s=document.createElement('button');s.className='ver';s.textContent=t;s.setAttribute('aria-label',t+'，看更新說明');document.querySelector('#title .by').prepend(s);
 const m=document.createElement('p');m.className='ver';m.innerHTML=`版本 ${VER.no}<br>${VER.date} 更新`;$('menu').append(m);
 const paint=()=>{const n=get()!=VER.no;for(const q of[b,s,$('menub')])q.classList.toggle('newdot',n)};paint();
 const open=()=>{$('menu').hidden=true;$('menub').setAttribute('aria-expanded','false');o.hidden=false;o.scrollTop=0;$('ulx').focus({preventScroll:true});try{localStorage.setItem(K,VER.no)}catch{}paint()},close=()=>{o.hidden=true};
 b.onclick=s.onclick=open;$('ulx').onclick=close;o.addEventListener('click',e=>{if(e.target==o)close()});addEventListener('keydown',e=>{if(e.key=='Escape'&&!o.hidden){e.stopPropagation();close()}},true)}
