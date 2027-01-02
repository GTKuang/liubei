'use strict';
/* ===== 特色戰場：大小不一的手繪地圖。@ 我軍、Q 頭目、I 步兵、C 騎兵、A 弓兵、P 策士、K 獸王、N 野獸、Z 白鹿 =====
 每張圖會隨機上下翻轉，空地也會隨機長出樹和土丘，所以不會每次一模一樣 */
Object.assign(T,{
 R:{n:'岩壁',e:[100,100,100,100,100,100],f:'#2b2622'},
 e:{n:'洞內',e:[90,90,100,100,100,100],c:[1,1,1,1,1,1],f:'#6b5d52'},
 j:{n:'碎石',e:[80,80,100,100,90,100],c:[3,3,2,2,2,2],f:'#6b5d52'},
 h:{n:'粟田',e:[100,100,100,100,100,100],c:[2,2,1,1,1,1],f:'#d2b04a'}});
Object.assign(COVER,{j:.15,h:.1});FLAME.h={ig:75,sp:50,t:2,hurt:.09};
const FD={
 jds:{n:'一線天',max:15,s:'兩邊都是高山，路只有兩三格寬。步兵一站就堵住了，北邊的山坡可以讓弓兵繞上去射。',
  tip:'路很窄，騎兵衝不起來。步兵頂住隘口，弓兵走北邊山坡居高臨下。',
  pre:[['gy','此處兩山夾一線，賊人必定堵在中間。'],['zf','那就看誰的盾硬！俺走前頭！']],
  m:['MMMMMMMMMMMMMMMMMMMMMM','MMpppgMMMmmtmmMMMMMMMM','MpgAppgmmmMMMmmmMgg@MM','MpPppCppMMMMMMMpppp@@M','MQpppppIIpppppppwpp@@M','MpPppCppIppppwppppp@@M','MpgAppgMMMMMMMMMMgg@pM','MMpppgMMMMMMMMMMMMMMMM','MMMMMMMMMMMMMMMMMMMMMM']},
 ybp:{n:'塞外草原',max:16,s:'一望無際的草原，沒有地方可以躲，也沒有地方可以守。騎兵可以盡情衝鋒，後排要小心被繞到背後。',
  tip:'四面都沒有遮擋。騎兵從兩翼繞過去打弓兵，別讓自己的後排落單。',
  pre:[['gsy','塞外地勢平坦，正是我公孫家騎兵的天下。'],['lb','對他們也是一樣。大家別散得太開。']],
  m:['gggggggggggtgggggggggggg','ggggpggggggggggpgggggmgg','gmggggggCggggggggggggggg','ggggggggggggggggggggg@gg','gggggAggggggggggtgg@gggg','ggpgggggggIgggggggg@g@gg','gQgPgggggggggpggggggg@gg','ggggggggggIgggggggg@g@gg','gggggAggggggggggggg@gggg','ggggggggggIggggggggg ggg','ggmgggggCgggggmgggggggpg','gggggggpgggggggggggggggg','gggtggggggggggggpggggggg','ggggggggggggggggggggtggg']},
 bgo:{n:'三處渡口',max:16,s:'一條大河隔開兩軍，只有三處可以過：北邊淺灘、中間石橋、南邊木橋。守住一處，就會被人從另一處繞過來。',
  tip:'三處渡口。中間步兵守住石橋，騎兵走淺灘包抄。木橋可以燒斷。',
  pre:[['ty','河面這麼寬，賊人守著橋等我們過去呢。'],['lb','橋不只一座。分兩路走，讓他顧此失彼。']],
  m:['gggtgggggrrrggggtggg','gggggggggrrrsggggggg','ggmggCgggaaagggggggg','ggggggggsrrrgggggggg','gggAgggggrrrggggg@gg','gPggggIppBBBpppp@g@g','gQgpppIppBBBpppp@g@g','ggggggIpprrrgggg@g@g','gggAgggggrrrggggg@gg','gggggggggrrrsggggggg','gtgggCgggbbbgggggmgg','ggggggggsrrrggtggggg','ggtggggggrrrgggggggg']},
 zsh:{n:'林道伏兵',max:15,s:'官道從密林中間穿過。山賊等你走到一半，才從前後同時殺出來，一開打就被夾在中間。',
  tip:'前後都有敵人。先合力打掉人少的那一邊，樹林裡可以放火，但別燒到自己。',
  pre:[['jy','這林子靜得不對勁，連鳥叫都沒有……'],['','一聲哨響，前後樹林裡同時冒出人影！'],['lb','中埋伏了！圍成一圈，策士站中間！']],
  m:['ttttttttttttttttttttt','tttmtttttgtttttttmttt','ttgAtttttttttttCttttt','tttttgtttttttttttgttt','tgPgttIgg@g@gggtttttt','pQpppppppp@@ppppIpppp','pppppppppp@@ppppppppp','tgggttIgg@g@ggtttAtgt','ttttttttttttttttttttt','ttgAttttgttttttCttttt','tttttmttttttttttttmtt','ttttttttttttttttttttt']},
 jyz:{n:'蘆葦水澤',max:18,s:'到處是水窪和泥沼，只有幾條乾路。走泥地又慢又容易受傷，誰先佔住中間的乾地，誰就有利。',
  tip:'沼澤裡受到的傷害會增加。走乾路，搶中間的高地；水計在這裡處處能用。',
  pre:[['zf','這什麼鬼地方，俺的馬都快陷進去了！'],['jy','跟著蘆葦比較矮的地方走，那裡是乾的。']],
  m:['ssrrssssgsssrrrssssssg','srrrssggggssrrssgggggs','ssrsgCggssssssssgsssgg','ssssggssrrrssgggggss@g','ggAgggsssrssggmmggs@g@','gPggpppIsssgpmmpppp@p@','gQggpppIppppppmppppp@g','ggAggsspIssgppppsss@g@','ssssgssssssssggssss@gg','srrssggCgssrrssggggggs','rrrsssssggsrrrssssggss','srrssssssgssrrsssssrrs']},
 lls:{n:'山寨',max:18,def:1,s:'山賊用木柵圍出一座寨子，只留兩個窄口。可以從窄口硬攻，也可以打爛或燒掉木柵，自己開一條路。',
  tip:'木柵怕火，火計、火箭都燒得掉。從兩邊同時開口，寨裡的弓兵就顧不過來。',
  pre:[['zf','喲，還搭了木柵，當自己是官軍啊？'],['jy','木頭做的東西嘛……燒了它不就得了？']],
  m:['MMMMMMMMMMmmttggttgg','MMkpppppxmggggggggtg','MpppAppxggggtgggmggg','MpPppppxgggggggggg@g','MppppCpppIgggggg@g@g','MQkppppxggpppppp@p@p','Mpppppkxggpppppp@p@p','MppppCpppIggggggg@gg','MpppppIxggggggggg gg','MpppAppxggggggmggggg','MMkpppppxmggtgggggtg','MMMMMMMMMMmttgggtggg']}};
const HF={
 wolf:{n:'夜守羊圈',night:1,cap:8,max:14,d:'狼群趁夜把羊圈團團圍住，從四面八方撲上來。守在中間，別讓牠們同時咬住一個人。',
  tip:'一開始就被包圍。大家靠在一起，先合力清掉一邊。',
  m:['gggggtggggggggtggg','ggNgggggggggggNggg','ggggggggggggggggtg','gggggggpppppgggggg','gtggggpp@p@ppggggg','ggggggp@ppp@pggggg','Ngggggpp@p@ppgggKg','ggggggppppppggggtg','gggggggppppggggggg','ggtggggggggggggggg','gggNggggggggggNggg','ggggggtgggggggtggg']},
 boar:{n:'追野豬王',cap:5,max:16,d:'野豬王拱爛了粟田，帶著豬群往山裡逃。沿著山溝追上去，要在牠鑽進深山之前打倒牠。',
  tip:'野豬王只顧著逃。騎兵先繞到前面擋路，叫陣、遲滯和混亂都能拖住牠。',
  chase:{run:4,rest:3,to:'深山',way:[[13,5],[9,3],[5,5],[0,5]]},
  m:['MMMMMMMMMMMMMMmmttggghhhhhhh','MMMMMmmmgggmmMMMmmgggghhhhhh','MMMmmgggppppgmmmmggggghhhhhh','MMmmgpppgggppgmmtggggghhh@hh','MMggppgmmmmgppggNgggghhh@h@h','ppppggmmMMmmgpppppKppppp@p@p','MMggggmmmmmgggNggggggghh@hhh','MMMmggNggggggtgggggghhhhhhhh','MMMMmmgggNggmmmggttggghhhhhh','MMMMMMMMmmmmMMMMmmttggghhhhh']},
 horse:{n:'草原追馬',cap:5,max:16,d:'馬王帶著野馬群往北邊的大草原跑。沿路堵住牠，把體力打到四成以下，再兩個人圍住就能活捉；讓牠跑出草原就追不上了。',
  tip:'馬王跑兩回合會停下來喘口氣。別讓全隊跟在後面追，派人走近路到前面攔。',
  chase:{run:5,rest:3,to:'大草原',way:[[17,3],[12,8],[6,4],[0,5]]},
  m:['ggggggggggggggtgggggggggggtggg','gggtggggggmmggggggggpggggggggg','gggggggggmmmggggggggggggggtggg','ggggpggggggmggggggggggggggggg@','ggggggggggggggtggNggggggggg@gg','gggggggggggggggggggKggggggg@g@','ggggggmmgggggNggggggggggggggg@','ggpgggmmmggggggggggggggggg@g@g','gggggggmggggggggggmmggggggg@gg','ggggggggggggggNggmmmggggggggpg','gtgggggggggtggggggmgggNggggggg','ggggggggggggggggggggggggtggggg']},
 tiger:{n:'虎穴',dark:1,cap:5,max:22,d:'老虎躲在彎彎曲曲的山洞裡。洞裡很暗，5 格以外什麼都看不見，走到轉角要特別小心。',
  tip:'洞裡只看得到 5 格。步兵走前面，弓兵和策士別落單。洞裡沒有草木，火燒不起來，山崩卻到處能用。',
  m:['RRRRRRRRRRRRRRRRRRRR','RReeeeRRRRReeeeRRRRR','ReeKeeeRRReejeeeRRRR','ReeeejeeeeeeRReeeRRR','RRejeRRRReeRRRReeRRR','RRReeRRRRRRRRRRjeRRR','RRReeeRReeeeRRReeeRR','RRRRjeeeeNeejeeeee@e','RRRReeRReeejRRReee@e','RReeeRRRReeRRRRRe@@e','ReNeejRRRRRRRRRRR@@e','RReeeeeeeRRRRRRRRRRR','RRRRRRReeRRRRRRRRRRR']},
 bear:{n:'黑熊洞',dark:1,cap:6,max:22,d:'黑熊佔了一座大山洞。中間的大洞很寬，四周的小洞互相連通，熊會從旁邊繞出來。',
  tip:'大洞裡有好幾個出口。在洞口站穩，讓熊一隻一隻過來。',
  m:['RRRRRRRRRRRRRRRRRR','RReeeRRRRReeeRRRRR','ReNeeeRRReeeeeRRRR','ReeejeeeeejReeeRRR','RReeRRReeRRRReeRRR','RRjeRReeeeeRReeeRR','RKeeeeeejeeeeeee@@','ReeeeeeeeeNeejee@@','RRjeRReeeeeRReeeR@','RReeRRReeRRRReeRR@','ReeeeRReeeejeeeRRR','ReNejeeeeeeeeeRRRR','RReeeRRRRReeRRRRRR','RRRRRRRRRRRRRRRRRR']},
 leo:{n:'深谷白鹿',cap:5,max:16,d:'白鹿被豹子逼進深谷盡頭。谷口很窄，豹子躲在兩邊的樹林裡。要在趕走最後一隻豹子之前，把白鹿圍住帶走。',
  tip:'豹子藏在兩邊樹林。先穩住谷口，再派人進去帶白鹿。',
  m:['MMMMMMMMttttttttMMMM','MMMMggttttNttttttmMM','MMggggttttttttttgggM','MgggggmmmttttgggggpM','MgZgggMMMMggggpppp@g','MggpppppKpppppppp@@g','MggpppppppppppppppNg','MgggggMMMMggNgppp@@g','MgggggmmmttttgggggpM','MMggggttttttttttgggM','MMMMggttttNttttttmMM','MMMMMMMMttttttttMMMM']},
 snake:{n:'大澤蛇窟',cap:6,max:18,d:'大蟒盤在水澤深處，四周都是泥沼。打水的路只有一條，兩旁的泥水裡都可能藏著蛇。',
  tip:'蛇在泥裡行動自如，我們不行。留在乾路上，等牠們過來再打。',
  m:['srrrrsssgggssrrrrsssg','ssrrssNsggssssrrsssgg','ssssssssgssssssssgggg','sgggsssssssNssgggggg@','ggKggsssssggggggsgg@g','ggggppppppppgsssspp@p','sggggsssssppppppppp@p','ssgsssrrssssgggsssg@g','sssssrrrrsNsssggggg@g','ssNsssrrsssssssssgggg','rrssssssssgggsssrrssg','rrrssgggssssssrrrrsgg']}};
{const fix=a=>{const w=a[0].length;return a.map((r,y)=>{r=r.replace(/ /g,'g');if(r.length!=w)throw Error('地圖寬度不對 '+a[0].slice(0,8)+' 第'+y+'行 '+r.length+'/'+w);return r})};for(const o of[FD,HF])for(const k in o)o[k].m=fix(o[k].m)}
/* 讀圖：把記號換成地面，回傳各種人站的位置 */
function field2(D,seed){let r=seed*6151+7;const R=()=>(r=(r*48271)%2147483647)/2147483647,flip=R()<.5&&!D.chase,m=(flip?[...D.m].reverse():D.m).map(l=>[...l]),w=m[0].length,h=m.length,pos={},busy=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if('@QICAPKNZ'.includes(m[y][x])&&m[y][x]!=' '){const c=m[y][x];(pos[c]??=[]).push([x,y]);busy.push([x,y]);const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>m[y+b]?.[x+a]).filter(q=>q&&/[a-z]/.test(q)&&T[q].c&&!'mbat'.includes(q)),n={};for(const q of nb)n[q]=(n[q]||0)+1;m[y][x]=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||'g'}
 // 空曠的地方隨機長樹、土丘；不會堵住路
 for(let i=0;i<w*h*.045;i++){const x=Math.floor(R()*w),y=Math.floor(R()*h),o=m[y][x];if(!'ge'.includes(o)||busy.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<2)||[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>T[m[y+b]?.[x+a]]?.c).length<4)continue;m[y][x]=o=='e'?'j':R()<.6?'t':R()<.5?'m':'w'}
 return {map:m.map(l=>l.join('')),pos}}
/* ----- 山賊 ----- */
{const old=denStage;denStage=function(id){const s=old(id),D=FD[id];if(!D)return s;const{map,pos}=field2(D,P.dens[id].seed),at={},kd={inf:'I',cav:'C',arc:'A',civ:'P'},left=()=>['I','C','A','P'].flatMap(c=>pos[c].slice(at[c]||0)).shift();
 // 照兵種站到圖上的位置；格子用完就站在同類旁邊
 const used=new Set([...pos['@'],pos.Q[0]].map(String)),free=([x,y])=>{for(let d=0;d<6;d++)for(let a=-d;a<=d;a++)for(const b of[d-Math.abs(a),Math.abs(a)-d]){const X=x+a,Y=y+b;if(T[map[Y]?.[X]]?.c&&!'rb'.includes(map[Y][X])&&!used.has(X+','+Y))return [X,Y]}};
 s.foe.forEach((f,i)=>{let p=pos.Q[0];if(i){const c=kd[kindOf(PEOPLE[f[0]].cls)],n=at[c]=(at[c]??-1)+1;p=free(pos[c][n%pos[c].length]);used.add(p+'')}f[1]=p[0];f[2]=p[1]});
 s.us=pos['@'].slice(0,8);s.us=near8(s.us,s.cap);Object.assign(s,{map,max:D.max,field:D.n,desc:`${s.desc}\n${D.n}：${D.s}`,...(D.def?{def:1}:{}),pre:P.denv?.includes(id)?[]:D.pre});TIPS['d_'+id]=D.tip;return s}}
/* 出戰格子比人多時，挑彼此靠近的 */
function near8(l,n){if(l.length<=n)return l;const cx=l.reduce((a,p)=>a+p[0],0)/l.length,cy=l.reduce((a,p)=>a+p[1],0)/l.length;return [...l].sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy)).slice(0,n)}
/* ----- 狩獵 ----- */
for(const k in HF)Object.assign(HUNTS[k],{cap:HF[k].cap,d:HF[k].d,n:{boar:'追野豬王',horse:'草原追馬',tiger:'虎穴',bear:'黑熊洞',wolf:'夜守羊圈',leo:'深谷白鹿',snake:'大澤蛇窟'}[k]});
{const old=huntStage;huntStage=function(k){const s=old(k),D=HF[k];if(!D)return s;const{map,pos}=field2(D,P.hunts[k].seed),N=[...(pos.N||[])],K0=pos.K[0];
 s.foe=s.foe.filter(f=>f[0]==s.king||f[0]=='deer0'||N.length&&(([x,y])=>{f[1]=x;f[2]=y;return true})(N.shift()));for(const f of s.foe){if(f[0]==s.king)[f[1],f[2]]=K0;if(f[0]=='deer0')[f[1],f[2]]=pos.Z[0];
  if(D.dark&&f[0]!='deer0')f[3].hold=99,f[3].lair=1;if(D.night)f[3].hold=1;if(k=='bear')f[3].hpx=f[0]==s.king?1.45:1.15}
 s.us=near8(pos['@'],s.cap);Object.assign(s,{map,max:D.max,field:D.n,dark:D.dark,night:D.night});
 if(D.chase){s.chase={id:s.king,...D.chase};s.boss=s.king;const kf=s.foe.find(f=>f[0]==s.king);kf[3].hold=0;kf[3].hpx=k=='horse'?1.7:1.5;s.goal=k=='horse'?`在馬王「${PEOPLE[s.king].name}」逃進大草原之前，活捉或打倒牠`:`在「${PEOPLE[s.king].name}」逃進深山之前打倒牠`}
 TIPS[hid(k)]=D.tip;return s}}
/* ===== 追趕：獵物每回合沿路線逃跑，跑到出口就追丟了 ===== */
const chaseU=()=>{const c=S?.chase,u=c&&get(c.id);return u&&u.hp>0?u:null};
/* 還要跑幾格：從現在的位置經過剩下的路口 */
const chaseLeft=()=>{const c=S.chase,u=chaseU();if(!u)return 0;let p=[u.x,u.y],n=0;for(const w of c.way.slice(c.i)){n+=Math.abs(w[0]-p[0])+Math.abs(w[1]-p[1]);p=w}return n};
const chaseRest=(t=S.turn)=>S.chase.rest&&t%S.chase.rest==0;
async function flee(u){const c=S.chase;look=u.id;focusOn(u.x);await sleep(250);if(u.conf)return;const run=Math.max(1,(chaseRest()?1:c.run)-(u.slow?2:0));
 if(chaseRest()){pop(u,'喘氣','#cfe6ff');say(`${u.name} 停下來喘氣`)}let left=run,moved=0;
 for(let g=0;g<4&&left>0;g++){const w=c.way[c.i],F=field(u,{x:w[0],y:w[1]}),v=n=>F.get(key(n.x,n.y))??1e9,n=[...paths(u).values()].filter(n=>!n.pass&&n.c<=left).sort((a,b)=>v(a)-v(b)||a.c-b.c)[0];if(!n||!n.c||v(n)>=v({x:u.x,y:u.y}))break;left-=n.c;moved+=n.c;await walk(u,n);if(u.x==w[0]&&u.y==w[1]||c.i<c.way.length-1&&dist(u,{x:w[0],y:w[1]})<=1){if(c.i==c.way.length-1)break;c.i++}}
 const e=c.way.at(-1);if(u.x==e[0]&&u.y==e[1]){S.fled=1;pop(u,'逃走了','#ffd0a0');say(`${u.name} 逃進${c.to}了`);u.x=e[0];if(speed<50){drawUnits();await sleep(700)}await over(false,`${u.name}逃進${c.to}，追丟了。`);return}
 // 被堵住就拼命
 if(!moved){const t=live(0).filter(f=>can(u,f)).sort((a,b)=>a.hp-b.hp)[0];if(t){say(`${u.name} 被堵住，拼命掙扎`);await battle(u,t)}}else say(`${u.name} 往${c.to}逃，還剩 ${chaseLeft()} 格`)}
{const old=team;team=async function(side){if(side==1&&S.chase){const u=chaseU();if(u&&!madAt(u)&&!u.mix){await flee(u);u.acted=true;if(await check())return}}return old(side)}}
/* ===== 山洞：看不到遠處；野獸聽到腳步聲才會出來 ===== */
const SIGHT=5, shown=u=>!u.side||!S||(S.inv&&u.cls=='yin'?!!(u.rv||u.vis):S.nt?nightSee(u):!S.dark||live(0).some(v=>S.cave?mzSee(v,u):dist(u,v)<=SIGHT));
/* 這一關有沒有看不見的敵人 */
const unseen=()=>!!(S&&(S.inv||S.nt));
{const old=team;team=async function(side){if(side==1&&S.dark)for(const u of live(1))if(u.lair&&(u.hp<u.max||(S.cave?mzWake(u):live(0).some(v=>dist(u,v)<=7)))){u.lair=0;u.hold=0;if(speed<50&&shown(u))pop(u,'！','#ffcf4a')}return old(side)}}
{const old=build;build=function(id,t){const s=old(id,t),st=STAGES[id];if(st.chase)s.chase={...st.chase,i:0};if(st.dark)s.dark=1;if(st.night)s.night=1;if(st.inv)s.inv=1;if(st.nt){s.nt=1;s.torch=(st.torch||[]).map(([x,y])=>({x,y}));s.flr=[]}return s}}
{const old=startStage;startStage=async function(id,t){await old(id,t);if(STAGES[id]?.kind=='den'){const k=STAGES[id].at;P.denv??=[];if(!P.denv.includes(k))P.denv.push(k)}}}
/* ----- 畫面：黑暗、夜色、逃跑路線 ----- */
function drawDark(){const g=$('dk');if(!g)return;if(S.nt){g.innerHTML=nightSvg();return}if(S.night){g.innerHTML=`<path d="M0 0h${W*C}v${H*C}H0z" fill="#0c1a44" opacity=".34"/>`;return}if(!S.dark){g.innerHTML='';return}const l=live(0);let s='';for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.min(...l.map(u=>dist(u,{x,y})));if(d>SIGHT-1)s+=`<path d="M${x*C} ${y*C}h48.500v48.500h-48.500z" fill="${ST().scatter?'#d8dfe0':'#0a0706'}" opacity="${d>SIGHT?ST().scatter?.8:.62:ST().scatter?.45:.32}"/>`}g.innerHTML=s}
function drawChase(){const c=S?.chase,u=chaseU();if(!c||!u)return '';const cs=[[u.x,u.y]];for(const w of c.way.slice(c.i)){const F=field(u,{x:w[0],y:w[1]});for(let g=0;g<60;g++){const[x,y]=cs.at(-1);if(x==w[0]&&y==w[1])break;const n=DIR.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<W&&b<H&&F.has(key(a,b))&&at(a,b).c).sort((p,q)=>F.get(key(...p))-F.get(key(...q)))[0];if(!n||F.get(key(...n))>=(F.get(key(x,y))??1e9))break;cs.push(n)}}
 const pts=cs.map(([x,y])=>`${x*C+24} ${y*C+24}`),e=c.way.at(-1);return `<path d="M${pts.join('L')}" stroke="#fff3c4" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round" fill="none" opacity=".9"/><g transform="translate(${e[0]*C} ${e[1]*C})"><path d="M3 3h42v42H3z" fill="#fff3c4" opacity=".35" stroke="#fff3c4" stroke-width="3"/><path d="M36 24H14m8-9l-9 9 9 9" stroke="#8b2a22" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`}
/* 小地圖：地圖比畫面寬的時候才出現 */
let miniK='',miniL='';
function drawMini(){const p=$('pan'),m=$('mini'),b=$('board');if(!m||speed>50||!S)return;const w=b.clientWidth,on=w>p.clientWidth+8||p.scrollHeight>p.clientHeight+8;m.toggleAttribute('hidden',!on);if(!on)return;m.setAttribute('viewBox',`0 0 ${W} ${H}`);const id=MAP.join('');if(miniK!=id){miniK=id;miniL='';for(let y=0;y<H;y++)for(let x=0;x<W;x++)miniL+=`<path d="M${x} ${y}h1.03v1.03h-1.03z" fill="${T[cell(x,y)].f}"/>`}let s=miniL;
 for(const u of live())if(shown(u))s+=`<circle cx="${u.x+.5}" cy="${u.y+.5}" r=".55" fill="${u.side?'#d8321e':'#2f7fc0'}" stroke="#fff" stroke-width=".16"/>`;s+=`<rect id="mv" x="${p.scrollLeft/w*W}" y="${p.scrollTop/w*W}" width="${p.clientWidth/w*W}" height="${Math.min(H,p.clientHeight/w*W)}" fill="none" stroke="#fff3c4" stroke-width=".35"/>`;m.innerHTML=s}
$('pan').addEventListener('scroll',()=>{const p=$('pan');const m=$('mv'),w=$('board').clientWidth;if(m){m.setAttribute('x',p.scrollLeft/w*W);m.setAttribute('y',p.scrollTop/w*W)}},{passive:true});
{const go=e=>{const r=$('mini').getBoundingClientRect(),p=$('pan');p.scrollLeft=(e.clientX-r.left)/r.width*$('board').clientWidth-p.clientWidth/2;p.scrollTop=(e.clientY-r.top)/r.height*$('board').clientWidth*H/W-p.clientHeight/2};$('mini').addEventListener('pointerdown',e=>{go(e);$('mini').setPointerCapture(e.pointerId)});$('mini').addEventListener('pointermove',e=>{if(e.buttons)go(e)})}
addEventListener('resize',()=>{if(scene=='battle')drawMini()});
/* 滑鼠按住拖曳地圖 */
{let d=null,dragged=false;const p=$('pan');p.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&!e.button)d={x:e.clientX,s:p.scrollLeft,y:e.clientY,t:p.scrollTop};dragged=false});addEventListener('pointermove',e=>{if(!d)return;const k=e.clientX-d.x,q=e.clientY-d.y;if(Math.abs(k)>7||Math.abs(q)>7&&p.scrollHeight>p.clientHeight+4)dragged=true;if(dragged){p.scrollLeft=d.s-k;p.scrollTop=d.t-q}});addEventListener('pointerup',()=>{d=null});p.addEventListener('click',e=>{if(dragged){e.stopPropagation();e.preventDefault();dragged=false}},true)}
