/* ===== 新版核心規則：要調手感，改這個檔 ===== */
/* 五種能力：統率 武力 專注 智力 精神力 */
const AB=['統率','武力','專注','智力','精神力'];
const POWER={lb:[80,74,72,78,94],gy:[95,97,78,75,82],zf:[85,98,76,40,60],jy:[60,35,64,70,86],zhouc:[72,84,66,36,62],yany:[78,82,68,64,70],xshu:[66,62,72,94,84],liuye:[64,52,50,92,74],
 cyz:[74,80,54,28,46],dm:[68,76,60,24,42],yz:[62,66,50,40,46],hzh:[60,70,58,36,48],sz:[58,70,62,34,46],gs:[62,74,64,30,44],tangz:[52,30,56,70,62],mayy:[58,44,54,62,72],
 yg:[70,74,60,44,54],tk:[72,68,62,66,64],sj2:[64,66,62,48,56],gj:[66,62,60,72,70],fj:[62,64,58,40,52]};
/* 兵種：mv 移動、hp 兵力倍率、atk/def 物理攻防、mdef 法防、die 造成的傷亡裡「陣亡」占多少 */
const KIND2={
 cav:{n:['騎兵','騎兵','騎兵'],mv:[7,7,7],hp:1,atk:6,def:14,mdef:0,die:.3,i:1,s:'平原上跑得最快，打得到前後左右四格'},
 ren:{n:['仁俠','仁俠','仁俠'],mv:[6,6,6],hp:1,atk:4,def:15,mdef:6,die:.3,i:1,sp:1,s:'劉備專屬。騎馬近戰，還能學治療、增益和計策'},
 inf:{n:['步兵','步兵','步兵'],mv:[4,4,4],hp:1.2,atk:4,def:26,mdef:0,die:.4,i:2,s:'打得到周圍八格。敵軍走到他前後左右就得停下，不能穿過。護衛：前後左右的友軍（步兵除外）被普通攻擊時，替他擋下，傷害減 25%，每回合 1 次'},
 arc:{n:['弓兵','弓兵','弓兵'],mv:[4,4,4],hp:.9,atk:4,def:6,mdef:0,die:.2,i:3,rg:[2,3],s:'遠距離攻擊，等級越高射得到的格子越多'},
 sch:{n:['策士','策士','策士'],mv:[5,5,5],hp:.8,atk:-8,def:5,mdef:10,die:.2,i:4,sp:1,s:'會用計攻擊，也會治療，但威力普通。15 級可以轉職成軍師或軍醫'},
 ce:{n:['軍師','軍師','大軍師'],mv:[4,4,5],hp:.75,atk:-12,def:2,mdef:10,die:.2,i:4,sp:1,s:'專精用計攻擊，兵少了威力也不太會降'},
 sup:{n:['軍醫','軍醫','神醫'],mv:[5,5,6],hp:.8,atk:-6,def:6,mdef:10,die:.2,i:4,sp:1,s:'專精救回傷兵、替友軍上增益'},
 car:{n:['投石車','投石車','投石車'],mv:[3,3,3],hp:.7,atk:46,def:-6,mdef:0,die:.35,i:0,rg:[3,5],s:'距離 3 到 5 格的物理攻擊，貼身打不到'}};
/* 弓兵的射程成長：f(橫距,直距) 決定射得到哪些格子；sp 波及 1 十字 2 九宮格 */
const BOW=[
 {lv:1,t:'前後左右四個點（隔一格）',f:(x,y)=>x+y==2&&x*y==0},
 {lv:5,t:'加上四個斜角，共 8 格',f:(x,y)=>x+y==2},
 {lv:10,t:'前後左右再遠一格，共 12 格',f:(x,y)=>x+y==2||x+y==3&&x*y==0}];
const CBOW=[{lv:15,t:'距離 1、2 全部，前後左右再遠一格，共 16 格，貼身也能射',f:(x,y)=>x+y==1||x+y==2||x+y==3&&x*y==0}];
const LBOW=[
 {lv:15,t:'距離 2 到 4 全部，加上直線第 5 格，共 40 格',f:(x,y)=>x+y>=2&&x+y<=4||x+y==5&&x*y==0},
 {lv:20,t:'距離 2 到 5 全部，共 56 格',f:(x,y)=>x+y>=2&&x+y<=5},
 {lv:30,t:'距離 2 到 5 全部，加上直線第 6 格，共 60 格',f:(x,y)=>x+y>=2&&x+y<=5||x+y==6&&x*y==0}];
LBOW.R=lv=>lv>=20?5:4;
const RULE={
 base:88,phys:1.3,mbase:80,magic:1.15,min:15, // 傷害＝底數＋(攻－防)×係數
 lowP:.4,lowM:.85,      // 兵力快歸零時剩下的攻擊力：物理 40%，法術 85%
 dieM:.1,               // 法術造成的陣亡比例
 counter:.7,crit:1.5,splash:.5,parry:[10,.5,3,50],parryC:[6,.3,2,30],/* 騎兵的招架：只有其他兵種的六成，最高 30% */critP:[8,.4,3,50],
 foePt:.5,regen:.22,// 每回合傷兵歸隊＝傷兵×精神力%×regen
 mpBack:v=>Math.round(v>=80?10+(v-80)/3:10-(80-v)/10), // 每回合 MP 回復：精神力 80 回 10，以上每 3 點多 1

 bean:120,recruit:1,cure:.25, // 傷藥、徵兵每人金、療傷每人金
 adv:{cavinf:1.2,infarc:1.2,arccav:1.2,infcav:.85,arcinf:.85,cavarc:.85}};
/* 難度：sea 敵將多幾成、wave 每批增援多幾人、hp 敵軍兵力、dmg 敵軍傷害、gr 裝備品質、last 兵少時攻擊力少掉的部分減幾成、gold 賞金 */
const DIFF=[{n:'普通',sea:0,wave:0,hp:1,dmg:1,dl:0,gr:0,last:0,gold:1,d:'敵軍照原本的人數。'},
 {n:'困難',sea:.25,wave:1,hp:1,dmg:1,dl:0,gr:0,last:.25,gold:1.25,d:'敵將多四分之一，每批增援多 1 隊。兵快打光時會死鬥，攻擊力掉得比較少。賞金加 25%。'},
 {n:'修羅',sea:.5,wave:2,hp:1.05,dmg:1,dl:0,gr:0,last:.4,gold:1.5,d:'敵人海：敵將多一半，每批增援多 2 隊。兵力加 5%，死鬥更兇。賞金加 50%。'}];
/* 增益：t 持續回合（沒寫是 3）、far 施法距離多幾格 */
/* 法術：lv/ab 學習門檻（計策看智力、治療和增益看精神力）、c 威力、r 範圍 0 單體 1 十字 2 九宮格 */
for(const k in SP)delete SP[k];Object.assign(SP,{
 fire1:{n:'火計一',w:'ce',lv:1,ab:60,mp:20,c:1,r:0,el:'fire',price:0,col:'#ff8a3c'},fire2:{n:'火計二',w:'ce',lv:10,ab:75,mp:34,c:1.05,r:1,el:'fire',price:700,col:'#ff7a2c'},fire3:{n:'火計三',w:'ce',lv:25,ab:88,mp:50,c:1.2,r:2,el:'fire',price:1800,col:'#ff5a2c'},
 wat1:{n:'水計一',w:'ce',lv:1,ab:65,mp:22,c:1.35,r:0,el:'water',price:150,col:'#8fd8ff'},wat2:{n:'水計二',w:'ce',lv:12,ab:80,mp:36,c:1.35,r:1,el:'water',price:900,col:'#6fc0f0'},wat3:{n:'水計三',w:'ce',lv:28,ab:90,mp:52,c:1.5,r:2,el:'water',price:2200,col:'#4fa8e8'},
 roc1:{n:'山崩一',w:'ce',lv:1,ab:65,mp:22,c:1.35,r:0,el:'rock',price:150,col:'#e0c08a'},roc2:{n:'山崩二',w:'ce',lv:12,ab:80,mp:36,c:1.35,r:1,el:'rock',price:900,col:'#cfa86a'},roc3:{n:'山崩三',w:'ce',lv:28,ab:90,mp:52,c:1.5,r:2,el:'rock',price:2200,col:'#b98c4a'},
 con1:{n:'混亂一',w:'ce',lv:1,ab:70,mp:25,c:0,r:0,el:'conf',hit:55,price:200,col:'#d6a5ff'},con2:{n:'混亂二',w:'ce',lv:14,ab:82,mp:40,c:0,r:1,el:'conf',hit:55,price:1000,col:'#d6a5ff'},con3:{n:'混亂三',w:'ce',lv:30,ab:92,mp:56,c:0,r:2,el:'conf',hit:60,price:2400,col:'#d6a5ff'},
 sup1:{n:'治療一',w:'sup',lv:1,ab:50,mp:20,c:1,r:0,heal:1,price:0,col:'#8df0ae'},sup2:{n:'治療二',w:'sup',lv:10,ab:70,mp:34,c:1.1,r:1,heal:1,price:700,col:'#8df0ae'},sup3:{n:'治療三',w:'sup',lv:25,ab:85,mp:50,c:1.4,r:2,heal:1,price:1800,col:'#8df0ae'},
 atk1:{n:'鼓舞一',w:'sup',lv:1,ab:60,mp:18,r:0,heal:1,buff:'atk',v:20,price:120,col:'#ffb27a'},atk2:{n:'鼓舞二',w:'sup',lv:15,ab:78,mp:32,r:1,heal:1,buff:'atk',v:30,t:4,far:1,price:900,col:'#ffb27a'},
 def1:{n:'堅陣一',w:'sup',lv:1,ab:60,mp:18,r:0,heal:1,buff:'def',v:20,price:120,col:'#9ecbff'},def2:{n:'堅陣二',w:'sup',lv:15,ab:78,mp:32,r:1,heal:1,buff:'def',v:30,t:4,far:1,price:900,col:'#9ecbff'},
 cri1:{n:'銳氣一',w:'sup',lv:1,ab:60,mp:18,r:0,heal:1,buff:'crit',v:20,price:120,col:'#ffe27a'},cri2:{n:'銳氣二',w:'sup',lv:15,ab:78,mp:32,r:1,heal:1,buff:'crit',v:30,t:4,far:1,price:900,col:'#ffe27a'},
 fak1:{n:'偽報一',w:'ce',lv:1,ab:70,mp:25,c:0,r:0,el:'fake',hit:60,price:200,col:'#f0b85a'},fak2:{n:'偽報二',w:'ce',lv:14,ab:82,mp:40,c:0,r:1,el:'fake',hit:55,price:1000,col:'#f0b85a'},
 slo1:{n:'遲滯一',w:'ce',lv:1,ab:60,mp:16,c:0,r:0,el:'slow',hit:80,price:120,col:'#c8c8c8'},slo2:{n:'遲滯二',w:'ce',lv:12,ab:75,mp:28,c:0,r:1,el:'slow',hit:75,price:700,col:'#c8c8c8'},
 sea1:{n:'封計一',w:'ce',lv:1,ab:65,mp:20,c:0,r:0,el:'seal',hit:65,price:150,col:'#9fb4e0'},sea2:{n:'封計二',w:'ce',lv:14,ab:80,mp:34,c:0,r:1,el:'seal',hit:60,price:800,col:'#9fb4e0'},
 spd1:{n:'疾行一',w:'sup',lv:1,ab:60,mp:16,r:0,heal:1,buff:'mv',v:2,price:120,col:'#a6e06a'},spd2:{n:'疾行二',w:'sup',lv:15,ab:78,mp:28,r:1,heal:1,buff:'mv',v:3,t:4,far:1,price:900,col:'#a6e06a'},
 cln1:{n:'清心一',w:'sup',lv:1,ab:60,mp:14,r:0,heal:1,clean:1,price:100,col:'#e8f4ff'},cln2:{n:'清心二',w:'sup',lv:12,ab:75,mp:24,r:2,heal:1,clean:1,price:600,col:'#e8f4ff'},
 // 滅火：any＝每種兵種都能學，智力門檻低
 out1:{n:'滅火一',w:'ce',any:1,lv:1,ab:30,mp:10,c:0,r:1,el:'out',price:80,col:'#7fd0ff'},out2:{n:'滅火二',w:'ce',any:1,lv:8,ab:45,mp:16,c:0,r:2,el:'out',price:300,col:'#7fd0ff'},
 // 天變：打過關卡才學得到，只有策士能用（sky.js）
 wnd1:{n:'喚風',w:'ce',wx:'wind',lv:5,ab:65,mp:24,c:0,r:0,el:'wx',price:400,col:'#a8ecd0'},rai1:{n:'祈雨',w:'ce',wx:'rain',lv:10,ab:70,mp:40,c:0,r:0,el:'wx',price:900,col:'#8fc4ff'}});
/* 擾敵法術：f 狀態欄位、v 回合數（含施放那回合）、t 打中時的字、mind 沉著的人免疫 */
const SPST={conf:{f:'conf',v:2,t:'混亂',n:'陷入混亂',d:'讓敵軍混亂，下一回合不能行動',mind:1},fake:{f:'mix',v:1,t:'中計',n:'中了偽報',d:'敵軍下一回合會亂打附近的部隊，七成五打自己人',mind:1},slow:{f:'slow',v:3,t:'遲緩',n:'走不快了',d:'敵軍移動力減 2，2 回合'},seal:{f:'seal',v:3,t:'封計',n:'被封住戰術',d:'敵軍不能用戰術和法術，2 回合'}};
const sick=u=>u.conf||u.mix||u.psn||u.seal||u.slow||u.brn||u.bld;
/* 策士 15 級前的法術都能學；軍師、軍醫只留對方最基本的一級法術。威力：本行 1，策士計策九成、治療八成，非本行七成 */
const PROMO=15, usable=(cls,k)=>{const s=SP[k];return s?.wx?['ce','sch','sup'].includes(cls):s?.w=='ge'?cls=='ge':!!s&&(!!s.any||s.w==cls||cls=='kin'||(cls=='ren'||cls=='sch')&&s.lv<PROMO||(cls=='ce'||cls=='sup')&&s.lv==1)}, spMul=(cls,k)=>SP[k].w==cls?1:cls=='ren'||cls=='kin'?SP[k].heal?.85:.9:cls=='sch'?SP[k].heal?.8:.9:.7;
const BUFF={atk:['攻','物理攻擊傷害','#c8522a'],def:['守','受到的物理傷害減少','#2f6fae'],crit:['銳','暴擊率','#b08a1c'],mv:['速','移動力','#4a7a3a']}, bfTxt=(k,v)=>`${BUFF[k][1]}${k=='def'?'':'加'} ${v}${k=='mv'?'':'%'}`;
let spTxt=k=>{const s=SP[k];return `${['單體','十字範圍','九宮格範圍'][s.r]}，MP ${s.mp}。${s.el=='out'?'撲滅範圍內的火，2 回合內燒不起來。沒有著火的地方也可以先潑水':s.buff?`${bfTxt(s.buff,s.v)}，${s.t||3} 回合${s.far?`，施法距離多 ${s.far} 格`:''}${s.r?'，範圍內只對我軍有效':''}`:s.clean?'解除混亂、偽報、中毒、灼燒、流血、封計、遲緩；從混亂恢復的人可以馬上行動':s.heal?`救回傷兵，威力 ${s.c}${s.r?'，範圍內只對我軍有效':''}`:SPST[s.el]?SPST[s.el].d:`威力 ${s.c}${s.el=='water'?'，施法的人要站在水邊，會澆熄範圍內的火':s.el=='rock'?'，目標要在丘陵上或山邊':'，目標要在草地、樹林、村莊或據點上，可能讓地面起火。在樹林裡威力加二成'}`}`};
/* 人物與關卡 */
{const c=CLS.cav,copy=(k,o)=>CLS[k]={...c,...o};for(const k in KIND2)copy(k,{n:KIND2[k].n[0],i:KIND2[k].i,sp:KIND2[k].sp?['x']:undefined,g:'AAAAA'});
 const kind={lb:'ren',gy:'cav',zf:'cav',jy:'sup',zhouc:'inf',yany:'arc',xshu:'ce',liuye:'car',cyz:'inf',dm:'inf',yz:'inf',hzh:'arc',sz:'arc',gs:'cav',tangz:'ce',mayy:'sup',zjg:'cav',yg:'inf',tk:'inf',sj2:'arc',gj:'ce',fj:'sup'};
 PEOPLE.xshu={id:'xshu',name:'徐庶',flag:'庶'};PEOPLE.liuye={id:'liuye',name:'劉曄',flag:'曄'};PEOPLE.tangz={id:'tangz',name:'唐周',flag:'唐'};PEOPLE.mayy={id:'mayy',name:'馬元義',flag:'義'};HUANG.push('tangz','mayy');SHU.push('xshu','liuye');
 for(const k in kind){PEOPLE[k].cls=kind[k];PEOPLE[k].st=[0,0,0,0,0]}}
const TEAM=['lb','gy','zf','jy','zhouc','yany','xshu','liuye'], LENT=['zhouc','yany','xshu','liuye'];
Object.assign(STAGES.s1,{cap:6,max:14,us:[[2,6],[3,5],[3,7],[1,7],[2,5],[1,6]],gold:[900,450],
 foe:[['cyz',13,2,{dl:1,hold:6}],['dm',10,4,{hold:3}],['yz',10,7,{hold:2}],['hzh',12,5,{hold:2}],['gs',12,8,{hold:3}],['sz',12,3,{hold:5}],['tangz',13,6,{hold:3}],['mayy',14,3,{hold:6}]]});

/* ===== 據點：第一個停上去的一方得到補給，每場一次；之後站在上面還有每回合的效果 ===== */
Object.assign(T,{D:{...T.v,n:'道觀',f:'#cdb873'},G:{...T.v,n:'糧倉',f:'#cdb873'}});
const POSTS={
 v:{n:'村莊',gold:150,t:'150 金',stay:'每回合 40 名傷兵歸隊'},
 k:{n:'兵營',cure:150,t:'自己和 2 格內友軍各 150 名傷兵歸隊',stay:'每回合 40 名傷兵歸隊'},
 D:{n:'道觀',mp:30,t:'全軍 MP 回復 30',stay:'每回合 40 名傷兵歸隊，MP 多回復 12'},
 G:{n:'糧倉',bean:2,t:'傷藥 2 份',stay:'每回合 40 名傷兵歸隊'}};
{const put=(y,x,c)=>{const m=STAGES.s1.map;m[y]=m[y].slice(0,x)+c+m[y].slice(x+1)};
 put(1,13,'w');put(1,14,'w');put(2,14,'w');   // 帳篷只留主將腳下那一座
 put(2,8,'D');put(9,12,'G');put(10,10,'v');put(4,8,'k')}

/* ===== 自動成長的總量：每級 2 點。同一種越加越貴，最多加 30；加到 20 得到特技 ===== */
const PT={per:2,cap:30,skill:20,cost:a=>a<10?1:a<20?2:3,reset:15}; // reset：洗點費用＝等級×15 金
/* 各兵種自動成長的比重：統 武 敏 智 精 */
const PLAN={ren:[2,3,1,1,2],cav:[2,3,2,0,1],inf:[3,2,1,0,1],arc:[1,3,2,0,1],sch:[1,0,0,2,2],ce:[1,0,0,3,2],sup:[2,0,1,0,3],car:[2,3,0,0,1]};

/* ===== 步兵戰法「叫陣」：r 範圍、cd 用完後第幾回合能再用、cut 物理減傷、hit 成功率 ===== */
const YELL={n:'叫陣',r:lv=>lv>=10?3:2,mp:18,cut:.25,hit:d=>Math.round(clip(85-((d.ab[3]+d.ab[4])/2-50)*.7,20,95))};

/* ===== 騎兵「衝鋒」、弓兵「火箭」 ===== */
const CHG={n:'衝鋒',max:lv=>lv>=10?7:5,mul:.7,per:.1,mp:22}, FAR={n:'火箭',mul:.8,mp:20,ign:lv=>lv>=10?20:0};
const TACS={inf:(lv,n)=>`戰法「叫陣」：${n||YELL.r(lv)} 格內的敵軍只能攻擊他`,cav:(lv,n)=>`戰法「衝鋒」：移動前後都能用，沿直線一直衝 ${n||CHG.max(lv)} 格，路上的敵軍全部受到攻擊。威力從 ${CHG.mul*100}% 起，每多跑一格加 ${CHG.per*100}%`,arc:lv=>`戰法「火箭」：傷害八成，目標要在草地、樹林、村莊或據點上，可能讓那一格起火${lv>=10?'，起火率加 20%':''}`};
/* ===== 火與風 =====
 FLAME：地形 → ig 被火攻擊時的起火率、sp 火勢蔓延過來的機率、t 燒幾回合、hurt 每回合損失兵力上限的比例。沒列到的地形（河、橋、城）不會起火 */
const FLAME={t:{ig:75,sp:60,t:3,hurt:.12},g:{ig:40,sp:24,t:2,hurt:.08},p:{ig:15,sp:8,t:2,hurt:.08},w:{ig:8,sp:4,t:1,hurt:.08},m:{ig:20,sp:12,t:2,hurt:.08},v:{ig:30,sp:20,t:2,hurt:.08},k:{ig:30,sp:20,t:2,hurt:.08},D:{ig:30,sp:20,t:2,hurt:.08},G:{ig:40,sp:25,t:2,hurt:.08}};
/* 風：往 DIR 的方向吹。down 下風、side 兩側、up 上風的蔓延倍率 */
const WIND=[{n:'無風',down:.35,side:.35,up:.35},{n:'微風',down:1,side:.25,up:0},{n:'強風',down:1.5,side:.35,up:0}], WDIR=[['西風','往東吹','→'],['東風','往西吹','←'],['北風','往南吹','↓'],['南風','往北吹','↑']];

/* ===== 掩蔽：站在這些地形上，受到的物理傷害減少；起火時沒有效果 ===== */
const COVER={t:.2,m:.2,v:.25,k:.25,D:.25,G:.25,F:.25};


/* ===== 二轉：15 級選一條路，30 級「精通」得到絕技 =====
 每種都有一個強項、一個弱點。base 原本的兵種，good/bad 強弱說明，ult 絕技 */
const SUB={}, MASTER=30, ULTMP=36;
{const add=(k,base,n,o)=>SUB[k]={...KIND2[base],base,n:[n,n,n],...o};
add('hvy','inf','重步兵',{mv:[3,3,3],hp:1.3,def:42,atk:17,mdef:-5,cut:.4,s:'防禦最高，叫陣時物理傷害減 40%，每回合可以護衛 2 次。怕法術，每回合只能走 3 格',good:'物理防禦最高',bad:'怕法術、走得很慢'});
add('pike','inf','槍兵',{mv:[5,5,5],hp:1.1,def:19,atk:3,s:'周圍八格都能卡位，直線可以多打一格。反過來剋騎兵，但是怕弓兵',good:'剋騎兵，攻擊和卡位範圍大',bad:'怕弓兵'});
add('lcv','cav','輕騎',{mv:[9,9,10],hp:.9,def:16,atk:6,s:'跑得最快。打了就跑：攻擊完還能再走 5 格。夾擊：友軍普通攻擊他身旁（前後左右）的敵人時，他跟著打一下，威力九成，每回合最多 2 次。兵少，不耐打',good:'打了就跑，會夾擊',bad:'兵少、不耐打'});
add('icv','cav','鐵騎',{mv:[6,6,6],hp:1.2,def:28,atk:11,s:'人馬都披重甲，不怕弓箭（弓兵打他沒有加成），衝鋒會把敵人撞退一格。走得比其他騎兵慢',good:'防禦高、不怕弓箭，衝鋒撞退敵人',bad:'沒有明顯弱點，但是走得慢、徵兵貴'});
add('cbw','arc','弩兵',{mv:[4,4,4],hp:.9,def:8,atk:4,vol:.49,s:'每次攻擊射兩箭，每箭威力 49%。沒有最短距離，被貼身也能反擊。射程不會再成長',good:'一次射兩箭，貼身也能打，貫射打穿一直線',bad:'射程不再成長'});
add('lbw','arc','長弓兵',{mv:[4,4,4],hp:.88,def:2,atk:0,s:'射得最遠，箭雨打十字範圍（旁邊的敵軍受一半傷害），火箭會讓十字範圍起火。被貼身時不能還手，受到的傷害加兩成',good:'射程最遠，打十字範圍',bad:'被貼身很弱'});
add('kin','ren','仁君',{mv:[7,7,7],hp:1.08,def:20,atk:8,mdef:10,s:'劉備專屬。攻擊周圍八格，治療、增益和攻擊計策都能學，法術威力約九成',good:'攻擊周圍八格，攻擊計策也能學',bad:'法術威力比軍師、軍醫低一成'});
add('ram','car','衝撞車',{mv:[4,4,4],hp:1.15,def:30,atk:8,rg:undefined,rgd:35,s:'撞城門傷害最高，也只有它能在城牆上撞出缺口。頂棚擋箭，遠距物理傷害減 35%。要貼著打，打人普通',good:'撞破城門和城牆，不怕箭',bad:'要貼近，打人普通'});
add('treb','car','巨型投石車',{mv:[2,2,2],hp:.75,def:-6,atk:44,rg:[3,6],s:'距離 3 到 6 格，打十字範圍，不分敵我，城樓也打得到。走得最慢，貼身不能還手',good:'射程遠，攻擊十字範圍',bad:'會砸到自己人，走得最慢，貼身打不到'})}
const subsOf=c=>Object.keys(SUB).filter(k=>SUB[k].base==c), baseOf=k=>SUB[k]?.base||k;
const PRC={n:'貫射',mul:.9,mp:22,len:5};
const ULT={
 hvy:{n:'鐵壁',d:'自己和 2 格內的友軍，受到的物理傷害減 40%，3 回合。用完還能移動和攻擊',now:1},
 pike:{n:'橫掃千軍',d:'攻擊範圍內所有敵軍各打一次，威力九成，對方不能反擊',now:1,mul:.9},
 lcv:{n:'疾風',d:'這回合可以行動兩次',now:1},
 icv:{n:'踏陣',d:'沿直線衝過最多 6 格，路上的敵軍都受到攻擊，一半機率混亂。要有空格可以停',mul:1},
 cbw:{n:'連珠弩',d:'對一個敵軍連射四箭，每箭威力 55%，對方不能反擊',mul:.55},
 kin:{n:'仁德天下',d:'自己和 3 格內的友軍，各有一半傷兵歸隊，並解除混亂、中毒、封計、遲緩',now:1},
 ram:{n:'破城槌',d:'身旁一段城門、城牆或拒馬直接撞毀，旁邊的敵軍一半機率混亂',now:1},
 treb:{n:'天降巨石',d:'射程內選一格，九宮格內不分敵我都受到攻擊，威力全滿',mul:1},
 lbw:{n:'箭雨',d:'射程內選一格，九宮格內的敵軍都受到攻擊，威力八成',mul:.8}};
/* 輕騎「打了就跑」：攻擊完還能再走幾格 */
const HITRUN=5;
