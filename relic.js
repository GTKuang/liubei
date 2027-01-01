'use strict';
/* ===== 有特殊效果的寶物：不綁武將，合用的兵種都能裝 ===== */
const RL={roar:.8,ren:.07,stand:25,wu:2};
Object.assign(EFF,{yellr:v=>`叫陣範圍多 ${v} 格`,roar:()=>`怒吼：被他激怒的敵人，攻擊降兩成`,wu:()=>`再戰：打倒敵人後，馬上可以再行動一次，每 ${RL.wu} 回合一次`,ren:()=>'安撫：每回合開始，2 格內的友軍各有 7% 傷兵歸隊',bai:()=>'護主：主將在他前後左右被攻擊時，替主將擋下，不限次數，也不用是步兵',stand:v=>`磐石：這回合沒有移動，受到的物理傷害減 ${v}%`});
for(const[id,o]of Object.entries({
 /* 武器 */
 zhubei:{n:'逐北刀',k:'劍',r:4,ab:[4,8,4,0,0],e:{wu:1,crit:8},col:'#2f6a4a',c:2,foe:['x4','hc'],d:'刀背上刻著「窮寇可追」。拿到它的步兵，收刀都比別人晚。'},
 zhuihun:{n:'追風槊',k:'槍',r:4,ab:[2,6,6,0,0],e:{wu:1,pen:10},col:'#4a6a8a',c:2,foe:['x4','wx'],d:'一個人倒下的時候，槊尖已經指著下一個。'},
 /* 盔甲 */
 hbaimao:{n:'白毦甲',k:'鎧',r:3,ab:[5,2,2,0,0],e:{bai:1,parry:5},col:'#e8e8e0',c:2,foe:['xb','gongd'],d:'肩上插滿白羽。穿著它的人，走在主將前面一步。'},
 panshi:{n:'磐石戰裙',k:'褲',r:3,ab:[4,0,0,0,2],e:{stand:RL.stand},cls:['inf','arc','car'],col:'#7a746a',c:2,foe:['x1','yjin'],d:'重得走不快。所以乾脆不走了。'},
 /* 寶物 */
 zhangu:{n:'怒吼戰鼓',k:'器',r:4,ab:[8,4,0,0,4],e:{yell:100,yellr:1,roar:1},cls:['inf'],col:'#b83a2a',c:2,foe:['xw','gsh'],d:'一槌下去，隔著一條河都有人跳腳。'},
 rende:{n:'安民旗',k:'器',r:3,ab:[2,0,0,0,6],e:{ren:1},col:'#d8b45a',c:2,foe:['xa','jil'],d:'旗上只有一個「安」字。看到它的傷兵，都想再站起來。'}})){UNI[id]=o;UKEY.push(id);CH1.push(id)}
{const old=dmgOf;dmgOf=(a,d,...x)=>{let n=old(a,d,...x);if(a.mad&&S){const m=get(a.mad);if(m&&fxv(m,'roar'))n*=RL.roar}const s=fxv(d,'stand');if(s&&d.sx!=null&&d.x==d.sx&&d.y==d.sy)n*=1-s/100;return Math.max(1,Math.floor(n))}}
/* 再戰 */
const wuGo=(a,n)=>{if(S&&!a.side&&a.hp>0&&fxv(a,'wu')&&S.phase!='enemy'&&!(S.turn-(a.wu??-9)<RL.wu)&&live(1).length<n&&live(1).length){a.wu=S.turn;a.dbl=1;pop(a,'再戰','#ffcf4a');say(`${a.name}打倒敵人，可以再行動一次`)}};
{const b=battle,c=chgGo;battle=async function(a,...x){const n=live(1).length,r=await b(a,...x);wuGo(a,n);return r};chgGo=async function(a,...x){const n=live(1).length,r=await c(a,...x);wuGo(a,n);return r}}
{const old=finish;finish=async function(u){if(u.dbl&&fxv(u,'wu')&&u.hp>0&&S?.phase=='player'){u.dbl=0;land(u);if(await check())return;u.at1=u.mv1=u.re=0;u.acted=false;u.sx=u.x;u.sy=u.y;reach=aim=from=spell=menu=null;sel=u;look=u.id;mode='sel';reach=paths(u);busy=false;keep();return draw()}return old(u)}}
/* 安撫 */
{const old=rest;rest=function(side){old(side);if(!S)return;const done=new Set();let n=0;for(const l of live(side).filter(u=>fxv(u,'ren')))for(const u of live(side))if(u!=l&&!done.has(u)&&dist(u,l)<=2&&u.inj>0){done.add(u);const k=cureMen(u,u.max*RL.ren);if(k){n+=k;pop(u,'+'+k,'#8df0ae')}}if(n)say(`安民旗下，${n} 名傷兵歸隊`)}}
