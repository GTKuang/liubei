'use strict';
/* ===== 玩過曹操傳的人先看：只寫和曹操傳不一樣、照老習慣會吃虧的地方。改規則時記得一起改 ===== */
/* 步兵卡位示意圖：兩個步兵中間空兩格，紅格是敵軍得停下的地方 */
const zocFig=(()=>{const C=34,F=[[1,1],[4,1]],z=(x,y)=>F.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)==1);let s='';for(let y=0;y<3;y++)for(let x=0;x<6;x++){const f=F.some(([a,b])=>a==x&&b==y);s+=`<rect x="${x*C+1}" y="${y*C+1}" width="${C-2}" height="${C-2}" rx="3" fill="${f?'#2f6fae':z(x,y)?'#a8382c':'#3a3226'}"/>`+(f||z(x,y)?`<text x="${x*C+C/2}" y="${y*C+C/2+6}" text-anchor="middle" font-size="16" fill="#fff">${f?'步':'停'}</text>`:'')}return `<svg class="zf" viewBox="0 0 ${6*C} ${3*C}" role="img" aria-label="兩個步兵中間空兩格，前後左右的紅格會讓敵軍停下">${s}</svg>`})();
const VET=[
['血條就是兵力','受傷的兵（橘色）打完仗會自動歸隊，陣亡的要花錢徵兵。兵越少，攻擊也越弱。'],
['MP 從 0 開始','每一場都從 0 慢慢回，不能一開場就放計策。急著用，就帶酸梅湯或提神茶。'],
['可以先攻擊再移動','移動一次、行動一次，先後不拘。打完再退開，或是先打再換位置都可以。'],
['敵軍會繞過去打後排','電腦很愛繞過前排，去打補師、策士和弓兵，還會好幾個人一起打兵少的。別讓他們站在外面沒人顧。'],
['步兵能卡位','敵軍一走到步兵前後左右的格子，就得停下來，這回合不能再往前走。兩個步兵中間空兩格，敵軍這回合也穿不過去，後排就靠這樣保護。步兵混亂時卡不住人。敵方步兵也會這樣卡你。',zocFig],
['步兵會替人擋刀','站在步兵前後左右的友軍被普通攻擊，步兵會自動替他承受，每回合一次。法術和戰術擋不住。'],
['法術和戰法都要買','升級不會自動學會，到城裡的商店花錢學。每個兵種學的不一樣，換了兵種就用不出來，換回來又能用。'],
['物品要帶在身上','每個人能帶的數量有限，出戰前先分配好，戰場上只能用自己帶的。'],
['裝備會練成三星','穿著打仗就會累積經驗。練到三星再賣，灰色裝備會送仙丹，吃了永久加能力；綠色以上送磨石，可以把一星裝備直接升成二星。'],
['有些東西錯過就沒了','部分支線在主線往前走之後會消失，寶箱沒開、寶物沒拿到也一樣。看到支線先想一下要不要打。']];
$('veb').innerHTML=`<p>不用看完整本說明。只有這 ${VET.length} 件事和曹操傳不一樣，照老習慣打會吃虧。</p><ol class="vel">${VET.map(([a,b,c])=>`<li><b>${a}</b><br>${b}${c||''}</li>`).join('')}</ol><p class="dim">之後想再看，標題畫面有按鈕。完整規則在「遊戲指南」。</p>`;
let vetR=null;
const vetShow=()=>new Promise(r=>{vetR=r;$('vet').hidden=false;$('vet').scrollTop=0;$('vex').focus({preventScroll:true})});
$('vex').onclick=()=>{$('vet').hidden=true;vetR?.();vetR=null};$('tvet').onclick=()=>vetShow();
addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('vet').hidden){e.stopPropagation();$('vex').click()}},true);
/* 新遊戲開場後問一次 */
async function vetAsk(){const i=await talk(who('jy'),'簡雍','以前玩過《三國志曹操傳》嗎？\n有十個地方不一樣，先看一眼比較不會吃虧。',['直接開始','看看哪裡不一樣']);if(i)await vetShow()}
