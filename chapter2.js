'use strict';
/* ===== 第二章　徐州風雲（10～20 級）=====
 這一章的戰場會有增援、守城、護送，不是把眼前的人打完就好。
 stand 撐幾回合、keep 不能被踩到的格子、vip 要護送的人、waves 增援、flood 水淹、lead 主將、ban 不能出戰的人 */
{const add=o=>{for(const k in o){const[name,flag,cls,ab]=o[k];PEOPLE[k]={id:k,name,flag,cls,st:[0,0,0,0,0]};POWER[k]=ab}};
add({gan:['甘夫人','甘','sup',[58,30,60,70,86]],
 // 袁術麾下
 zhx:['張勳','勳','inf',[74,72,58,52,54]],chj:['陳紀','紀','arc',[64,72,62,50,54]],lgang:['梁綱','綱','arc',[62,70,60,46,50]],yuej:['樂就','就','inf',[70,72,56,44,50]],lfeng:['李豐','豐','car',[66,68,54,56,56]],liux:['劉勳','勛','cav',[70,74,68,54,54]],yanx:['閻象','象','sup',[56,38,54,74,80]],
 // 徐州叛將、呂布八健將
 caob:['曹豹','豹','inf',[72,74,56,40,48]],xudan:['許耽','耽','inf',[70,72,58,44,50]],zkuang:['章誑','誑','arc',[62,72,62,42,48]],chengl:['成廉','廉','cav',[70,80,76,44,52]],weiyue:['魏越','越','cav',[68,80,74,42,50]],haom:['郝萌','萌','inf',[74,74,58,50,52]],caox:['曹性','性','arc',[66,82,74,52,56]],
 // 汝南黃巾
 liup:['劉辟','辟','inf',[74,76,60,46,56]],gongd:['龔都','龔','cav',[70,76,66,40,50]],hey:['何儀','儀','inf',[70,72,56,38,48]],hem:['何曼','曼','inf',[72,84,56,24,44]],huangs:['黃邵','邵','arc',[62,70,62,44,50]],
 // 泰山
 sung:['孫觀','觀','inf',[76,78,62,48,58]],wud:['吳敦','敦','arc',[66,74,64,46,54]],yinl:['尹禮','禮','cav',[70,76,68,46,54]],changx:['昌豨','豨','inf',[74,80,60,40,50]],
 // 海賊、草寇
 guanc:['管承','承','inf',[74,80,66,40,52]],xuez:['薛州','州','arc',[70,78,68,44,52]],zhengb:['鄭寶','寶','cav',[72,80,70,42,50]],zduo:['張多','多','inf',[68,72,58,38,48]],xqian:['許乾','乾','cav',[64,74,72,38,46]],chenlan:['陳策','策','ce',[56,54,60,74,60]]});
for(const k of['guanc','xuez','zhengb','zduo','xqian','chenlan','liup','gongd','hey','hem','huangs'])WILD.push(k)}
Object.assign(LOOK,{gan:{robe:'#d8a0b0',trim:'#f6e8d0',skin:'#f8d8bc',b:0},miz:{robe:'#4a7a6a',trim:'#e8d8a8',skin:'#ecc4a0',beard:'#2c211c',b:1},sunq:{robe:'#6a6a9a',trim:'#e4dcc0',skin:'#f0c8a4',beard:'#2c211c',b:1}});
SHU.push('gan');Object.assign(APT,{miz:{},sunq:{},chend:{inf:'A'}});Object.assign(PEOPLE.miz,{cls:'sch'});Object.assign(PEOPLE.sunq,{cls:'sch'});
Object.assign(POWER,{miz:[66,36,60,76,88],sunq:[60,46,66,86,74],chend:[84,86,82,64,70],zyun:[88,92,90,74,78],cao:[92,80,78,94,84],jil:[80,86,70,46,54]});

/* ----- 戰場 ----- */
const CH2={};
{const N=(id,o)=>{STAGES[id]={ch:2,kind:'main',max:20,gr:1,post:[],pre:[],...o};CH2[id]=1},TL=(id,o)=>N(id,{story:1,win:{},...o});
TL('x0',{n:'徐州求援',at:'xp',need:['s4'],win:{gold:600,txt:'往徐州的路打通了。'},desc:'曹操大軍壓境，陶謙四處求援。沒有人敢去。',
 pre:[['','初平四年，曹操為報父仇，揮軍徐州。所過之處，雞犬不留。'],['','陶謙遍求天下，來的只有劉備，和他身後幾千人。'],['miz','徐州糜竺，奉陶使君之命來迎。城中百姓，日日望著西門。'],['gsz','玄德，你人馬太少。趙雲這一隊，先借你一用。'],['zyun','常山趙雲，願聽玄德公調遣。'],{who:'miz',ask:'敢問玄德公，為何肯來救一座快守不住的城？',opts:[['為城中百姓',2,['lb','城可以失，人不能不救。']],['為天下大義',1,['lb','曹操殺戮太重，總要有人站出來。']]]}]});
N('x1',{n:'徐州解圍',tag:'守城',at:'xz',need:['x0'],lv:[9,12],cap:8,stand:14,max:14,boss:'xhd',goal:'撐過 14 回合不讓敵軍進城，或擊退夏侯惇',
 desc:'曹軍一波接一波攻城。敵軍只要有一隊踩進城門後面的白框，城就破了。城門只有兩格寬，正是步兵立功的地方。',
 map:['ttggggmmttggggWccc','tgggggmmggvgtgWccc','gggggggggtggggWccc','gggggggggxggggLccc','gggggtgggxgggpLccc','ppppppppppppppFccO','ppppppppppppppFccc','gggggggggxgggpLcck','ggwgggtggxggggLccc','ggggggggggggvgWccc','tgggggmmggggggWccc','ttggggmmmtggggWccc'],
 keep:{at:[[15,5],[15,6]],n:'城門',r:5,plug:[[14,5],[14,6]]},us:[[13,5],[13,6],[12,4],[12,7],[13,4],[13,7],[14,4],[14,7],[11,5]],allies:[['zyun',12,6],['miz',16,6]],
 foe:[['xhd',1,5,{dl:2,hold:12,zone:[0,0,3,11],hpx:1.5}],['yjin',5,5,{rush:1}],['lejin',5,6,{rush:1}],['ld',4,4,{cls:'arc'}],['ch',3,7,{raid:1,dl:-1}]],
 waves:[{t:4,say:['ch','城門就兩格寬，用人命也把它填平！'],foe:[['cch',0,2,{raid:1}],['xhe',0,9,{raid:1}],['zhx1',0,5,{}]]},{t:8,say:['cy','守軍疲了。換一批人上，不要讓他們喘氣。'],foe:[['caor',0,5,{rush:1}],['xhy',0,6,{cls:'arc'}],['cy',0,4,{opt:8}]]},{t:11,say:['xhd','全軍壓上！今日一定要進城！'],foe:[['xhu',0,5,{rush:1}],['mc',0,7,{opt:7}],['cz',0,3,{opt:8,rush:1}]]}],
 pre:[['xhd','城裡就這麼點人？傳令，輪番攻城，一刻也別停。'],['miz','城門破了，後面就是百姓的家……'],['zjg','主公，城門兩格寬。末將帶步卒堵在這裡，一步不退。'],['jy','步兵會替身旁的人擋刀，弓兵和策士就貼著他們站。別急著衝出去，撐住才算贏。'],['zyun','主公放心，雲在此。']],
 post:[['','曹軍後方有變，匆匆退兵。陶謙臨終，三次要把徐州讓給劉備。'],{who:'miz',ask:'使君已去，徐州百姓跪在府前，求您接下這座城。',opts:[['再三推讓，終於受命',2,['lb','備德薄。既然是百姓所託，備只能盡力。']],['當仁不讓',0,['lb','亂世之中，徐州需要一個能守的人。'],{men:300}]]},['zyun','雲須回公孫將軍帳下。他日若能重逢，雲願終身追隨。'],['miz','糜竺願傾家財，隨主公左右。']],
 win:{gold:2200,iron:2,drop:[2],uni:['xuandun'],joins:['miz'],guard:120}});
N('x2',{n:'淮陰之戰',tag:'攻堅',at:'hy',need:['x1'],lv:[11,14],cap:9,max:24,sea:1,boss:'jil',goal:'擊退紀靈',
 desc:'紀靈的步兵守住渡口，弓兵貼在步兵身後。正面打，步兵會替後排擋刀。三處渡口，哪一路先破？開打後，袁術的騎兵會從背後繞過來。',
 map:['ttgggggtgrrrtggggggt','tggggmggsrrrgggggtgg','ggggmmgggaaagggggggg','ggggggggsrrrggmggggg','gggggggggrrrggmmgggg','ggggggppprrrppgggggg','kppppppppBBBpppppppp','ggggggppprrrppgggggg','gggtgggggrrrggggggtg','ggttggggsrrrgggggttg','gggggmggpbbbpggggggv','gggggmmgsrrrggwggggg','tggggggggrrrtggggggt'],
 us:[[15,6],[14,5],[14,7],[16,5],[16,7],[17,6],[15,4],[15,8],[17,4]],
 foe:[['jil',1,6,{dl:1,hold:12,hpx:1.35}],['zhx',7,6,{hold:6}],['qr',7,5,{hold:6}],['yuej',7,7,{hold:6}],['chj',6,5,{hold:6}],['lgang',6,7,{hold:6}],['lbo',7,10,{hold:5}],['yanx',5,6,{hold:6}],['cl',7,2,{hold:4}]],
 waves:[{t:4,say:['liux','劉備的後營空著！兒郎們，跟我抄他後路！'],foe:[['liux',19,1,{free:1}],['gongd1',19,3,{}],['mt',19,2,{}]]},{t:9,say:['yh','紀將軍撐住，援軍到了。'],foe:[['yh',0,6,{}],['bx',0,5,{cls:'inf'}],['wz',0,7,{opt:9}]]}],
 pre:[['','袁術稱霸淮南，命紀靈率三萬人來奪徐州。劉備領兵南下，留張飛守城。'],['jil','三尖刀在此！織席的，過得了這條河再說！'],['gy','他把弓手藏在步卒身後，硬攻要吃虧。'],['lb','騎兵沿直線衝過去，步兵擋不住。計策也擋不住。先打散他的陣，再渡河。']],
 post:[['jil','大耳賊用兵，竟有這等章法……撤！'],['sunq','北海孫乾，鄭康成先生薦我來投玄德公。先生還託我帶來一把劍，說它該和另一把放在一起。'],['jy','主公！徐州出事了！翼德他……']],
 win:{uni:['cij'],gold:2600,iron:2,drop:[2,2],joins:['sunq']}});
N('x3',{n:'徐州夜變',tag:'護送',at:'xpi',need:['x2'],lv:[12,15],cap:6,max:18,sea:1,hpx:1.1,lead:'zf',ban:['lb','gy'],night:1,goal:'護送甘夫人走到右邊的城外',
 desc:'張飛醉酒，曹豹開門放呂布進城。劉備和關羽都不在，由張飛帶隊，護送甘夫人從東門出城。東門鎖著，要先打破。後面的追兵打不完，不要戀戰。',
 map:['WWWWWWWWWWWWWWWWWWWWWWWW','WcccccWWccccccWWccccWccW','WcWWWcWWcWWWWcWWcWWcWccW','WcWWWccccWWWWccccWWcWccW','WcccccWWccccccWWccccWccW','FcccccccccccccccccccXccF','FcccccccccccccccccccXccF','WcccccWWccccccWWccccWccW','WcWWWccccWWWWccccWWcWccW','WcWWWcWWcWWWWcWWcWWcWccW','WcccccWWccccccWWccccWccW','WWWWWWWWWWWWWWWWWWWWWWWW'],
 us:[[9,5],[9,6],[10,5],[8,6],[8,5],[10,6]],allies:[['gan',9,7]],vip:{id:'gan',exit:[[23,5],[23,6]],wait:[18,6],hpx:2.5},drunk:'zf',door:180,
 foe:[['caob',15,5,{}],['xudan',15,6,{dl:-1}],['zkuang',17,5,{}]],
 waves:[{t:3,say:['gsh','陷陣營，追。不要出聲。'],foe:[['gsh',0,5,{hpx:1.2}],['hc',0,6,{}]]},{t:7,say:['lvb','翼德醉得站都站不穩，還跑得掉？'],foe:[['lvb',0,5,{dl:3,hpx:1.6}],['zl',0,6,{dl:1}]]},{t:8,say:['wx','東門那邊堵住他們！'],foe:[['wx',17,1,{cls:'arc'}],['sx',17,10,{}]]},{t:10,foe:[['chengl',0,5,{}],['weiyue',0,6,{}]]}],
 pre:[['zf','大哥放心！俺……俺只喝這一杯！'],['','三更。曹豹打開西門，呂布的騎兵湧進城裡。'],['zf','嗝……呂布？俺丈八矛呢！'],['gan','三叔！街上都是火把，我們往哪裡走？'],['ty','東門還在我們手裡，但是上了鎖。留幾個人打門，其他人在路口擋住追兵！'],['','張飛醉得厲害，前 3 回合移動力減 2。甘夫人走過東門、到達白框就算成功。']],
 post:[['zf','大哥，俺丟了徐州，沒臉見你！俺這就……'],{who:'gy',ask:'三弟拔劍要自刎，兄長怎麼說？',opts:[['奪下他的劍',2,['lb','兄弟如手足！城丟了可以再奪，你若死了，我到哪裡再找一個三弟？']],['嚴加責備，罰他戒酒',0,['lb','這酒，你給我戒了。留著這條命，替我把城打回來。'],{beans:2}]]},['gan','三叔拚了命護著我們出來。夫君，別再責怪他了。']],
 win:{gold:1800,iron:2,drop:[2,2]}});
TL('xt',{n:'轅門射戟',at:'xp',need:['x3'],win:{gold:800,men:200,txt:'兩家罷兵。但是徐州，還在呂布手上。'},desc:'紀靈再次來犯，呂布卻請兩邊一起喝酒。',
 pre:[['','袁術又派紀靈來攻小沛。呂布怕脣亡齒寒，請兩軍到營中赴宴。'],['lvb','轅門外一百五十步，我立一枝畫戟。一箭射中小枝，你們兩家就罷兵。'],['jil','這麼遠？……好，一言為定。'],['','弓開如滿月，箭去似流星。那一箭，正中戟上小枝。'],['lvb','天意要你們和解。玄德，這份情，你可要記得。'],{who:'zf',ask:'大哥，徐州是他搶走的！喝他的酒，俺嚥不下！',opts:[['先忍下這口氣',1,['lb','今日少死幾千人，這杯酒就值得。']],['記住這筆帳',0,['lb','酒要喝，城也要拿回來。'],{men:200}]]}]});
N('x4',{n:'下邳之戰',tag:'攻城',at:'xpi',need:['xt'],lv:[14,19],cap:10,max:38,sea:4,hpx:1.4,gr:2,def:1,lend:[19,4],lender:'liuye',lendSay:'劉曄奉曹公之命，帶來',trio:1,boss:'lvb',last:'第二章的支線',goal:'擊退呂布',
 desc:'與曹操合兵圍攻下邳。城門三格寬，兩側城樓有弓兵。呂布敗了會退守白門樓。撐到第 9 回合，曹軍就會決堤放水，城裡和低地都會淹水。25 回合內打贏，能得到赤兔馬。',
 map:['WWWWWWWWWgggggttgggggm','WcccccccWggggggtggggmm','WcccccccWgpppgggggggmm','WccccWccLgpggggggggggg','WccccWccLppgggwggggggg','WcWcccccXpppppppppgggg','WccOccccXppppppppppppp','WcWcccccXpppppppppgggg','WccccWccLppgggggwggggg','WccccWccLgpggggggggggg','WcccccccWgpppgggggggrr','WcccccccWggggggggggrrr','WcccccccWgggttggggrrrr','WWWWWWWWWggttttggrrrrr'],
 us:[[17,6],[16,5],[16,7],[18,5],[18,7],[17,4],[17,8],[19,6],[16,4],[16,8]],allies:[['cao',19,3],['xhd',17,3],['caor',17,9]],
 back:{id:'lvb',at:.55,to:[3,6],say:'退回城裡！關上城門！',tip:'呂布退到白門樓了。那裡會一直恢復傷兵，要一口氣拿下。別讓後排離步兵太遠。'},
 foe:[['lvb',10,6,{dl:2,hold:4,hpx:1.45}],['gsh',11,5,{hold:3,hpx:1.15}],['zl',10,3,{dl:1,hold:3}],['chengl',11,8,{hold:3}],['weiyue',12,2,{hold:4}],['caox',8,4,{post:'stay',hold:99}],['wx',8,8,{post:'stay',hold:99}],['sx',7,6,{post:'stay',hold:99}],['haom',7,5,{post:'stay',hold:99}],['hc',7,7,{hold:8}],['cg',4,6,{hold:9}]],
 waves:[{t:12,say:['cg','將軍，城外還有我們的人！裡應外合，尚有一戰！'],foe:[['xudan',21,0,{free:1}],['zkuang',21,2,{}],['caob1',21,1,{opt:9}]]}],
 flood:{t:9,dmg:.12,log:'泗水灌進下邳，城裡一片汪洋，南邊的城門被沖垮了',hit:u=>u.x<=8&&cell(u.x,u.y)!='L'&&cell(u.x,u.y)!='O',cells:()=>{const o=[[8,7,'a']];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=cell(x,y);if(x<8&&c=='c'&&(x*7+y*5)%3)o.push([x,y,'a']);if(x>8&&y>9&&'gpt'.includes(c))o.push([x,y,c=='t'?'s':'a'])}return o},
  say:[['cao','時候到了。決泗水，灌城。'],['','堤防一開，大水捲進下邳。泡在水裡的守軍損失慘重。水淹過的地方難走，也容易被打中，水計在這裡處處能用。']]},
 pre:[['','曹操與劉備合兵，圍困下邳。'],['cao','玄德，今日擒虎，要綁得緊一點。'],['lvb','大耳兒！當年轅門射戟，是誰救了你！'],['cg','將軍，趁他們立足未穩，先衝一陣！'],['jy','呂布的騎兵會直線衝過來。步兵站前面，長槍擋得住騎兵。']],
 post:[['lvb','玄德公！你如今是座上客，我是階下囚，何不替我說一句話？'],{who:'cao',ask:'玄德，呂布此人，留還是不留？',opts:[['「公不見丁原、董卓之事乎？」',0,['lb','他先後殺了兩個義父。明公自己想吧。']],['沉默不語',1,['lb','（此人反覆，可轅門那一箭，他終究救過我。）']]]},['cg','陳宮今日，只求一死。'],['zl','要殺便殺，張遼何懼！'],['gy','張文遠是忠義之士，關某願以性命擔保。'],['','張遼歸了曹操。劉備則隨曹操，一起回到許都。']],
 win:{gold:4000,iron:3,drop:[3,2,2]}});
/* 支線 */
N('xb',{n:'汝南白毦',kind:'side',tag:'招募',at:'rn',need:['x1'],expire:'x4',lv:[10,18],cap:6,max:20,sea:2,hpx:1.2,gr:2,boss:'liup',goal:'擊退劉辟，陳到不能撤退',
 desc:'陳到帶著殘兵，被汝南黃巾圍在林子中間。殺進去和他會合。他撐到最後就會加入，撤退了可以再挑戰。',
 map:['tttttttgggtttttttttt','ttgtttttgtttttmttttt','tggggtttgtttgggttttt','ttggtttggggttggttttt','tttttttgppgttttttggg','ttttggppkpppgggppggg','pppppppppppppppppppg','ttttggppppppgggppggg','tttttttgppgttttttggg','ttggttttggttttgttttt','tgggttttgtttgggttttt','ttttttttggtttttttttt'],
 us:[[18,6],[17,5],[17,7],[18,5],[18,7],[19,6]],guest:['chend',8,5],guestHp:1.6,
 foe:[['liup',2,6,{dl:1,hold:5,hpx:1.25}],['hey',6,6,{}],['hem',10,6,{}],['gongd',8,2,{}],['huangs',8,9,{}],['pyz',12,5,{hold:2}],['gh',5,7,{hold:2,opt:6}]],
 waves:[{t:5,say:['liup','林子裡還有我們的人，圍上去！'],foe:[['yuanc',13,2,{}],['zmc',13,10,{}]]},{t:9,say:['liup','汝南都是我的人，你走不出去！'],foe:[['bc',0,6,{}],['sz',2,3,{}],['pt',2,9,{}]]}],
 pre:[['chend','三天了……還能站的，靠過來！'],['liup','陳到！放下兵器，跟著我劉辟吃香喝辣！'],['lb','林中有人死守，不能不救。走中間的路，快！']],post:[['chend','素不相識，玄德公竟肯殺進重圍。到願為主公練一支精兵，生死不離左右。']],
 win:{gold:1600,iron:2,drop:[2],recruit:'chend',uni:['baier']}});
N('xc',{n:'泰山臧霸',kind:'side',tag:'攻寨',at:'lw',need:['x1'],expire:'x4',lv:[10,18],cap:6,max:24,sea:2,hpx:1.15,gr:2,boss:'zb2',goal:'擊退臧霸',
 desc:'臧霸據守泰山，山路一層比一層高。兩條路上山：正面短但有滾石和弓箭，北邊遠但是沒什麼人守。',
 map:['MMMMMMMMMMMMMMMMMMMM','MMMggggppppppppggMMM','MMggMMMMMMMMMMMpggMM','MkggmmMMMggmMMMMpggM','MggpmmxggggmmgtMMpgg','MgppppxpppppmpppppMg','MOppppxppppppppppppg','MgppppxpppppmpppppMg','MggpmmxggggmmgtMMggg','MkggmMMMMggmMMMMMggM','MMMMMMMMMMMMMMMMMMMM'],
 us:[[19,6],[18,6],[19,5],[19,7],[18,4],[18,8]],chest:[[1,9,'shigan']],
 foe:[['zb2',1,6,{dl:1,hold:9,hpx:1.3}],['sung',7,6,{hold:4}],['changx',7,5,{hold:4}],['wud',11,4,{post:'stay',hold:99}],['yinl',4,6,{hold:5}],['kuq',4,5,{hold:6}],['zduo',7,7,{hold:4,opt:6}]],
 waves:[{t:7,foe:[['xqian',19,6,{free:1}],['bx',17,6,{cls:'arc'}]],say:['zb2','守得住！山下的弟兄，斷他們後路！']},{t:11,foe:[['qnj',2,3,{}],['gongd',2,8,{}]]}],
 pre:[['zb2','泰山是我們兄弟的地方，官軍不管，你管什麼？'],['lb','路過的商旅都遭了殃，總要有人來講這個理。']],post:[['zb2','打得痛快。往後泰山的路，玄德公的人隨便走。']],win:{gold:1700,iron:3,drop:[2,2]}});
N('xa',{n:'淮南討逆',kind:'side',tag:'尋寶',at:'sc',need:['x3'],expire:'x4',lv:[12,18],cap:9,max:26,sea:3,hpx:1.12,gr:2,boss:'ys',goal:'擊退袁術',
 desc:'袁術得了傳國玉璽，在壽春稱帝。營寨裡有投石車，帳篷又多又密。風向對的時候，一把火就能燒掉半座營。',
 map:['ggggtggggggggtgggggg','gkkgxggkggxgggggggmg','gkkgxggggkxggtgggggg','ggggxgkgggxgggggtggg','pppgxgggggxggggggggg','pOppppkpppppppgggggg','pppppppppppppppppppp','pOppppppkpppppgggggg','pppgxgggggxggggggggg','ggggxggkggxggggtgggg','gkkgxgkgggxggmmggggg','gkkgxggggkxggmgggggg','ggggtgggggggggggtggg'],
 us:[[17,6],[16,5],[16,7],[18,5],[18,7],[17,4],[17,8],[18,6],[16,4]],
 foe:[['ys',0,6,{dl:1,hold:12,hpx:1.4}],['jil',3,6,{hold:7,dl:1}],['qr',9,5,{hold:4}],['yuej',9,7,{hold:4}],['zhx',9,6,{hold:4}],['lfeng',5,4,{hold:5}],['chj',8,4,{hold:4}],['lgang',8,8,{hold:4}],['yanx',4,7,{hold:5}],['liux',7,11,{hold:3,opt:8}]],
 waves:[{t:8,say:['ys','朕的御林軍呢？都給朕上！'],foe:[['cl',0,3,{}],['lbo',0,9,{}],['yh',0,7,{}]]}],
 pre:[['ys','朕乃天命所歸！織席販履之徒，也敢來見駕？'],['zf','呸！撿塊石頭就當皇帝，俺先敲碎你的牙！'],['sunq','營裡帳篷連著帳篷，看準風向再點火。自己的人記得帶上滅火的法子。']],post:[['','袁術狼狽逃竄，臨死前想喝一口蜜水，也沒有人給他。']],win:{gold:2600,iron:2,drop:[3,2]}});
/* 用過的人名重複時的替身 */
const sub={zhx1:'wz',gongd1:'hf',caob1:'mt'};for(const k in CH2)for(const l of[STAGES[k].foe||[],...(STAGES[k].waves||[]).map(w=>w.foe||[])])for(const f of l)if(sub[f[0]])f[0]=sub[f[0]]}
Object.assign(TIPS,{x1:'守城戰。步兵堵住城門，弓兵從城內走上城樓，策士躲在步兵旁邊。',x2:'敵軍後排貼著步兵站。用衝鋒、計策、火箭，步兵擋不住。留人看著後方。',x3:'護送。帶會打的步兵斷後，派一兩個人先去打東門。',x4:'大型攻城戰。先打掉出城的騎兵，等水淹之後再進攻。',xb:'樹林多，騎兵走不快。沿中間的路進去。',xc:'山路窄，拒馬可以用火燒。',xa:'帳篷很容易起火，注意風向。'});
/* 張飛喝醉：前 3 回合走得慢 */
{const old=build;build=function(id,t){const s=old(id,t),st=STAGES[id];if(st.door)s.map.forEach((r,y)=>[...r].forEach((c,x)=>{if(c=='X')s.ohp[y*r.length+x]=st.door}));if(st.drunk){const u=s.units.find(u=>u.id==st.drunk);if(u)u.slow=3}return s}}

/* ----- 大地圖 ----- */
Object.assign(NODES,{xp:ndp('小沛',116.75,34.85),xz:ndp('徐州',118.35,34.75),xpi:ndp('下邳',117.75,33.95),hy:ndp('淮陰',119.15,33.55),gl:ndp('廣陵',119.35,32.3),sc:ndp('壽春',116.75,32.45),rn:ndp('汝南',114.55,33.15),lw:ndp('泰山',117.45,36.35),
 mds:ndp('芒碭山',115.75,34.15),yuz:ndp('鬱洲',119.5,34.95),hlg:ndp('海陵',120.35,33),qshan:ndp('灊山',115.7,31.6)});
Object.assign(NODES.xp,{need:'s4'});Object.assign(NODES.xz,{need:'x0'});for(const[k,n]of[['hy','x1'],['gl','x1'],['rn','x1'],['lw','x1'],['xpi','x2'],['sc','x3']])NODES[k].need=n;
for(const k of['xp','xz','xpi','hy','gl','sc','rn','lw'])delete NODES[k].den;
for(const k of['xp','xz','xpi','hy','gl','sc','rn','lw','mds','yuz','hlg','qshan'])NODES[k].c=2;
ROADS.push(['py','xp'],['sz','xp'],['xp','xz'],['xz','xpi'],['xp','xpi'],['xz','hy'],['xpi','hy'],['hy','gl'],['xp','rn'],['sz','rn'],['py','lw'],['lw','xz'],['xpi','sc'],['rn','sc'],['gl','sc'],['mds','xp'],['mds','rn'],['yuz','xz'],['yuz','hy'],['hlg','gl'],['hlg','hy'],['qshan','sc'],['qshan','rn']);
const VIEW1=[...VIEW];Object.defineProperty(globalThis,'WV',{get:()=>P?.done?.s4?[474,56,412,328]:VIEW1});
/* 海賊與草寇 */
Object.assign(DENS,{mds:{need:'x0',ty:'mount',c:2,ch:['zhengb','zn','pinghan']},yuz:{need:'x1',ty:'river',c:2,sea:1,ch:['guanc','xuez']},hlg:{need:'x1',ty:'river',c:2,sea:1,ch:['xuez','guanc']},qshan:{need:'x2',ty:'forest',c:2,ch:['zhengb','gongd','qnj']}});
for(const k of['mds','yuz','hlg','qshan']){NODES[k].need=DENS[k].need;NODES[k].den=1}
GANGK.inf.push('zduo');GANGK.cav.push('xqian');GANGK.civ.push('chenlan');
Object.assign(FD,{
 mds:{n:'芒碭古道',max:18,s:'兩座山丘夾著官道，賊人佔住高處放箭。先搶下一座山丘，局面就會反過來。',tip:'弓兵站在丘陵上，射程加 1。先搶一座山丘。',pre:[['jy','聽說高祖就是在這附近斬了白蛇。'],['zf','管他白蛇黑蛇，先把山賊斬了！']],
  m:['ggttggggggggggttgggg','gggggmmmggggmmmgggtg','gCggmmAmmgggmmmmgggg','gggggmmmgggggmmggg@g','ggggggggggggggggg@@g','gPgpppIppppppppppp@@','gQgpppIppppppppppp@@','gPgpppIppppppppppp@@','ggggggggggggggggg@@g','gggggmmmgggggmmggg@g','gCggmmAmmgggmmmmgggg','gggggmmmggggmmmgggtg','ggttggggggggggttgggg']},
 yuz:{n:'鬱洲沙灘',max:18,s:'海賊的船靠在岸邊，沙灘又寬又淺。站在淺灘裡容易被打，水計威力大。',tip:'大半的地是淺灘，走得慢。策士帶水計，威力加二成五。',pre:[['','海風裡都是鹹味。幾艘大船擱在沙灘上，船上的人正往岸上看。'],['miz','這些海賊專劫往來的鹽船，徐州的商人吃足了苦頭。']],
  m:['rrrrrrssgggggtgggggg','rrraaaasggggggggtggg','rAbbbaaapgggggggg@gg','rrraaaaapppggggg@@gg','rCbbbaIaapppgggg@@gg','rrrraaaaapppppp@@ggg','rQbbbbIaapppppp@@ggg','rrrraaaaapppppp@@ggg','rPbbbaIaapppgggg@@gg','rrraaaaapppggggg@@gg','rAbbbaaapgggggggg@gg','rrraaaasggggggggtggg','rrrrrrssgggggtgggggg']},
 hlg:{n:'海陵水寨',max:20,s:'海賊把寨子蓋在水上，只有三條木棧道通進去。棧道燒得斷，進去之前想清楚。',tip:'三條棧道都是木頭做的。火箭可以把敵人困在寨裡，也可能困住自己。',pre:[['sunq','寨子全用木頭搭在水上，一點火就連成一片。'],['lb','能燒他，也能燒我們。別全擠在一條棧道上。']],
  m:['rrrrrrrrrrrgggggtggg','rrppprrrrrrsgggggggg','rpAppbbbbbbbpgggg@gg','rppCprrrrrrsgggg@@gg','rrppprrrrrrrggggg@gg','rrpprrrrrrrrgggg@@gg','rQPppIbbBBBBppp@@pgg','rrpprrrrrrrrgggg@@gg','rrppprrrrrrrggggg@gg','rppCprrrrrrsgggg@@gg','rpAppbbbbbbbpgggg@gg','rrpIprrrrrrsgggggggg','rrrrrrrrrrrgggggtggg']},
 qshan:{n:'灊山密林',max:18,s:'樹林密不透風，看得到的路只有兩條。賊人躲在林子裡放冷箭。',tip:'樹林裡火勢蔓延很快。先學好滅火，再決定要不要放火。',pre:[['jy','林子這麼密，火一起來，誰都跑不掉。']],
  m:['tttttttttttttttttttt','ttCtttgtttttttgttttt','tggtttAttttggtttttgg','pppppppppppppppppp@@','tggttItttttggttttt@@','tPttttttttttttttttg@','tQgtttmmmttttgtttt@@','tPttttttttttttttttg@','tggttItttttggttttt@@','pppppppppppppppppp@@','tggtttAttttggtttttgg','ttCtttgtttttttgttttt','tttttttttttttttttttt']}});
/* 每個巢穴自己的頭目 */
{const old=denStage;denStage=function(id){const D=DENS[id];if(!D.ch)return old(id);const k=[...CHIEF];CHIEF.length=0;CHIEF.push(...D.ch);const s=old(id);CHIEF.length=0;CHIEF.push(...k);if(D.sea){s.n=`${NODES[id].n}${s.big?'海賊大寨':'海賊'}`;s.tag=s.big?'大寨':'海賊';s.desc=s.desc.replace('劫掠商旅','劫掠往來的商船')}s.gr=2;s.hpx=id=='hlg'?1.05:1.35;if(id=='hlg')s.gr=1;s.max=FD[id].max;return s}}
/* ----- 商店 ----- */
Object.assign(SHOPS,{xp:{n:'小沛軍市',need:'x0',k:['槍','劍','弓','鎧','盔','褲','馬'],n6:6,blue:.18,bk:'sup',note:'往來中原的商人在這裡歇腳，兵器和醫書都有。'},xz:{n:'徐州大市',need:'x1',k:['槍','劍','弓','扇','旗','鎧','衣','盔','冠','馬'],n6:7,blue:.28,bk:'ce',forge:1,note:'糜家的商號。貨色齊全，兵書也多，還請得到好鐵匠。'},gl:{n:'廣陵商港',need:'x1',k:['馬','衣','扇','旗','冠','弓','褲'],n6:6,blue:.3,bk:'ce',note:'海船帶來的稀罕貨，策士的東西特別多。'},rn:{n:'汝南鄉集',need:'x1',k:['鎧','盔','褲','劍','馬'],n6:5,blue:.2,bk:'sup',note:'鄉勇的裝備，結實耐用。'}});
/* ----- 寶物：c:2 表示第二章開始才會出現 ----- */
{const Y=(k,o)=>{const u=UNI[k];if(u){delete u.ch;Object.assign(u,{c:2,...o})}},X=(k,n,kind,r,ab,e,o={})=>{UNI[k]={n,k:kind,r,ab,e,c:2,...o};UKEY.push(k);CH1.push(k)};
for(const[k,o]of Object.entries({fangtian:{foe:['x4','lvb'],from:'下邳之戰，擊退呂布'},chitu:{st:'x4',from:'下邳之戰，25 回合內打贏'},lvgong:{foe:['x4','caox'],from:'下邳之戰，擊退城樓上的曹性'},yuxi:{foe:['xa','ys'],from:'淮南討逆，擊退袁術'}})){Y(k,o);if(!CH1.includes(k))CH1.push(k)}
X('xuandun','玄鐵重盾','盾',3,[4,0,0,0,2],{gdn:1,phy:8},{col:'#4a5260',st:'x1',from:'徐州解圍過關',d:'一人扛不動，兩人抬著走。站在後面的人，誰也射不到。'});
X('sanjian','三尖兩刃刀','槍',3,[3,6,0,0,0],{exec:25,crit:6},{ic:'刀',foe:['x2','jil'],from:'淮陰之戰，擊退紀靈',d:'重五十斤，紀靈靠它守住淮南。'});
X('xianzhen','陷陣甲','鎧',3,[5,3,0,0,0],{critgd:50,phy:10},{col:'#3a3430',foe:['x4','gsh'],from:'下邳之戰，擊退高順',d:'七百陷陣營，每攻必破。'});
X('gongtai','公臺密策','書',3,[0,0,0,6,3],{sph:8,mpr:8},{col:'#6a4a7a',foe:['x4','cg'],from:'下邳之戰，擊退陳宮',d:'呂布若肯聽，天下未必姓曹。'});
X('baier','白毦盔','頭',3,[3,3,3,0,0],{parry:6,crit:6},{st:'xb',from:'汝南白毦過關',d:'盔上插著白羽，遠遠就認得出是誰的兵。'});
X('shigan','石敢當','玉',3,[4,0,0,0,4],{phy:8,thorns:15},{col:'#8a8478',box:'xc',from:'泰山臧霸的寶箱',d:'泰山上的一塊石頭，鎮得住邪。'});
X('emei','分水刺','劍',3,[0,4,6,0,0],{again:20,slow:30},{ic:'雙劍',chief:'guanc',from:'海賊頭目管承，擊敗他有機會得到',d:'水裡比陸上還快。'});
X('fuhai','覆海弓','弓',3,[0,5,3,0,0],{stun:18,crit:8},{col:'#3f7f9a',chief:'xuez',from:'海賊頭目薛州，擊敗他有機會得到',d:'弓背是鯨骨磨的。'});
X('chaohu','巢湖雙鉤','槍',3,[2,5,2,0,0],{vamp:15,ctr2:1},{ic:'雙劍',chief:'zhengb',from:'草寇頭目鄭寶，擊敗他有機會得到'});
X('changpai','護軍長牌','盾',2,[2,0,0,0,2],{gdn:1},{col:'#8a5a34',shop:'xz',d:'步卒人手一面，擋在同袍前面。'});
X('haizhu','夜明珠','玉',2,[0,0,0,3,3],{mpr:7},{col:'#dff0f4',shop:'gl',d:'從海裡撈上來的，夜裡會發光。'});
X('jinchuang','華佗弟子藥箱','器',3,[0,0,0,0,6],{healup:20,regen:30},{ic:'袋',col:'#5a8a5a',big:1,d:'吳普留下的，瓶瓶罐罐都寫著字。'});
X('yulin','錦鱗甲','鎧',3,[3,0,4,0,2],{parry:6,rgd:20},{col:'#4a90a0',big:1,d:'海賊王的寶貝，用整張大魚皮鞣成。'});
for(const k of UKEY){const u=UNI[k];u.from??=u.big?'山賊大寨，有機會得到':''}}
