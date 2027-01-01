/* ===== 第一章：武將轉換、關卡、山賊、商店 ===== */
Object.defineProperty(globalThis,'CAP',{get:()=>typeof P=='undefined'?10:P?.done?.x4&&!window.NO3?22:P?.done?.s4&&!window.NO2?20:10}); // 等級上限：第一章 10、第二章 20、第三章先開到 22，之後改 30
/* 舊兵種換成新六種；沒寫的依舊兵種自動對應 */
{const old={ban:'inf',dao:'ce',feng:'sup',lord:'cav',hac:'arc'},ov={zl3:'inf',zy:'cav',sg:'cav',gh:'cav',pyz:'cav',ls:'sup',zjg:'inf',yg:'cav',jy:'sch'};
 const NEW={gaoy:['高誘','誘',[56,40,62,88,80],'sch'],
  // 黑山諸部的頭目，都是史書上有名字的
  znj:['張牛角','牛',[74,78,56,36,52],'inf'],lgong:['雷公','雷',[66,80,54,28,46],'inf'],fuyun:['浮雲','雲',[56,68,76,44,50],'cav'],baique:['白雀','雀',[56,66,72,46,52],'arc'],yangf:['楊鳳','鳳',[70,72,64,52,56],'cav'],ldm:['李大目','目',[62,74,60,34,46],'arc'],
  qnj:['青牛角','青',[68,74,52,30,48],'inf'],wulu:['五鹿','鹿',[60,68,62,40,52],'cav'],digen:['羝根','羝',[60,66,54,48,58],'sup'],kuq:['苦蝤','蝤',[54,52,58,66,56],'ce'],pinghan:['平漢','漢',[64,68,56,42,52],'inf'],zbq:['張白騎','騎',[64,76,74,40,48],'cav'],zzb:['左髭丈八','髭',[66,78,50,30,44],'inf'],dahong:['大洪','洪',[58,64,56,44,50],'arc'],yuanc:['緣城','緣',[56,54,56,64,58],'ce'],sli:['司隸','隸',[60,64,60,50,54],'arc']};
 for(const k in NEW){const[name,flag,ab,cls]=NEW[k];PEOPLE[k]={id:k,name,flag,cls,st:[0,0,0,0,0]};POWER[k]=ab;ov[k]=cls;if(k!='gaoy')WILD.push(k)}SHU.push('gaoy');
 for(const k in PEOPLE){const p=PEOPLE[k];POWER[k]??=[p.st[2],p.st[0],p.st[3],p.st[1],Math.round((p.st[1]+p.st[4])/2)];p.cls=ov[k]||(KIND2[p.cls]?p.cls:old[p.cls]||'inf')}
 Object.assign(POWER,{gsy:[66,78,68,60,66],ty:[82,74,68,74,68],qz:[74,80,74,66,66],zjg:[72,74,58,56,60]})}
Object.assign(LOOK,{gaoy:{robe:'#5a7f98',trim:'#ece4cc',skin:'#f0c8a4',beard:'#2c211c',b:1},zjg:{robe:'#6a5a86',trim:'#e0d0a0',skin:'#e0b18a',beard:'#1c1512',b:2}});
const START=['lb','gy','zf','jy','zjg','gsy','gaoy'];
{const S1=STAGES.s1,S2=STAGES.s2,S3=STAGES.s3,S4=STAGES.s4,A=STAGES.a,B1=STAGES.b,C1=STAGES.c,D=(o,x)=>Object.assign(o,x),put=(st,y,x,c)=>{const m=st.map;m[y]=m[y].slice(0,x)+c+m[y].slice(x+1)};
 for(const k in STAGES)if(!['s1','s2','s3','s4','m','a','b','c'].includes(k))delete STAGES[k];
 D(S1,{need:[],lv:[1,3],max:14,chest:[[8,1,'huxin']],win:{gold:900,iron:2,drop:[1]},
  desc:'黃巾賊程遠志領兵犯涿郡。劉關張桃園結義後的第一戰。',
  pre:[['','大興山下，黃巾軍旗遍野。領頭的是程遠志，手下號稱五萬人。'],['zf','大哥、二哥！程遠志帶人殺到大興山下了！'],['zjg','校尉鄒靖，奉命守涿郡。步卒雖不多，擋在前面不成問題。'],['gsy','在下公孫越，家兄公孫瓚與玄德公同窗，命我帶弓手前來助陣。'],['gaoy','學生高誘，盧植先生門下。先生說，玄德師兄若舉兵，叫我帶兵書來幫忙。'],['lb','此戰不為功名，只為身後的鄉親。憲和，勞你在後頭照應傷者。'],['jy','放心。只是玄德，你可別衝得比雲長還快，你若倒下，大家就散了。']],
  post:[S1.post[0],{who:'zf',ask:'大哥，這些降兵怎麼處置？',opts:[['發給糧食，讓他們回鄉',2,['lb','都是活不下去的百姓。給些糧，回家種田去吧。']],['收編入伍',0,['lb','願意留下的，就跟著我們殺賊贖罪。'],{men:200}]]},['','中山富商張世平、蘇雙敬重三人義氣，贈良馬與鑌鐵。'],['jy','涿郡的鐵匠說，只要找到圖紙、湊齊鑌鐵，他能打出傳世的兵器。山賊頭目手裡，常藏著好鐵。']]});
 D(S2,{chest:[[13,8,'taiping']],need:['s1'],lv:[3,5],join:null,cap:7,win:{gold:1200,iron:1,drop:[2],uni:['jiujie']},desc:'盧植圍張角於廣宗。張角、張寶會用火計和混亂，前排要小心。',
  pre:[S2.pre[0],S2.pre[1],['gaoy','先生蒙冤，學生更要替他打完這一仗。'],['jy','張角兄弟擅長妖術，陷入混亂的人動彈不得。別讓雲長、翼德單獨衝太前面。']],
  foe:[['zj3',14,5,{dl:1,hold:9,zone:[12,0,15,11]}],['zb',9,4,{hold:3}],['zl3',12,6,{hold:9,zone:[12,0,15,11]}],['bc',7,4,{hold:2}],['pt',7,7,{hold:2}],['zmc',8,5,{hold:2}],['sz',9,6,{hold:3}],['yz',11,5,{post:'stay',hold:99}],['pyz',11,6,{post:'stay',hold:99}],['gs',9,2,{hold:4,opt:7}]]});
 D(STAGES.m,{need:['s2'],win:{gold:300},pre:STAGES.m.pre.map(l=>Array.isArray(l)?l:{...l,opts:[['分出自家軍糧（傷藥減 1）',2,l.opts[0][2],{beans:-1}],l.opts[1]]})});
 D(S3,{chest:[[1,9,'jingkai']],need:['m'],lv:[5,8],cap:7,max:18,win:{gold:1500,iron:2,drop:[2],uni:['duan']},
  foe:[['hx',1,5,{dl:2,hold:10,zone:[0,0,2,11],avoid:'gy'}],['hz',7,4,{hold:3}],['zc',10,4,{hold:2}],['wf',10,6,{hold:2}],['lm',9,5,{hold:2}],['zj',9,8,{hold:3}],['ls',6,5,{hold:4}],['nf',3,5,{dl:1,post:'stay',hold:99}],['dy',3,6,{dl:1,post:'stay',hold:99}],['lr',2,5,{hold:10,zone:[0,0,2,11]}],['fc',9,2,{hold:4,opt:7}]],
  post:[['','關羽提著華雄的首級回營，案上那杯酒，還是溫的。'],['lb','二弟之勇，天下皆知了。但董卓身邊，還有一個人。']]});
 D(S4,{need:['s3'],lv:[8,10],cap:7,last:'漁陽、平原的任務',win:{gold:2500,iron:2,drop:[2,2],uni:['tuntou']},
  desc:'人中呂布。讓劉關張三人同時走到他兩格以內，就能壓制他的氣勢。9 回合內打贏並壓制他，能得到神武「束髮紫金冠」。',
  foe:[['lvb',7,5,{dl:1,hold:5,hpx:1.3}],['zl',6,3,{hold:4}],['gsh',9,6,{hold:2}],['wx',8,5,{hold:2}],['hc',9,3,{hold:4}],['sx',6,8,{hold:4}],['lr',5,6,{hold:6}],['xr',4,5,{post:'stay',hold:99}]]});
 put(S4,5,15,'p');put(S4,6,15,'G');
 D(A,{chest:[[13,9,'liguang']],need:['s1'],lv:[2,9],cap:6,us:[[1,6],[1,5],[2,7],[0,6],[0,5],[2,5]],win:{gold:700,iron:1,drop:[1],recruit:'ty',uni:['xiongj']},desc:'烏桓騎兵南下，少年田豫死守漁陽。田豫撐到最後就會加入；他若撤退，可以再挑戰。過了虎牢關就錯過了。',
  post:[['ty','玄德公待人以誠，田豫願隨左右。這把劍是家中祖傳的，聽說本來有兩把，就當見面禮。']]});
 D(B1,{need:['s2'],lv:[3,9],chest:[[4,1,'boots'],[14,10,'bihuo']],win:{gold:900,iron:2,drop:[2]},desc:'黑山賊盤據的山谷裡有兩口寶箱，是從前的將軍陪葬的東西。擊退張燕前，記得派人走到寶箱上。'});
 D(C1,{chest:[[2,0,'hushen']],need:['s1'],lv:[2,9],win:{gold:700,iron:1,drop:[1],village:1},desc:'管亥四處劫村。先走進村莊就能護住它，被賊兵先到就會被搶。護住 2 座，牽招會來投效；4 座全護住，能得到一卷圖紙。過了虎牢關就錯過了。',
  foe:[['gh',14,3,{dl:1,hold:4}],['xh',14,7,{raid:1,hold:2}],['sj',1,3,{raid:1,hold:3}],['pyz',14,1,{raid:1,hold:3}],['hzh',13,4,{hold:2}],['zmc',7,2,{hold:3}],['bc',13,9,{hold:2,opt:6}]]})}
/* ----- 大地圖：城、關、山賊點 ----- */
const ndp=(n,lon,lat)=>({n,x:(lon-98)*38.5,y:(43-lat)*32,den:1});
Object.assign(NODES,{jds:ndp('軍都山',116.35,40.55),ybp:ndp('右北平',118.6,39.9),bgo:ndp('白溝',117.45,38.55),zsh:ndp('中山道',114.95,38.75),jyz:ndp('鉅野澤',116.7,35.55),lls:ndp('林慮山',113.5,36.35)});
for(const k in NODES)if(!NODES[k].den&&!['zhuo','yy','py','gz','hs','sz','ss','hl'].includes(k))delete NODES[k];
ROADS.length=0;ROADS.push(['zhuo','yy'],['zhuo','gz'],['zhuo','py'],['py','gz'],['gz','hs'],['zhuo','hs'],['gz','sz'],['sz','ss'],['ss','hl'],['jds','zhuo'],['jds','yy'],['ybp','yy'],['bgo','zhuo'],['bgo','py'],['zsh','zhuo'],['zsh','hs'],['jyz','py'],['jyz','sz'],['lls','hs'],['lls','sz']);
const DENS={jds:{need:'s1',ty:'mount'},bgo:{need:'s1',ty:'river'},zsh:{need:'s1',ty:'forest'},ybp:{need:'s1',ty:'field'},jyz:{need:'s2',ty:'river'},lls:{need:'s2',ty:'mount'}};
for(const k in DENS)NODES[k].need=DENS[k].need;
const DENMAX=()=>P.done.x1?4:P.done.s2?3:2, DENWAIT=2; // 同時最多幾處；清完後再打幾場仗會換地方出現
const CHIEF=['znj','lgong','yangf','zbq','zzb','qnj','yd','sg','gd'], GANG=['fuyun','baique','ldm','wulu','digen','kuq','pinghan','dahong','yuanc','sli','br','zn','lgong','qnj'];
/* 山賊陣形：步兵擋前面、騎兵護兩翼、弓兵在中段、策士和軍醫在最後 */
const GANGK={inf:['pinghan','zn','lgong','qnj','gd','zzb'],cav:['fuyun','wulu','sg','zbq'],arc:['baique','ldm','dahong','sli','br'],civ:['digen','kuq','yuanc']},
 BAND=[['inf','arc','inf','cav','civ','arc','inf'],['inf','cav','arc','inf','civ','cav','inf'],['inf','arc','inf','arc','civ','inf','cav']],
 rankOf=c=>({inf:0,cav:1,ren:2,car:3,arc:4}[c]??5), kindOf=c=>['inf','cav','arc'].includes(c)?c:'civ';
/* 給一串兵種，回傳每人站的格子；front 是最前排的 x，敵軍在左邊 */
function lineUp(ks,front){const S0={inf:[[[0,5]],[[0,4],[0,6]],[[0,5],[0,3],[0,7]],[[0,4],[0,6],[0,2],[0,8]],[[0,5],[0,4],[0,6],[0,2],[0,8]],[[0,5],[0,4],[0,6],[0,3],[0,7],[0,8]]],cav:[[[-1,8]],[[-1,8],[-1,2]],[[-1,8],[-1,2],[-2,9]],[[-1,8],[-1,2],[-2,9],[-2,1]],[[0,8],[0,2],[-1,9],[-1,1],[-1,7]],[[0,8],[0,2],[-1,9],[-1,1],[-1,7],[-1,3]]],arc:[[[-2,5]],[[-2,4],[-2,6]],[[-2,5],[-2,3],[-2,7]],[[-2,4],[-2,6],[-2,3],[-2,7]],[[-2,5],[-2,4],[-2,6],[-2,3],[-2,7]]],civ:[[[-4,5]],[[-4,4],[-4,6]],[[-4,5],[-4,4],[-4,6]]]},n={};
 for(const k of ks)n[kindOf(k)]=(n[kindOf(k)]||0)+1;const at={};return ks.map(k=>{const q=kindOf(k),i=at[q]=(at[q]??-1)+1,l=S0[q],p=l[Math.min(n[q],l.length)-1][i];return [front+p[0],p[1]]})}
/* 山賊每次由種子產生，存檔只記種子 */
function denStage(id){const b=P.dens[id],D=DENS[id],R=(r=>()=>(r=(r*48271)%2147483647)/2147483647)(b.seed*7919+17),pk=a=>a.splice(Math.floor(R()*a.length),1)[0],boss=pk([...CHIEF]),cap=b.big?8:4+b.seed%3,n=b.big?cap-1:cap;
 const ks=BAND[Math.floor(R()*BAND.length)].slice(0,n),pool={};for(const q in GANGK)pool[q]=GANGK[q].filter(k=>k!=boss);const at=lineUp(ks,8);
 const us=[[14,5],[13,4],[13,6],[15,5],[15,6],[14,7],[14,3],[15,4]].slice(0,cap),foe=[[boss,2,5,{dl:b.big?2:1,hold:5,hpx:b.big?1.35:1.15}],...ks.map((q,i)=>[pk(pool[q]),...at[i],{dl:0,hold:2,...(b.big?{hpx:1.1}:{})}])];
 return STAGES['d_'+id]={n:`${NODES[id].n}${b.big?'大寨':'山賊'}`,kind:'den',tag:b.big?'大寨':'山賊',big:b.big,at:id,lv:[b.lv,b.lv],max:14,cap,boss,goal:`擊退頭目${PEOPLE[boss].name}`,us,foe,map:gmap(D.ty,b.seed%97+3,[...us,...foe.map(f=>[f[1],f[2]])]),need:[],
  desc:`${PEOPLE[boss].name}帶人盤據在${NODES[id].n}，劫掠商旅。${b.big?'人多勢眾，頭目身上有好東西。':''}擊退頭目，剩下的人就會投降；留著不打，收編的兵比較多。`,pre:[],post:[],win:{gold:Math.round(b.big?800+b.lv*80:450+b.lv*60)}}}
const denLoad=()=>{for(const k in P.dens)denStage(k)};
function denSpawn(){P.dens??={};if(!P.done.s1)return;const L=Math.round(P.party.reduce((s,u)=>s+u.lv,0)/P.party.length);let n=Object.keys(P.dens).length;const old2=P.done.x0,free=Object.keys(DENS).filter(k=>!P.dens[k]&&P.done[DENS[k].need]&&k!=P.loc&&(!old2||DENS[k].c==2||Math.random()<.25));
 while(n<DENMAX()&&free.length&&P.day>=(P.denDay||0)){const sq=yNeed('ycj')?free.findIndex(k=>DENS[k].sea):-1,k=free.splice(sq>=0&&!Object.keys(P.dens).some(k=>DENS[k].sea)?sq:Math.floor(Math.random()*free.length),1)[0],big=P.done.s2&&Math.random()<.3?1:0;P.dens[k]={seed:1+Math.floor(Math.random()*9999),lv:clip(L-1+(Math.random()<.4?1:0),1,CAP),big};denStage(k);for(let t=0;t<4&&!chiefHas(STAGES['d_'+k].boss);t++){P.dens[k].seed=1+Math.floor(Math.random()*9999);denStage(k)}n++}}
/* ----- 商店：每打 3 場仗換一批貨 ----- */
const SHOPS={zhuo:{n:'涿郡市集',k:['槍','劍','弓','鎧','盔'],bk:'sup',forge:1,note:'兵器甲冑齊全，還有醫書和會打神兵的鐵匠。'},yy:{n:'漁陽馬市',k:['槍','弓','馬','褲','馬'],note:'北地騎兵的裝備，好馬特別多。'},py:{n:'平原書肆',k:['扇','旗','衣','冠','馬'],bk:'ce',note:'讀書人聚集，賣兵書和策士的衣冠。'},
 gz:{n:'廣宗軍需',need:'s2',k:['鎧','盔','褲','劍','鎧'],note:'官軍留下的盔甲。'},sz:{n:'酸棗軍市',need:'m',k:['槍','劍','弓','鎧','盔','扇','旗','衣','馬','褲'],n6:6,blue:.3,bk:'ce',note:'十八路諸侯的隨軍商人，偶爾有精良貨色。'}};
function shopOf(id){const s=SHOPS[id],t=Math.floor(P.day/3);P.shop??={};if(P.shop[id]?.t!==t){const L=clip(Math.round(P.party.reduce((a,u)=>a+u.lv,0)/P.party.length),1,CAP),ks=[...s.k];P.shop[id]={t,items:Array.from({length:s.n6||5},()=>{const k=ks.splice(Math.floor(Math.random()*ks.length),1)[0]||pickOf(s.k),x=Math.random();return forge(k,x<(s.blue||.08)?2:x<.6?1:0,clip(L+(Math.random()<.4?1:0),1,CAP))})};const u=CH1.find(k=>okCh(k)&&UNI[k].shop==id&&!seen(k)&&Math.random()<.6);if(u)P.shop[id].items.unshift(uniq(u,L))}return P.shop[id].items}
/* 打造神武 */
const FORGE={iron:6,gold:2500,lv:7};
