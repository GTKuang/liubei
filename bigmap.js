'use strict';
/* ===== 主線大地圖 =====
 1B 廣宗之戰 28×18：中間大路直通城門，南北兩翼是空曠的草原，張寶、張梁各守一邊；城北還有一道沒人守的小門，騎兵繞得過去 */
{const s=STAGES.s2,m=[
 'MMMttgggggttggggmmggggggggtM',
 'MttgggggggggggggggggggggggtM',
 'tggggggggggggggggggggggggggg',
 'ggggwgggtgggggggggtggWWWWFWW',
 'gggwwggggggggkgggggggWLccccc',
 'gggggggmmgggggggggtggWcccccc',
 'ggggggmmgggggggggggggWcccccc',
 'ggpppgggggggppppgggggWcccccc',
 'pppppppppppppppppppppFcccccc',
 'pppppppppppppppppppppFcccccc',
 'ggpppgggggggppppgggggWcccccc',
 'gggggggttgggggggggggsWcccccc',
 'gvgggggtttgggggggggssWcccccc',
 'gggggggggggggkggggggsWLccccc',
 'ggggtgggggggggggggtggWWWWWWW',
 'gggttgggwwggggggggggggggggtt',
 'mgggggggggwgggggggggggggtttt',
 'MMmgggttggggggggttmmggggtMMM'];
 if(m.some(r=>r.length!=28))throw Error('廣宗地圖寬度 '+m.map(r=>r.length));
 const pos={zj3:[25,9,{dl:1,hold:12,zone:[22,4,27,13]}],zb:[14,3,{hold:4}],zl3:[14,14,{hold:4}],bc:[13,8,{hold:2}],pt:[14,7,{hold:2}],zmc:[13,10,{hold:2}],sz:[15,9,{hold:3}],yz:[21,8,{post:'stay',hold:99}],pyz:[21,9,{post:'stay',hold:99}],gs:[12,3,{hold:4,opt:7}],hzh:[12,14,{hold:4,opt:8}]};
 Object.assign(s,{map:m,max:24,gate:[21,8,'廣宗'],us:[[2,8],[3,7],[3,10],[1,8],[1,9],[2,10],[2,7],[1,10]],chest:[[26,12,'taiping']],foe:s.foe.map(f=>[f[0],...pos[f[0]]])});
 if(ACH.s2)ACH.s2.t=14;
 TIPS.s2='中間大路人最多，南北兩翼是空曠的草原，騎兵跑得開。黃色記號是下一回合的落雷，敵我都劈，別全擠在一起。';
 s.pre.push(['gsy','兩翼都是平地，正好跑馬。城北好像還有一道小門，看不到有人守。']);
 BRF.s2.how.push('大路正面最硬。騎兵從兩翼繞過去，先打後面的弓兵和張寶，或是從城北的小門直接進城。')}
/* 城北的小門 */
{const old=drawGoal;drawGoal=function(){return old()+(S?.stage!='s2'?'':`<g transform="translate(${25*C} ${3*C})"><path d="M0 2h6v44H0zM42 2h6v44h-6z" fill="#6a3a1c"/><path d="M-4 4L24-10 52 4z" fill="#4a2320"/><path d="M0 3h48v6H0z" fill="#8b2a22"/><path d="M10 11h28v13H10z" fill="#8b2a22" stroke="#f0c65a" stroke-width="1.500"/><text x="24" y="21.500" text-anchor="middle" font-size="11" font-weight="700" fill="#ffe9b0">北門</text></g>`)}}
/* 木刀切磋：個人紀錄不列入戰記的最佳成績 */
{const old=recEnd;recEnd=function(id){if(!ST()?.spar||!P)return old(id);const b=JSON.parse(JSON.stringify(recOf(P).best||{})),r=old(id);recOf(P).best=b;if(r)r.nw=[];return r}}
