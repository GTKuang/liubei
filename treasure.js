/* ===== 寶物：每件只有一個，各有不同的本事 =====
 {n 名稱,k 種類,r 品質,ab 能力,e 特效,ic 圖樣,col 顏色,from 怎麼得到,d 典故, ch 後面章節才有}
 來源：st 關卡、foe 擊退誰、chief 山賊頭目、shop 商店、big 大寨、box 關卡寶箱 */
const MATS={lang:'狼皮',zhu:'野豬皮',hu:'虎皮',xiong:'熊皮',bao:'豹皮',she:'蛇皮',ma:'馬皮',lu:'白鹿皮'};
/* 吃了有效果的東西：buff 增益、v 幅度、t 回合 */
const FOOD={liejiu:{n:'烈酒',buff:'atk',v:15,t:3,price:70,c:'#c8522a',d:'物理攻擊傷害加 15%，3 回合'},yingyan:{n:'鷹眼散',buff:'crit',v:20,t:3,price:80,c:'#d8b03a',d:'暴擊率加 20%，3 回合'},hushen:{n:'護身散',buff:'def',v:25,t:3,price:90,c:'#5a8ac0',d:'受到的物理傷害減 25%，3 回合'},xiongxin:{n:'熊心',buff:'atk',v:25,t:5,c:'#d8402f',d:'物理攻擊傷害加 25%，5 回合'},baodan:{n:'豹子膽',buff:'crit',v:25,t:5,c:'#f0c65a',d:'暴擊率加 25%，5 回合'},hugu:{n:'虎骨酒',buff:'def',v:20,t:5,c:'#e08a2c',d:'受到的物理傷害減 20%，5 回合'},langjin:{n:'狼筋',buff:'mv',v:1,t:5,c:'#9aa4ac',d:'移動力加 1，5 回合'},
 shedan:{n:'蛇膽',c:'#6ab04a',d:'解除混亂、中毒、封計、遲緩，回復 40 MP'},mei:{n:'酸梅湯',mp:20,price:40,c:'#b0485a',d:'回復 20 MP'},cha:{n:'提神茶',mp:40,price:80,c:'#7ab88a',d:'回復 40 MP'},shen:{n:'參湯',mp:30,area:1,price:180,c:'#d8a860',d:'使用的人和他 2 格內的友軍，各回復 30 MP'},lurong:{n:'鹿茸',heal:250,c:'#f4efe4',d:'250 名傷兵歸隊'},zhurou:{n:'烤野豬肉',heal:80,area:1,c:'#a86a4a',d:'使用的人和他 2 格內的友軍，各 80 名傷兵歸隊'}};
{const X=(k,n,kind,r,ab,e,o={})=>{UNI[k]={n,k:kind,r,ab:ab||[0,0,0,0,0],e,...o}};
/* 武器：騎兵 */
X('yanyue','青龍偃月刀','槍',4,[4,8,0,0,0],{noctr:1,crit:12,pen:10,bleed:30},{only:'gy',ic:'刀',from:'支線「青龍潭」，打倒青龍',d:'重八十二斤，刀過之處，無人還手。'});
X('shemao','丈八蛇矛','槍',4,[4,8,0,0,0],{pierce:1,again:25},{only:'zf',ic:'矛',forge:1,from:'平原救民四座村莊全部護住得圖紙，再找涿郡鐵匠打造',d:'矛頭如蛇，一刺連穿兩人。'});
X('shuang','雌雄雙股劍','槍',4,[6,4,0,0,6],{ctr2:1,again:20,parry:6},{only:'lb',ic:'雙劍',from:'集齊雄劍和雌劍，自動合而為一',d:'一雌一雄，攻守相生。'});
X('xiongj','雄劍','槍',3,[3,3,0,0,0],{},{only:'lb',ic:'劍',col:'#c8902c',box:'a',late:'s4',pair:'shuang',from:'支線「漁陽騎影」過關，田豫所贈',d:'劍柄上有一半的花紋，另一半不知道在哪裡。'});
X('cij','雌劍','槍',3,[0,0,3,0,3],{},{only:'lb',ic:'劍',col:'#d86a8a',c:2,box:'x2',pair:'shuang',from:'主線「淮陰之戰」過關，孫乾帶來',d:'比一般的劍輕，花紋只有一半，像是和另一把劍成對。'});
X('duan','斷關刀','槍',3,[0,6,3,0,0],{exec:30},{ic:'刀',st:'s3',from:'汜水關過關'});
X('yinxue','飲血刀','槍',3,[2,5,0,0,0],{vamp:25},{ic:'刀',chief:'zbq',d:'刀身越戰越紅。'});
X('shehun','攝魂矛','槍',3,[0,4,2,2,0],{drain:20},{ic:'矛',chief:'yangf',d:'矛尖繫鈴，聞者失神。'});
X('fangtian','方天畫戟','槍',4,[4,10,2,0,0],{chain:1,crit:12},{ic:'矛',ch:'白門樓',d:'呂布的兵器，殺得興起，停不下來。'});
X('qinggang','青釭劍','槍',4,[0,6,6,0,0],{pen:35,vcav:15},{ic:'劍',ch:'長坂坡',d:'曹操佩劍，砍鐵如泥。'});
X('longdan','龍膽亮銀槍','槍',4,[4,6,6,0,0],{brave:70,parry:12},{ch:'公孫瓚帳下的趙雲',d:'兵越少，越是一身是膽。'});
X('zhuangzhen','撞陣長槍','槍',2,[1,3,0,0,0],{push:1},{ic:'矛',shop:'zhuo',d:'槍尾配了鐵墜，一槍捅過去，人馬都要倒退。'});
/* 步兵 */
X('langya','狼牙棒','劍',2,[2,3,0,0,0],{vamp:15},{ic:'錘',shop:'zhuo'});
X('leigu','流星錘','劍',3,[2,5,0,0,0],{stun:25},{ic:'錘',chief:'lgong',d:'鐵鍊一甩，打得人暈頭轉向。'});
X('kaishan','開山斧','劍',3,[4,5,0,0,0],{pen:15,exec:20},{ic:'斧',chief:'znj'});
X('tiebian','雙鐵鞭','劍',3,[2,4,3,0,0],{ctr2:1},{ic:'雙劍',chief:'qnj',d:'擋得了一鞭，擋不了第二鞭。'});
X('guding','古錠刀','劍',3,[2,8,0,0,0],{exec:50},{ic:'刀',ch:'江東孫家',d:'孫堅的佩刀，專斬殘敵。'});
X('yitian','倚天劍','劍',4,[8,8,4,0,0],{nopar:1,aura:8},{ch:'漢中',d:'劍出，擋無可擋。'});
X('zhenshan','震山錘','劍',3,[4,5,0,0,0],{push:1,pen:10},{ic:'錘',big:1,d:'一錘下去，地都要晃三晃。'});
/* 弓兵 */
X('duya','毒牙弓','弓',2,[0,3,2,0,0],{poison:35},{shop:'yy',d:'箭頭浸過蛇毒。'});
X('tietai','鐵胎弓','弓',3,[2,5,0,0,0],{slow:45},{chief:'yd',d:'一箭下去，馬腿先軟。'});
X('liguang','李廣弓','弓',3,[0,5,4,0,0],{seal:40},{box:'a',from:'漁陽騎影的寶箱',d:'飛將軍舊物，專射發號施令的人。'});
X('lvgong','轅門弓','弓',4,[0,8,6,0,0],{stun:25,crit:10},{ch:'徐州轅門',d:'呂布百步外射中畫戟小枝。'});
X('yangyou','養由基弓','弓',4,[0,10,8,0,0],{nopar:1,crit:20},{ch:'長沙黃忠',d:'百步穿楊。'});
X('huangjian','黃肩弩弓','弓',3,[2,5,0,0,0],{push:1},{big:1,d:'要用腳才蹬得開的強弓，中箭的人連退幾步。'});
/* 軍師 */
X('jiujie','九節杖','扇',3,[0,0,0,5,4],{sph:10,drain:15},{ic:'杖',st:'s2',from:'廣宗之戰過關',d:'張角的法杖，敲一下，魂少三分。'});
X('wuhuo','五火神焰扇','扇',3,[0,0,0,6,0],{fire:25},{col:'#d8402f',foe:['s2','zb']});
X('xuanshui','玄水扇','扇',2,[0,0,0,4,0],{water:20},{col:'#3f8fc0',shop:'py'});
X('bajiao','芭蕉扇','扇',3,[0,0,3,6,0],{rock:25,sph:8},{col:'#4a9a4a',ch:'荊州隆中'});
X('baiyu','白羽扇','扇',4,[0,0,4,10,6],{mp:30,sph:12},{col:'#dfe6ea',ch:'三顧茅廬',d:'孔明手中，談笑用兵。'});
/* 旗：策士、軍醫 */
X('zhaoling','招兵令旗','旗',2,[2,0,0,0,4],{mpr:6},{col:'#3f8a5c',shop:'gz'});
X('juyi','聚義旗','旗',3,[4,0,0,0,5],{healup:30},{col:'#d9a032',chief:'zzb',d:'旗在，散兵就會回來。'});
X('shennong','神農幡','旗',4,[6,0,0,0,10],{healup:40,clean:1},{col:'#4a9a4a',ch:'華佗'});
/* 砲車 */
X('jinhuo','金火罐','彈',3,[4,4,0,0,0],{poison:50},{col:'#d86a2c',ch:'官渡'});
X('pili','霹靂車圖','彈',4,[8,8,0,0,0],{stun:20,pen:20},{col:'#6a5a9a',ch:'官渡',d:'劉曄所造，聲如雷霆。'});
/* 盔甲 */
X('tuntou','獸面吞頭鎧','鎧',3,[6,3,0,0,0],{parry:6,keep:10},{st:'s4',from:'虎牢關過關'});
X('jingkai','明鏡鎧','鎧',3,[4,0,2,0,3],{rgd:35},{box:'s3',from:'汜水關城內的寶箱',d:'甲面如鏡，箭都滑開了。'});
X('lianhuan','連環鎧','鎧',3,[4,3,0,0,0],{no2:1,critgd:40},{chief:'sg'});
X('jinji','荊棘甲','鎧',3,[5,2,0,0,0],{thorns:25},{chief:'gd',d:'打他的人，自己先痛。'});
X('huangtian','黃天道袍','衣',3,[0,0,0,3,6],{mshield:40},{col:'#e0b030',foe:['s2','zl3']});
X('yinsi','銀絲袍','衣',2,[2,0,0,0,3],{mdmg:15},{col:'#c8d4dc',shop:'py'});
X('huangjin','黃金鎧','鎧',4,[8,4,0,0,4],{critgd:100,keep:15},{ch:'許昌'});
X('baiyin','白銀鎧','鎧',3,[5,0,0,0,6],{mdmg:30},{ch:'荊州'});
X('longlin','龍鱗鎧','鎧',4,[10,4,0,0,4],{phy:15,parry:8},{ch:'成都'});
X('tengjia','藤甲','鎧',3,[6,0,3,0,0],{phy:25,burn:50},{col:'#8a6a34',ch:'南中',d:'刀槍不入，就怕火。'});
X('fenghuang','鳳凰羽衣','衣',4,[4,0,4,4,8],{regen:80,nofire:1},{col:'#d8402f',ch:'江東聯姻'});
X('hechang','鶴氅','衣',3,[0,0,2,6,6],{mpr:9,mdmg:10},{col:'#f0ece0',ch:'三顧茅廬'});
/* 頭盔 */
X('crown','束髮紫金冠','頭',4,[0,6,6,0,0],{parry:10,crit:10},{from:'虎牢關 22 回合內打贏，而且觸發三英戰呂布'});
X('huangj','黃天巾','冠',2,[0,0,0,2,3],{mpr:5},{col:'#e0b030',foe:['s1','dm']});
X('shitou','獅頭盔','盔',2,[3,2,0,0,0],{mdmg:12},{shop:'gz'});
X('zhugej','諸葛巾','冠',4,[0,0,0,8,8],{mpr:12,mp:15},{ch:'三顧茅廬'});
/* 褲子 */
X('hupi','虎皮戰裙','褲',2,[2,3,0,0,0],{brave:50},{col:'#c8802c',foe:['c','xh'],d:'兵越少，打得越兇。'});
X('suozi','鎖子戰裙','褲',3,[5,0,3,0,0],{no2:1,regen:25},{ch:'西涼馬家'});
/* 坐騎 */
X('boots','追風','馬',3,[0,0,3,0,0],{mv:1},{col:'#8a94a0',box:'b',from:'黑山古墓的寶箱'});
X('huangbiao','黃驃馬','馬',2,[0,0,3,0,0],{terr:1},{col:'#d8a040',shop:'yy',d:'山路樹林，走來都像平地。'});
X('baima','白馬義從','馬',3,[2,2,3,0,0],{chg:6},{col:'#f4f1e8',foe:['a','td'],d:'公孫家丟失的白馬，被烏桓人搶走。'});
X('wuyun','烏雲踏雪','馬',3,[3,0,4,0,0],{rgd:20,parry:5},{col:'#3a3a44',foe:['s3','hz']});
X('chitu','赤兔馬','馬',4,[4,4,8,0,0],{mv:2,chg:6},{col:'#c8321e',ch:'白門樓',d:'人中呂布，馬中赤兔。'});
X('dilu','的盧','馬',4,[4,0,8,0,4],{terr:1,mv:1,undy:25},{col:'#e8dcc0',ch:'躍馬檀溪',d:'今日妨主，今日也救主。'});
X('zhuahuang','爪黃飛電','馬',4,[6,0,6,0,4],{mv:1,aura:10},{col:'#f0ece0',ch:'許昌'});
X('jueying','絕影','馬',4,[0,2,10,0,0],{mv:1,parry:15},{col:'#26262e',ch:'宛城',d:'快得連影子都跟不上。'});
/* 活捉來的坐騎 */
X('m_horse0','飛霜','馬',3,[2,0,4,0,0],{mv:1,parry:6},{col:'#e8ecf0',from:'漁陽的狩獵委託「野馬踏青苗」，活捉馬王',d:'跑起來四蹄像踩著霜。'});
X('m_horse1','紫騮','馬',3,[0,4,4,0,0],{chg:8,crit:6},{col:'#8a3a5a',from:'漁陽的狩獵委託「野馬踏青苗」，活捉馬王',d:'脾氣烈，衝起來攔不住。'});
X('m_horse2','照夜玉','馬',4,[4,4,8,0,0],{mv:1,parry:10,aura:8},{col:'#c8d8f0',from:'漁陽的狩獵委託「野馬踏青苗」，活捉馬王',d:'夜裡也白得發亮，全軍看著牠就有膽氣。'});
X('m_deer0','白鹿','馬',3,[0,0,3,3,3],{terr:1,mpr:6},{col:'#f4efe4',from:'支線「護送商隊」，三輛馬車都平安到達',d:'村民說，有德的人牠才肯跟。'});
/* 皮匠用獸皮做的 */
X('c_xiong','熊皮重鎧','鎧',3,[7,2,0,0,0],{phy:12,keep:10},{col:'#3f3230',craft:{xiong:4,zhu:2}});
X('c_hu','虎皮戰袍','鎧',3,[3,6,2,0,0],{crit:8,brave:40},{col:'#e08a2c',craft:{hu:4}});
X('c_bao','豹紋輕甲','鎧',3,[2,3,6,0,0],{parry:12},{col:'#d8a848',craft:{bao:4}});
X('c_lu','白鹿道衣','衣',3,[0,0,2,4,6],{regen:40,mpr:5},{col:'#f4efe4',craft:{lu:1,bao:2,lang:2}});
X('c_lang','狼頭盔','盔',2,[2,3,2,0,0],{crit:6},{col:'#7d858c',craft:{lang:4}});
X('c_she','蛇鱗護腿','褲',3,[4,0,4,0,0],{clean:1},{col:'#5a7a3a',craft:{she:4}});
X('c_zhu','野豬皮裙','褲',2,[4,2,0,0,0],{thorns:12},{col:'#5a4436',craft:{zhu:4}});
X('c_wang','百獸戰鎧','鎧',4,[8,8,6,0,0],{phy:10,crit:10,aura:8},{col:'#b8322a',craft:{hu:4,xiong:4,bao:3,lang:4,she:3},d:'五種猛獸的皮縫成，穿上它，野獸見了都讓路。'});
/* 寶物欄 */
X('huxin','護心鏡','器',2,[2,0,0,0,2],{critgd:60},{box:'s1',from:'大興山的寶箱'});
X('qiandai','五銖錢袋','器',2,[0,0,0,0,0],{gold:20},{ic:'袋',shop:'zhuo'});
X('bingfa','尉繚子殘卷','書',2,[2,0,0,2,0],{exp:25},{shop:'py'});
X('yaonang','金瘡藥囊','器',2,[0,0,0,0,3],{regen:35},{ic:'袋',col:'#4a9a6a',shop:'sz'});
X('taiping','太平要術','書',3,[0,0,0,4,4],{mpr:8,mp:12},{col:'#d9a032',box:'s2',from:'廣宗城內的寶箱'});
X('hushen','護身符','玉',2,[0,0,2,0,3],{clean:1},{box:'c',from:'平原救民的寶箱'});
X('hufu','虎符','玉',3,[5,0,0,0,0],{aura:10},{col:'#c8902c',foe:['s3','lr'],d:'調兵的信物，站在旁邊的人都有膽氣。'});
X('shouji','手戟','器',3,[0,3,3,0,0],{reach:1},{ic:'戟',foe:['s4','zl'],d:'隔著一格，也能擲中。'});
X('caoren','替身草人','器',3,[0,0,0,3,3],{undy:20},{ic:'草',big:1,d:'替你死一次。'});
X('guimian','鬼面盾','盾',3,[4,0,0,0,3],{thorns:15,parry:5},{big:1});
X('bihuo','避火珠','玉',3,[0,0,0,2,5],{nofire:1,mdmg:10},{col:'#e0502c',box:'b',from:'黑山古墓的寶箱'});
X('fengshen','風神盾','盾',4,[8,0,6,0,4],{phy:10,mdmg:15,rgd:15},{col:'#4a9aa8',ch:'漢中'});
X('sunzi','孫子兵法','書',4,[6,0,0,6,0],{exp:50,aura:8},{col:'#3f6f9a',ch:'江東'});
X('mengde','孟德新書','書',3,[4,0,0,5,0],{exp:35,sph:6},{col:'#4a3a6a',ch:'許昌'});
X('qingnang','青囊書','書',4,[0,0,0,4,10],{regen:70,healup:25},{col:'#4a9a6a',ch:'華佗'});
X('dunjia','遁甲天書','書',4,[0,0,6,10,4],{sph:15,mp:20},{col:'#8a4a9a',ch:'蜀中'});
X('yuxi','傳國玉璽','玉',4,[10,0,0,0,10],{aura:20},{col:'#4ab08a',ch:'洛陽',d:'受命於天，既壽永昌。'});
X('qixing','七星燈','器',4,[0,0,0,8,8],{undy:40},{ic:'燈',ch:'五丈原',d:'點亮七盞燈，向天再借一命。'});
X('oqing','青龍玉','玉',4,[0,4,8,0,0],{again:20},{col:'#3f9a7a',ch:'四神的考驗'});
X('ozhu','朱雀玉','玉',4,[0,0,0,10,0],{fire:35},{col:'#d8402f',ch:'四神的考驗'});
X('oxuan','玄武玉','玉',4,[10,0,0,0,4],{phy:15},{col:'#3a4a6a',ch:'四神的考驗'});
X('obai','白虎玉','玉',4,[0,10,0,0,0],{crit:18},{col:'#e8e8ee',ch:'四神的考驗'})}
/* 補上「怎麼得到」的文字 */
for(const k in UNI){const u=UNI[k];u.from??=u.craft?`皮匠製作：${Object.entries(u.craft).map(([m,n])=>`${MATS[m]} ${n}`).join('、')}`:u.ch?`之後的章節：${u.ch}`:u.chief?`山賊頭目${PEOPLE[u.chief]?.name||''}，擊敗他有機會得到`:u.shop?'':u.big?'山賊大寨，有機會得到':''}
/* ----- 來源 ----- */
const UKEY=Object.keys(UNI), CH1=UKEY.filter(k=>!UNI[k].ch), seen=k=>(P.seen??=[]).includes(k), mark=k=>{if(!seen(k))P.seen.push(k)};
/* 這一關帶著寶物的敵將、寶箱、過關獎勵（還沒拿過的） */
const carry=(st,id)=>UKEY.find(k=>UNI[k].foe?.[0]==st&&UNI[k].foe[1]==id&&!seen(k)), chiefHas=id=>UKEY.find(k=>UNI[k].chief==id&&!seen(k));
/* 錯過的寶物（關卡已經打完，東西沒拿到）會流到山賊大寨手上 */
/* 只開第一章時，要到後面才拿得到的寶物也算「之後的章節」 */
const CH2ONLY=new Set(window.NO2?['yanyue','shuang','oqing','ozhu','oxuan','obai','sixiang','baihu','xuanwu','zhuque']:[]);
const okCh=k=>CH2ONLY.has(k)?false:UNI[k].c==3?!!P?.done?.x4:UNI[k].c!=2||!!P?.done?.s4&&!window.NO2, missed=()=>CH1.filter(k=>{const u=UNI[k],s=u.foe?.[0]||u.box;return (s&&P.done[s]||u.late&&P.done[u.late])&&!seen(k)}), bigPool=()=>[...CH1.filter(k=>okCh(k)&&UNI[k].big&&!seen(k)),...missed()];
const stageLoot=id=>{const s=STAGES[id],o=[];if(!P)return o;if(s.kind=='hunt')return huntLoot(s.hk);if(s.kind=='raid')return [seen(s.loot)||P.made?.includes(s.loot)?`${UNI[s.loot].n}已經拿到了，改掉一件名品`:`打倒${s.rn}，必得${uName(s.loot)}`];if(s.kind=='den'){const c=chiefHas(s.boss);if(c)o.push(`${PEOPLE[s.boss].name}可能帶著${uName(c)}`);if(s.big&&bigPool().length)o.push('大寨裡可能藏著別的寶物')}
 else{for(const[k]of s.foe||[]){const c=carry(id,k);if(c)o.push(`擊退${PEOPLE[k].name}：${uName(c)}`)}const n=(s.chest||[]).filter(c=>!seen(c[2])&&!P.plans.includes(c[2].slice(5))).length;if(n)o.push(`戰場上有 ${n} 口寶箱`)}if(s.prize&&!seen(s.wine.uni))o.push(s.prize);return o};
/* 成對的寶物：兩件都在手上就自動合成一件，原本裝在誰身上就直接換上 */
const PAIR={shuang:['xiongj','cij']}, inPair=(k)=>Object.values(PAIR).some(l=>l.includes(k));
function pairJoin(){const o=[];for(const k in PAIR){const pos=PAIR[k].map(x=>{const n=P.bag.findIndex(i=>i.u==x);if(n>=0)return{x};const u=P.party.find(u=>Object.values(u.eq).some(i=>i?.u==x));return u?{x,u}:null});if(pos.some(p=>!p)||P.made?.includes(k))continue;
 const own=mate(UNI[k].only),i=uniq(k,own.lv),g=KINDS[i.k].s;let on=0;for(const p of pos)if(p.u){for(const q in p.u.eq)if(p.u.eq[q]?.u==p.x){p.u.eq[q]=null;on=1}}else P.bag.splice(P.bag.findIndex(b=>b.u==p.x),1);
 (P.made??=[]).push(k);mark(k);if(on)own.eq[g]=i;else P.bag.push(i);refit(own);o.push({k,i,on,own})}return o}
const uName=k=>`<b style="color:${RAR[UNI[k].r].c}">${UNI[k].n}</b>`;
/* 舊存檔：鞋子換成坐騎，補記拿過的寶物 */
function fixOld(p){const all=[...p.bag,...p.party.flatMap(u=>Object.values(u.eq)),...Object.values(p.shop||{}).flatMap(s=>s.items||[])].filter(Boolean);for(const i of all){if(i.k=='鞋')i.k='馬';if(i.u&&UNI[i.u]){i.k=UNI[i.u].k;i.e=UNI[i.u].e}else if(i.e?.drain==6)i.e.drain=12}
 if(p.plans?.includes('shuang')){p.plans=p.plans.filter(k=>k!='shuang');if(!p.made?.includes('shuang'))p.bag.push(uniq('xiongj',Math.max(1,p.party.find(u=>u.id=='lb').lv)))}
 if(p.made?.includes('shuang'))p.seen=[...new Set([...(p.seen||[]),'xiongj','cij','shuang'])];
 const ks=new Set([...(p.seen||[]),...(p.made||[])]);for(const i of [...p.bag,...p.party.flatMap(u=>Object.values(u.eq))])if(i?.u)ks.add(i.u);p.seen=[...ks]}
