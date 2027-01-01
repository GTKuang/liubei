'use strict';
/* ===== 特色關「黃天不死」：陣亡的士兵，不分敵我，都變成張角的兵 ===== */
T.Y={n:'法壇',e:[100,100,100,100,100,100],f:'#6b6a4a'};
Object.defineProperty(OBK,'Y',{enumerable:true,value:{hp:100,to:'p',wood:1}});
Object.assign(NODES,{xq:Object.assign(ndp('下曲陽',115.35,37.95),{need:'s2'})});delete NODES.xq.den;ROADS.push(['gz','xq'],['zhuo','xq']);
STAGES.zz={n:'黃天不死',kind:'main',at:'xq',need:['s2'],lv:[5,20],cap:8,max:28,gr:1,night:1,seaMul:.5,hpx:lv=>lv<9?1.3-(9-lv)*.04:1.3+(lv-9)*.035,raise:'zj3',boss:'zj3',goal:'擊退張角',
 desc:'張角用妖術把死人變成自己的兵。場上每陣亡一名士兵，不分敵我，都會加進張角的兵力，仗打得越慘烈他就越強。四個角落的法壇是妖術的來源，不管誰來打，兩下就倒。每打掉一座，復活的人就少四分之一。',
 /* 28×17：法壇在四個角落。東邊兩座離我軍近、沒人看守；西邊兩座要繞到敵軍後面，各有一隊人守著。南北兩條草原通道給騎兵跑，中間隔著山林 */
 map:['MMgggtMMtgggtMMggggtMMggggMM','tgYggggggtggggwggggggggggYgt','ggggggwwggggmmggggtggggggggg','ggggggggggggggggggggggwwgggg','ssgtMMggtMMMtggtMMMtgggtgggg','ggggtMgggtMtggggtMtggggggggg','ggggggppppppppppppppppppppgg','gggpppppppppppppppppppppppgg','gggpppppppppppppppppppppppgg','gggpppppppppppppppppppppppgg','ggggggppppppppppppppppppppgg','ggggtMgggtMtggggtMtggggggggg','ssgtMMggtMMMtggtMMMtgggtgggg','ggggggggggggggggggggggwwgggg','ggggggwwggggmmggggtggggggggg','tgYggggggtggggwggggggggggYgt','MMgggtMMtgggtMMggggtMMggggMM'],
 us:[[20,8],[20,9],[19,7],[21,7],[19,10],[21,10],[21,8],[21,9]],
 foe:[['zj3',4,8,{hold:8,hpx:1.15}],['zb',12,7,{hold:2}],['zl3',12,9,{hold:2}],['bc',15,8,{hold:1}],['pt',15,9,{hold:1}],['zmc',14,10,{hold:1}],['gs',14,6,{hold:1}],['hzh',13,8,{hold:1}],['sz',3,14,{post:'stay',hold:99,hpx:.75}],['yaodao',3,2,{post:'stay',hold:99,hpx:.75}],['yz',5,8,{post:'stay',hold:99,opt:7}],['pyz',5,9,{post:'stay',hold:99,opt:8}]],
 waves:[{t:5,say:['zj3','黃天之下，沒有人真正死去。站起來！'],foe:[['cyz',14,2,{}],['dm',14,14,{}]]}],
 pre:[['zf','俺明明看著他嚥氣的！這老妖怪怎麼又活了？'],['gaoy','先生留下的兵書裡提過這種邪術。陣亡的人，不管是哪一邊的，都會變成他的兵。'],['gy','那就速戰速決，直取張角。'],['jy','要省著打。計策造成的傷亡只有一成是陣亡，弓箭兩成，刀槍要三到四成。自己人受傷也要快救。'],['gaoy','戰場四個角落各有一座法壇在撐著妖術。每打掉一座，復活的人就少四分之一；四座都打掉，妖術就破了。'],['gy','東邊兩座沒人看守，騎兵沿著邊上的草原跑一趟就能掃掉。西邊兩座要繞到他們背後，就看值不值得了。']],
 post:[['zj3','黃天……為何不應我……'],['','張角的身體化成一陣黃煙。那些站著的死人，同時倒了下去。'],['lb','他們生前也只是想吃口飽飯。都好好葬了吧。']],
 win:{gold:1800,iron:3,drop:[2,2],uni:['zhaohun']}};
STAGES.zz.ch=1;STAGES.m.need=['zz']; // 主線：廣宗之戰 → 黃天不死 → 酸棗會盟
TIPS.zz='陣亡的人都會變成張角的兵。多用計策和弓箭，法壇在四個角落，兩下就倒，派騎兵去掃。最後集中攻擊張角。';
UNI.zhaohun={n:'招魂幡',k:'旗',r:4,ab:[4,0,0,4,8],e:{healup:35,regen:60,drain:15},col:'#8a9a3a',st:'zz',from:'黃天不死過關',d:'張角留下的長幡。這一次，用來把還活著的人叫回來。'};UKEY.push('zhaohun');CH1.push('zhaohun');
/* ----- 復活 ----- */
const altars=()=>MAP.reduce((n,r)=>n+[...r].filter(c=>c=='Y').length,0);
function raiseDead(t,k){const z=ST().raise&&get(ST().raise);if(!z||z==t||z.hp<=0||k<=0)return '';const n=Math.round(k*altars()/4);if(!n)return '';z.hp+=n;z.max=Math.max(z.max,z.hp+z.inj);S.ev.soul=(S.ev.soul||0)+n;
 if(speed<50){for(let i=0;i<Math.min(7,2+Math.floor(n/12));i++)soul(t,z,i*70);setTimeout(()=>{if(S&&z.hp>0){pop(z,'亡魂 +'+n,'#d8ff8a');drawUnits()}},900/speed)}return `，${n} 名死者變成${z.name}的兵`}
/* 一縷亡魂飛向張角 */
function soul(a,b,d){const g=document.createElementNS('http://www.w3.org/2000/svg','g'),x=a.x*C+24,y=a.y*C+30,X=b.x*C+24,Y=b.y*C+22,q=(Math.random()-.5)*90;g.innerHTML='<circle r="6" fill="#c8f070" opacity=".9"/><circle r="11" fill="#c8f070" opacity=".28"/><path d="M-3-1h2M2-1h2" stroke="#2a3a10" stroke-width="2"/>';g.style.opacity=0;$('fx').append(g);
 g.animate([{transform:`translate(${x}px,${y}px) scale(.4)`,opacity:0},{transform:`translate(${x+q*.3}px,${y-34}px) scale(1)`,opacity:1,offset:.3},{transform:`translate(${(x+X)/2+q}px,${(y+Y)/2-50}px) scale(1)`,opacity:1,offset:.65},{transform:`translate(${X}px,${Y}px) scale(.3)`,opacity:.2}],{duration:950/speed,delay:d/speed,easing:'ease-in-out'}).onfinish=()=>g.remove()}
/* ----- 開場 ----- */
{const {who,flag}=Intro.kit,ghost=(x,y,s,d)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="grave" style="animation-delay:${d}s"><path d="M-7 0v-15q7-7 14 0V0z" fill="#3b4a2c"/><circle cy="-20" r="6" fill="#8fa56a"/><path d="M-8-21q8-11 16 0l-1 3H-7z" fill="#c98a1e"/><circle cx="-2.400" cy="-19" r="1.300" fill="#e8ffa0"/><circle cx="2.400" cy="-19" r="1.300" fill="#e8ffa0"/><path d="M9 3V-34" stroke="#2c2416" stroke-width="2"/><path d="M6-33l3-8 3 8z" fill="#9aa590"/></g></g>`,
 rune=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s} ${s*.38})"><g class="rune"><circle r="58" fill="none" stroke="#d8ff6a" stroke-width="3"/><circle r="44" fill="none" stroke="#d8ff6a" stroke-width="1.500"/>${[0,1,2,3,4,5,6,7].map(i=>`<g transform="rotate(${i*45})"><path d="M-7-55h14M-7-51h5M2-51h5M-7-47h14" stroke="#efffb0" stroke-width="2.200"/></g>`).join('')}<path d="M0-30a15 15 0 0 1 0 30 15 15 0 0 0 0 30 30 30 0 0 1 0-60z" fill="#d8ff6a" opacity=".8"/><circle r="30" fill="none" stroke="#d8ff6a" stroke-width="2"/></g></g>`,
 wisps=n=>Array.from({length:n},(_,i)=>`<circle class="wisp" cx="${(i*67+18)%320}" cy="${168+i*13%24}" r="${2+i%3}" fill="#d0f47a" style="animation-delay:${(-i*.41%4).toFixed(2)}s"/>`).join(''),
 sky=`<rect width="320" height="200" fill="#141a1c"/><path d="M0 0h320v90q-70 26-150 8T0 104z" fill="#26321f"/><path d="M0 0h320v52q-90 26-170 6T0 60z" fill="#38461f" opacity=".8"/>`;
STAGES.zz.cine=[
 {m:'elegy',bg:()=>`<rect width="320" height="200" fill="#1a2230"/><circle cx="248" cy="44" r="22" fill="#e8e2b8"/><circle cx="240" cy="40" r="20" fill="#1a2230"/><path d="M0 120q80-34 160-8t160-10v98H0z" fill="#2a2f2c"/><path d="M40 118V72M40 88l-16-14M40 82l18-16M286 116V66M286 84l16-16M286 78l-18-14" stroke="#120f10" stroke-width="5" fill="none"/><path d="M0 150q160-18 320 0v50H0z" fill="#3a3326"/><path d="M96 150h132l14 34H82z" fill="#15100c"/><path d="M112 156h100l8 20H104z" fill="#5a3a22"/><path d="M118 160h88l5 12H113z" fill="#0c0907"/><path d="M216 138l52 20-6 10-54-18z" fill="#6b4528"/><path d="M70 176q14-18 34-14l-8 24H70zM232 170q22-4 30 16h-26z" fill="#4a3d2a"/><g transform="translate(56 176)"><path d="M0 0V-26" stroke="#4a2c1a" stroke-width="3"/><g class="flick"><path d="M-6-24q0-12 6-18 6 8 6 18-6 5-12 0z" fill="#f0842c"/></g></g>`,
  l:[['','廣宗城破之後，朝廷下令開棺，要取張角的首級。'],['','棺材打開了。裡面是空的。'],['','同一天夜裡，北邊的下曲陽，升起了黃色的煙。']]},
 {m:'boss',bg:()=>`${sky}<g class="bolt"><path d="M70 0l-12 40 14-4-16 46" stroke="#f4ffc0" stroke-width="3" fill="none"/><path d="M262 0l14 34-14 0 12 40" stroke="#f4ffc0" stroke-width="3" fill="none"/></g><path d="M0 150q160-20 320 0v50H0z" fill="#23281a"/><path d="M96 168h128l14 22H82z" fill="#4c4a34"/><path d="M108 158h104l12 12H96z" fill="#66634a"/>${rune(160,166,1.5)}${flag(92,168,'黃','#d9a520','#4a1c12')}${flag(206,168,'天','#d9a520','#4a1c12')}<g class="hover">${who('zj3','',160,162,2.3,0)}</g>${wisps(16)}`,
  l:[['zj3','蒼天已死，黃天當立……'],['zj3','你們以為，死就是結束？'],['zj3','起來！凡是倒在這塊地上的人，都歸我所有！',()=>`<g>${[[34,190,1.1],[70,196,1.3],[108,197,1.1],[214,197,1.1],[252,196,1.3],[290,190,1.1]].map((p,i)=>ghost(...p,i*.16)).join('')}</g><rect class="flash" width="320" height="200" fill="#e8ffb0"/>`]]},
 {m:'boss',bg:()=>`${sky}<path d="M0 138q160-18 320 0v62H0z" fill="#2b3020"/>${rune(60,150,.9)}<g class="hover">${who('zj3','',60,148,1.6,1)}</g>${[[24,176],[54,184],[86,178],[112,188],[34,196],[74,198]].map(([x,y],i)=>ghost(x,y,1,i*.1)).join('')}${who('zf','',214,188,1.7)}${who('gy','',292,184,1.7)}${who('lb','',254,194,1.8)}${wisps(12)}`,
  l:[['','倒下的士兵睜開眼睛，搖搖晃晃地站了起來，走向張角。'],['lb','連死去的人都不放過……張角，今日一定要讓他們安息。'],['','注意：這一戰，場上陣亡的每一名士兵，不分敵我，都會變成張角的兵！','fight']]}]}
{const old=startStage;startStage=async function(id,t){const c=STAGES[id].cine;if(c&&speed<50&&!P.cine?.includes(id)){(P.cine??=[]).push(id);await Intro.run(c)}return old(id,t)}}
