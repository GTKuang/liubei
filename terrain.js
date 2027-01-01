/* ===== 地形 =====
 c 移動消耗：[砲車, 騎兵, 步兵, 弓兵, 策士類, 賊兵]；沒有 c 的地形不能走。騎兵、砲車進森林和丘陵多扣 1 */
Object.assign(T.t,{n:'森林',c:[3,3,2,2,2,2]});Object.assign(T.m,{n:'丘陵',c:[3,3,2,2,2,2]});
T.r.n='深水';delete T.r.c;T.b.n='木橋';T.k.n='帳篷';POSTS.k.n='帳篷';
Object.assign(T,{
 M:{n:'高山',e:[100,100,100,100,100,100],f:'#7a705c'},
 s:{n:'沼澤',e:[80,80,90,90,90,100],c:[3,3,3,3,3,3],f:'#6f7a4a'},
 a:{n:'淺灘',e:[90,90,90,100,90,100],c:[2,2,2,2,2,2],f:'#7fb4b8'},
 B:{n:'石橋',e:[110,110,100,100,100,100],c:[1,1,1,1,1,1],f:'#4f93a8'},
 O:{n:'堡壘',e:[100,100,110,110,110,100],c:[1,1,1,1,1,1],f:'#bfa98c',heal:1},
 L:{n:'城樓',e:[80,80,100,110,100,100],c:[1,1,1,1,1,1],f:'#7d6a58'},
 X:{n:'城門',e:[100,100,100,100,100,100],f:'#7d6a58'},
 x:{n:'拒馬',e:[100,100,100,100,100,100],f:'#cdb873'},
 u:{n:'城牆缺口',e:[90,90,100,100,90,100],c:[2,2,2,2,2,2],f:'#a08a70'}});
POSTS.O={n:'堡壘',cure:100,t:'自己和 2 格內友軍各 100 名傷兵歸隊',stay:'每回合 80 名傷兵歸隊'};
const HEAL={O:80}, WETS='rbBas';                       // 施放水計的人要站的地方：水邊、橋、淺灘、沼澤
Object.assign(COVER,{O:.4,L:.3,s:-.15});               // 沼澤反而更容易被打中
FLAME.b={ig:60,sp:35,t:2,hurt:.08};                    // 木橋會燒，燒完就斷；石橋不會
FLAME.k={ig:60,sp:40,t:2,hurt:.1};                     // 帳篷是布做的，很容易燒
FLAME.O={ig:10,sp:3,t:1,hurt:.05,stone:1};             // 堡壘是石造的，很難點著，也燒不久。城牆、城樓、城內、石橋完全不會燒
/* 可以打壞的東西：hp 耐久、to 壞掉後變成什麼、ram 只有衝撞車打得動、wood 怕火 */
const OBK={X:{hp:420,to:'F',wood:1},W:{hp:450,to:'u',ram:1},x:{hp:100,to:'p',wood:1}};
const cell=(x,y)=>MAP?.[y]?.[x], obAt=(x,y)=>{const k=cell(x,y),o=OBK[k];return o?{x,y,k,ob:1,max:o.hp,hp:(S.ohp??={})[key(x,y)]??o.hp,name:T[k].n}:null};
/* 城樓只能從城內上下，跟城外不能近戰；隔著牆、門、拒馬、高山打不到 */
const lift=(A,B)=>(A=='L')!=(B=='L')&&!'cLO'.includes(A=='L'?B:A), canStep=(x,y,X,Y)=>!lift(cell(x,y),cell(X,Y));
const meleeOk=(p,d)=>{if(p.fig)return true;if(lift(cell(p.x,p.y),cell(d.x,d.y)))return false;if((p.x==d.x||p.y==d.y)&&dist(p,d)==2){const m=cell((p.x+d.x)/2,(p.y+d.y)/2);if('WXMxRJN'.includes(m))return false}return true};
const highP=p=>!p.fig&&'mL'.includes(cell(p.x,p.y)||'-');
const covTxt=c=>c>0?`物理傷害減 ${Math.round(c*100)}%`:`物理傷害加 ${Math.round(-c*100)}%`;
function setCell(x,y,c){MAP[y]=MAP[y].slice(0,x)+c+MAP[y].slice(x+1);if(speed<50)$('land').innerHTML=terrain()}
/* ----- 打城門、城牆、拒馬 ----- */
/* 法壇固定兩下就倒，誰打都一樣 */
const obDmg=(u,k)=>k=='Q'?0:k=='Y'?60:k=='f'&&!u.side?0:OBK[k].ram&&u.sub!='ram'?0:Math.round(pAtk(u)*facP(u)*(u.sub=='ram'?1.5:u.sub=='treb'?.7:u.cls=='car'?.5:K(u).sp&&u.cls!='ren'?.2:.33));
const obsOf=(u,p=u)=>{const o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const b=OBK[cell(x,y)]&&can(u,{x,y},p)?obAt(x,y):null;if(b&&obDmg(u,b.k))o.push(b)}return o};
function harm(o,n,by){const b=obAt(o.x,o.y);if(!b)return;const h=b.hp-Math.max(1,Math.round(n));pop({x:o.x,y:o.y},Math.min(b.hp,Math.round(n)),'#ffe0b0');if(h>0){S.ohp[key(o.x,o.y)]=h;say(`${by} ${b.name}，耐久剩 ${h}`)}
 else{delete S.ohp[key(o.x,o.y)];setCell(o.x,o.y,OBK[b.k].to);if(b.k=='Y'){const n=altars();say(n?`${by} 法壇，法壇倒了！還剩 ${n} 座，復活的人剩 ${n*25}%`:`${by} 法壇，最後一座法壇倒了，妖術破了！`)}else say(b.k=='f'?`${by} 柵欄，柵欄破了一個洞！`:b.k=='x'?`${by} 拒馬，拒馬拆掉了`:b.k=='N'?`${by} 寨門，寨門破了！`:b.k=='X'?`${by} 城門，城門破了！`:`${by} 城牆，牆上破了一個洞！`);pop({x:o.x,y:o.y},b.k=='x'?'拆掉':b.k=='f'?'柵欄破了！':b.k=='Y'?'法壇倒了！':'破了！','#ffcf4a')}if(speed<50)drawOb()}
async function hitOb(u,o){o=obAt(o.x,o.y);if(!o)return;if(speed<50)turnTo(u,o.x);const g=els.get(u.id)?.querySelector('.body');if(g&&speed<50)g.animate([{transform:'none'},{transform:`translate(${Math.sign(o.x-u.x)*12}px,${Math.sign(o.y-u.y)*12}px)`},{transform:'none'}],{duration:300/speed});await sleep(200);harm(o,obDmg(u,o.k)*vary(),`${u.name} 攻擊`);gain(u,{lv:u.lv},false);await sleep(450)}
/* 木橋燒斷：上面的人被沖到最近的岸上 */
function collapse(x,y){setCell(x,y,'r');say('木橋燒斷了！');pop({x,y},'橋斷了','#ffb04a');const u=unitAt(x,y);if(!u)return;let b=null;for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++)if(at(X,Y).c&&!'Lb'.includes(cell(X,Y))&&!unitAt(X,Y)&&!burning(X,Y)){const d=Math.abs(X-x)+Math.abs(Y-y);if(!b||d<b[0])b=[d,X,Y]}if(b){u.x=b[1];u.y=b[2]}const s=hurt(u,u.max*.12,.3);say(`${u.name} 落水，${s}`)}
/* 電腦：路被城門擋死時，回傳要打的城門 */
function obGoal(u,foes){if(ST().flock)return u.side?fenceGoal(u):null;if(u.side==ST().def||!MAP.some(r=>/[XxN]/.test(r)))return null;const R=field(u,u);if(foes.some(f=>[...DIR,[0,0]].some(([a,b])=>R.has(key(f.x+a,f.y+b))&&canStep(f.x,f.y,f.x+a,f.y+b))))return null;
 const l=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if((cell(x,y)=='X'||cell(x,y)=='N'||u.sub=='ram'&&cell(x,y)=='W'&&dist(u,{x,y})<3)&&DIR.some(([a,b])=>R.has(key(x+a,y+b))))l.push({x,y});return l.sort((a,b)=>dist(u,a)-dist(u,b))[0]||null}
/* 呂布這類守將：兵力掉到一定比例就退回關內 */
const backNow=t=>{const b=ST().back;return b&&!S.ev.back&&t.id==b.id&&!'cLO'.includes(cell(t.x,t.y))?b:null};
async function fallBack(){const b=ST().back;if(!b||S.ev.back)return;const u=get(b.id);if(!u||u.hp<=0||men(u)>b.at||!backNow(u))return;S.ev.back=1;let[x,y]=b.to;const o=unitAt(x,y);if(o){for(const[a,c]of DIR)if(at(x+a,y+c)?.c&&!unitAt(x+a,y+c)){o.x=x+a;o.y=y+c;break}}
 if(speed<50){await talk(u,u.name,b.say)}u.x=x;u.y=y;u.post='stay';u.conf=u.mad=0;say(`${u.name} 退回關內，守住堡壘`);if(speed<50){drawUnits();await sleep(300)}if(speed<50&&b.tip)await talk(who('jy'),'簡雍',b.tip)}
/* ===== 整理地圖：成片的丘陵中間變高山、河上一定留一條燒不掉的路 ===== */
function linked(m,need){const ok=(x,y)=>m[y]?.[x]&&(T[m[y][x]].c||'Xx'.includes(m[y][x])),q=[need[0]],v=new Set([need[0]+'']);while(q.length){const[x,y]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(ok(X,Y)&&!v.has(X+','+Y)){v.add(X+','+Y);q.push([X,Y])}}}return need.every(n=>v.has(n[0]+','+n[1]))}
function shape(map,need,seed=1,wild){const m=map.map(r=>[...r]),busy=new Set(need.map(n=>n[0]+','+n[1])),free=(x,y)=>!busy.has(x+','+y),N=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>m[y+b]?.[x+a]);let r=seed*6151+7;const R=()=>(r=(r*48271)%2147483647)/2147483647;
 for(const[x,y]of need)if(m[y][x]=='r')m[y][x]='a';
 for(let y=0;y<m.length;y++)for(let x=0;x<m[0].length;x++)if(m[y][x]=='m'&&free(x,y)&&N(x,y).filter(c=>!c||'mM'.includes(c)).length>=3){m[y][x]='M';if(!linked(m,need))m[y][x]='m'}
 if(wild)for(let y=0;y<m.length;y++)for(let x=0;x<m[0].length;x++)if('gp'.includes(m[y][x])&&free(x,y)&&N(x,y).includes('r')&&!N(x,y).includes('b')&&R()<.4)m[y][x]='s';
 if(wild=='forest')for(let i=0;i<3;i++){let x=2+Math.floor(R()*12),y=R()<.5?1:9;for(let j=0;j<4;j++){if('gt'.includes(m[y]?.[x])&&free(x,y))m[y][x]='s';x+=Math.floor(R()*3)-1;y+=Math.floor(R()*3)-1}}
 const wood=m.map(l=>l.map(c=>c=='b'?'r':c)),groups=[],done=new Set();for(let y=0;y<m.length;y++)for(let x=0;x<m[0].length;x++)if(m[y][x]=='b'&&!done.has(x+','+y)){const g=[],q=[[x,y]];done.add(x+','+y);while(q.length){const[a,b]=q.pop();g.push([a,b]);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(m[b+j]?.[a+i]=='b'&&!done.has(a+i+','+(b+j))){done.add(a+i+','+(b+j));q.push([a+i,b+j])}}groups.push(g)}
 for(const g of groups){if(linked(wood,need))break;for(const[x,y]of g){m[y][x]='B';wood[y][x]='B'}}
 return m.map(l=>l.join(''))}
{const raw=gmap;gmap=(type,seed,keep=[])=>shape(raw(type,seed,keep),keep.length?keep:[[0,5]],seed,type=='river'||type=='forest'?type:type=='mount'?'mount':0)}
/* ===== 虎牢關：攻城戰樣板 ===== */
PEOPLE.baoxin={id:'baoxin',name:'鮑信',flag:'信',cls:'car',st:[0,0,0,0,0]};POWER.baoxin=[72,70,60,72,72];SHU.push('baoxin');
Object.assign(STAGES.s4,{max:28,def:1,lend:[15,4],goal:'擊退呂布',
 map:['ccccWMMMmttggggg','ccccWmMmttgggggg','ccccWgmttggpppgg','ccccLggxggpppkpg','ccccLpppxppppppp','cOccXppppppppppp','ccccXppppppppppG','ccccLpppxppppppp','ccccLggxggpppppg','ccccWssssggpppgg','ccccWsssssttgggv','ccccWMsssttttggg'],
 us:[[13,5],[12,4],[12,6],[14,5],[14,7],[13,7],[14,4]],back:{id:'lvb',at:.55,to:[1,5],say:'哼，今日先到這裡。關門！',tip:'呂布躲進堡壘了，在裡面會一直恢復傷兵，還很難打。入口只有兩格，快讓攻城車打開缺口！'},
 foe:[['lvb',8,5,{dl:1,hold:4,hpx:1.25}],['zl',7,6,{hold:3}],['gsh',9,4,{hold:2}],['hc',9,7,{hold:2}],['sx',4,4,{cls:'arc',post:'stay',hold:99}],['wx',4,7,{cls:'arc',post:'stay',hold:99}],['xr',3,5,{post:'stay',hold:99}],['lr',3,6,{post:'stay',hold:99}]],
 desc:'呂布在關前迎戰，敗了就會退回關內，把城門關上。關門只有兩格寬，城樓上還有弓兵。劉關張三人同時走到呂布兩格以內，能壓制他的氣勢；壓制過他，而且 18 回合內打贏，能得到神武「束髮紫金冠」。'});
STAGES.s4.pre=[...STAGES.s4.pre.slice(0,4),['jy','呂布若退回關內，城門一關，就只剩兩格寬的入口。弓兵先壓制城樓，攻城車跟在步兵後面。']];
/* ===== 每關出戰人數：小隊突襲 4 人，到虎牢關會戰 12 隊 ===== */
{const more=(k,cap,us=[],foe=[],o={})=>{const s=STAGES[k];s.cap=cap;s.us=[...s.us,...us];s.foe=[...s.foe,...foe];Object.assign(s,o)};
more('s1',5);more('a',4);more('b',5);
more('c',8,[[7,8],[4,7]],[['yz',14,5,{hold:3,opt:7}],['gs',11,2,{hold:3,opt:8}]]);
more('s2',8,[[0,7]],[['hzh',10,3,{hold:4,opt:8}]]);
more('s3',9,[[14,7],[14,3]],[['xr',8,3,{hold:3,opt:9}]]);
more('s4',9,[[15,7],[12,3]],[['lj',7,4,{hold:3}],['wf',9,6,{hold:2}],['lm',3,4,{hold:7,opt:8}],['zj',6,8,{hold:4,opt:9}]],{allies:[['gsz',12,8],['yg',13,8]]})}
for(const k of['s1','s2','s3','a','b','c']){const s=STAGES[k];s.map=shape(s.map,[...s.us,...s.foe.map(f=>[f[1],f[2]]),...(s.chest||[]).map(c=>[c[0],c[1]]),...(s.guest?[[s.guest[1],s.guest[2]]]:[]),...s.map.flatMap((r,y)=>[...r].flatMap((c,x)=>POSTS[c]?[[x,y]]:[]))])}
/* 虎牢關：28×18。原本的小地圖留給演武場的攻城戰。
 中央是兩軍對陣的平原，呂布一個人站在最前面；北邊樹林、南邊丘陵都能繞到側面；關前到城門還有一段路要推攻城車 */
const SIEGE={map:STAGES.s4.map,gate:STAGES.s4.gate};
{const s=STAGES.s4,at={lvb:[15,8,2],zl:[10,5,6],gsh:[11,9,5],hc:[10,12,6],sx:[5,7],wx:[5,10],xr:[4,8],lr:[4,9],lj:[10,7,5],wf:[10,10,5],lm:[4,7,10],zj:[7,9,7]};
s.map=['cccccWMMMmtgtggggtggggggtggM','cccccWMMmggtggggggtggtgggtgg','cccccWmggggggggggggggggggggg','cccccWgtgtggttttggggggggggtg','cccccWggggtgggggtggmgggkgggg','cccccWggggppppppppppgggggggg','cccccLggxgpwpppppppppppppppp','cccccLpppxpppppppppppppppppp','cOcccXpppppppppppppppppppppp','cccccXpppppwpppppppppppppppG','cccccLpppxpppppppppppppppppp','cccccLggxgpppppppwpppppppppp','cccccWggggppppppppppgggggggg','cccccWgsssgggggggggmgggkgggg','cccccWgsstggmmggttggggggggtg','cccccWgggggggggggggggggggggg','cccccWmmggtgggggggvgtggtggtg','cccccWMMmgggggtggggggggggggg'];
s.us=[[21,8],[21,9],[21,7],[21,10],[22,8],[22,10],[23,7],[23,9],[22,6]];s.lend=[24,8];s.allies=[['gsz',21,5],['yg',21,12]];s.back.to=[1,8];s.gate=[5,8,'虎牢關'];s.max=34;s.crown=22;
for(const f of s.foe){const a=at[f[0]];f[1]=a[0];f[2]=a[1];if(a[2])f[3].hold=a[2]}
s.desc=s.desc.replace('18 回合','22 回合');}
/* 汜水關：26×16。河在中間，石橋兩格寬、木橋一格寬，南邊有一處淺灘；橋的兩端都有空地，過了橋才擺得開 */
{const s=STAGES.s3,at={hx:[1,7],lr:[2,7],nf:[3,7],dy:[3,8],hz:[8,6],zc:[9,5],wf:[9,10],lm:[8,8],zj:[8,11],ls:[6,7],fc:[8,3],xr:[7,9]};
s.map=['cccWMMmtggtgggrrgtgggggmMM','cccWmtggtgggtgrrgggtggtggg','cccWtgggggggggrrgggggggggt','cccWggtgggggggrrgggggggggg','cccWgggggppppprrpppppgggtg','cccWgggwgpppppBBpppppggggg','cccWgggggpppppBBpppppggggg','cccFpppppppppprrpppppppppg','cccFpppppppppprrpppppppppg','cccWgggggppppprrpppppggggg','cccWggwwgpppppbbpppppggggg','cccWggwggppppprrpppppgggtg','cccWgggtggggggrrgggggggggt','cccWmtgggvggtgrrgtggvggggg','cccWMmgtggggggssgggggtgtgg','cccWMMmggtggtgrrggtgggggmM'];
s.us=[[17,7],[17,5],[17,9],[18,6],[18,8],[18,10],[19,7],[19,5],[19,9]];s.gate=[3,7,'汜水關'];s.chest=[[1,13,'jingkai']];s.max=24;
for(const f of s.foe){[f[1],f[2]]=at[f[0]];if(f[3]?.zone)f[3].zone=[0,0,2,15]}}
const TIPS={s1:'地形開闊，騎兵好發揮。敵軍步兵多，留意別被卡住。',s2:'城門口很窄，步兵頂住，讓弓兵和策士在後面打。',s3:'中間有河，石橋兩格寬，木橋一格寬，最南邊還有一處淺灘。',s4:'攻城戰。弓兵壓制城樓，步兵護送攻城車。丘陵上的弓兵射得更遠。',a:'敵軍騎兵多，步兵擋在田豫前面。',b:'山路狹窄，騎兵走不快。步兵和弓兵比較好用。',c:'四座村莊離得很遠，騎兵最適合搶先趕到。'};
TIPS.s4='呂布站在最前面。先讓步兵上前擋住他、叫陣，騎兵從北邊樹林或南邊丘陵繞去打後面的人。等他退回關內，再護送投石車過去，把城門打開。';
/* 地形變難走後，第一關稍微放寬 */
for(const f of STAGES.s1.foe){const o={cyz:{dl:0,hold:7},hzh:{hold:3},sz:{hold:6},gs:{hold:4}}[f[0]];f[3]={...f[3],...o,hpx:.9}}
