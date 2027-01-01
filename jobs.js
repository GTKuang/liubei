/* ===== 兵種適性：S 本職、A 擅長、B 勉強；沒寫的不能轉 ===== */
const APM={S:1,A:1,B:1}; // 轉兵種不打折；沒寫在 APT 裡的不能轉
const APT={lb:{},gy:{inf:'A'},zf:{inf:'A'},jy:{},zjg:{cav:'A',arc:'B'},gsy:{cav:'A'},gaoy:{},ty:{arc:'A',cav:'B'},qz:{inf:'A',arc:'B'}};
const homeC=id=>PEOPLE[id].cls, aptOf=(id,k,c=baseOf(k))=>c==homeC(id)?'S':(c=='ce'||c=='sup')&&APT[id]?.[c]==null?homeC(id)=='sch'?'S':APT[id]?.sch||'':APT[id]?.[c]||'', aptM=(id,c)=>APM[aptOf(id,c)]||1;
const baseAb=(id,c)=>POWER[id].map(v=>Math.round(v*(S?.stage=='arena'?1:aptM(id,c))));   // 適性只影響天生的能力，加點和裝備不打折
/* 能當的兵種；策士到 15 級換成軍師、軍醫兩條路 */
const jobsOf=u=>[homeC(u.id),...Object.keys(APT[u.id]||{})].flatMap(c=>c=='ge'?['ge']:c=='sch'?(u.lv>=PROMO?[...(u.cls=='sch'?['sch']:[]),'ce','sup']:['sch']):u.lv>=PROMO?[...(u.cls==c&&!u.sub?[c]:[]),...subsOf(c)]:[c]), promo=(u,k)=>u.cls=='sch'?k=='ce'||k=='sup':!u.sub&&!!SUB[k]&&SUB[k].base==u.cls, jobKey=u=>u.sub||u.cls, jobName=k=>SUB[k]?.n[0]||NAMES[k], jobInfo=k=>SUB[k]||KIND2[k];
/* 第一次學一種兵種付全額；學過的以後換回來只要 100 金 */
const knows=(u,k)=>u.known?.includes(k), JOBCOST=(u,k)=>knows(u,k)?100:200+u.lv*40;
/* 每名士兵的徵兵費：騎兵要買馬、砲車要造車 */
const MEN={inf:1,arc:1.2,sch:1.2,sup:1.2,ren:2,kin:2.2,ce:1.5,cav:2,car:3,hvy:1.3,pike:1.2,lcv:2,icv:2.5,cbw:1.4,lbw:1.3,ram:3,treb:3.5}, MENWHY={inf:'',arc:'含弓箭',sup:'含藥材',sch:'要識字的人',ce:'要懂兵法的人',cav:'含戰馬',ren:'含戰馬',kin:'含戰馬',car:'含造車',hvy:'含重甲',pike:'含長槍',lcv:'含快馬',icv:'含馬鎧',cbw:'含弩機',lbw:'含長弓',ram:'含造車',treb:'含造車'};
/* 換兵種要補士兵的馬匹、器械錢；換成便宜的兵種不賣掉，留在營裡（u.stk，換算成金），下次換回來先拿來抵 */
const gearDif=(u,c)=>Math.round((u.hp+u.inj)*(MEN[c]-MEN[jobKey(u)])), gearCost=(u,c)=>Math.max(0,gearDif(u,c)-(u.stk||0)), jobCost=(u,c)=>promo(u,c)?0:JOBCOST(u,c)+gearCost(u,c),
 gearTxt=(u,c)=>`士兵的${baseOf(c)=='cav'&&u.cls!='cav'?'戰馬':'裝備'} ${gearCost(u,c)} 金`;
/* 玩家自己換兵種：身上全部脫下來放進背包，不自動穿。背包裡沒有合用的武器或盔甲，營裡發一件基本款 */
const strip0=u=>{for(const g in SLOT)u.eq[g]=null;return refit(u)};
function jobGo(u,k,bag){const d=promo(u,k)?0:gearDif(u,k);u.stk=Math.max(0,(u.stk||0)-d);for(const g in SLOT)if(u.eq[g])bag.push(u.eq[g]);const c=baseOf(k);u.known=[...new Set([...(u.known||[]),jobKey(u),k])];u.cls=c;u.sub=SUB[k]?k:undefined;strip0(u);const b=basic(c,1);for(const g of['w','a'])if(b[g]&&!bag.some(i=>KINDS[i.k].s==g&&itFit(u,i)&&u.lv>=itReq(i)))bag.push({...b[g],v:1});
 for(const q in SP)if(usable(jobKey(u),q)&&SP[q].price==0&&!u.sp.includes(q))u.sp.push(q);u.mp=u.mmp;return u}
/* 換兵種：不合用的裝備收進袋子，再從袋子挑合用的補上；都沒有就發一件灰色基本款 */
function toCls(u,k,bag){const c=baseOf(k);u.known=[...new Set([...(u.known||[]),jobKey(u),k])];u.cls=c;u.sub=SUB[k]?k:undefined;for(const g in SLOT){const i=u.eq[g];if(i&&!itFit(u,i)){bag.push(i);u.eq[g]=null}}
 const b0=basic(c,1);for(const g in SLOT)if(!u.eq[g]&&b0[g]){let b=-1,v=itScore(b0[g]);bag.forEach((i,n)=>{if(KINDS[i.k].s==g&&itFit(u,i)&&u.lv>=itReq(i)&&itScore(i)>=v){v=itScore(i);b=n}});u.eq[g]=b>=0?bag.splice(b,1)[0]:b0[g]}
 for(const k in SP)if(usable(jobKey(u),k)&&SP[k].price==0&&!u.sp.includes(k))u.sp.push(k);refit(u);u.mp=u.mmp;return u}
/* 換兵種後在戰場上的樣子 */
FH.bun=h=>`<path d="M87 38q-6-34 22-36 30 0 27 40l-5 6q0-20-9-27-14 7-30 5-4 4-5 12z" fill="${h.hair}"/><ellipse cx="111" cy="-5" rx="10" ry="9" fill="${h.hair}"/><path d="M96 3l3-13 7 7 6-11 6 11 7-7 2 13q-15 6-31 0z" fill="#e9b93f"/><path d="M84-1h54" stroke="#e9b93f" stroke-width="3" stroke-linecap="round"/><circle cx="112" cy="-1" r="2.500" fill="#d8402f"/>`;
{const m=mix, lbC=m(['#efe6d6','#c4b8a0','#fff','#b8432f','#e4b84c','#b03a2c','#7c241a','#f0d68c','#c8a450','#a87c24','#3a2a20','#f0c49b','#cf966c','#1d1412','#5a4236']),gyC=m(['','','','#2b6b46','#e4c15c','#2f8a58','#1c5a38','#3d8a5c','#256040','#e4c15c','#1c1512','#c8553d','#94341f','#14100e','#3a2a22']),zfC=m(['','','','#6d1f1c','#c9ced8','#a8322a','#701c18','#3f4a60','#29314a','#c9ced8','#17100e','#a9714f','#7a4c32','#0e0a08','#2a201a']);
 const ALT={'lb:inf':{hat:'bun',eye:'calm',beard:'goatee',wp:'sword',wear:'arm',c:lbC},'lb:sch':{hat:'bun',eye:'calm',beard:'goatee',wp:'fan',wear:'robe',c:lbC},'gy:inf':{hat:'band',eye:'narrow',beard:'sage',wp:'yan',wear:'arm',c:gyC},'zf:inf':{hat:'helm',eye:'fierce',beard:'full',wp:'snake',wear:'arm',c:zfC},
  'jy:ce':{...CAST.jy,wp:'feather'},'gaoy:sup':{...CAST3.gaoy,wp:'fan'},'zjg:cav':{...CAST3.zjg,ride:1,wp:'spear',c:{...CAST3.zjg.c,horse:'#6a4a34',shade:'#46301f',mane:'#20140c'}},'zjg:arc':{...CAST3.zjg,wp:'gong'},'gsy:cav':{...CAST3.gsy,ride:1,wp:'spear',c:{...CAST3.gsy.c,horse:'#f0ece2',shade:'#c0bcb0',mane:'#fff'}},
  'ty:arc':{...CAST3.ty,wp:'gong'},'ty:cav':{...CAST3.ty,ride:1,wp:'spear',c:{...CAST3.ty.c,horse:'#8a6240',shade:'#5e4028',mane:'#2a1a0c'}},'qz:inf':{...CAST3.qz,ride:0,wp:'sword'},'qz:arc':{...CAST3.qz,ride:0,wp:'gong'}};
 for(const c of['ce','sup'])ALT['lb:'+c]=ALT['lb:sch'];
 for(const[k,d]of Object.entries(ALT))FIG[k]=()=>fig3(d)}

/* 舊存檔：劉備改成專屬的仁俠 */
function fixLord(u,bag){if(u.id=='lb'&&u.cls!='ren'){toCls(u,'ren',bag);u.known=['ren']}if(u.id=='lb'&&u.sp&&!u.sp.includes('fire1'))u.sp.push('fire1')}
/* 舊存檔：還沒 15 級的軍師、補給官改回策士 */
function fixJob(u,bag){if((u.cls=='ce'||u.cls=='sup')&&u.lv<PROMO&&aptOf(u.id,'sch'))toCls(u,'sch',bag)}
