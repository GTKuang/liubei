'use strict';
/* ===== 歌姬：只有貂蟬（以後加大橋、小橋）能當，一場只能出一位 =====
 獻舞 九宮格內行動過的隊友全部再行動一次；招募 吸別人的兵補自己；魅惑 控制敵人一回合 */
const GEJ={dance:50,hit:35,mp0:50,lost:14,at:[6,2]};
Object.assign(KIND2,{ge:{n:['歌姬','歌姬','國色'],mv:[5,5,6],hp:.75,atk:-10,def:3,mdef:12,die:.2,i:4,sp:1,s:'用歌舞改變戰局，自己很脆弱。一場只能有一位歌姬出戰'}});
CLS.ge={...CLS.sup,n:'歌姬',sp:['x']};NAMES.ge='歌姬';PLAN.ge=[1,0,1,2,2];MEN.ge=1.5;MENWHY.ge='含樂器';KITN.ge=3;
for(const k in KINDS){const c=KINDS[k].c;if((k=='扇'||c.includes('sup')&&k!='旗')&&!c.includes('ge'))c.push('ge')}
TAL.ge=[[['輕盈','閃躲率加 12%',{parry:12}],['清音','每回合多回復 6 MP',{mpr:6}]],
 [['巧舌','歌技成功率加 12%',{sph:12}],['柔韌','受到的物理傷害減 12%',{phy:12}]],
 [['餘韻','消耗的 MP 減 20%',{mp:20}],['清心','每回合開始解除混亂、中毒、封計、遲緩',{clean:1}]],
 [['激勵','2 格內的友軍，物理傷害加 12%',{aura:12}],['脫身','每場一次，兵力歸零時留下 35% 繼續打',{undy:35}]]];
Object.assign(SP,{rec1:{n:'招募',w:'ge',lv:1,ab:50,mp:30,c:.75,r:0,el:'rec',price:0,col:'#ffb0c8'},chm1:{n:'魅惑',w:'ge',lv:1,ab:50,mp:40,c:0,r:0,el:'chm',hit:GEJ.hit,price:0,col:'#ff7ab8'}});
/* 人物 */
PEOPLE.dchan={id:'dchan',name:'貂蟬',flag:'蟬',cls:'ge',st:[0,0,0,0,0]};POWER.dchan=[56,34,84,88,80];SHU.push('dchan');APT.dchan={sch:'A',arc:'A',inf:'B',cav:'B'};
{const c=['#8a6a50','#5e4634','#2a1a14','#fbe9f0','#f0cf7a','#e87fa8','#b04a78','#c8508a','#8e2f60','#f0cf7a','#7a2450','#fbdcc4','#dfa58a','#1c1218','#4a3444'],m=(o={})=>({hat:'lady',eye:'lady',beard:'lips',wp:'fan',wear:'robe',bg:['#7a4a78','#c88ab0','cloud'],c:mix(c),...o});
 CAST3.dchan=m();FIG.dchan=()=>fig3(m());BUST.dchan=()=>castBust(m());
 for(const[k,o]of Object.entries({arc:{wp:'gong'},inf:{wp:'sword'},cav:{wp:'spear',ride:1},ce:{wp:'feather'},sup:{wp:'scroll'}}))FIG['dchan:'+k]=()=>fig3(m(o))}
/* ----- 能對誰用 ----- */
const kingU=t=>!!(t.boss||t.big||t.id=='lvb'||t.capt||ST()?.gang&&chiefs().includes(t)||ST()?.duo&&['yanl','wchou'].includes(t.id));
const geNo=(t,k)=>SP[k].el=='rec'&&(beast(t)||t.big)||SP[k].el=='chm'&&(beast(t)||kingU(t)||t.conf||live(1).length<2);
/* ----- 招募、魅惑 ----- */
const redo=u=>{els.get(u.id)?.remove();els.delete(u.id)};
const recN=(a,t)=>{let n=Math.floor(spDmg(a,t,'rec1'));if(backNow(t))n=Math.min(n,Math.max(0,t.hp-Math.ceil(t.max*.3)));return Math.min(n,t.hp)};
{const old=cast;cast=async function(a,t,k){const s=SP[k];if(s.el!='rec'&&s.el!='chm')return old(a,t,k);if(speed<50)turnTo(a,t.x);a.mp-=mpc(a,k);await cutin(a,s.n);let kill=false;
 if(!roll(spHit(a,t,k))){pop(t,'失敗','#bfe3ff');say(`${a.name} 對 ${t.name} 用${s.n}，失敗`)}
 else if(s.el=='rec'){const n=Math.max(1,recN(a,t)),g=Math.min(n,a.max-a.hp),m=n-g;t.hp-=n;a.hp+=g;a.inj=Math.min(a.inj,a.max-a.hp);if(m&&!a.side&&P&&speed<50)P.men+=m;pop(t,-n,s.col);if(g)pop(a,'+'+g,s.col);say(`${a.name} 從 ${t.name} 那裡招走 ${n} 兵${m?`，${m} 人編入降兵`:''}`);if(t.hp<=0){say(`${t.name} ${gone(t)}`);kill=true}}
 else{t.ch=1;t.side=a.side;t.mad=t.mix=0;fresh(t);redo(t);pop(t,'魅惑',s.col);say(`${t.name} 被迷住了，這一回合聽我軍指揮`)}
 if(!t.ch)gain(a,t,kill);else addExp(a,12);if(speed<50){drawUnits();drawInfo()}await sleep(500)}}
const unCharm=()=>{for(const u of S?.units||[])if(u.ch){delete u.ch;u.side=1;u.acted=false;redo(u);if(u.hp>0){pop(u,'清醒','#fff');say(`${u.name} 清醒過來，回到敵軍`)}}};
{const old=turnEv;turnEv=async function(){unCharm();return old()}}
{const old=check;check=async function(){if(S&&S.phase!='over'&&S.units.some(u=>u.ch)&&!live(1).length)unCharm();if(S&&S.phase!='over'&&S.phase!='story')await dcCheck();return old()}}
{const old=over;over=async function(...a){unCharm();return old(...a)}}
/* 被迷住的人：損失算敵軍的，也不拿經驗 */
{const old=hurt;hurt=function(t,...a){if(!t.ch)return old(t,...a);t.side=1;const r=old(t,...a);t.side=0;return r}}
{const old=gain;gain=function(u,...a){if(!u.ch)return old(u,...a)}}
{const old=stList;stList=u=>u.ch?[{c:'魅',s:'被魅惑',t:'被魅惑，這一回合聽我軍指揮',g:1,n:1},...old(u)]:old(u)}
{const old=spTxt;spTxt=k=>{const s=SP[k];return s.el=='rec'?`單體，MP ${s.mp}。把敵軍的兵招到自己這邊，陣亡的空缺也補得回來；補滿後多的編入降兵。對野獸和大怪物無效`:s.el=='chm'?`單體，MP ${s.mp}。成功的話，馬上能指揮他一次，到下一回合開始才回到敵軍。對關主、王和野獸無效`:old(k)}}
/* ----- 獻舞 ----- */
let dance=false;
const dnCost=u=>mpCut(u,GEJ.dance), dnEl=u=>live(0).filter(t=>t!=u&&cheb(t,u)<=1&&t.cls!='ge'&&!t.sheep&&!t.conf&&t.dn!=S.turn&&(t.acted||t.at1));
const dnTxt=()=>'九宮格內已經行動過的隊友，全部可以再移動、再行動一次。每人每回合最多一次，對歌姬無效';
async function danceGo(u){const l=dnEl(u);u.mp-=dnCost(u);await cutin(u,'獻舞');for(const t of l){fresh(t);t.dn=S.turn;pop(t,'再行動','#ffb0d8')}say(`${u.name} 獻舞，${l.map(t=>t.name).join('、')}可以再行動一次`);gain(u,{lv:u.lv},false);if(speed<50){drawUnits();drawInfo()}await sleep(600)}
{const old=tacList;tacList=u=>u.cls!='ge'?old(u):[['dance','','獻舞',`MP ${dnCost(u)}`,dnTxt(),u.seal?'戰術被封':u.mp<dnCost(u)?'MP 不夠':dnEl(u).length?'':'身旁沒有行動過的隊友'],...old(u).sort((a,b)=>(SP[b[1]]?.w=='ge')-(SP[a[1]]?.w=='ge'))]}
{const old=drawHL;drawHL=function(){old();if(dance&&sel){const l=dnEl(sel);let s='';for(const[x,y]of inZone(sel.x,sel.y,2)){const h=l.some(t=>t.x==x&&t.y==y);s+=`<rect x="${x*C+1.5}" y="${y*C+1.5}" width="45" height="45" rx="4" fill="#ff7ab8" fill-opacity="${h?.7:.25}" stroke="#ff7ab8" stroke-width="2"/>`}$('hl').innerHTML+=s}}}
{const old=drawAct;drawAct=function(){old();if(!dance||!sel||S.phase!='player')return;const l=dnEl(sel);$('act').innerHTML=`<div class="fc"><span>${sel.name}：<b>獻舞</b><br>消耗 MP ${dnCost(sel)}（現有 ${sel.mp}）。跳完就結束行動</span><span>可以再行動：<b>${l.map(t=>t.name).join('、')}</b></span></div><div class="cmd2">${btn('dgo','確認獻舞',!l.length,'main')}${btn('back','取消',0,'quiet')}</div>`}}
$('act').addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.a;if(busy)return;if(k=='dance'){e.stopPropagation();dance=true;return draw()}if(k=='dgo'&&dance){e.stopPropagation();dance=false;busy=true;const a=sel;sel=reach=menu=null;mode='idle';draw();danceGo(a).then(()=>finish(a))}},true);
{const old=back;back=function(){if(dance&&!busy){dance=false;return draw()}return old()}}
{const old=tap;tap=async function(x,y){if(dance&&!busy){dance=false;return draw()}return old(x,y)}}
{const old=nextU;nextU=function(){dance=false;return old()}}

/* ===== 貂蟬怎麼加入（錯過就沒了）=====
 1 轅門射戟選「先忍下這口氣」 2 下邳之戰第 GEJ.lost 回合前派人到城北小院 3 打贏時她還活著 4 白門樓沉默不語
 S.dc：in 跟著我軍、no 不肯走、gone 來不及 */
{const X=STAGES.xt.pre,a=X.findIndex(l=>!Array.isArray(l));X[a].opts[0][3]={fl:'xt'};X.splice(a,0,['','席間歌舞停了。貂蟬捧著酒，走到劉備面前。'],['dchan','玄德公肯忍這一口氣，徐州就少死幾千人。這杯酒，妾身敬你。']);
 const p=STAGES.x4.post.find(l=>!Array.isArray(l));p.opts[1][3]={fl:'lvbq'};
 STAGES.x4.pre.splice(-1,0,['sunq','城裡逃出來的人說，貂蟬沒跟呂布住在白門樓，一個人住在城北牆邊的小院。'],['lb','城北地勢低。真要放水，那裡最先淹。'])}
{const old=choice;choice=async function(l,i){const f=l.opts[i][3]?.fl;if(f&&P)(P.fl??={})[f]=1;return old(l,i)}}
const dcOn=()=>S?.stage=='x4'&&P&&speed<50&&!S.dc&&!get('dchan');
async function dcCheck(){if(!dcOn())return;const[x,y]=GEJ.at,u=live(0).find(u=>!u.ch&&dist(u,{x,y})<=1);if(!u)return;const w={...PEOPLE.dchan};
 if(!P.fl?.xt&&!TestReal){S.dc='no';await talk(w,'貂蟬','那天在轅門，將軍答應喝酒，說的卻是「城也要拿回來」。\n妾身都聽見了。將軍請回吧。');return}
 S.dc='in';const d=allyMake('dchan',S.lv,x,y,1);[d.x,d.y]=freeNear(x,y,d);d.sx=d.x;d.sy=d.y;d.mp=Math.min(d.mmp,GEJ.mp0);S.units.push(d);say('貂蟬跟著我軍離開小院');draw();focusOn(d.x,d.y);pop(d,'會合','#ffb0d8');
 await talk(w,'貂蟬','轅門那杯酒，將軍還記得。妾身跟你們走。\n我不會打仗，但是能替將士們跳一支舞。');await talk(who('sunq'),'孫乾','她手下沒幾個兵，倒下就再也找不到了。撐到打敗呂布，千萬護住她！')}
{const old=turnEv;turnEv=async function(){await old();if(!dcOn())return;if(S.turn==9){focusOn(...GEJ.at);await talk(null,'城北','水漫進城北的小院。有人爬上屋頂，歌聲斷斷續續地傳出來。')}else if(S.turn==GEJ.lost-2){await talk(null,'城北','小院的水已經淹到屋簷，歌聲快聽不見了。')}else if(S.turn>=GEJ.lost){S.dc='gone';await talk(null,'城北','歌聲停了。')}}}
{const old=drawGoal;drawGoal=function(){let s=old();if(S?.stage=='x4'&&!S.dc&&!get('dchan'))s+=`<g transform="translate(${GEJ.at[0]*C} ${GEJ.at[1]*C})"><path d="M10 24h28v18H10z" fill="#d8b48c" stroke="#4a2418" stroke-width="2"/><path d="M4 26Q14 20 18 9h12q4 11 14 17z" fill="#a8486a" stroke="#4a2418" stroke-width="2"/><path d="M20 30h8v12h-8z" fill="#5a2c1c"/><circle cx="13" cy="31" r="3.500" fill="#e8503c"/><circle cx="35" cy="31" r="3.500" fill="#e8503c"/></g>`;return s}}
async function dcEnd(id,got){if(id!='x4'||mate('dchan'))return;const d=get('dchan'),q=P.fl?.lvbq,w={...PEOPLE.dchan};delete P.fl?.lvbq;
 if(S.dc=='in'&&d?.hp>0&&q){await talk(w,'貂蟬','溫侯走到這一步，是他自己選的。將軍沒有落井下石，妾身看在眼裡。');await talk(who('lb'),'劉備','往後想去哪裡，我讓人送你。');await talk(w,'貂蟬','妾身哪裡也不去。這支舞，以後跳給將軍的兵看。');P.party.push(join('dchan',Math.max(1,avgLv())));got.push('貂蟬（歌姬）加入隊伍');return}
 await talk(null,'貂蟬',S.dc=='in'&&d?.hp>0?'貂蟬站在白門樓下，聽見了那一句「丁原、董卓」。\n她拔下頭上的簪子，放在地上，跟著曹軍的車隊走了。':S.dc=='in'?'亂軍之中，貂蟬不知去向。派出去找的人，都空著手回來。':S.dc=='no'?'貂蟬沒有回頭。曹軍的車隊把她帶去了許都。':'水退以後，城北的小院已經空了。\n有人說，曹軍的車隊裡，曾經傳出一段歌聲。')}
/* ----- 一場只能出一位歌姬 ----- */
const geMax=k=>{const u=mate(k);if(u?.cls!='ge')return;for(const j of[...pick])if(j!=k&&mate(j)?.cls=='ge')pick.delete(j)};
