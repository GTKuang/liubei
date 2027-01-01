'use strict';
/* ===== 2之13 大旱求雨（琅邪）=====
 ・大旱（dry）：草一點就著，火燒得更快更遠。賊兵帶火把燒村（跟 1之2 同一套 burn），黑袍方士會喚風把火吹過來
 ・劉備或策士站在祭壇上，每撐過一個敵軍回合算一次，滿 PRY.n 次就下雨
 ・雨一下：火全滅，拿火把的賊兵丟下火把逃走，龔都帶騎兵殺出來，打倒他就贏 */
const PRY={n:[4,4,5]}, pryOn=()=>!!(S&&ST()?.pray), pryNeed=()=>PRY.n[S.diff||0], pryCan=u=>u.id=='lb'||['ce','sch','sup'].includes(u.cls), pryU=()=>{const[x,y]=ST().pray,u=unitAt(x,y);return u&&!u.side&&u.hp>0&&pryCan(u)?u:null};
PEOPLE.fangs={id:'fangs',name:'黑袍方士',flag:'方',cls:'ce',st:[0,0,0,0,0]};POWER.fangs=[62,34,60,80,76];
Object.assign(NODES,{langy:Object.assign(ndp('琅邪',119.15,35.75),{need:'x1',c:2})});delete NODES.langy.den;ROADS.push(['langy','azt'],['langy','xz']);
{const m=Array.from({length:16},(_,y)=>Array.from({length:26},(_,x)=>x==0||y==0||y==15||x==25&&(y<5||y>10)?'t':'g')),set=(c,l)=>{for(const[x,y]of l)m[y][x]=c};
 for(let x=0;x<26;x++)m[8][x]='p';for(let y=3;y<13;y++)m[y][9]=y==8?'p':m[y][9];
 for(const[x,y]of[[10,7],[11,7],[12,7],[14,7],[15,7],[13,9]])m[y][x]='p';
 set('w',[[18,1],[18,2],[19,3],[19,4],[18,5],[18,6],[19,7],[18,9],[19,10],[19,11],[18,12],[18,13],[19,14],[4,6],[5,10],[12,4]]);
 set('t',[[1,1],[2,1],[1,2],[1,14],[2,14],[1,13],[6,2],[7,2],[6,13],[13,2],[14,2],[13,13],[22,2],[23,2],[22,13],[24,13],[3,10]]);set('m',[[3,4],[4,4],[10,12],[11,12],[15,11],[21,4],[22,11]]);
 set('v',[[7,4],[8,12],[16,3]]);set('D',[[13,8]]);m[8][25]='p';
 STAGES.qyu={ch:2,n:'大旱求雨',kind:'side',tag:'支線',at:'langy',need:['x1'],lv:[10,18],cap:8,max:22,sea:0,hpx:1.1,gr:1,burn:1,dry:1,pray:[13,8],field:'乾旱的村野',goal:'上祭壇求雨，再打倒龔都',chest:[],
  map:m.map(r=>r.join('')),us:[[23,8],[22,7],[22,9],[23,7],[23,9],[24,8],[24,7],[24,9]],
  desc:'琅邪半年沒下過一滴雨，田裡的草一點就著。龔都帶著賊兵四處放火，還有一個黑袍方士會喚風。村民說，只要有人在祭壇上誠心求雨，老天爺會聽見的。過關後，策士能學會「祈雨」。',
  foe:[['fangs',5,8,{hold:3,wxs:['wnd1']}],['hey',10,8,{hold:2}],['hem',10,6,{hold:2}],['huangs',10,10,{hold:2}],['pyz',7,8,{hold:3,cls:'arc'}],['sj',4,2,{ars:1,hold:2}],['xh',4,13,{ars:1,hold:2}],['zmc',7,6,{hold:3,cls:'arc',opt:7}]],
  waves:[{t:4,say:['fangs','天都不幫你們，還求什麼雨？燒！風往哪裡吹，火就往哪裡走！'],foe:[['gd',20,1,{ars:1,hpx:.8}],['yz',20,14,{ars:1,hpx:.8}]]},{t:7,foe:[['wulu',1,5,{ars:1,hpx:.8}],['qnj',1,11,{ars:1,hpx:.8}]]},
   {t:99,rain:1,say:['gongd','下點雨就把你們嚇成這樣？沒用的東西，老子自己來！'],foe:[['gongd',2,8,{dl:1,hpx:1.7}],['fuyun',2,7,{hpx:.9}],['sg',2,9,{hpx:.9}]]}],
  pre:[['','琅邪。河床乾得裂開，風一吹，滿地都是枯草的聲音。'],['','村民：「半年沒下雨了。那些賊兵說，不交糧就燒村。這種天，一把火就全沒了啊！」'],['jy','草都乾透了，火一燒起來就停不住。對面那個黑袍的，好像還會喚風。'],['','老人：「前面有座祭壇。從前大旱，總要有人上去誠心求雨，一步都不能離開……」'],['lb','我去。或是讓懂得天象的策士去。其他人護著祭壇，別讓火燒過來！'],['zf','求雨？行，大哥你只管求，誰敢靠近，俺先打斷他的腿！']],
  post:[['','雨下了一整夜。村民站在田裡，捧著雨水又哭又笑。'],['','老人：「這是祖上傳下來的求雨的法子。你們的策士看得懂，就拿去吧。」'],['lb','願天下再也沒有人，要這樣求一場雨。']],
  win:{gold:1800,iron:2,drop:[2],guard:120}};CH2.qyu=1;
 if(STAGES.qyu.map.some(r=>r.length!=26))throw Error('求雨圖寬度');
 TIPS.qyu='祭壇要有人一直站著，可是火和賊兵都會往那裡去。會滅火的人別離太遠。下雨以後，火計就不能用了。';
 BRF.qyu={lose:[],how:['劉備或策士站上祭壇，每撐過一個敵軍回合算一次，滿了就下雨。中間可以換人，次數會留著。','天氣太乾，火燒得特別快，而且順著風走。別站在下風處。','頭上有火把的人會去燒村。滅火、水計都能救，也可以先把附近的草潑濕。村莊燒光不算輸，但是獎勵會變少。',[()=>S.ev.w0,'黑袍方士會喚風。讓他混亂、封住他的戰術，或先打倒他，風就聽不了他的話。'],[()=>S.ev.qr,'下雨了：弓兵攻擊少四分之一，騎兵少走 1 格，水計到處能放。趁現在拿下龔都。']],got:['策士能學會「祈雨」','每保住一座村莊，得到 120 金和仁德']}}
/* 求雨 */
{const old=turnEv;turnEv=async function(){if(pryOn()&&!S.ev.qr&&S.phase!='over'){const u=pryU();if(u&&!u.conf){const n=S.ev.pn=(S.ev.pn||0)+1;say(`${u.name} 在祭壇上求雨，${n} / ${pryNeed()}`);
   if(speed<50){focusOn(u.x,u.y);pop(u,`求雨 ${n} / ${pryNeed()}`,'#9ecbff');await sleep(500);if(n==1)await talk(u,u.name,'蒼天在上，救救這裡的百姓……')}
   if(n>=pryNeed())await pryRain(u)}}return old()}}
async function pryRain(u){S.ev.qr=1;if(speed<50)await talk(u,u.name,'（一滴水，落在乾裂的石板上。）\n……下雨了。下雨了！');rainSet(99,'求雨成功');
 const l=live(1).filter(e=>e.ars);for(const e of l){e.hp=0;e.rout=1}if(l.length)say(`${l.map(e=>e.name).join('、')} 丟下火把逃走`);const f=get('fangs');if(f?.hp>0){f.conf=2;f.wxs=null;pop(f,'混亂','#d6a5ff')}
 if(speed<50){drawUnits();drawOb();await sleep(900);if(f?.hp>0)await talk(f,f.name,'不可能……我的風，怎麼會輸給一場雨？！')}}
{const old=check;check=async function(){if(pryOn()&&S.ev.qr&&S.phase!='over'&&S.phase!='story'&&hero().hp>0&&get('gongd')?.hp<=0){await over(true,`雨中擊敗龔都，用了 ${S.turn} 回合。`);return true}return old()}}
/* 代打：派一個人上祭壇站著 */
{const old=team;team=async function(side){if(!side&&pryOn()&&!S.ev.qr){const[x,y]=ST().pray,c=pryU()||live(0).filter(u=>pryCan(u)&&!u.conf&&!u.acted).sort((a,b)=>(a.id=='lb')-(b.id=='lb')||b.hp-a.hp)[0];
  if(c&&!c.acted&&!c.conf){if(c.x!=x||c.y!=y){const F=field(c,{x,y}),n=cellsOf(c).sort((a,b)=>(F.get(key(a.x,a.y))??1e9)-(F.get(key(b.x,b.y))??1e9))[0];if(n)await walk(c,n)}land(c);c.acted=true;if(await check())return}}return old(side)}}
/* 畫面：祭壇和進度 */
{const old=drawOb;drawOb=function(){old();if(!pryOn()||S.phase=='story')return;const[x,y]=ST().pray,N=pryNeed(),n=S.ev.pn||0;if(S.ev.qr)return;$('ob').insertAdjacentHTML('beforeend',`<g transform="translate(${x*C} ${y*C})"><path class="wrb" d="M2 2h44v44H2z" fill="none" stroke="#8fd0ff" stroke-width="4"/><path d="M3-9h42v9H3z" fill="#0c1c30" stroke="#8fd0ff" stroke-width="1"/>${Array.from({length:N},(_,i)=>{const w=40/N;return `<path d="M${4+i*w+1}-7h${w-2}v5h-${w-2}z" fill="${i<n?'#7fd0ff':'#2f4a66'}"/>`}).join('')}</g>`)}}
{const old=drawAct;drawAct=function(){old();if(!pryOn()||!$('turn'))return;if(!S.ev.qr)$('turn').textContent+=`　求雨 ${S.ev.pn||0} / ${pryNeed()}`;
 if(S.phase=='player'&&!S.ev.qr&&sel&&!sel.side&&!busy&&(mode=='act'||mode=='sel')){const[x,y]=ST().pray;if(sel.x==x&&sel.y==y&&!$('act').querySelector('.pry'))$('act').insertAdjacentHTML('afterbegin',`<p class="pry"><b class="ult">${pryCan(sel)?`${sel.name}站在祭壇上，撐過這個敵軍回合，求雨就多一次。`:'要劉備或策士站在祭壇上，才能求雨。'}</b></p>`)}}}
