'use strict';
/* ===== 關卡編號：主線 1A、1B…，支線 1之1、1之2… =====
 新增關卡時加在這裡，就會有編號，測試選單也會自動出現 */
const CODE={main:{1:['s1','s2','zz','m','s3','s4'],2:['x0','x1','x2','x3','xw','xt','x4'],3:['yw']},side:{1:['a','c','b','h_wolf','h_boar','h_horse','h_tiger','drg','cv','sk','sj'],2:['xb','xc','xa','azu','bhu','xwu','zque','twn','h_yin','si','h_bear','h_snake','qyu']}};
if(NO3)delete CODE.main[3];
if(window.NO2){delete CODE.main[2];delete CODE.side[2]}
const codeOf={};for(const c in CODE.main)CODE.main[c].forEach((id,i)=>codeOf[id]=c+String.fromCharCode(65+i));for(const c in CODE.side)CODE.side[c].forEach((id,i)=>codeOf[id]=`${c}之${i+1}`);
for(const id in codeOf)if(STAGES[id])STAGES[id].n=codeOf[id]+' '+STAGES[id].n;
{const old=huntStage;huntStage=function(k){const s=old(k),c=codeOf[hid(k)];if(c&&!s.n.startsWith(c))s.n=c+' '+s.n;return s}}
/* ===== 關卡測試：只給作者用。正式開放時把 DEV 改成 false，整個演武場分頁都會消失 ===== */
const DEV=false;
if(!DEV)TABS.splice(TABS.findIndex(t=>t[0]=='arena'),1);
/* 建議等級 */
const TLVS={cv:5,sk:5,sj:5,s1:2,s2:4,zz:6,s3:7,s4:9,a:3,c:5,b:8,h_wolf:4,h_boar:4,h_horse:5,h_tiger:5,h_leo:6,h_bear:13,h_snake:13,x1:11,x2:12,x3:14,xw:14,x4:17,xb:12,xc:13,xa:16,drg:14,azu:14,bhu:15,xwu:16,zque:17,yw:18,twn:16,h_yin:13,si:14,qyu:13};
const TDEN={'t_':'一般山賊','t_gang':'擒賊先擒王','t_bolt':'落雷','t_raise':'死人復活','t_scat':'霧中失散','t_amb':'林間伏兵','t_fort':'火燒山寨'};
const TSUB={lb:'kin',gy:'icv',zf:'lcv',zjg:'hvy',ty:'pike',gsy:'lbw',gaoy:'ce',jy:'sup',miz:'sup',qz:'icv',chend:'icv',sunq:'ce',dchan:'ge',xhb:'cbw',lyan:'sup'}, TALL=['lb','gy','zf','zjg','gsy','gaoy','jy','ty','qz','chend','miz','sunq','dchan','xhb','lyan'];
const TGEAR=['凡品','良品','精品','名品','神武'];
let tt={id:'s1',lv:2,gear:0,diff:0,src:'new',ids:null,jobs:{},story:1,kit:1};
try{Object.assign(tt,JSON.parse(localStorage.getItem('liubei-test')||'{}'))}catch{}
if(!tt.av){tt.av=1;tt.src='auto';tt.ids=null} // 第一次看到自動配隊時，先切過去
/* ----- 自動配隊：照一般玩家打到這一關時的樣子，不特別強也不特別弱 ----- */
const ALV={...TLVS,s1:1,s2:3,m:6,h_wolf:4,h_boar:4}, AJOIN=[['lb',0],['gy',0],['zf',0],['jy',0],['zjg',0],['gsy',0],['gaoy',0],['ty',4],['xhb',6],['lyan',6],['qz',5],['miz',12],['chend',13],['sunq',14]];
const aut=()=>tt.src=='auto', aLv=id=>ALV[id]||7;
/* 裝備：剛開始是基本款，之後武器和盔甲先換好的，主將的武器再好一級 */
const aRar=(id,lv,s)=>{const m=['lb','gy','zf'].includes(id)&&s=='w'?1:0,wa=s=='w'||s=='a';return lv<3?0:lv<6?(wa?1:0):lv<9?1+m:lv<13?(wa?2:1):lv<17?(wa?2+m:1):wa?2+m:2};
function aUnit(id){const lv=tt.lv,k=lv>=PROMO?TSUB[id]:homeC(id),cls=baseOf(k),eq=basic(cls,1);if(lv>=3)for(const s in SLOT){if(s=='t'||s=='f'&&lv<6)continue;const r=aRar(id,lv,s),n=Object.keys(KINDS).find(k=>k!='頭'&&KINDS[k].s==s&&KINDS[k].c.includes(cls));if(n)eq[s]=r?forge(n,r,Math.max(1,lv-1)):{k:n,r:0,l:Math.max(1,lv-1),ab:[0,0,0,0,0],e:{}}}
 const u=make(id,lv,0,{cls,sub:SUB[k]?k:undefined,eq,tal:autoTal(cls,lv),pt:planPt(cls,lv)}),ok=Object.keys(SP).filter(s=>usable(jobKey(u),s)&&SP[s].lv<=lv);
 /* 法術要花錢買：免費的都有，要買的照等級只買幾種，同一系只學最高級；先補血和混亂，再攻擊，最後才是增益 */
 const pay=[],fam=s=>s.replace(/\d+$/,''),OR=['sup','con','fire','atk','wat','def','roc'],rk=s=>{const i=OR.indexOf(fam(s));return i<0?9:i};for(const s of ok.filter(s=>SP[s].price>0&&!SP[s].wx).sort((a,b)=>rk(a)-rk(b)||SP[b].lv-SP[a].lv))if(!pay.some(x=>fam(x)==fam(s)))pay.push(s);
 u.sp=[...ok.filter(s=>!SP[s].price||SP[s].wx),...(SP&&['sch','ce','sup','ren'].includes(cls)?pay.slice(0,Math.round(lv*(cls=='ren'?.3:.5))):[])];
 u.art={};if(ARTS[cls]){u.art[cls]={};for(const a of['hit','swp'])if(ARTS[cls][a]&&artAuto(lv-1,a))u.art[cls][a]=artAuto(lv-1,a)}refit(u);u.hp=u.max;u.inj=0;return u}
const aTxt=()=>{const l=tt.lv;return `全隊 Lv ${l}。裝備${l<3?'是一開始的基本款':l<6?'以灰色為主，武器和盔甲是綠色':l<9?'都是綠色，劉關張的武器是藍色':l<13?'的武器和盔甲是藍色，其他是綠色':l<17?'以藍色和綠色為主，劉關張的武器是紫色':'以藍色為主，劉關張的武器是紫色'}。法術、戰法和天賦照等級學好，帶少量的傷藥和藥品。`};
const tSave=()=>{try{localStorage.setItem('liubei-test',JSON.stringify(tt))}catch{}};
let freeOpen=false;
const isDen=id=>id in TDEN, tHunt=id=>id.startsWith('h_')&&id.slice(2) in HUNTS;
const tInfo=id=>isDen(id)?{n:'剿匪：'+TDEN[id],cap:8,lv:[1,20]}:tHunt(id)?{cap:HUNTS[id.slice(2)].cap,lv:[1,20]}:STAGES[id];
const tName=id=>isDen(id)?'剿匪：'+TDEN[id]:tHunt(id)?`${codeOf[id]} ${HUNTS[id.slice(2)].n}`:STAGES[id].n+(STAGES[id].story?'（劇情）':'');
const tRoster=()=>tt.src=='mine'?P.party.map(u=>u.id):aut()?AJOIN.filter(([,n])=>tt.lv>=n).map(([k])=>k):TALL;
/* 換關卡：等級換成建議值，人數和不能出戰的人照關卡規定 */
function tFit(){if(aut()){const v=aLv(tt.id);if(tt.lv!=v){tt.lv=v;tt.ids=null}if(tt.fresh){tt.ids=null;tt.off={}}}const s=tInfo(tt.id),L=s.lead||'lb',ok=k=>!(s.ban||[]).includes(k)&&(tt.src=='mine'||s.guest?.[0]!=k),r=tRoster().filter(ok),keep=(tt.ids||[]).filter(k=>r.includes(k)&&k!=L),o=r.filter(k=>k!=L);tt.off??={};tt.ids=[L,...(tt.ids&&!tt.fresh?keep:[...o.filter(k=>!tt.off[k]),...o.filter(k=>tt.off[k])])].slice(0,s.cap||8);tt.fresh=0}
const tJobs=(id,lv)=>id=='dchan'?['ge',...(lv>=PROMO?['ce','sup','cbw','lbw']:['sch','arc'])]:id=='lb'?[lv>=PROMO?'kin':'ren']:lv>=PROMO?[...Object.keys(SUB).filter(k=>k!='kin'),'ce','sup']:['cav','inf','arc','sch','sup','car'];
const tJob=(id,lv=tt.lv)=>{const l=tJobs(id,lv),j=tt.jobs[id];return l.includes(j)?j:lv>=PROMO?TSUB[id]:homeC(id)}, tJobN=(k,lv)=>SUB[k]?jobName(k):lv>=PROMO?jobName(k):NAMES[k];
function tGear(cls,lv,r,used){const eq={};for(const s in SLOT){if(r==4){const l=UKEY.filter(k=>UNI[k].r==4&&!UNI[k].only&&KINDS[UNI[k].k].s==s&&KINDS[UNI[k].k].c.includes(cls)&&(!UNI[k].cls||UNI[k].cls.includes(cls))&&!used.has(k));if(l.length){const k=pickOf(l);used.add(k);eq[s]=uniq(k,lv);continue}}if(s=='t')continue;const k=Object.keys(KINDS).find(k=>k!='頭'&&KINDS[k].s==s&&KINDS[k].c.includes(cls));eq[s]=r?forge(k,Math.min(3,r),lv):{k,r:0,l:lv,ab:[0,0,0,0,0],e:{}}}return eq}
function tUnit(id,used){const lv=tt.lv,k=tJob(id),cls=baseOf(k),u=make(id,lv,0,{cls,sub:SUB[k]?k:undefined,eq:tGear(cls,lv,tt.gear,used),tal:autoTal(cls,lv),pt:planPt(cls,lv)});u.sp=Object.keys(SP).filter(s=>usable(jobKey(u),s)&&SP[s].lv<=lv);refit(u);u.hp=u.max;u.inj=0;return u}
/* 測試用的進度，和真正的存檔完全分開；TestReal 記著原本的進度 */
function tWorld(){const used=new Set(tt.bow&&!aut()?['huoshen']:[]),p=newGame(),real=TestReal.P,s=tInfo(tt.id);p.diff=tt.diff;p.party=tt.ids.map(id=>tt.src=='mine'?JSON.parse(JSON.stringify(real.party.find(u=>u.id==id))):aut()?aUnit(id):tUnit(id,used)).filter(Boolean);
 for(const u of p.party){u.kit=[];refit(u);u.hp=u.max;u.inj=0}if(tt.bow&&!aut()){const u=p.party.find(u=>u.cls=='arc');if(u){u.eq.w=uniq('huoshen',u.lv);refit(u);u.hp=u.max}}p.beans=tt.kit?40:0;p.food={};if(tt.kit)for(const k in FOOD)p.food[k]=9;if(aut()){const l=tt.lv;p.beans=3+(l>>1);p.food=l<3?{mei:1}:{mei:2,cha:1,hushen:1+(l>8),liejiu:1}}
 const need=id=>{for(const k of[].concat(STAGES[id]?.need||[]))if(!p.done[k]&&STAGES[k]){p.done[k]=1;need(k)}};if(STAGES[tt.id])need(tt.id);if(tt.lv>10&&tt.id!='s4'){need('x1');p.done.x0=1}if(!tt.story)p.done[tt.id]=1;p.loc=s.at||'zhuo';return p}
async function testGo(){if(tt.id=='tut'){tSave();return tuStart()}tFit();tSave();const real=TestReal||{P,pick};TestReal=real;const id=tt.id;P=tWorld();pick=new Set(P.party.map(u=>u.id));kitFill(P.party);let sid=id;const lv=clip(avgLv(),1,20),seed=1+Math.floor(Math.random()*9999);
 if(isDen(id)){const two=lv>10,k=pickOf(Object.keys(DENS).filter(k=>(DENS[k].c==2)==two));P.dens={[k]:{seed,lv,big:1,tw:id.slice(2)}};denStage(k);sid='d_'+k}
 if(tHunt(id)){const k=id.slice(2);P.hunts={[k]:{seed,lv,king:'horse'+Math.floor(Math.random()*3)}};if(!tt.story)P.hdone={[k]:1};huntStage(k)}
 const st=STAGES[sid];if(st.story){moving=true;await play(st.pre,st.n);moving=false;return testBack()}
 return startStage(sid,P.party.slice(0,st.cap))}
function testBack(){const r=TestReal;TestReal=null;if(!r)return;P=r.P;pick=r.pick;S=null;busy=moving=false;denLoad();huntLoad();tab='arena';show('map');scrollTo(0,0)}
{const old=endStage;endStage=async function(win,why){if(!TestReal)return old(win,why);const s=S.sum,u=S.units.filter(u=>!u.side&&!u.guest);await sleep(500);
 if(win&&ST().loot){lootQ.push(uniq(ST().loot,S.lv));await lootShow('這是測試，不會真的得到。正式過關時拿到的就是這一件。')}const i=await talk(who('lb'),`${ST().n}：${win?'過關':'失敗'}`,`${why||''}\n第 ${S.turn} 回合結束。我軍陣亡 ${s[0].k}、受傷 ${s[0].j}；敵軍陣亡 ${s[1].k}、受傷 ${s[1].j}，剩 ${live(1).length} 隊。\n\n${u.map(u=>`${u.name} ${u.hp>0?pct(men(u)):'倒下'}`).join('、')}\n\n這是測試，不影響你的進度。`,['回測試選單','同樣設定再打一次']);S=null;busy=false;if(i==1)return testGo();testBack()}}
{const old=load;load=function(d){TestReal=null;return old(d)}}
/* ----- 選單 ----- */
function testHtml(){if(!tt.ids||tt.ids.some(k=>!tRoster().includes(k)))tFit();const s=tInfo(tt.id),st=!isDen(tt.id)&&!tHunt(tt.id)?STAGES[tt.id]:null,cap=s.cap||0,L=s.lead||'lb',ban=k=>(s.ban||[]).includes(k),mine=tt.src=='mine',lvs=mine?Math.round(P.party.filter(u=>tt.ids.includes(u.id)).reduce((a,u)=>a+u.lv,0)/Math.max(1,tt.ids.length)):tt.lv,
 opt=(id)=>`<option value="${id}" ${id==tt.id?'selected':''}>${tName(id)}</option>`,grp=(n,l)=>`<optgroup label="${n}">${l.map(opt).join('')}</optgroup>`,chip=(h,l,v)=>`<div class="rowb cxf">${l.map(([k,n])=>`<button data-t="${h}" data-k="${k}" aria-pressed="${v==k}">${n}</button>`).join('')}</div>`,zh=['','一','二','三','四','五','六','七'];
 const nm=tName(tt.id).replace('（劇情）',''),go=`<div class="rowb" style="margin-top:14px"><button class="main" data-t="go">${st?.story?`觀看劇情「${nm}」`:`開打「${nm}」`}</button></div>`;
 return `<h2 style="margin:0">關卡測試</h2><p>選一關直接打。用的是測試專用的隊伍，不會動到你的進度、裝備和存檔，過關也沒有獎勵。</p>
 <h3 class="sep">關卡</h3><select id="tsel" class="tsel" aria-label="要測試的關卡"><optgroup label="教學"><option value="tut" ${tt.id=='tut'?'selected':''}>教學（第一關之前）</option></optgroup>${Object.keys(CODE.main).map(c=>grp(`第${zh[c]}章　主線`,CODE.main[c])+grp(`第${zh[c]}章　支線`,CODE.side[c]||[])).join('')}${grp('剿匪大寨（地點隨機）',Object.keys(TDEN))}</select>
 ${tt.id=='tut'?go+'<p class="dim">簡雍一步一步帶著打的新手教學，用固定的隊伍，不用選等級和武將。中途可以跳過，打完會回到這裡。</p>':`${go}${st?.story?'':`<p class="dim">最多 ${cap} 人　${TLVS[tt.id]?`建議 Lv ${TLVS[tt.id]}　`:''}這次敵軍約 Lv ${stLv(s,lvs)}${lvs>s.lv[1]?`（這關敵軍最高 Lv ${s.lv[1]}）`:lvs<s.lv[0]?`（這關敵軍最低 Lv ${s.lv[0]}）`:''}</p>
 <h3 class="sep">隊伍</h3>${chip('src',[['auto','自動配隊'],['new','自己設定'],['mine','用我現在的隊伍']],tt.src)}
 ${aut()?`<p>${aTxt()}</p><p class="dim">照一般玩家打到這一關時的樣子配的。換關卡會自動重配，下面還是可以換人。</p>`:''}${mine||aut()?'':`<h3 class="sep">等級</h3><div class="rowb tlv"><button data-t="lvd" data-k="-1" aria-label="降一級">−</button><input id="tlv" type="range" min="1" max="20" value="${tt.lv}" aria-label="等級"><button data-t="lvd" data-k="1" aria-label="升一級">＋</button><b id="tlvn">Lv ${tt.lv}</b></div>
 <h3 class="sep">裝備</h3>${chip('gear',TGEAR.map((n,i)=>[i,`<span style="color:${RAR[i].c}">●</span> ${n}`]),tt.gear)}`}
 <h3 class="sep">難度</h3>${chip('diff',DIFF.map((d,i)=>[i,d.n]),tt.diff)}
 <h3 class="sep">其他</h3><div class="rowb cxf">${aut()?'':`<button data-t="kit" aria-pressed="${!!tt.kit}">物品帶滿</button>`}<button data-t="story" aria-pressed="${!!tt.story}">播放開場劇情</button>${aut()?'':`<button data-t="bow" aria-pressed="${!!tt.bow}">弓兵拿火神之弓</button>`}</div>
 <h3 class="sep">出戰武將　${tt.ids.length} / ${cap}</h3>${tt.ids.length>=cap?'<p class="dim">人數滿了。想換人，先把一個人改成不出戰。</p>':''}<div class="agrid">${tRoster().map(id=>{const on=tt.ids.includes(id),r=mine?P.party.find(u=>u.id==id):null,k=r?r.sub||r.cls:aut()?(tt.lv>=PROMO?TSUB[id]:homeC(id)):tJob(id),u=r||{...PEOPLE[id],id,cls:baseOf(k),sub:SUB[k]?k:undefined,lv:tt.lv},no=ban(id)?'這關不能出戰':'';return `<div class="arow trow" ${on?'':'data-off'}><svg viewBox="-6 -10 60 58" aria-hidden="true">${sprite(u)}</svg><div><b>${PEOPLE[id].name}</b>${no?`<small>${no}</small>`:r?`<small>${jobN(r)} Lv ${r.lv}</small>`:aut()?`<small>${tJobN(k,tt.lv)} Lv ${tt.lv}</small>`:` <select data-tj="${id}" aria-label="${PEOPLE[id].name}的兵種">${tJobs(id,tt.lv).map(j=>`<option value="${j}" ${j==k?'selected':''}>${tJobN(j,tt.lv)}</option>`).join('')}</select>`}<button data-t="who" data-k="${id}" aria-pressed="${on}" ${no||id==L||!on&&tt.ids.length>=cap?'disabled':''}>${on?id==L?'必須出戰':'出戰':'不出戰'}</button></div></div>`}).join('')}</div>${go}`}`}
 `}
{const old=hubArena;hubArena=()=>DEV?testHtml()+`<p><button class="quiet" data-t="tease">看第三章預告</button></p><hr class="thr"><details id="tfree" ${freeOpen?'open':''}><summary style="cursor:pointer;font-size:20px;font-weight:700;padding:10px 0">自由對戰（和上面選的關卡無關）</summary>${old()}</details>`:old()}
document.addEventListener('toggle',e=>{if(e.target.id=='tfree')freeOpen=e.target.open},true);
const tDraw=q=>{tSave();const y=scrollY;drawHub();scrollTo(0,y);if(q)$('hubmain').querySelector(q)?.focus({preventScroll:true})};
$('hubmain').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b||b.disabled||moving)return;const k=b.dataset.k,t=b.dataset.t;if(t=='go')return testGo();if(t=='tease')return teaser();
 if(t=='src'){tt.src=k;tt.ids=null;if(k!='mine')tt.fresh=1;tFit()}if(t=='lvd')tt.lv=clip(tt.lv+ +k,1,20);if(t=='gear'||t=='diff')tt[t]=+k;if(t=='kit'||t=='story'||t=='bow')tt[t]=tt[t]?0:1;if(t=='who'){tt.off??={};if(tt.ids.includes(k)){tt.off[k]=1;tt.ids=tt.ids.filter(x=>x!=k)}else{delete tt.off[k];tt.ids=[...tt.ids,k]}}tDraw(`[data-t="${t}"]${k!=null?`[data-k="${k}"]`:''}`)});
$('hubmain').addEventListener('change',e=>{const x=e.target;if(x.id=='tsel'){tt.id=x.value;tt.lv=TLVS[tt.id]||tt.lv;tt.fresh=1;tFit();tDraw('#tsel')}else if(x.id=='tlv'){tt.lv=+x.value;tDraw('#tlv')}else if(x.dataset.tj){tt.jobs[x.dataset.tj]=x.value;tDraw(`[data-tj="${x.dataset.tj}"]`)}});
$('hubmain').addEventListener('input',e=>{if(e.target.id=='tlv')$('tlvn').textContent='Lv '+e.target.value});
