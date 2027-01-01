'use strict';
/* ===== 單挑：關羽碰到華雄（1E）=====
 相鄰時出手，或關羽停在他旁邊，就換到單挑場：只剩兩個人，兵力、傷兵、MP、增益、物品照當下的狀態。
 最多 SOLO.max 回合，外面的回合不動。單挑場的村莊每回合補 SOLO.heal（關羽兵力上限的比例，兩個人一樣多）。
 贏：華雄倒下。輸：關羽退場，外面繼續打。打滿：平手，各自退開，回到外面用一般打法。整關只有一次單挑。
 做法：S 的戰場資料先收進 S.dl.o，換成單挑場；原本那次攻擊停在 await，單挑結束才接下去 */
const SOLO={max:10,hint:7,heal:.15,home:.65,stay:.85};
const DUELM=['MMMttgggttMMM','MtggggmggggtM','MgvgtgmgtgggM','ggggggggggggg','ggmgggwgggmgg','ggggggggggggg','MgggtgmgtgvgM','MtggggmggggtM','MMMttgggttMMM'];
const DUELST={n:'單挑',kind:'main',max:SOLO.max,goal:'擊退華雄',boss:'hx',lead:'gy',us:[[8,4]],foe:[],map:DUELM,need:['-'],lv:[1,50],solo2:1,pre:[],post:[]};
{const s=STAGES.s3,h=s.foe.find(f=>f[0]=='hx');s.solo=['gy','hx'];s.duel=[];delete h[3].avoid;h[3].hpx=1.9;
 s.desc='華雄連斬聯軍數將，沒有人敢出戰。關羽放下一杯熱酒：「酒且斟下，某去便來。」讓關羽碰到華雄，兩人就會單挑；也可以大家一起上，不管酒涼不涼。';
 const l=s.pre.findIndex(x=>Array.isArray(x)&&x[1].includes('一刀就夠了'));if(l>=0)s.pre[l]=['jy','華雄這個人好勝。雲長只要碰上他，他一定會要求單挑。一對一，誰也幫不了忙，機會只有一次。去之前先替他消一消華雄的兵，藥帶足，能加的都加上。'];
 const P0=s.post,P1=[['','華雄倒在亂軍之中，汜水關的守軍四散奔逃。'],['','案上那杯酒早就涼了，關羽端起來，一飲而盡。'],P0.at(-1)[0]=='lb'?['lb','大家合力拿下一關，是聯軍的功勞。但董卓身邊，還有一個人。']:P0.at(-1)];
 Object.defineProperty(s,'post',{enumerable:true,configurable:true,get:()=>S?.ev?.wine||S?.kb?.hx=='gy'?P0:P1});
 BRF.s3.how[0]='關羽和華雄一碰上就會單挑，場上只剩他們兩個，最多 10 回合，而且整關只有一次機會。酒涼之前贏了有獎勵。';
 BRF.s3.how.splice(1,0,'單挑照當下的狀態開打。先消華雄的兵，關羽把藥帶足、增益上好再去。','單挑場有兩座村莊，站在上面每回合補兵，華雄也會去搶。能擊退人的武器，可以把他推開。','不想單挑就讓關羽離華雄遠一點，其他人也能打倒他。');
 TIPS.s3='中間有河，石橋兩格寬，木橋一格寬，最南邊還有一處淺灘。關羽該什麼時候去找華雄，先想好。'}
const soloOn=()=>!!S?.dl;
/* 現在能不能單挑 */
function soloPair(){if(!S||S.dl||speed>=50||autoRun||S.phase=='over'||!ST()?.solo||S.ev.dln)return null;const[a,b]=ST().solo.map(get);return a&&b&&a.hp>0&&b.hp>0&&dist(a,b)==1?[a,b]:null}
const SOLOK=['map','units','turn','fire','ash','ohp','vill','chest','phase'];
async function soloGo(a,b){const o={};for(const k of SOLOK)o[k]=S[k];const keepU=u=>({x:u.x,y:u.y,sx:u.sx,sy:u.sy,acted:u.acted,mv1:u.mv1,at1:u.at1,hold:u.hold,zone:u.zone,post:u.post,re:u.re}),ka=keepU(a),kb=keepU(b),f0=from;
 busy=true;sel=reach=aim=spell=null;tac=null;mode='idle';drawUnits();focusOn(b.x,b.y);window.Snd?.fx('duel');
 await talk(b,b.name,'無名小卒，也敢來送死？');await talk(a,a.name,'關某的名字，你很快就會記住。',['單挑！']);S.ev.dln=1;
 const r=await new Promise(done=>{Object.assign(S,{dl:{done,heal:Math.round(a.max*SOLO.heal/5)*5},map:[...DUELM],units:[a,b],turn:1,fire:[],ash:[],ohp:{},vill:[],chest:[],phase:'player'});
  Object.assign(a,{x:8,y:4,sx:8,sy:4,acted:false,mv1:0,at1:0,re:0,hold:0,mad:0});Object.assign(b,{x:4,y:4,sx:4,sy:4,acted:false,hold:0,zone:null,post:null,mad:0});
  look=a.id;setBoard();say('單挑開始');drawLog();draw();(async()=>{await cutin(a,'單挑');busy=false;draw();focusOn(a.x,a.y)})()});
 const n=S.turn;delete S.dl;for(const k of SOLOK)S[k]=o[k];Object.assign(a,ka);Object.assign(b,kb);a.mad=b.mad=0;b.hold=0;from=f0;sel=reach=aim=spell=null;tac=null;mode='idle';busy=true;look=a.hp>0?a.id:hero().id;
 if(r=='win'){if(S.turn<=(ST().wine?.t||0))S.ev.wine??=S.turn;(S.kb??={})[b.id]=a.id}
 if(r=='draw'){const c=[...paths(a).values()].filter(q=>!q.pass&&dist(q,b)>=3).sort((p,q)=>p.c-q.c)[0];if(c){a.x=c.x;a.y=c.y}}
 setBoard();drawLog();draw();focusOn(b.x,b.y);say(r=='win'?`${a.name}單挑斬了${b.name}，用了 ${n} 回合`:r=='lose'?`${a.name}單挑落敗，退下戰場`:`單挑 ${SOLO.max} 回合，不分勝負`);
 if(r=='win')await talk(null,'單挑勝利',`刀光一閃，${b.name}落馬。\n${S.ev.wine?'案上的酒，還是溫的。':'案上的酒，已經涼了。'}`);
 else if(r=='lose')await talk(b,b.name,'哈哈哈！還有誰？！');
 else await talk(who('jy'),'簡雍',`打了 ${SOLO.max} 回合，誰也贏不了誰！\n華雄不會再跟雲長單打獨鬥了。接下來大家一起上，慢慢磨倒他。`)}
/* 單挑結束：先讓場內正在跑的動作停下來（當成打完），再換回外面 */
function soloEnd(r){const d=S.dl;if(!d||d.end)return true;d.end=r;S.phase='over';busy=true;draw();setTimeout(()=>d.done(r),700/Math.max(1,speed));return true}
{const old=battle;battle=async function(a,d,o){if(!S.dl&&d?.id){const p=soloPair();if(p&&p.includes(a)&&p.includes(d))return soloGo(...p)}return old(a,d,o)}}
{const old=finish;finish=async function(u){const p=!S?.dl&&S?.phase=='player'&&u.hp>0&&soloPair();if(p&&p[0]==u){await soloGo(...p);if(await check())return}return old(u)}}
{const old=check;check=async function(){if(!S?.dl)return old();if(S.dl.end||S.phase=='over')return true;const[a,b]=S.units;if(b.hp<=0)return soloEnd('win');if(a.hp<=0)return soloEnd('lose');return false}}
{const old=over;over=async function(w,y,...z){if(S?.dl)return soloEnd('draw');return old(w,y,...z)}}
/* 外面的事件在單挑時都停住；村莊補兵 */
{const old=turnEv;turnEv=async function(){if(S?.dl)return;await old();
 /* 關羽快碰到華雄時，簡雍再提醒一次 */
 if(!S||S.phase=='over'||speed>=50||!ST()?.solo||S.ev.dln||S.ev.dlh)return;const[a,b]=ST().solo.map(get);if(!a||!b||a.hp<=0||b.hp<=0||dist(a,b)>SOLO.hint)return;S.ev.dlh=1;focusOn(b.x,b.y);
 await talk(who('jy'),'簡雍',`華雄就在前面了！雲長一碰到他，就會單挑，只有一次機會。\n\n華雄還有 ${b.hp} 兵，雲長 ${a.hp} 兵。${b.hp>a.hp*1.1?'現在去太冒險，先讓大家消一消他，或是替雲長補兵、加上增益。':'可以一戰！藥和增益備好了再去。'}\n不想單挑，就讓雲長離他遠一點。`)}}
{const old=rest;rest=function(side){old(side);if(!S?.dl)return;for(const u of live(side))if(cell(u.x,u.y)=='v'){const n=Math.min(S.dl.heal,u.max-u.hp);if(n>0){u.hp+=n;u.inj=Math.max(0,Math.min(u.inj,u.max-u.hp));pop(u,'+'+n,'#8df0ae');say(`${u.name} 在村莊休整，補回 ${n} 兵`)}}}}
/* 華雄：兵少了就去搶村莊，補夠了才離開；關羽也兵少時，會先去佔住離關羽近的那座 */
{const old=team;team=async function(side){if(side!=1||!S?.dl)return old(side);const[a,b]=S.units,on=cell(b.x,b.y)=='v';if(b.hp<=0||b.acted||b.conf||b.mix||madAt(b))return old(side);
 const V=[];S.map.forEach((r,y)=>[...r].forEach((c,x)=>{if(c=='v'&&!(a.x==x&&a.y==y))V.push({x,y})}));
 if(on?men(b)<SOLO.stay:men(b)<SOLO.home){if(!on&&V.length){const g=V.sort((p,q)=>(field(b,p).get(key(b.x,b.y))??99)-(field(b,q).get(key(b.x,b.y))??99))[0],F=field(b,g),n=[...paths(b).values()].filter(n=>!n.pass).sort((p,q)=>(F.get(key(p.x,p.y))??99)-(F.get(key(q.x,q.y))??99))[0];if(n){look=b.id;say(`${b.name} 往村莊退去`);await walk(b,n)}}
  if(dist(a,b)==1){await battle(b,a);if(await check())return}b.acted=true;return}
 return old(side)}}
/* 單挑時不記接續戰鬥（重新整理會回到碰面之前） */
{const old=rSave;rSave=function(){if(S?.dl){rTimer=0;return}return old()}}
