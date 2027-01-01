'use strict';
/* ===== 敵方法師帶回 MP 的物品 =====
 MP 不夠放法術就喝，喝完那一回合結束（和玩家一樣）；喝完了就退到後面等，不拿扇子砍人，除非能收掉對手或被激怒 */
const TEA=l=>l<5?['mei']:l<12?['cha']:l<20?['cha','mei']:['cha','cha'];
const mageE=u=>!!(u.side&&K(u).sp&&u.mmp&&!beast(u)&&spells(u).length);
/* 最便宜的一招要多少 MP */
const needMP=u=>Math.min(...spells(u).filter(k=>SP[k].el!='out').map(k=>mpc(u,k)));
foeMake=(old=>function(st,lv,f){const q=old(st,lv,f);if(mageE(q)&&!q.big)q.kit=TEA(q.lv).slice(0,kitN(q));return q})(foeMake);
async function teaTurn(){for(const u of live(1)){if(u.acted||u.conf||u.mix||u.seal||u.big||!mageE(u)||madAt(u)||u.hold&&S.turn<u.hold)continue;const k=kitOf(u).find(k=>FOOD[k]?.mp&&!FOOD[k].area);if(!k||u.mp>=needMP(u))continue;
  const f=live(0);if(!f.some(e=>dist(e,u)<=mvOf(u)+srOf(u)+3))continue;
  const c=n=>f.filter(e=>threat(e,n)).length*10+n.c*.1-Math.min(4,...f.map(e=>dist(e,n))),n=cellsOf(u).sort((a,b)=>c(a)-c(b))[0];look=u.id;if(speed<50&&shown(u))focusOn(u.x,u.y);
  if(n&&n.c>0&&c(n)<c({x:u.x,y:u.y,c:0})-5)await walk(u,n);itmDo(u,u,k);if(speed<50){drawUnits();drawInfo()}await sleep(450);land(u);u.acted=true;if(await check())return true}return false}
{const old=team;team=async function(side){if(side==1&&await teaTurn())return;return old(side)}}
{const old=options;options=function(u,foes){const o=old(u,foes);return mageE(u)&&!madAt(u)?o.filter(x=>x.k!='atk'||x.d*.94>=(x.g||x.t).hp):o}}
