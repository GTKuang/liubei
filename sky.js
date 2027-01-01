'use strict';
/* ===== 天變：喚風、祈雨 =====
 ・S.wind 風向；S.wk 喚來的風撐到第幾回合（這段時間不會自己變）；S.rain 雨下到第幾回合
 ・S.wxn 這一場各用過幾次（[我軍,敵軍]）
 ・下雨：火全熄、點不著（flam、damp、spOk、tacNo 都會看 raining()），弓兵攻擊少四分之一，騎兵少走 1 格，落雷加三成，水計到處能放 */
const SKY={wind:2,rain:3,use:2,arc:.75,bolt:1.3};
const wxUsed=(u,k)=>S.wxn?.[u.side]?.[k]||0, wxLeft=(u,k)=>SKY.use-wxUsed(u,k);
const wxNo=(u,k)=>wxLeft(u,k)<=0?`這場用過 ${SKY.use} 次了`:SP[k].wx=='rain'&&raining()?'已經在下雨了':'';
{const old=spTxt;spTxt=k=>{const s=SP[k];return !s.wx?old(k):s.wx=='wind'?`選一個風向，馬上吹起強風，維持 ${SKY.wind} 回合。火會順著風燒過去，MP ${s.mp}。每場 ${SKY.use} 次`:`下雨 ${SKY.rain} 回合：火全部熄滅，火計火箭不能用，弓兵攻擊少四分之一，騎兵移動少 1 格，落雷加三成，水計到處能放。敵我都一樣，MP ${s.mp}。每場 ${SKY.use} 次`}}
{const old=dmgOf;dmgOf=(a,d,...x)=>{const n=old(a,d,...x);return a.cls=='arc'&&raining()?Math.max(RULE.min,Math.floor(n*SKY.arc)):n}}
/* ----- 效果 ----- */
function windSet(d,who){S.wind={d,s:2};S.wk=S.turn+SKY.wind;say(`${who}喚來強風，${windTxt()}`);if(speed>=50)return;window.Snd?.fx('ult');const w=W*C,h=H*C,v=DIR[d],z=v[0]?90:0;
 fxG(Array.from({length:16},(_,i)=>{const x=(i*.618%1)*w,y=(i*.383%1)*h;return v[0]?`<path d="M${x-90} ${y}q45-14 90 0t90 0" fill="none" stroke="#e8fff6" stroke-width="5" stroke-linecap="round"/>`:`<path d="M${x} ${y-90}q-14 45 0 90t0 90" fill="none" stroke="#e8fff6" stroke-width="5" stroke-linecap="round"/>`}).join(''),1100,[{opacity:0,transform:`translate(${-v[0]*220}px,${-v[1]*220}px)`},{opacity:.95,offset:.3},{opacity:.95,offset:.65},{opacity:0,transform:`translate(${v[0]*260}px,${v[1]*260}px)`}])}
function rainSet(n,who){const f=S.fire.length;S.rain=n;S.fire=[];for(const u of live())u.brn=0;say(`${who}，大雨落下${f?`，${f} 格火全部熄滅`:''}`);if(speed>=50)return;window.Snd?.fx('ult');wxPaint();drawOb();drawUnits()}
/* ----- 我軍施放 ----- */
async function wxAsk(u,k){const w=SP[k].wx,me=S;busy=true;let d=0;
 if(w=='wind'){d=await talk(u,'喚風',`要讓風往哪裡吹？（現在${windTxt()}）\n維持 ${SKY.wind} 回合。火會順著風燒過去。`,[...WDIR.map(x=>`${x[2]} ${x[1]}`),'不放了']);if(d>=4)d=-1}
 else if(!await talk(u,'祈雨',`下雨 ${SKY.rain} 回合，敵我都一樣：\n火全部熄滅，火計、火箭不能用。\n弓兵攻擊少四分之一，騎兵移動少 1 格。\n水計不用站在水邊。`,['不放了','求雨']))d=-1;
 if(S!==me)return;if(d<0){busy=false;return draw()}
 unSeed(u,k);sel=reach=aim=spell=null;menu=null;mode='idle';draw();$('act').innerHTML='<p>施法中…</p>';await wxGo(u,k,d);await after(u,'at1')}
async function wxGo(u,k,d){u.mp-=mpc(u,k);S.wxn??=[{},{}];S.wxn[u.side][k]=wxUsed(u,k)+1;await cutin(u,SP[k].n);if(SP[k].wx=='wind')windSet(d,u.name);else rainSet(S.turn+SKY.rain-1,`${u.name}求雨`);if(speed<50)drawAct();await sleep(900);gain(u,{lv:u.lv},false)}
/* ----- 敵軍會用的人（wxs）：場上有火才喚風，挑最多我軍會被燒到的方向；自己人快被燒到就求雨 ----- */
const wxHurt=d=>{const v=DIR[d],o=[0,0];for(const f of S.fire)for(const u of live()){const a=(u.x-f.x)*v[0]+(u.y-f.y)*v[1],b=Math.abs((u.x-f.x)*v[1])+Math.abs((u.y-f.y)*v[0]);if(a>0&&a<=5&&b<=1)o[u.side]+=1/a}return o[0]-o[1]*.8};
async function wxFoe(u){const ok=k=>u.wxs.includes(k)&&!u.conf&&!u.mix&&!u.seal&&!madAt(u)&&u.mp>=mpc(u,k)&&!wxNo(u,k);if(!S.fire.length)return false;
 if(ok('wnd1')&&!(S.wk>=S.turn+1)){const l=DIR.map((_,d)=>wxHurt(d)),d=l.indexOf(Math.max(...l));if(l[d]>=.5&&(d!=S.wind.d||S.wind.s<2)){look=u.id;if(speed<50)focusOn(u.x,u.y);await wxGo(u,'wnd1',d);return true}}
 if(ok('rai1')&&Math.min(...DIR.map((_,d)=>wxHurt(d)))<=-2){look=u.id;if(speed<50)focusOn(u.x,u.y);await wxGo(u,'rai1',0);return true}return false}
{const old=team;team=async function(side){if(side==1&&S.phase!='over')for(const u of live(1))if(u.wxs&&!u.acted&&await wxFoe(u))u.acted=true;return old(side)}}
/* ----- 雨停 ----- */
{const old=turnEv;turnEv=async function(){if(S.rain&&S.rain<S.turn){S.rain=0;say('雨停了');wxPaint()}return old()}}
/* ----- 畫面：雨絲疊在地圖上，重畫別的東西不會打斷 ----- */
function wxPaint(){const b=$('board');if(!b||speed>=50)return;const on=!!S&&scene!='map'&&raining();b.classList.toggle('dry',!!S&&!!ST()?.dry&&!raining());let g=$('rn');if(!on){g?.remove();return}if(g)return;g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='rn';
 g.innerHTML=`<defs><pattern id="rnp" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M14 2l-7 21M38 24l-7 21" stroke="#dcecff" stroke-width="1.800" stroke-linecap="round" opacity=".6"/></pattern></defs><path d="M0 0h${W*C}v${H*C}H0z" fill="#123a66" opacity=".2"/><path class="rnd" d="M-48-144h${W*C+96}v${H*C+288}h-${W*C+96}z" fill="url(#rnp)"/>`;$('fx')?.before(g)}
{const old=drawAct;drawAct=function(){old();wxPaint();const w=$('wind');if(raining())w.textContent=S.rain>90?'☂ 大雨':`☂ 下雨，剩 ${S.rain-S.turn+1} 回合`;else if(S.wk>S.turn)w.textContent+='（喚風）'}}
/* ----- 過關後學會：第一個人免費 ----- */
STAGES.zz.post=[...STAGES.zz.post,['jy','主公，張角身上掉出半卷書，寫著《太平要術》。大半燒壞了，只剩「喚風」這一頁還看得清楚。']];
async function wxTeach(k){const s=SP[k];if(P.wxf?.[k])return;const l=P.party.filter(u=>usable(jobKey(u),k)&&!u.sp.includes(k)),c=l.filter(u=>u.lv>=s.lv&&u.ab[3]>=s.ab).sort((a,b)=>b.ab[3]-a.ab[3]).slice(0,4),w='之後在商店的「法術」也能學。第一個人免費。';
 if(!c.length){await talk(null,`得到天書：${s.n}`,`${spTxt(k)}。\n\n要 ${s.lv} 級、智力 ${s.ab} 的策士才看得懂，現在還沒有人能學。${w}`);return}
 const i=await talk(who('jy'),`得到天書：${s.n}`,`${spTxt(k)}。\n\n要讓誰學？只有策士看得懂。${w}`,[...c.map(u=>`${u.name}（智力 ${Math.round(u.ab[3])}）`),'以後再說']);if(i<c.length){wxLearn(c[i],k);await talk(c[i],c[i].name,`原來如此……我學會「${s.n}」了！`)}}
{const old=endStage;endStage=async function(win,why){const k=win&&S&&!inArena()&&{zz:'wnd1',qyu:'rai1'}[S.stage];await old(win,why);if(k&&wxOpen(SP[k])){await wxTeach(k);save();if(scene=='map')drawHub()}}}
