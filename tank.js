'use strict';
/* ===== 神坦：步兵靠叫陣挨打、靠反擊輸出 =====
 ctrx 反擊傷害加成、yell 叫陣成功率、yellc 叫陣時多擋的物理傷害、tank3 神坦三件（湊齊才有效） */
const TK={mp:12,set:50};
YELL.mp=TK.mp;
Object.assign(EFF,{ctrx:v=>`反擊的傷害加 ${v}%`,yell:v=>`叫陣成功率加 ${v}%`,yellc:v=>`叫陣時，受到的物理傷害再減 ${v}%`,tank3:()=>`神坦三件（百戰玄甲、還擊重劍、獅吼盔）穿齊：叫陣不耗 MP，反擊傷害再加 ${TK.set}%`});
const tank3=u=>fxv(u,'tank3')>=3, ctrUp=u=>1+(fxv(u,'ctrx')+(tank3(u)?TK.set:0))/100;
let yellP=(u,e)=>Math.min(100,YELL.hit(e)+fxv(u,'yell'));
for(const[id,o]of Object.entries({
 fanfeng:{n:'反鋒刀',k:'劍',r:3,ab:[3,5,0,0,0],e:{ctrx:50},ic:'刀',c:2,foe:['xc','sung'],d:'刀背厚，擋得住也砍得回去。'},
 butui:{n:'不退甲',k:'鎧',r:3,ab:[5,1,0,0,2],e:{brave:60,phy:6},col:'#6a7a8a',foe:['s4','gsh'],d:'只有前面有鐵片。穿上它的人，沒打算轉身。'},
 numu:{n:'怒目盔',k:'頭',r:3,ab:[4,0,2,0,0],e:{yell:15,critgd:40},col:'#b8502a',foe:['s4','hc'],d:'盔上畫著一雙瞪大的眼睛，看了就想打他。'},
 xuanjia:{n:'百戰玄甲',k:'鎧',r:4,ab:[12,2,0,0,4],e:{brave:100,phy:15,regen:40,tank3:1},col:'#2e3a48',c:2,foe:['x3','gsh'],d:'甲上一百多道刀痕，沒有一道穿得過去。'},
 huanji:{n:'還擊重劍',k:'劍',r:4,ab:[6,10,0,0,0],e:{ctrx:50,vamp:20,nopar:1,tank3:1},col:'#c8ccd4',c:2,big:1,from:'第二章開始，山賊大寨裡有機會找到',d:'太重了，追不到人。但是送上門來的，一個也跑不掉。'},
 shihou:{n:'獅吼盔',k:'頭',r:4,ab:[10,0,4,0,4],e:{yell:25,yellc:10,undy:30,tank3:1},col:'#e0a030',c:2,foe:['x4','zl'],d:'張遼的舊盔。戴上它喊一聲，對面整排都會看過來。'}})){UNI[id]={cls:['inf'],...o};UKEY.push(id);CH1.push(id)}
