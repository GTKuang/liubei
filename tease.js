'use strict';
/* ===== 第三章預告，和「正式版只開到第二章」的開關 =====
 window.NO3=1：第三章還沒開放（正式版），3A 和它的寶物、成就、地點全部拿掉。之後第三章做好，把開關拿掉就會接上 */
const NO3=!!window.NO3;
if(NO3){delete STAGES.yw;delete NODES.baima;for(let i=ROADS.length;i--;)if(ROADS[i].includes('baima'))ROADS.splice(i,1);
 for(const k of['yanldao','wenqiang','shouting']){delete UNI[k];for(const l of[UKEY,CH1]){const i=l.indexOf(k);if(i>=0)l.splice(i,1)}}}
const TEASE=(()=>{const{who,flag}=Intro.kit;
 const tree=`<g transform="translate(160 150) scale(1.5)"><path d="M-6 0q5-32-4-50h11q-2 26 6 50z" fill="#33201c"/><path d="M-1-34L-24-54-34-52M-24-54l-2-12M3-40L26-60l12 0M26-60l2-12M2-48L4-72-4-82M4-72l9-9" stroke="#33201c" stroke-width="3.500" fill="none" stroke-linecap="round"/></g>`;
 const army=(x,y,n)=>Array.from({length:n},(_,i)=>`<g transform="translate(${x+i*9} ${y+i%2*3}) scale(.6)"><path d="M-4 0v-13q4-5 8 0V0z" fill="#2c2438"/><circle cy="-18" r="4" fill="#2c2438"/><path d="M6 2V-32" stroke="#2c2438" stroke-width="1.500"/></g>`).join('');
 return [
 {m:'elegy',bg:()=>`<rect width="320" height="200" fill="#2b1420"/><path d="M0 40q90-20 180-2t140-8v110H0z" fill="#6e2422" opacity=".75"/><path d="M60 58h200v80H60z" fill="#1d1016"/><path d="M60 58v-10h14v10h14v-10h14v10h14v-10h14v10h14v-10h14v10h14v-10h14v10h14v-10h14v10h14v-10h14v10h14v-10h4v10z" fill="#1d1016"/><path d="M140 138v-34q0-20 20-20t20 20v34z" fill="#c4502a"/><text x="160" y="76" text-anchor="middle" font-size="13" font-weight="900" fill="#e8b27a">徐州</text>${[84,122,206,240].map((x,i)=>`<g transform="translate(${x} ${50-i%2*2}) scale(${1+i%2*.35})"><g class="flick"><path d="M-9 4q-6-14 2-24 0 9 5 11 0-11 7-18-1 11 5 17 4 8-3 14z" fill="#f0742c"/><path d="M-3 4q-3-8 2-14 1 6 5 8 1 4-2 6z" fill="#ffd05a"/></g></g>`).join('')}<path d="M0 136q160-12 320 0v64H0z" fill="#1a0d12"/><g class="smoke"><circle cx="100" cy="26" r="14" fill="#12080c" opacity=".6"/><circle cx="222" cy="22" r="18" fill="#12080c" opacity=".55"/><circle cx="160" cy="14" r="13" fill="#12080c" opacity=".5"/></g><g class="tsL">${who('zf','',62,188,1.8,0)}</g>${who('lb','',166,192,1.9,0)}<g class="tsR">${who('gy','',262,188,1.8,1)}</g>`,
  l:[['','後來，劉備與曹操決裂。曹操親自東征，徐州城破。'],['lb','二弟！三弟！你們在哪裡！'],['','煙塵裡，三兄弟走散了。']]},
 {m:'elegy',bg:()=>`<rect width="320" height="200" fill="#4a4658"/><circle cx="238" cy="50" r="20" fill="#cfcbd6" opacity=".8"/><path d="M0 116q70-34 150-12 80-26 170 4v92H0z" fill="#3c3a4c"/><path d="M0 146q160-18 320 0v54H0z" fill="#33333a"/>${tree}<path d="M136 152h48v5h-48zM141 157h4v11h-4zM175 157h4v11h-4z" fill="#4c2420"/><g class="tsP"><ellipse cx="200" cy="66" rx="4.500" ry="2.600" fill="#f7a8b8"/></g>`,
  l:[['','桃園裡，最後一片花瓣落了下來。']]},
 {m:'title',bg:()=>`<rect width="320" height="200" fill="#d9764a"/><circle class="sun" cx="236" cy="86" r="38" fill="#fbd18a"/><path d="M0 104q60-20 130-6t190-10v112H0z" fill="#9a4636"/><path d="M90 168q60-46 120-44t110-2v78H90z" fill="#6a2f34"/>${flag(222,124,'顏','#2c2438')}${flag(266,122,'文','#2c2438')}${army(200,128,13)}<path d="M0 126q60-14 120 6 60 34 200 36v32H0z" fill="#3a1f26"/>${who('gy','',78,152,2.1,1)}`,
  l:[['','關羽護著嫂嫂，暫時留在曹營。他只有一個條件。'],['gy','只要知道大哥的下落，千里萬里，關某也要去。'],['','白馬坡前，兩面大旗越來越近。河北名將顏良、文醜，到了。']]},
 {m:'title',bg:()=>`<rect width="320" height="200" fill="#120709"/><g class="rise" text-anchor="middle" font-weight="900" font-family="'Noto Serif TC',serif"><text x="160" y="74" font-size="19" fill="#e3bfa6">第三章</text><text x="160" y="120" font-size="42" fill="#f0c65a">千里尋兄</text>${NO3?'<text x="160" y="156" font-size="17" fill="#fbeedb">敬請期待</text>':''}</g>`,
  l:[['',NO3?'第三章製作中。你的進度會留著，到時候可以直接接著玩。':'大地圖上多了「白馬」，第三章從那裡開始。','fin']]}]})();
async function teaser(){await Intro.run(TEASE);
 const i=await talk(null,'第二章　完',NO3?'白門樓下，一代猛將落幕。你已經打完目前所有的主線。\n還可以打沒打過的支線、剿匪、收集裝備，或是換個難度重來一次。\n\n哪一關最過癮？哪一關最不合理？歡迎到留言區說說。':'白門樓下，一代猛將落幕。第三章從「白馬」開始，等級上限提高到 22 級。也可以繼續剿匪、收集裝備。',window.openBoard?['回地圖','到留言區說說感想']:['回地圖']);if(i)openBoard()}
/* ===== 第二章預告：只開第一章的版本（window.NO2=1），打完虎牢關播 ===== */
const TEASE2=(()=>{const{who,flag}=Intro.kit;
 const wall=(y,c)=>`<path d="M40 ${y}h240v60H40z" fill="${c}"/><path d="${Array.from({length:12},(_,i)=>`M${40+i*21} ${y+1}v-9h11v9z`).join('')}" fill="${c}"/><path d="M142 ${y+60}v-26q0-18 18-18t18 18v26z" fill="#150c10"/>`;
 return [
 {m:'title',bg:()=>`<rect width="320" height="200" fill="#c98a5a"/><circle class="sun" cx="70" cy="70" r="26" fill="#fbdca0"/>${wall(78,'#6b4a3a')}<text x="160" y="98" text-anchor="middle" font-size="14" font-weight="900" fill="#f4d9a4">徐州</text><path d="M0 136q160-12 320 0v64H0z" fill="#8a6a42"/>${flag(34,138,'陶','#5b7a4a')}${who('lb','',120,186,1.9,0)}${who('gy','',206,184,1.7,1)}${who('zf','',258,188,1.7,1)}`,
  l:[['','虎牢關一戰之後，聯軍散了。諸侯各自為戰。'],['','曹操大軍壓境，徐州的陶謙四處求援。敢去的，只有一個人。'],['lb','人家有難，豈能坐視？走。']]},
 {m:'boss',bg:()=>`<rect width="320" height="200" fill="#2a1a2c"/><circle cx="250" cy="46" r="20" fill="#e0c8b0" opacity=".85"/><path d="M0 112q80-26 160-8t160-8v104H0z" fill="#1d1220"/>${wall(86,'#34242e')}<path d="M0 144q160-12 320 0v56H0z" fill="#160d14"/>${flag(66,150,'呂','#8c1f2b')}${flag(238,150,'呂','#8c1f2b')}${who('lvb','',160,188,2.4,0)}`,
  l:[['','一個走投無路的人，帶著殘兵來到城下。'],['lvb','玄德公，可容我暫住幾日？'],['zf','大哥，這人信不得！']]},
 {m:'title',bg:()=>`<rect width="320" height="200" fill="#120709"/><g class="rise" text-anchor="middle" font-weight="900" font-family="'Noto Serif TC',serif"><text x="160" y="74" font-size="19" fill="#e3bfa6">第二章</text><text x="160" y="120" font-size="42" fill="#f0c65a">徐州風雲</text><text x="160" y="156" font-size="17" fill="#fbeedb">敬請期待</text></g>`,
  l:[['','第二章製作中。你的進度會留著，開放以後可以直接接著玩。','fin']]}]})();
async function teaser2(){await Intro.run(TEASE2);
 const i=await talk(null,'第一章　完','桃園三結義，虎牢戰呂布，三兄弟的名字傳遍天下。\n目前開放到這裡，不過還有一個對手在等你：黑山西邊的「赤龍原」，盤著一條火龍。打不過也沒關係，等第二章練強了，隨時可以回來。\n\n哪一關最過癮？哪一關最不合理？歡迎到留言區說說。',window.openBoard?['回地圖','到留言區說說感想']:['回地圖']);if(i)openBoard()}
