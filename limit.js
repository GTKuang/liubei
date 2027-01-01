'use strict';
/* ===== 回合快用完的提醒：剩 LMT 回合（含這回合）時有人說一次，最後一回合再提醒一次；上面的回合數變紅 ===== */
const LMT=3;
STAGES.s1.max=18;
const lmtLeft=()=>S&&S.phase!='over'&&S.stage!='arena'&&!S.dl&&ST()?.max?ST().max-S.turn+1:99;
const lmtSay=n=>{const s=ST(),l=n==1;
 if(s.stand)return l?'最後一回合了！撐過去就贏了！':`再撐 ${n} 回合，敵軍就會退兵！大家頂住！`;
 if(s.boar)return l?'太陽要下山了！這回合再打不倒牠，就追丟了！':`太陽快下山了，只剩 ${n} 回合！天一黑就找不到牠了！`;
 if(s.pray)return l?'最後一回合了！再不下雨，什麼都燒光了！':`只剩 ${n} 回合！${S.ev.qr?'快去拿下龔都！':'快讓人上祭壇，別停！'}`;if(s.burn)return l?'這是最後一回合！再不趕走他們，平原就守不住了！':`兵糧快用盡了，只能再撐 ${n} 回合！火滅了就去追人！`;
 if(s.sjk)return l?'天要黑了！這是最後一回合！':`天快黑了，只剩 ${n} 回合！狼群夜裡更兇，得趕快離開！`;
 if(s.conv)return l?'天要黑了！這是最後一回合！':`天快黑了，只剩 ${n} 回合！馬車得趕快走出林子！`;
 if(s.spar)return l?'最後一回合了！劉備得馬上衝到帥旗那裡！':`時間快到了，只剩 ${n} 回合！直接往帥旗衝！`;
 if(s.kind=='hunt')return l?'最後一回合了，再不成就只能回去了！':`乾糧快吃完了，只剩 ${n} 回合！`;
 return l?'軍糧見底了！這是最後一回合，這回合不贏就得退兵！':`兵糧快用盡了，只能再撐 ${n} 回合！${s.gang?'別管小兵了，直取剩下的頭目！':s.boss?`別纏鬥了，直取${PEOPLE[s.boss].name}！`:'動作要快！'}`};
{const old=turnEv;turnEv=async function(){await old();const n=lmtLeft();if(speed>=50||n!=LMT&&n!=1||S.ev['lmt'+n]||hero()?.hp<=0)return;S.ev['lmt'+n]=1;window.Snd?.fx('turn');const m=lmtSay(n);say(ST().stand?`再撐 ${n} 回合`:`只剩 ${n} 回合`);await talk(who(hero()?.id=='jy'?'lb':'jy'),'簡雍',m)}}
{const old=drawAct;drawAct=function(){old();const t=$('turn');if(t)t.classList.toggle('late',lmtLeft()<=LMT&&!ST()?.stand)}}
