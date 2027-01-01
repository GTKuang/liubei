/* 劉備傳 第一章資料：想改數值、台詞、關卡，改這個檔就好 */
/* ===== 裝備 =====
 s 類型：劍槍弓扇＝武器；鎧（武將）衣（文官）；盔（武將）冠（文官）頭（都能戴）；褲；鞋；寶
 b/st 武器加攻、盔甲加防的 1 級值與每級增加；v/vu 其他能力 [攻,精,防,爆,士] 的 1 級值與每級增加
 mx 最高級、e 特效、only 專用、q 品質 1 普通 2 精良 3 上等 4 寶物 */
const GE={
 sword:{n:'長劍',s:'劍',b:8,st:4,mx:3,q:1},spear:{n:'長槍',s:'槍',b:8,st:4,mx:3,q:1},bow:{n:'短弓',s:'弓',b:8,st:4,mx:3,q:1},fan:{n:'羽扇',s:'扇',b:8,st:4,mx:3,q:1},
 sword2:{n:'精鋼劍',s:'劍',b:12,st:4,mx:3,q:2},spear2:{n:'點鋼槍',s:'槍',b:12,st:4,mx:3,q:2},bow2:{n:'硬弓',s:'弓',b:12,st:4,mx:3,q:2},fan2:{n:'鵝毛扇',s:'扇',b:12,st:4,mx:3,q:2,v:[0,2,0,0,0]},
 sword3:{n:'百鍊劍',s:'劍',b:16,st:4,mx:3,q:3},spear3:{n:'鑌鐵槍',s:'槍',b:16,st:4,mx:3,q:3},bow3:{n:'鵲畫弓',s:'弓',b:16,st:4,mx:3,q:3},fan3:{n:'白羽扇',s:'扇',b:14,st:4,mx:3,q:3,v:[0,5,0,0,0]},
 mail:{n:'皮甲',s:'鎧',b:8,st:4,mx:3,q:1},mail2:{n:'鐵甲',s:'鎧',b:12,st:4,mx:3,q:2},mail3:{n:'魚鱗甲',s:'鎧',b:16,st:4,mx:3,q:3},
 robe:{n:'布衣',s:'衣',b:8,st:4,mx:3,q:1},robe2:{n:'錦袍',s:'衣',b:12,st:4,mx:3,q:2,v:[0,1,0,0,0]},robe3:{n:'鶴氅',s:'衣',b:14,st:4,mx:3,q:3,v:[0,4,0,0,0]},
 cap:{n:'皮盔',s:'盔',v:[0,0,2,0,1],vu:[0,0,1,0,1],mx:3,q:1},cap2:{n:'鐵盔',s:'盔',v:[0,0,4,0,2],vu:[0,0,1,0,1],mx:3,q:2},cap3:{n:'獅紋盔',s:'盔',v:[1,0,6,0,3],vu:[0,0,2,0,1],mx:3,q:3},
 hood:{n:'布巾',s:'冠',v:[0,2,1,0,0],vu:[0,1,1,0,0],mx:3,q:1},hood2:{n:'儒冠',s:'冠',v:[0,4,2,0,1],vu:[0,1,1,0,0],mx:3,q:2},hood3:{n:'綸巾',s:'冠',v:[0,6,3,0,2],vu:[0,2,1,0,0],mx:3,q:3},
 pant:{n:'布褲',s:'褲',v:[0,0,2,0,0],vu:[0,0,1,0,0],mx:3,q:1},pant2:{n:'皮褲',s:'褲',v:[0,0,3,1,0],vu:[0,0,1,1,0],mx:3,q:2},pant3:{n:'鐵甲裙',s:'褲',v:[0,0,6,0,0],vu:[0,0,2,0,0],mx:3,q:3},
 shoe:{n:'布鞋',s:'鞋',v:[0,0,0,2,0],vu:[0,0,0,1,0],mx:3,q:1},shoe2:{n:'皮靴',s:'鞋',v:[0,0,0,4,0],vu:[0,0,0,1,0],mx:3,q:2},shoe3:{n:'雲紋戰靴',s:'鞋',v:[0,0,1,6,0],vu:[0,0,0,2,0],mx:3,q:3},
 shuang:{n:'雙股劍',s:'劍',b:12,st:3,mx:9,e:{dbl:15},d:'連擊率加 15%',only:'lb',q:4},
 yanyue:{n:'青龍偃月刀',s:'槍',b:14,st:3,mx:9,e:{crit:15},d:'致命一擊率加 15%',only:'gy gx',q:4},
 shemao:{n:'丈八蛇矛',s:'槍',b:13,st:3,mx:9,e:{pierce:1},d:'攻擊會刺穿，連後面一格的敵人一起打',only:'zf zhangb',q:4},
 jiujie:{n:'九節杖',s:'扇',b:12,st:3,mx:9,e:{sp:12},d:'策略命中加 12%',q:4},
 hxdao:{n:'斷關刀',s:'劍',b:14,st:3,mx:9,e:{crit:8},d:'致命一擊率加 8%',q:4},
 tuntou:{n:'獸面吞頭鎧',s:'鎧',b:16,st:3,mx:9,e:{guard:6},d:'敵人的攻擊命中率減 6%',q:4},
 crown:{n:'束髮金冠',s:'頭',v:[0,0,4,0,4],vu:[0,0,1,0,1],mx:5,e:{ripo:1},d:'被反擊後，會再反擊一次',q:4},
 boots:{n:'追風靴',s:'鞋',v:[0,0,0,4,0],vu:[0,0,0,1,0],mx:5,e:{mv:1},d:'移動力加 1',q:4},
 shield:{n:'玄鐵盾',s:'寶',e:{guard:12},d:'敵人的攻擊命中率減 12%',q:4},
 taiping:{n:'太平要術',s:'寶',e:{mp:.5},d:'策略只消耗一半 MP',q:4},
 herb:{n:'青囊殘卷',s:'寶',e:{regen:.1},d:'每回合開始回復 10% HP',q:4}};
const SLOTS={w:'武器',h:'頭盔',a:'盔甲',l:'褲子',f:'鞋子',t:'寶物'};
const KIND={劍:'w',槍:'w',弓:'w',扇:'w',鎧:'a',衣:'a',盔:'h',冠:'h',頭:'h',褲:'l',鞋:'f',寶:'t'};
/* 過關隨機掉落：隊伍平均 5 級以下只掉精良，6 級起也會掉上等 */
const DROP2=['sword2','spear2','bow2','fan2','mail2','robe2','cap2','hood2','pant2','shoe2'],DROP3=['sword3','spear3','bow3','fan3','mail3','robe3','cap3','hood3','pant3','shoe3'];

/* ===== 兵種。成長順序：攻精防爆士 ===== */
const CLS={
 lord:{n:'群雄',g:'AAAAA',mv:6,hp:100,hg:5,r:1,w:'劍',a:'鎧',i:0},
 cav:{n:'輕騎兵',g:'SBABB',mv:6,hp:100,hg:5,r:1,w:'槍',a:'鎧',i:1},
 inf:{n:'輕步兵',g:'BASBB',mv:4,hp:110,hg:6,r:1,w:'劍',a:'鎧',i:2},
 arc:{n:'弓兵',g:'ABBBS',mv:4,hp:90,hg:4,r:2,w:'弓',a:'鎧',i:3},
 ban:{n:'賊兵',g:'ACBBA',mv:5,hp:100,hg:5,r:1,w:'劍',a:'衣',i:5},
 ce:{n:'策士',g:'BSBBB',mv:4,hp:90,hg:4,r:1,w:'扇',a:'衣',i:4,mp:40,mg:2,sp:['zr','ls','zl']},
 dao:{n:'道士',g:'CSBAB',mv:4,hp:80,hg:3,r:1,w:'扇',a:'衣',i:4,mp:40,mg:2,sp:['dy','hb']},
 feng:{n:'風水士',g:'CSCAA',mv:4,hp:80,hg:3,r:1,w:'扇',a:'衣',i:4,mp:50,mg:2,sp:['bj']}};
/* 策略：lv 學會等級、mp 消耗、rg 距離、c 傷害係數、a 命中係數、on 目標要站的地形 */
const SP={
 zr:{n:'灼熱',lv:1,mp:6,rg:3,c:1,a:.9,on:'pgtwvcFk',col:'#ff8a3c'},
 ls:{n:'落石',lv:5,mp:8,rg:3,c:1.1,a:.9,on:'mw',col:'#e0c08a'},
 zl:{n:'濁流',lv:7,mp:8,rg:3,c:1.1,a:.9,on:'rb',col:'#8fd8ff'},
 dy:{n:'毒煙',lv:1,mp:6,rg:3,c:.6,a:.9,on:'pgtwmvcFbk',st:'poison',col:'#b7e06a'},
 hb:{n:'謊報',lv:5,mp:8,rg:3,c:0,a:.5,on:'pgtwmvcFbrk',st:'conf',col:'#d6a5ff'},
 bj:{n:'小補給',lv:1,mp:6,rg:3,heal:1,col:'#8df0ae'}};
const T={ // e: 群雄 騎 步 弓 文官 賊兵；c: 移動消耗
 p:{n:'平原',e:[100,110,100,100,100,100],c:[1,1,1,1,1,1],f:'#cdb873'},
 g:{n:'草原',e:[110,110,100,100,100,100],c:[1,1,1,1,1,1],f:'#93ad58'},
 t:{n:'樹林',e:[90,90,100,100,100,110],c:[2,2,1,1,2,1],f:'#7f9c4c'},
 w:{n:'荒地',e:[90,90,100,100,90,110],c:[2,2,1,1,2,1],f:'#b8925c'},
 m:{n:'山地',e:[80,80,100,100,90,110],c:[3,3,2,2,2,1],f:'#8b9a55'},
 b:{n:'橋樑',e:[110,110,100,100,100,100],c:[1,1,1,1,1,1],f:'#4f93a8'},
 r:{n:'大河',e:[90,80,100,100,80,80],c:[2,2,1,1,2,2],f:'#4f93a8'},
 c:{n:'城內',e:[100,100,110,110,100,100],c:[1,1,1,1,1,1],f:'#bfa98c'},
 v:{n:'村莊',e:[100,90,110,110,110,100],c:[3,3,2,2,2,2],f:'#cdb873',heal:1},
 F:{n:'關隘',e:[100,100,110,110,100,100],c:[1,1,1,1,1,1],f:'#a08a70',heal:1},
 k:{n:'兵營',e:[100,100,110,110,100,100],c:[1,1,1,1,1,1],f:'#cdb873',heal:1},
 W:{n:'城牆',f:'#7d6a58'}};

/* ===== 武將：[名, 旗, 兵種, 五圍(武智統敏運), 個人成長] ===== */
const PEOPLE=Object.fromEntries(Object.entries({
 lb:['劉備','劉','lord',[74,78,76,72,98]],gy:['關羽','關','cav',[98,90,96,78,74]],zf:['張飛','張','cav',[98,42,82,76,80],'SCABB'],
 jy:['簡雍','簡','feng',[36,76,48,68,80]],gsy:['公孫越','越','arc',[72,58,62,66,72]],ty:['田豫','田','inf',[74,72,82,68,64]],qz:['牽招','牽','cav',[78,68,74,72,66],'ABABB'],
 lz:['盧植','盧','ce',[50,88,82,60,58]],gsz:['公孫瓚','瓚','cav',[86,66,78,80,60]],yj:['玄德鄉鄰','民','feng',[30,40,30,40,50]],
 // 黃巾
 cyz:['程遠志','程','ban',[72,30,58,54,50]],dm:['鄧茂','鄧','ban',[70,26,52,58,48]],bc:['波才','波','ban',[74,44,60,60,54]],pt:['彭脫','彭','ban',[70,34,58,56,50]],
 zmc:['張曼成','曼','ban',[76,48,62,58,52]],hzh:['韓忠','韓','arc',[68,38,50,56,54]],sz:['孫仲','仲','arc',[70,36,52,60,50]],gs:['高昇','高','cav',[72,32,54,60,48],'ACBBB'],yz:['嚴政','嚴','inf',[62,46,60,50,46]],
 pyz:['裴元紹','裴','ban',[70,30,54,58,46]],zj3:['張角','角','dao',[40,92,66,64,72],'CSBAB'],zb:['張寶','寶','dao',[56,84,64,62,60],'CABAB'],zl3:['張梁','梁','dao',[66,80,64,60,58],'BABAB'],
 // 烏桓、黑山
 qlj:['丘力居','丘','cav',[78,60,68,70,60]],td:['蹋頓','蹋','cav',[80,48,66,72,56]],nl:['難樓','難','cav',[72,44,60,66,50],'ABABB'],spy:['蘇僕延','蘇','arc',[72,46,56,68,56]],wy:['烏延','延','arc',[70,40,54,64,52]],
 zy:['張燕','燕','ban',[80,60,68,82,62]],yd:['于毒','于','ban',[72,40,58,60,50]],sg:['眭固','眭','ban',[74,36,58,62,48]],br:['白繞','白','arc',[70,42,54,62,52]],zn:['左校','左','inf',[66,38,62,50,44]],gd:['郭大賢','賢','ban',[70,34,60,56,46]],
 // 管亥一夥
 gh:['管亥','管','ban',[82,32,66,64,58]],xh:['徐和','徐','ban',[70,34,56,58,48]],sj:['司馬俱','俱','ban',[72,38,58,56,50]],
 // 董卓軍
 hx:['華雄','華','cav',[92,50,80,70,60]],hz:['胡軫','胡','cav',[76,46,66,62,50]],zc:['趙岑','岑','inf',[66,46,68,56,50]],wf:['王方','方','inf',[68,40,64,58,48]],lm:['李蒙','蒙','arc',[70,44,54,62,58]],
 fc:['樊稠','稠','cav',[80,38,60,64,56],'ACBBB'],zj:['張濟','濟','cav',[76,50,66,64,58],'ABABB'],ls:['李肅','肅','dao',[52,78,50,66,60],'CSCAB'],nf:['牛輔','輔','inf',[70,36,66,50,40]],dy:['董越','董','inf',[70,44,70,54,50]],lr:['李儒','儒','ce',[30,94,56,64,50]],
 lvb:['呂布','呂','cav',[100,34,86,92,70]],zl:['張遼','遼','cav',[92,78,88,80,76]],gsh:['高順','順','inf',[84,62,86,64,54]],hc:['侯成','侯','cav',[72,48,62,66,52],'ABABB'],sx:['宋憲','宋','inf',[70,42,62,56,50]],wx:['魏續','魏','arc',[72,44,58,62,50]],lj:['李傕','傕','cav',[78,54,66,64,52],'SCBBB'],xr:['徐榮','榮','inf',[78,60,76,62,48]],
 // 練兵場對手
 zjg:['鄒靖','鄒','inf',[70,58,72,58,60]],yg:['嚴綱','綱','cav',[74,46,64,66,54],'ABABB'],tk:['田楷','楷','inf',[68,60,70,56,56]],sj2:['單經','單','arc',[70,54,58,60,58]],gj:['關靖','靖','ce',[40,72,52,58,50],'CABBB'],fj:['范方','范','ban',[70,40,56,60,52]]
}).map(([k,[name,flag,cls,st,g]])=>[k,{id:k,name,flag,cls,st,g}]));
/* 外觀：沒寫的會依陣營自動配色 */
const LOOK={lb:{robe:'#f2d98a',trim:'#b8892b',skin:'#f0c49b',beard:'#3a2a20',horse:'#efe6d6',b:1},gy:{robe:'#2f7d4f',trim:'#e4c15c',skin:'#c8553d',beard:'#1c1512',horse:'#9c3b26',b:3},zf:{robe:'#2d3444',trim:'#c9ced8',skin:'#a9714f',beard:'#120d0b',horse:'#2a2320',b:2},
 ty:{robe:'#3d7fa6',trim:'#e9eef0',skin:'#f0c8a4',b:0},gsy:{robe:'#dfe8ec',trim:'#3d7fa6',skin:'#edc09a',beard:'#2c211c',b:1},jy:{robe:'#5b8fa0',trim:'#f1e3b8',skin:'#f0c8a4',beard:'#4a3a30',b:1},qz:{robe:'#4b6fa8',trim:'#f0d9a8',skin:'#e8b88f',beard:'#2c211c',horse:'#7a5a3c',b:1},
 lz:{robe:'#50607a',trim:'#e6dcc0',skin:'#e8c4a0',beard:'#d8d4cc',b:3},gsz:{robe:'#eef2f4',trim:'#8aa8c0',skin:'#e0b18a',beard:'#2c211c',horse:'#fff',b:1},
 hx:{robe:'#7a2438',trim:'#f0a24a',skin:'#d9a27a',beard:'#40241a',horse:'#54382a',b:2},lr:{robe:'#3a2f45',trim:'#c8a24a',skin:'#ead0b0',beard:'#1c1512',b:3},ls:{robe:'#6d5a86',trim:'#e4d3a0',skin:'#ecc49c',beard:'#33241b',b:1},
 zj3:{robe:'#d9a52c',trim:'#7a3f1c',skin:'#e2b98c',beard:'#e6e0d2',b:3,h:'scarf'},lvb:{robe:'#b3262e',trim:'#f2c84f',skin:'#efc6a0',horse:'#c23a22',b:0,h:'plume'},zl:{robe:'#3f4d7a',trim:'#d6dbe6',skin:'#e0b18a',beard:'#1c1512',horse:'#33291f',b:1},gsh:{robe:'#454a52',trim:'#c0c6cf',skin:'#d9a27a',beard:'#1c1512',b:1}};
const HUANG='cyz dm bc pt zmc hzh sz gs yz pyz zb zl3 gh xh sj'.split(' '),WILD='qlj td nl spy wy zy yd sg br zn gd'.split(' ');

/* ===== 關卡 =====
 us 我軍出場位置；foe [id,x,y,選項]：dl 等級差、opt 我軍達到幾人才出現、hold 第幾回合主動出擊、post:'stay' 死守、zone 限制範圍、raid 專搶村莊
 lv [下限,上限]：敵軍等級＝我軍出戰平均，夾在這個範圍 */
const STAGES={
 s1:{n:'大興山',kind:'main',at:'zhuo',lv:[1,3],max:12,goal:'擊退程遠志',boss:'cyz',cap:4,
  desc:'黃巾賊程遠志領兵犯涿郡。劉關張桃園結義後的第一戰。',
  map:['mmmttggttmmmmmmm','mmttgggggttmmkkm','mtggggppggwwwkkm','ttggppppppwwwwmm','gggppttgppppwwwt','ggpppttgggppppgg','vgpppggggggpppgg','ggpppprrgggttppg','gggppprrrggttgpg','tgggppbbbppppppg','ttgggprrrggggggt','mttgggprrrggttmm'],
  us:[[2,6],[3,5],[3,7],[1,7]],
  foe:[['cyz',13,2,{dl:1,hold:6}],['dm',10,4,{hold:3}],['yz',10,7,{hold:2}],['hzh',11,5,{hold:2}],['gs',12,8,{hold:3}],['sz',12,3,{hold:5}]],
  duel:[['zf','dm',['哪來的黑臉賣肉的，也敢擋路？','吃俺老張一矛！'],'張飛一矛刺中鄧茂心窩，鄧茂落馬。'],['gy','cyz',['敢殺我副將？納命來！','關某在此，休得猖狂。'],'青光一閃，關羽將程遠志斬於馬下。']],
  pre:[['','中平元年，黃巾四起。涿郡一處桃園裡，三個素不相識的人焚香結拜，誓言同心協力，救國安民。'],['zf','大哥、二哥！程遠志帶人殺到大興山下了！'],['gy','鄉勇初成，正好一試。'],['lb','此戰不為功名，只為身後的鄉親。憲和，勞你在後頭照應傷者。'],['jy','放心。只是玄德，你可別衝得比雲長還快，你若倒下，大家就散了。']],
  post:[['','程遠志、鄧茂一死，餘眾紛紛拋下兵器跪地。'],{who:'zf',ask:'大哥，這些降兵怎麼處置？',opts:[['發給糧食，讓他們回鄉',2,['lb','都是活不下去的百姓。給些糧，回家種田去吧。']],['收編入伍',0,['lb','願意留下的，就跟著我們殺賊贖罪。']]]},['','中山富商張世平、蘇雙敬重三人義氣，贈良馬與鑌鐵。三兄弟各打造了一件稱手的兵器。']],
  win:{drop:1,items:['shuang','yanyue','shemao'],auto:{lb:'shuang',gy:'yanyue',zf:'shemao'},beans:2}},
 s2:{n:'廣宗之戰',kind:'main',at:'gz',lv:[2,5],max:15,goal:'擊退張角',boss:'zj3',cap:6,gate:[11,5,'廣宗'],join:['gsy'],
  desc:'盧植圍張角於廣宗。張角三兄弟都會用毒煙和謊報，前排要小心混亂。',
  map:['ttgggggggggWcccc','tgggppggggwWcccc','ggppppttggwWcccc','ggppggttgppWcccc','gppppggggppWcccc','pppppwwggppFcccc','pppppwwwgppFcccc','ggpppwwggppWcccc','gggppggttgpWcccc','tggvppgttggWcccc','ttggppppgggWcccc','mttgggppggtWcccc'],
  us:[[1,5],[2,4],[2,6],[0,5],[0,6],[1,7],[1,3]],
  foe:[['zj3',14,5,{dl:2,hold:9,zone:[12,0,15,11]}],['zb',9,4,{dl:1,hold:3}],['zl3',12,6,{dl:1,hold:9,zone:[12,0,15,11]}],['bc',7,4],['pt',7,7],['zmc',8,5],['sz',9,6],['gs',9,2,{hold:2,opt:5}],['hzh',9,8,{opt:6}],['yz',11,5,{post:'stay',hold:99}],['pyz',11,6,{post:'stay',hold:99}]],
  pre:[['lb','老師被奸人誣陷，押解回京，這仗卻不能不打。'],{who:'zf',ask:'盧先生就在囚車裡！俺去殺了押送的，把人救出來！',opts:[['攔住張飛，日後上書申冤',1,['lb','三弟，救他一時，反倒坐實了罪名。先破張角，再為老師說話。']],['默默護送一程',1,['lb','別動手。我們送老師一程，讓他路上少吃些苦。']]]},['gsy','家兄公孫瓚與玄德公有同窗之誼，命我帶弓手前來助陣。'],['jy','張角兄弟擅長妖術，中了謊報的人會敵我不分、動彈不得。別讓雲長、翼德單獨衝太前面。']],
  post:[['','張角敗亡，廣宗城破。黃巾大勢已去。'],['lb','賊首雖除，百姓流離未止。這條路，還長得很。']],
  win:{drop:2,items:['jiujie','taiping'],beans:2}},
 s3:{n:'汜水關',kind:'main',at:'ss',lv:[4,7],max:15,goal:'擊退華雄',boss:'hx',cap:6,gate:[3,5,'汜水關'],
  desc:'華雄連斬聯軍數將。關門有兩隊步兵擋著，李儒的火計守在門後。',
  map:['cccWmmttgggrrggt','cccWmtggpggrrggg','cccWtggppgggrrgg','cccWggpppptgrrpg','cccWgpppppppbbpp','cccFpppppppprrpp','cccFppppwwppbbpp','cccWgppwwwpgrrpg','cccWtgppwppgrrgv','cccWmtgpppgrrggg','cccWmmtgvpgrrttg','cccWmmmttgrrgttm'],
  us:[[15,5],[14,4],[14,6],[15,6],[15,4],[14,5],[15,7]],
  foe:[['hx',1,5,{dl:2,hold:10,zone:[0,0,2,11],avoid:'gy'}],['hz',7,4,{hold:3}],['zc',10,4],['wf',10,6],['lm',9,5],['fc',9,2,{hold:3,opt:5}],['zj',9,8,{hold:2,opt:6}],['ls',6,5,{opt:5,hold:3}],['nf',3,5,{dl:1,post:'stay',hold:99}],['dy',3,6,{dl:1,post:'stay',hold:99}],['lr',2,5,{dl:1,hold:10,zone:[0,0,2,11]}]],
  duel:[['gy','hx',['無名小卒，也敢來送死？','關某的名字，你很快就會記住。'],'兩馬交錯，刀光一閃。\n關羽一合斬華雄！']],
  pre:[['','華雄連斬數員大將，聯軍營中無人敢應戰。眾諸侯看著三個沒什麼名氣的兄弟站了出來。'],['gy','兄長，華雄這顆首級，交給關某去取。'],['zf','二哥別急著搶頭功，俺老張的矛也癢得很！'],['lb','先守住橋頭，別讓騎兵衝散後隊。二弟，等路打開了，你就直取華雄。'],['jy','敵將專挑軟的打，可別把我擺在最前面。李儒也在關內，靠近關門要小心他的火計。']],
  post:[['','關羽提著華雄的首級回營，案上那杯酒，還是溫的。'],['lb','二弟之勇，天下皆知了。但董卓身邊，還有一個人。']],
  win:{drop:2,items:['hxdao'],beans:2}},
 s4:{n:'虎牢關',kind:'main',at:'hl',lv:[6,8],max:15,goal:'擊退呂布',boss:'lvb',cap:7,gate:[4,5,'虎牢關'],trio:1,last:1,
  desc:'人中呂布。讓劉關張三人同時逼近他，才能壓制他的氣勢。',
  map:['ccccWmmmmttggggt','ccccWmmttggggggg','ccccWmtgggpppggg','ccccWtggpppppppg','ccccWgppppwwpppp','ccccFpppppwwpppk','ccccFppppppppppk','ccccWgpppwwppppp','ccccWtgppppppppg','ccccWmtggppppggg','ccccWmmttggggggv','ccccWmmmmttggttt'],
  us:[[14,5],[13,4],[13,6],[15,6],[15,5],[14,7],[14,3]],
  foe:[['lvb',7,5,{dl:1,hold:5,hpx:1.25}],['zl',6,3,{hold:4}],['gsh',9,6],['wx',8,5],['hc',9,3,{hold:4}],['sx',6,8,{hold:5,opt:6}],['xr',4,5,{post:'stay',hold:99,opt:7}],['lr',5,6,{hold:6}]],
  pre:[['','董卓親率大軍進駐虎牢關。一騎赤馬衝出，畫戟所指，八路諸侯無人能擋。'],['lvb','還有誰？一起上，省得我一個一個殺。'],['zf','三姓家奴，休走！燕人張飛在此！'],['lb','此人不能單打獨鬥。二弟、三弟，我們三個同時逼近他！'],['jy','記住，三人都站到呂布兩格以內，他就施展不開了。']],
  post:[['','呂布虛晃一戟，倒拖畫戟敗回關中。三英之名，傳遍天下。'],['zl','（劉玄德……此人值得記住。）'],['lb','董卓焚了洛陽，聯軍卻各懷心思。天下的亂局，現在才要開始。']],
  win:{drop:3,items:['crown','tuntou'],beans:3}},
 a:{n:'漁陽騎影',kind:'side',tag:'招募',at:'yy',lv:[2,8],max:12,goal:'擊退丘力居',boss:'qlj',cap:5,need:'s1',expire:'s4',guest:['ty',3,4],
  desc:'烏桓騎兵南下，少年田豫死守漁陽。田豫撐到最後就會加入；他若撤退，可以再挑戰。過了虎牢關就錯過了。',
  map:['ttggggggggggmmmm','tggggppppgggggmm','ggggppggpppgggtm','ggvgppgggppppggt','gggpppgggggpppgg','kkgppprrggggpppg','kkgppprrrgggpppg','gggppbbbbpppppgg','ggggpgrrrgggpggg','tgggggrrrgggggtt','ttggvggrrrggttmm','mmttggggrrgttmmm'],
  us:[[1,6],[1,5],[2,7],[0,6],[0,5]],
  foe:[['qlj',12,3,{dl:1,hold:4}],['td',10,2],['nl',10,7],['spy',11,4],['wy',11,7,{opt:5}],['gs',12,6,{hold:3,opt:6}]],
  pre:[['ty','漁陽田豫，年紀雖小，也知道守土有責！諸位若肯相助，豫願為前驅。'],['lb','好個少年。大家聽著，一定要護他周全。']],
  post:[['ty','玄德公待人以誠，田豫願隨左右。']],win:{drop:2,recruit:'ty',beans:1}},
 b:{n:'黑山古墓',kind:'side',tag:'尋寶',at:'hs',lv:[3,9],max:15,goal:'擊退張燕',boss:'zy',cap:6,need:'s2',
  desc:'黑山賊盤據的山谷裡有兩口寶箱。擊退張燕前，記得派人走到寶箱上。',
  map:['mmmmmmmmmmmmmmmm','mmtpppwwmmmpkkmm','mttppmwwwmmpkkpm','mttpmmmwwpppppwm','mggppmmmppmmwwwm','ggggpppppmmmmwwm','gggpptmmpppmmppm','ggppttmmmtpppppm','gpppggtmmttmppmm','ggppgggttttmmpwm','tgggvgggttmmppwm','ttgggggttmmmmwwm'],
  us:[[1,7],[2,6],[2,8],[0,7],[0,6],[1,9]],
  chest:[[4,1,'boots'],[14,10,'herb']],
  foe:[['zy',12,2,{dl:1,hold:6}],['yd',8,5],['sg',9,3],['br',10,6],['zn',11,3],['gd',12,7,{opt:5}],['pyz',5,1,{hold:3,opt:6}]],
  pre:[['jy','聽說張燕搶來的寶貝，都藏在這片山谷的兩口箱子裡。'],['zf','那還等什麼？順手替天行道！']],
  post:[['','張燕身輕如燕，翻過山嶺去了。黑山道總算能走商旅。']],win:{drop:2,beans:2}},
 c:{n:'平原救民',kind:'side',tag:'救援',at:'py',lv:[2,8],max:12,goal:'擊退所有敵人',cap:6,need:'s1',expire:'s4',vill:[[3,1],[12,1],[10,8],[3,9]],
  desc:'管亥四處劫村。派人走進村莊就能護住它，被賊兵先到就會被燒。護住 2 座以上，牽招會來投效。過了虎牢關就錯過了。',
  map:['ttggggppggggggtt','tggvggppggggvggt','gggpppppppppgggg','ggggggppgggggggg','rrrrrrbbrrrrrrgg','rrrrrrbbrrrrrrgg','ggggggppggggggrr','gtgggppppppppggg','gttggppgggvgpggg','gggvgppgggggpggt','ggggppppppppppgt','ttgggppgggggggtt'],
  us:[[6,8],[6,7],[7,7],[5,9],[6,9],[5,8]],
  foe:[['gh',14,3,{dl:1,hold:4}],['xh',14,7,{raid:1}],['sj',1,3,{raid:1}],['pyz',10,3,{raid:1}],['hzh',13,4,{hold:2}],['zmc',7,2,{hold:3,opt:5}],['bc',13,9,{opt:6}]],
  pre:[['','平原縣內，濃煙四起。'],['lb','先救人，再殺賊。每座村子都要有人去！'],['zf','得令！']],
  post:[],win:{drop:2,village:1,beans:1}},
 t:{n:'涿縣校場',kind:'train',tag:'練兵',at:'zhuo',lv:[1,10],max:12,goal:'擊退所有對手',cap:7,need:'s1',
  desc:'和公孫瓚軍的將領切磋，可以重複打，得經驗和普通裝備。只是演練，輸了也沒關係。',
  map:['WWWWWWWWWWWWWWWW','WggggppppppggggW','WgtgpppppppptggW','WggpppggggpppggW','WgppptgggggppppW','WkppgggwwgggppkW','WkppgggwwgggppkW','WgppppgggggtpppW','WggpppggggpppggW','WggtpppppppppgtW','WggggppppppggggW','WWWWWWWWWWWWWWWW'],
  us:[[2,5],[3,4],[3,7],[1,6],[1,5],[2,7],[2,4]],pool:['zjg','yg','tk','sj2','gj','fj'],spots:[[13,5],[12,4],[12,7],[14,6],[13,7],[13,4]],
  pre:[],post:[],win:{drop:1,beans:1}},
 m:{n:'酸棗會盟',kind:'main',at:'sz',story:1,need:'s2',desc:'十八路諸侯會盟，共討董卓。',
  pre:[['','初平元年，各路諸侯齊聚酸棗，歃血為盟，推袁紹為盟主。'],['gsz','玄德！多年不見。董卓這廝欺君害民，你隨我的旗號一道去。'],['lb','兄長相邀，備敢不從命。只恨兵少將寡。'],['gsz','兵少不要緊，你身後那兩位兄弟，我看比千軍萬馬還強。'],{who:'jy',ask:'營外來了一群逃難百姓，盟軍卻說軍糧緊，不肯收留。',opts:[['分出自家軍糧（豆減 1）',2,['lb','我們少吃一口，他們就多活一日。'],{beans:-1}],['替他們指路去平原',0,['lb','往平原去吧，那裡尚能安身。']]]}],win:{beans:2}}};
/* 主線順序與大地圖節點 [x,y]，由經緯度換算 */
const MAIN=['s1','s2','m','s3','s4'];
const NODES={zhuo:{n:'涿郡',x:692,y:112},yy:{n:'漁陽',x:738,y:84,need:'s1'},py:{n:'平原',x:722,y:180,need:'s1'},gz:{n:'廣宗',x:664,y:192,need:'s1'},hs:{n:'黑山',x:612,y:154,need:'s2'},sz:{n:'酸棗',x:638,y:246,need:'s2'},ss:{n:'汜水關',x:592,y:262,need:'m'},hl:{n:'虎牢關',x:544,y:266,need:'s3'}};
const ROADS=[['zhuo','yy'],['zhuo','gz'],['zhuo','py'],['py','gz'],['gz','hs'],['zhuo','hs'],['gz','sz'],['sz','ss'],['ss','hl']];
const CITIES=[['徐州',117.2,34.3],['許都',113.9,33.6],['長安',108.9,34.2],['襄陽',112.1,32],['江陵',111.9,30.3],['成都',104,30.7],['漢中',107,33],['建業',118.8,32],['柴桑',116,29.6],['長沙',113,28.2],['西涼',102.6,37.9]];
