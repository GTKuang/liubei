'use strict';
/* ===== 遊戲指南：兵種樹狀圖 =====
 基本兵種 → 一轉（15 級）→ 二轉（還在想）。二轉定案後填 TREE2[一轉]=[['名字','特色'],…]，圖會自己長出來。要在 guide.js 之前載入 */
const TREE2={};
const TREE=[['inf',['hvy','pike']],['cav',['lcv','icv']],['arc',['cbw','lbw']],['sch',['ce','sup']],['ren',['kin']],['car',['ram','treb']]];
{const pic=c=>{const b=baseOf(c),cls=SUB[c]?b:c,m={inf:'sz',cav:'hc',arc:'sx',sch:'jy',ce:'jy',sup:'jy',ren:'lb',car:'baoxin'}[cls];return `<svg class="jtp" viewBox="-6 -10 60 60" aria-hidden="true">${sprite({...PEOPLE[m],id:m,cls,sub:SUB[c]?c:undefined,lv:SUB[c]?15:1,eq:{},side:0})}</svg>`};
 const nm=c=>SUB[c]?SUB[c].n[1]:KIND2[c].n[0], adv={inf:'剋弓兵，怕騎兵',cav:'剋步兵，怕弓兵',arc:'剋騎兵，怕步兵'};
 const node=(c,t)=>`<details class="jt"><summary>${pic(c)}<b>${nm(c)}</b></summary><p>${SUB[c]?`<span class="good">${SUB[c].good}</span><br><span class="bad">${SUB[c].bad}</span><br>`:''}${(SUB[c]||KIND2[c]).s}。${ULT[c]?`<br><b>30 級絕技「${ULT[c].n}」</b>：${ULT[c].d}`:''}</p></details>`;
 const two=c=>TREE2[c]?.length?TREE2[c].map(([n,d])=>`<details class="jt"><summary><b>${n}</b></summary><p>${d}</p></details>`).join(''):'<div class="jt q"><b>？</b><small>敬請期待</small></div>';
 $('jtree').innerHTML=`<div class="jth"><b>基本兵種</b><b>一轉　${PROMO} 級</b><b>二轉</b></div>`+TREE.map(([c,l])=>`<div class="jtr"><div class="jt0">${node(c)}${adv[c]?`<small>${adv[c]}</small>`:c=='ren'?'<small>劉備專屬</small>':''}</div><div class="jt1">${l.map(k=>`<div class="jtb"><div>${node(k)}</div><div class="jt2">${two(k)}</div></div>`).join('')}</div></div>`).join('')}
