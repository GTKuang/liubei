'use strict';
/* ===== 得到紫色（名品）以上的寶物：一件一件跳出視窗，說明能力 ===== */
const lootQ=[], lootNote=new Map();
const lootWho=i=>{const u=UNI[i.u],c=u?.cls||KINDS[i.k].c;return u?.only?`${PEOPLE[u.only].name}專用`:c.length>5?'所有兵種都能用':`${c.map(k=>NAMES[k]).join('、')}可以用`};
async function lootShow(note=''){const l=lootQ.splice(0);if(speed>50)return;for(const[n,i]of l.entries())await new Promise(r=>{const u=UNI[i.u]||{},fx=itFx(i);$('ltb').style.setProperty('--r',RAR[i.r].c);
 $('ltb').innerHTML=`<p class="lk">得到${RAR[i.r].n}寶物${l.length>1?`　${n+1} / ${l.length}`:''}</p><div class="li">${itIcon(i)}</div><h2 id="lth">${itN(i)}</h2><p class="dim">${SLOT[KINDS[i.k].s]}　Lv ${i.l}　${lootWho(i)}</p>${u.d?`<p>${u.d}</p>`:''}<ul><li class="ls">${itStats(i).join('　')||'沒有能力加成'}</li>${fx.map(t=>`<li class="lf">${t}</li>`).join('')}</ul>${lootNote.get(i)||note?`<p class="dim">${lootNote.get(i)||note}</p>`:'<p class="dim">放進背包了，回地圖後可以裝備。</p>'}<button id="ltgo" class="main">${n+1<l.length?'下一件':'收下'}</button>`;
 $('loot').hidden=false;$('loot').scrollTop=0;window.Snd?.fx('ult');$('ltgo').focus({preventScroll:true});$('ltgo').onclick=()=>{$('loot').hidden=true;lootNote.delete(i);r()}})}
