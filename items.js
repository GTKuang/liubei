/* ===== 裝備：五階品質、六個部位 =====
 一件裝備 {k 種類, r 品質 0灰 1綠 2藍 3紫 4橘, l 裝備等級, ab 能力加成 [統武敏智精], e 特效, u 專屬名器代號} */
const RAR=[{n:'凡品',c:'#b9b4ae'},{n:'良品',c:'#62d17e'},{n:'精品',c:'#62aeff'},{n:'名品',c:'#c993ff'},{n:'神武',c:'#ff9a3c'}];
const RM=[1,1.3,1.65,2.1,2.7];                // 品質倍率
const SLOT={w:'武器',a:'盔甲',h:'頭盔',l:'褲子',f:'坐騎',t:'寶物'};
/* s 部位、c 哪些兵種能用、b 基本值 {atk 物攻, mat 法攻, def 物防, mdf 法防, ag 專注}、n 灰綠藍紫的名稱 */
const MIL=['cav','ren','inf','arc','car'],CIV=['sch','ce','sup'],KINDS={
 槍:{s:'w',c:['cav','ren'],b:{atk:8},n:['長槍','點鋼槍','鑌鐵槍','虎牙槍']},劍:{s:'w',c:['inf'],b:{atk:8},n:['長劍','精鋼劍','百鍊劍','龍紋劍']},弓:{s:'w',c:['arc'],b:{atk:8},n:['短弓','硬弓','鵲畫弓','雕翎弓']},
 扇:{s:'w',c:['sch','ce'],b:{mat:8,atk:3},n:['羽扇','鵝毛扇','雁翎扇','七星扇']},旗:{s:'w',c:['sch','sup'],b:{mat:8,atk:3},n:['令旗','錦令旗','帥令旗','虎符旗']},彈:{s:'w',c:['car'],b:{atk:8},n:['石彈','鐵彈','火油彈','霹靂彈']},
 鎧:{s:'a',c:MIL,b:{def:5,mdf:3},n:['皮甲','鐵甲','魚鱗甲','明光鎧']},衣:{s:'a',c:CIV,b:{def:4,mdf:4},n:['布衣','錦袍','青綾袍','天蠶衣']},
 盔:{s:'h',c:MIL,b:{def:2,mdf:3},n:['皮盔','鐵盔','獅紋盔','鳳翅盔']},冠:{s:'h',c:CIV,b:{def:2,mdf:4},n:['布巾','儒冠','綸巾','進賢冠']},頭:{s:'h',c:[...MIL,...CIV],b:{def:3,mdf:4},n:['','','','']},
 褲:{s:'l',c:[...MIL,...CIV],b:{def:2,mdf:1},n:['布褲','皮褲','鐵甲裙','犀皮褲']},馬:{s:'f',c:[...MIL,...CIV],b:{ag:2},n:['駑馬','良馬','駿馬','千里馬']},
 書:{s:'t',c:[...MIL,...CIV],b:{},n:[]},玉:{s:'t',c:[...MIL,...CIV],b:{},n:[]},器:{s:'t',c:[...MIL,...CIV],b:{},n:[]},盾:{s:'t',c:MIL,b:{def:3,mdf:2},n:[]}};
/* 特效：k 代號 → 說明 */
const EFF={crit:v=>`暴擊率加 ${v}%`,parry:v=>`招架、閃躲率加 ${v}%`,pen:v=>`無視 ${v}% 物理防禦`,mv:v=>`移動力加 ${v}`,keep:v=>`陣亡比例減 ${v}%`,sph:v=>`法術成功率加 ${v}%`,mp:v=>`MP 消耗減 ${v}%`,again:v=>`${v}% 機率連擊`,pierce:()=>'刺穿：後面一格的敵人受一半傷害',regen:v=>`每回合多 ${v} 名傷兵歸隊`,
 vamp:v=>`吸兵：打掉的兵有 ${v}% 變成自己的傷兵歸隊`,drain:v=>`奪謀：打中奪走對方 ${v} MP`,noctr:()=>'被攻擊的人不能反擊',push:()=>'擊退：攻擊後把敵人順著攻擊方向推開一格，後面有人或有阻擋時無效',ctr2:()=>'被反擊後，再還擊一次',chain:()=>'擊退敵人後，馬上再打一個範圍內的敵人',nopar:()=>'攻擊不會被招架或閃躲',
 stun:v=>`${v}% 機率打到混亂`,seal:v=>`${v}% 機率封住戰術 2 回合`,poison:v=>`${v}% 機率中毒，3 回合內每回合損失 6% 兵力`,slow:v=>`${v}% 機率讓對方移動力減 2，2 回合`,
 exec:v=>`對兵力不到三成的敵人，傷害加 ${v}%`,vcav:v=>`對騎兵傷害加 ${v}%`,brave:v=>`兵少時，物理攻擊少掉的部分減 ${v}%`,reach:()=>'騎兵、步兵可以攻擊直線隔一格的敵人',chg:v=>`衝鋒每多跑一格，傷害再加 ${v}%`,
 fire:v=>`火計傷害加 ${v}%`,water:v=>`水計傷害加 ${v}%`,rock:v=>`山崩傷害加 ${v}%`,healup:v=>`治療救回的傷兵加 ${v}%`,mpr:v=>`每回合多回復 ${v} MP`,
 phy:v=>`受到的物理傷害減 ${v}%`,rgd:v=>`受到的遠距物理傷害減 ${v}%`,mdmg:v=>`受到的法術傷害減 ${v}%`,critgd:v=>v>=100?'不會被暴擊':`被暴擊的機率減 ${v}%`,no2:()=>'不會被連擊',thorns:v=>`反刺：貼身打他的人，自己也損失 ${v}%`,mshield:v=>`${v}% 的傷害改扣 MP，1 MP 抵 5 兵`,burn:v=>`怕火：受到的火計傷害加 ${v}%`,nofire:()=>'站在火裡不會受傷',
 gdn:v=>`步兵每回合多護衛 ${v} 次`,undy:v=>`每場一次，兵力歸零時留下 ${v}% 繼續打`,clean:()=>'每回合開始解除混亂、中毒、封計、遲緩',terr:()=>'走什麼地形都只花 1 點移動力',aura:v=>`2 格內的友軍，物理傷害加 ${v}%`,exp:v=>`經驗值加 ${v}%`,gold:v=>`出戰時，打贏的賞金加 ${v}%`};
/* 練度：1、2、3 級的數值倍率；沒寫 v 的（敵軍、圖鑑）算 2 級。寶物欄不練 */
const EVO={m:[.7,1,1.25],need:[60,140],rar:[1,1.1,1.2,1.35,1.5],atk:5,cast:8,hit:8,walk:2};
const UNI={}; // 寶物資料在 treasure.js
const uniq=(u,l=1)=>({k:UNI[u].k,r:UNI[u].r,l,ab:UNI[u].ab,e:UNI[u].e,u});
const pickOf=a=>a[Math.floor(Math.random()*a.length)];
/* 隨機做一件：綠 1 條、藍 2 條、紫 3 條加成，紫色另有特效 */
function forge(k,r,l){const it={k,r,l,ab:[0,0,0,0,0],e:{}},s=KINDS[k].s,civ=KINDS[k].c==CIV||'扇旗'.includes(k),pool=civ?[0,3,3,4,4,2]:[0,0,1,1,2,4];for(let i=0;i<r;i++)it.ab[pickOf(pool)]+=1+Math.floor(Math.random()*2)+Math.floor(l/8)+(r>2?1:0);
 if(r==3){const e=pickOf(civ&&s=='w'?[['sph',8],['mp',15],['drain',12],['mpr',5],k=='旗'?['healup',15]:['fire',12]]:{w:[['crit',7],['pen',8],['vamp',10],['poison',18],['stun',10],['slow',20],['exec',15],['bleed',25]],a:[...(civ?[['mpr',5],['mpr',5]]:[]),['parry',5],['keep',10],['rgd',12],['mdmg',10],['thorns',10]],h:[...(civ?[['mpr',5]]:[]),['parry',4],['crit',4],['critgd',30],['mdmg',8]],l:[['keep',8],['regen',15],['brave',25]],f:civ?[['parry',5],['terr',1]]:[['parry',5],['crit',5],['chg',3],['terr',1]]}[s]);it.e[e[0]]=e[1]}return it}
const basic=(cls,l=1,r=0)=>{const o={};for(const s in SLOT){const k=Object.keys(KINDS).find(k=>KINDS[k].s==s&&KINDS[k].c.includes(cls)&&k!='頭');if(s!='t')o[s]={k,r,l,ab:[0,0,0,0,0],e:{}}}return o};
const itN=i=>i.u?UNI[i.u].n:KINDS[i.k].n[i.r], evM=i=>KINDS[i.k].s=='t'?1:EVO.m[(i.v||2)-1], itV=(i,x)=>Math.round((KINDS[i.k].b[x]||0)*RM[i.r]*(1+i.l*.04)*evM(i)), itA=(i,x)=>Math.round((i.ab[x]||0)*evM(i));
const itScore=i=>['atk','mat','def','mdf'].reduce((s,x)=>s+itV(i,x),0)+itV(i,'ag')*1.5+i.ab.reduce((a,b,x)=>a+itA(i,x),0)*1.5+Object.keys(i.e).length*6;
/* 能力加成的總和：坐騎本身的專注和額外的專注算在一起 */
const itAll=(i,x)=>(i.ab[x]?itA(i,x):0)+(x==2?itV(i,'ag'):0);
const itStats=i=>[...[['atk','物攻'],['mat','法攻'],['def','物防'],['mdf','法防']].filter(([x])=>itV(i,x)).map(([x,n])=>`${n}＋${itV(i,x)}`),...i.ab.map((v,x)=>{const n=itAll(i,x);return n?`${AB[x]}＋${n}`:''}).filter(Boolean)];
const itFx=i=>Object.entries(i.e).map(([k,v])=>EFF[k](v));
const itFit=(u,i)=>i.u&&UNI[i.u].any?true:i.u&&UNI[i.u].cls&&!UNI[i.u].cls.includes(u.cls)?false:i.u&&UNI[i.u].only?UNI[i.u].only==u.id:KINDS[i.k].c.includes(u.cls), itReq=i=>i.r==4?1:Math.max(1,i.l-1);
/* 價錢：買價與賣價 */
const PRICE=[120,650,2600], buyP=i=>i.u?100*Math.round(15+i.l*.8):10*Math.round(PRICE[i.r]*(1+i.l*.08)*(KINDS[i.k].s=='w'?1.2:KINDS[i.k].s=='a'?1.1:.85)/10), sellP=i=>Math.round(([25,110,420,1400,0][i.r]+Math.round([3,8,25,60,0][i.r]*i.l))*(i.r&&i.v>=3?1.5:1));
/* 全身合計，存在 u.es */
function sumEq(u){const s={atk:0,mat:0,def:0,mdf:0,ab:[0,0,0,0,0],e:{}};for(const g in SLOT){const i=u.eq?.[g];if(!i)continue;if(i.r==4)i.l=u.lv;if(i.u&&UNI[i.u]){i.e=UNI[i.u].e;i.ab=UNI[i.u].ab}for(const x of['atk','mat','def','mdf'])s[x]+=itV(i,x);s.ab[2]+=itV(i,'ag');i.ab.forEach((v,x)=>s.ab[x]+=itA(i,x));for(const k in i.e)s.e[k]=(s.e[k]||0)+i.e[k]}for(const t of talOf(u))for(const k in t[2])s.e[k]=(s.e[k]||0)+t[2][k];return u.es=s}
const fxv=(u,k)=>u.es?.e[k]||0;
