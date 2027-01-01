'use strict';
/* ===== 敵人海：難度越高，敵將越多。每個人都有名字，照關卡的陣營挑人 =====
 c 兵種、名字、旗號；能力照兵種產生，每個人略有不同 */
const SEA={
 huang:[['inf','馬元義','元'],['inf','趙弘','弘'],['arc','孫夏','夏'],['cav','張伯','伯'],['inf','卜巳','巳'],['ce','唐周','周'],['inf','徐和','和'],['cav','司馬俱','俱'],['arc','梁仲寧','寧'],['inf','黃龍','龍']],
 dong:[['inf','段煨','煨'],['cav','張濟','濟'],['inf','董越','越'],['arc','李蒙','蒙'],['cav','樊稠','稠'],['inf','楊定','定'],['arc','王方','方'],['inf','牛輔','輔'],['ce','田儀','儀'],['cav','伍習','習']],
 cao:[['inf','韓浩','浩'],['cav','史渙','渙'],['arc','呂虔','虔'],['inf','朱靈','靈'],['inf','路昭','昭'],['cav','夏侯廉','廉'],['ce','毛玠','玠'],['arc','任峻','峻'],['inf','于糜','糜'],['cav','曹昂','昂']],
 yuan:[['inf','戚寄','戚'],['cav','吳景','景'],['arc','秦翊','翊'],['inf','雷緒','緒'],['inf','惠衢','衢'],['ce','韓胤','胤'],['cav','孫賁','賁'],['arc','陳瑀','瑀'],['inf','張闓','闓'],['inf','萇奴','奴']],
 lv:[['inf','李封','封'],['cav','薛蘭','蘭'],['arc','秦宜祿','祿'],['inf','毛暉','暉'],['cav','徐翕','翕'],['ce','王楷','楷'],['inf','李鄒','鄒'],['arc','高雅','雅'],['cav','張弘','弘'],['sup','許汜','汜']],
 wild:[['inf','孫康','康'],['cav','瞿恭','恭'],['arc','江宮','宮'],['inf','沈成','成'],['inf','張赤','赤'],['cav','吳霸','霸'],['ce','郭石','石'],['arc','周朝','朝'],['inf','區星','星'],['cav','張純','純']]};
const SEAF={s1:'huang',s2:'huang',zz:'huang',c:'huang',s3:'dong',s4:'dong',x1:'cao',x2:'wild',xa:'yuan',x3:'lv',xw:'lv',x4:'lv'};
{const B={inf:[70,74,58,42,50],cav:[68,74,68,44,50],arc:[62,72,64,46,52],ce:[56,42,58,74,66],sup:[56,40,56,68,76]};
for(const f in SEA)SEA[f]=SEA[f].map(([c,n,g],i)=>{const id=`${f}_${i}`;PEOPLE[id]={id,name:n,flag:g,cls:c,st:[0,0,0,0,0]};POWER[id]=B[c].map((v,k)=>v+(i*7+k*5)%9-4);(f=='huang'?HUANG:f=='wild'?WILD:[]).push(id);return id})}
/* 要加幾個：stage.sea 是每種難度都有的，其他照難度的比例 */
const SEAHP=.42; // 多出來的人兵力約四成，等級低 2
const seaN=(st,n)=>st.kind=='hunt'||st.kind=='arena'||st.kind=='raid'?0:(st.sea||0)+(DIFF[bdf].sea?Math.max(1,Math.round(n*DIFF[bdf].sea*(st.seaMul||1))):0);
/* 從 from 沿著走得到的格子往外找空位 */
function nearFree(map,x,y,used){const q=[[x,y]],s=new Set([x+','+y]);while(q.length){const[a,b]=q.shift(),k=a+','+b;if(!used.has(k)&&!'rbBLaF'.includes(map[b][a]))return [a,b];for(const[i,j]of DIR){const X=a+i,Y=b+j,c=map[Y]?.[X];if(c&&T[c].c&&!s.has(X+','+Y)){s.add(X+','+Y);q.push([X,Y])}}}return null}
/* 這一關實際上場的敵軍；n 是我軍人數 */
function foesOf(id,n){const st=STAGES[id];let l=st.foe.filter(f=>!f[3]?.opt||n>=f[3].opt);const k=seaN(st,l.length);if(!k)return l;
 const has=new Set(l.map(f=>PEOPLE[f[0]].name)),pool=SEA[SEAF[id]||'wild'].filter(k=>!has.has(PEOPLE[k].name)),used=new Set([...l,...(st.allies||[]),...(st.guest?[st.guest]:[]),...st.us.map(u=>[0,...u])].flatMap(f=>f[3]?.big?[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>(f[1]+a)+','+(f[2]+b)):[f[1]+','+f[2]])),base=l.filter(f=>f[0]!=st.boss&&f[3]?.post!='stay'),out=[...l];
 for(let i=0;i<k&&i<pool.length;i++){const b=base[(i*2+1)%base.length]||l[0],p=nearFree(st.map,b[1],b[2],used);if(!p)break;used.add(p+'');const{hold,zone,rush,raid,dl}=b[3]||{},of=st.gang?b[3]?.of||b[0]:undefined;out.push([pool[i],...p,{hold:(hold||0)+(i%3==2?1:0),zone,rush,raid,of,dl:Math.min(0,dl||0)-2,hpx:SEAHP,sea:1}])}return out}
/* 每批增援也會多人 */
const seaWave=()=>DIFF[bdf].wave||0;
function wavePlus(w){if(!w.foe?.length||!seaWave())return w.foe||[];const pool=[...SEA[SEAF[S.stage]||'wild']].reverse().filter(k=>!get(k)).slice(0,seaWave());return [...w.foe,...pool.map((k,i)=>{const b=w.foe[i%w.foe.length];return [k,b[1],b[2],{rush:b[3]?.rush,raid:b[3]?.raid,free:b[3]?.free,dl:-2,hpx:SEAHP}]})]}
