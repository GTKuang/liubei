'use strict';
/* ===== 代打：電腦替我軍出手，隨時可以收回來 =====
 ・用的就是敵軍那一套判斷（team(0)），不會躲落雷、點糧草這些關卡機制，也不吃藥和物品
 ・S.auto 記住這一場用過代打：獎勵、經驗照拿，不列入天下榜和個人最佳紀錄（正式版的 stats.js 會看）
 ・autoOn 代打開著；autoRun 迴圈還在跑（按了停止，要等手上這一隊打完） */
const AUT={sp:6,low:.25,lead:.35};
let autoOn=false,autoRun=false,autoSp=1;
aHalt=()=>autoRun&&!autoOn;
const autoBack=()=>{if(speed==AUT.sp)speed=autoSp}, autoStop=()=>{if(!autoOn)return;autoOn=false;window.Snd?.fx('tick');autoPaint()};
const autoLow=()=>live(0).filter(u=>!u.sheep&&men(u)<(u==hero()?AUT.lead:AUT.low)&&!S.aw?.[u.id]), autoSeen=l=>{S.aw??={};for(const u of l)S.aw[u.id]=1};
function autoPaint(){const b=$('auto');if(!b)return;b.textContent=autoOn?'停止代打':autoRun?'收手中…':'代打';b.classList.toggle('on',autoOn);b.disabled=!S||!!S.dl||S.phase=='over'||S.phase=='deploy'||S.phase=='story'||!autoRun&&(busy||S.phase!='player')||autoRun&&!autoOn;
 if(autoRun&&S&&S.phase!='over'&&!S.dl)$('act').innerHTML=autoOn?'<p>電腦代打中。點一下戰場，就換你打。</p><div class="cmd2"><button data-a="astop" class="main">停止代打</button></div>':'<p>等這一隊打完，就換你打。</p>'}
async function autoGo(){if(autoRun||busy||!S||S.phase!='player'||S.dl)return;for(let i=0;i<8&&mode!='idle';i++)back();const me=S,den=ST().kind=='den'||S.stage=='arena';
 if(!S.auto&&(!den||!P?.autoTip)){busy=true;const i=await talk(who('jy'),'讓電腦代打？',`電腦會接手還沒行動的部隊，之後每回合自動打，你隨時可以收回來。\n獎勵和經驗照拿，但是這一場不會登上天下榜。\n\n電腦只會正面打，看不懂關卡的機關，也不會用藥和物品。${den?'':'大戰交給它，多半要吃虧。'}`,['自己打','交給電腦']);busy=false;if(S!==me)return;if(!i)return draw();if(P)P.autoTip=1}
 S.auto=1;for(const u of live(0))if(u.at1&&!u.acted)u.acted=true;autoSeen(autoLow());unCur=unPrev=null;autoSp=speed;speed=AUT.sp;autoOn=autoRun=true;say('交給電腦代打');
 try{while(autoOn&&S===me&&S.phase=='player'){const l=autoLow();if(l.length){autoSeen(l);busy=true;autoPaint();focusOn(l[0].x,l[0].y);const i=await talk(who(l[0].id=='jy'?'lb':'jy'),'情況危急',`${l.map(u=>u.name).join('、')}快撐不住了！要換你來指揮嗎？`,['換我打','繼續代打']);busy=false;if(!i){autoOn=false;break}}
   rSave();busy=true;sel=reach=aim=null;draw();await team(0);if(S!==me||S.phase!='player')return;
   if(!autoOn&&live(0).some(u=>!u.acted))break;busy=false;await endTurn()}}
 finally{autoOn=autoRun=false;autoBack();if(S===me&&S.phase=='player'){sel=reach=aim=from=menu=null;mode='idle';busy=false;look=hero().id;keep();say('換你指揮');draw()}else autoPaint()}}
{const b=document.createElement('button');b.id='auto';b.className='quiet inb';b.textContent='代打';b.onclick=()=>autoOn?autoStop():autoGo();$('end').after(b)}
$('act').addEventListener('click',e=>{if(e.target.closest('button')?.dataset.a=='astop'){e.stopPropagation();autoStop()}},true);
{const old=tap;tap=async function(...a){if(autoRun)return autoStop();return old(...a)}}
{const old=drawAct;drawAct=function(){old();autoPaint()}}
/* 代打時跳出劇情，就趁機問要不要接手 */
{const old=talk;talk=function(u,n,t,b,...z){if(!autoOn||(b?.length||1)>1||!S||S.phase=='over'||scene!='battle')return old(u,n,t,b,...z);return old(u,n,t,['繼續代打','換我打'],...z).then(i=>{if(i)autoStop();return 0})}}
{const old=over;over=async function(...a){if(autoRun){autoOn=false;autoBack()}return old(...a)}}
/* 個人最佳紀錄只留自己打的 */
{const old=recEnd;recEnd=function(id){if(!S?.auto||!P)return old(id);const b=JSON.parse(JSON.stringify(recOf(P).best||{})),r=old(id);recOf(P).best=b;if(r)r.nw=[];return r}}
