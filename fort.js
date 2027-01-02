'use strict';
/* ===== 剿匪：火燒山寨 =====
 木牆圍住的山寨，只有一道寨門。寨外有守軍，寨裡是頭目和一排弓兵；走近木牆就會被齊射。
 糧草（Q）靠著木牆堆，火計或火箭點得到：點著就爆炸，炸開旁邊的木牆，寨裡到處起火，寨門也跟著燒。
 爆炸那回合寨裡忙著搶糧，下一回合頭目打開寨門，全部殺出來。
 地形：J 木牆（打不破）、N 寨門、Q 糧草堆 */
const FT={zone:4,arw:[.03,.035,.04],half:.5,blast:2,dmg:.3,fires:8,gate:.35};
Object.assign(T,{J:{n:'木牆',e:[100,100,100,100,100,100],f:'#8a7448'},N:{n:'寨門',e:[100,100,100,100,100,100],f:'#8a7448'},Q:{n:'糧草堆',e:[100,100,100,100,100,100],f:'#b79a55'}});
Object.defineProperty(OBK,'N',{enumerable:true,value:{get hp(){return 120+(S?.lv||5)*28},to:'w',wood:1}});
OBK.Q={hp:1,to:'w',wood:1};
const ftOn=()=>!!(S&&ST()?.fort), ftIn=()=>live(1).filter(u=>u.ft), ftGates=()=>MAP.flatMap((r,y)=>[...r].flatMap((c,x)=>c=='N'?[{x,y}]:[])), ftQ=()=>{for(let y=0;y<H;y++){const x=MAP[y].indexOf('Q');if(x>=0)return {x,y}}return null},
 ftShut=()=>ftOn()&&!S.ev.ftL&&!S.ev.ftB, ftWall=()=>ST().fort.x, ftZone=(x,y)=>x>ftWall()&&x<=ftWall()+FT.zone&&!!at(x,y).c,
 ftArc=()=>ftShut()?ftIn().filter(u=>u.cls=='arc'&&!u.conf&&!u.mix&&!madAt(u)):[], ftPer=u=>ftArc().length*FT.arw[S.diff||0]*(u.cls=='inf'?FT.half:1),
 ftFire=u=>u.sp.some(k=>SP[k]?.el=='fire')||u.cls=='arc'&&u.sub!='cbw';
TWIST.fort={need:'s1',say:'聽說他們用木頭圍了一座寨子，搶來的糧草沒地方放，全堆在牆邊。'};
TWGO.fort=s=>{const b=s.foe[0],c=s.cap,nArc=c<6?3:c<8?4:5,nOut=c<6?2:3,cls=k=>PEOPLE[k].cls;
 const arcs=GANGK.arc.slice(0,nArc),rest=twNames([b[0],...arcs],30).filter(k=>['inf','cav'].includes(cls(k))),pk=q=>{const i=Math.max(0,rest.findIndex(k=>cls(k)==q));return rest.splice(i,1)[0]};
 s.map=['MMMMMMMMMMMMMmttttggttmm','MJJJJJJJJJJJmttttgggtggm','MgkggwgkgggJttttggggggtg','MgggpggggkQJttttgpggtggg','MkggpgkgpggJtttggppggggg','MggppppppggJggpppppppggp','MggppkkpppgNppppppppppgp','MggppkkpppgNppppppppppgp','MggppppppggJggppgppppggg','MkggpgkgpggJggggggwggtgg','MgkgpggggkgJggtggwwggggt','MJJJJJJJJJJJmggggggttggg','MMMMMMMMMMMMMmmggtttggmm'];
 s.us=[[21,6],[20,5],[20,7],[21,4],[21,8],[22,6],[22,5],[22,7]].slice(0,c);
 const inn=o=>({post:'stay',hold:99,ft:1,...o});
 s.foe=[[b[0],3,6,inn(b[3]&&{dl:b[3].dl,hpx:b[3].hpx})],...[[9,4],[9,8],[9,5],[9,9],[8,3]].slice(0,nArc).map((p,i)=>[arcs[i],...p,inn({dl:-1,hpx:c<6?.5:.6})]),[pk('inf'),9,6,inn({dl:0,hpx:.9})],
  ...[['inf',14,5],['inf',14,8],['cav',15,6]].slice(3-nOut).map(([q,x,y])=>[pk(q),x,y,{dl:0,hold:4,hpx:c<6?.7:.85}])];
 delete s.def;delete s.gate;s.field='木造山寨';s.max=18;s.fort={x:11};
 s.pre=[['','山坳裡立著一圈木牆，牆後站滿了弓兵。寨門關得緊緊的。'],['jy','走近木牆四格以內，牆後的弓兵就會一起放箭。\n步兵拿著盾牌，中箭只受一半的傷。讓步兵走前面，其他人先別靠近。'],['jy','不過你們看，他們把糧草全堆在木牆邊。拿火計或火箭去點，整座寨子都要燒起來！'],['lb','寨子一燒，他們就待不住了。先想好在哪裡等他們。']]};
{const old=denStage;denStage=function(id){const s=old(id);if(s.fort)TIPS['d_'+id]='木寨不好硬闖。帶上會火計的人，或是弓兵，火箭也點得著糧草。';return s}}
{const old=build;build=function(id,t){const s=old(id,t);if(STAGES[id].fort)for(const u of s.units)if(u.side&&STAGES[id].foe.find(f=>f[0]==u.id)?.[3]?.ft)u.ft=1;return s}}
/* 隊上沒人會放火：開戰前說清楚 */
{const old=startStage;startStage=async function(id,t){const s=STAGES[id];if(s.fort&&!t.some(ftFire))s.pre=[...s.pre,['jy','可是……我們這隊沒有人會放火。點不了糧草，就只能硬攻寨門了。']];return old(id,t)}}
/* ----- 爆炸 ----- */
function ftBoom(q){if(S.ev.ftL)return;S.ev.ftL=S.turn;delete S.ohp[key(q.x,q.y)];setCell(q.x,q.y,'w');const X=ftWall();
 for(let y=q.y-1;y<=q.y+1;y++)if(cell(X,y)=='J')setCell(X,y,'w');
 say('糧草堆爆炸了！木牆被炸開一個洞');if(speed<50){window.Snd?.fx('crit');window.Snd?.fx('fire');const a=q.x*C+24,b=q.y*C+24;
  fxG(`<circle cx="${a}" cy="${b}" r="120" fill="#ff8a2a" fill-opacity=".55"/><circle cx="${a}" cy="${b}" r="76" fill="#ffd45a" fill-opacity=".8"/><circle cx="${a}" cy="${b}" r="36" fill="#fff8dc"/>${[0,1,2,3,4,5,6,7,8,9].map(i=>{const r=i*.628,d=86+i%3*26;return `<path d="M${a+Math.cos(r)*40} ${b+Math.sin(r)*40}L${a+Math.cos(r)*d} ${b+Math.sin(r)*d}" stroke="#5a3418" stroke-width="6" stroke-linecap="round"/>`}).join('')}`,900);pop({x:q.x,y:q.y,hp:1},'爆炸！','#ffcf4a')}
 for(const u of live())if(u.x<=X&&dist(u,q)<=FT.blast){const h=u.hp,m=hurt(u,u.max*FT.dmg,.2);pop(u,h-u.hp,'#ffb04a');say(`${u.name} 被炸傷，${m}`);if(u.hp<=0)say(`${u.name} ${gone(u)}`)}
 const l=[];for(let y=2;y<H-2;y++)for(let x=1;x<X;x++)if(FLAME[cell(x,y)]&&dist({x,y},q)>1)l.push([x,y]);l.sort(()=>Math.random()-.5);
 for(const[x,y]of[[q.x-1,q.y],[q.x,q.y+1],...l.slice(0,FT.fires)])forceFire(x,y);
 ftBurn();if(speed<50){drawUnits();drawOb();drawHL()}}
function ftBurn(){for(const g of ftGates())harm(g,OBK.N.hp*FT.gate,'大火燒著')}
{const old=harm;harm=function(o,n,by){if(cell(o.x,o.y)=='Q')return ftBoom(o);return old(o,n,by)}}
/* 火燒到糧草旁邊也會爆；爆了以後寨門每回合繼續燒 */
{const old=fireTurn;fireTurn=function(){old();if(!ftOn())return;const q=ftQ();if(q&&S.fire.some(f=>dist(f,q)==1))ftBoom(q);else if(S.ev.ftL&&S.ev.ftL<S.turn&&!S.ev.ftO)ftBurn()}}
/* ----- 敵軍回合：齊射、搶糧、殺出來 ----- */
async function ftShoot(){const a=ftArc(),l=live(0).filter(u=>ftZone(u.x,u.y));if(!a.length||!l.length)return;focusOn(l[0].x,l[0].y);say('木牆後面亂箭齊發');
 if(speed<50){window.Snd?.fx('atk');for(const u of l)fxG([0,1,2,3,4,5].map(i=>{const x=u.x*C+6+i*7,y=u.y*C+8+i*13%28;return `<path d="M${x-46} ${y-46}L${x} ${y}" stroke="#fff3d0" stroke-width="2.500"/><path d="M${x+3} ${y+3}l-9-3 6-6z" fill="#dfe8ea"/>`}).join(''),650,[{opacity:0,transform:'translate(-90px,-90px)'},{opacity:1,transform:'none',offset:.45},{opacity:1,transform:'none',offset:.8},{opacity:0,transform:'none'}]);await sleep(420)}
 for(const u of l){const q=u.hp,m=hurt(u,u.max*ftPer(u),.3);pop(u,q-u.hp,'#ffd0a0');say(`${u.name} 被亂箭射中，${m}`);if(u.hp<=0)say(`${u.name} ${gone(u)}`)}
 for(const u of a)u.acted=true;if(speed<50){drawUnits();await sleep(450);if(!S.ev.ftS){S.ev.ftS=1;await talk(who('jy'),'簡雍',`木牆四格以內都在他們的射程裡！\n${ftQ()?'別在牆邊久留，快去點糧草！':'快退開，或是一口氣打破寨門！'}`)}}}
const ftFree=l=>{for(const u of l){u.post=null;u.hold=0;u.ft=0}};
{const old=team;team=async function(side){if(side==1&&ftOn()&&S.phase!='over'){const E=S.ev,b=get(ST().boss),on=b&&b.hp>0;
  if(E.ftL&&!E.ftO){if(S.turn==E.ftL){for(const u of ftIn())u.acted=true;if(speed<50&&on){focusOn(b.x,b.y);await talk(b,b.name,'糧草！快救糧草！')}say('寨裡忙著搶救糧草，這回合沒有人放箭')}
   else{E.ftO=1;for(const g of ftGates()){delete S.ohp[key(g.x,g.y)];setCell(g.x,g.y,'w')}ftFree(ftIn());say('寨門開了，山賊全部殺出來');if(speed<50){drawOb();drawHL();if(on){focusOn(b.x,b.y);await talk(b,b.name,'燒光了……還守什麼寨子！開門，跟他們拚了！')}}}}
  else if(!E.ftL&&!E.ftB&&ftGates().length<2){E.ftB=1;ftFree(ftIn().filter(u=>u!=b));say('寨門破了，守軍圍了上來');if(speed<50&&on){focusOn(b.x,b.y);await talk(b,b.name,'寨門破了！把他們堵在門口！')}}
  else if(ftShut()){await ftShoot();if(await check())return}}
 return old(side)}}
/* ----- 畫面 ----- */
{const old=drawHL;drawHL=function(){old();if(!ftOn()||S.phase=='story')return;let s='';if(ftArc().length){const a=ftWall()+1,b=a+FT.zone;for(let y=0;y<H;y++)for(let x=a;x<b;x++)if(ftZone(x,y))s+=`<path d="M${x*C} ${y*C}h48v48h-48z" fill="#ff4a2a" fill-opacity=".13"/>`;s+=`<path d="M${b*C} ${C}V${(H-1)*C}" stroke="#ff6a4a" stroke-width="3" stroke-dasharray="10 7"/>`}
 const q=ftQ();if(q)s+=`<g transform="translate(${q.x*C} ${q.y*C})" style="pointer-events:none"><path class="wrb" d="M2 2h44v44H2z" fill="none" stroke="#ffb02a" stroke-width="4"/><circle cx="38" cy="9" r="11" fill="#2a0a06" stroke="#ffb02a" stroke-width="2"/><path d="M38 1q8 6 5 12-5 5-10 0-3-5 5-12z" fill="#ff8a2a"/><path d="M38 8q4 3 1 6-3 1-4-1 0-2 3-5z" fill="#ffe27a"/></g>`;
 $('hl').insertAdjacentHTML('afterbegin',s)}}
{const old=drawAct;drawAct=function(){old();if(!ftOn()||S.phase!='player')return;const t=$('turn');if(t)t.textContent+=S.ev.ftO||S.ev.ftB?'':S.ev.ftL?'　寨裡大亂':ftArc().length?'　木牆四格內會中箭':'';
 if(sel&&!sel.side&&!busy&&ftArc().length&&ftZone(sel.x,sel.y))$('act').insertAdjacentHTML('afterbegin',`<p class="bad"><b>小心：</b>${sel.name}站在弓兵的射程裡，敵軍回合會中箭，約 ${Math.round(sel.max*ftPer(sel))} 人。</p>`)}}
