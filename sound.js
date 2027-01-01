/* 劉備傳 音效與配樂：全部即時合成，沒有外部音檔。曲子寫在 TRACKS，音符格式 音名:長度（八分音符為 1），- 是休止 */
const TRACKS={
 title:{bpm:76,lead:'flute',arp:1,drum:'',gain:.9,bass:'d3 b2 g2 a2 d3 g2 a2 d3',mel:'a4:3 b4:1 d5:4 | f#5:3 e5:1 d5:2 b4:2 | b4:2 d5:2 e5:3 f#5:1 | e5:8 | a5:3 f#5:1 e5:2 d5:2 | b4:3 d5:1 g5:4 | f#5:2 e5:2 d5:1 e5:1 b4:2 | d5:8'},
 map:{bpm:92,lead:'pluck',arp:1,drum:'soft',gain:.9,bass:'g2 d3 e3 b2 c3 g2 d3 g2',mel:'d5:2 e5:1 g5:1 a5:2 g5:2 | e5:3 d5:1 b4:4 | g4:2 b4:1 d5:1 e5:3 d5:1 | b4:6 -:2 | e5:2 g5:1 a5:1 b5:2 a5:1 g5:1 | a5:3 g5:1 d5:4 | e5:1 d5:1 b4:1 d5:1 a4:2 b4:2 | g4:8'},
 story:{bpm:62,lead:'flute',arp:1,drum:'',gain:.85,bass:'a2 f2 g2 a2 d3 c3 e3 a2',mel:'e5:4 d5:2 c5:2 | a4:6 c5:2 | d5:3 e5:1 g5:2 e5:2 | e5:8 | a5:3 g5:1 e5:4 | g5:2 e5:2 d5:2 c5:2 | d5:3 c5:1 a4:2 g4:2 | a4:8'},
 elegy:{bpm:54,lead:'flute',arp:1,drum:'',gain:.85,bass:'e2 c3 g2 b2 a2 e2 d3 e2',mel:'e5:3 g5:1 e5:4 | d5:2 b4:2 g4:4 | a4:3 b4:1 d5:4 | b4:8 | e5:2 g5:2 a5:3 g5:1 | e5:4 d5:2 b4:2 | a4:2 b4:1 d5:1 g4:4 | e4:8'},
 battle:{bpm:132,lead:'pluck',arp:0,drum:'war',gain:1,bass:'a2 g2 a2 d3 a2 c3 d3 a2',mel:'a4:1 a4:1 c5:1 d5:1 e5:2 d5:1 c5:1 | d5:2 c5:1 a4:1 g4:4 | a4:1 c5:1 d5:1 e5:1 g5:2 e5:2 | d5:1 e5:1 d5:1 c5:1 a4:4 | e5:2 g5:1 e5:1 a5:3 g5:1 | e5:2 d5:1 e5:1 c5:4 | d5:1 c5:1 a4:1 c5:1 d5:2 e5:2 | a4:6 -:2 | a5:2 g5:1 e5:1 d5:2 e5:2 | g5:3 e5:1 d5:4 | c5:1 d5:1 e5:1 g5:1 a5:2 e5:2 | d5:6 -:2 | a5:1 a5:1 g5:1 a5:1 c6:2 a5:2 | g5:2 e5:1 d5:1 e5:4 | c5:1 d5:1 e5:1 d5:1 c5:1 a4:1 g4:2 | a4:8'},
 boss:{bpm:148,lead:'flute',arp:0,drum:'fury',gain:1,bass:'e2 e2 g2 e2 a2 g2 b2 e2',mel:'e5:3 g5:1 e5:2 d5:2 | b4:4 d5:2 b4:2 | g4:1 a4:1 b4:1 d5:1 e5:4 | b4:8 | a5:3 g5:1 e5:2 g5:2 | d5:4 b4:4 | f#5:2 e5:1 d5:1 b4:2 d5:2 | e5:8 | b5:2 a5:1 g5:1 a5:2 e5:2 | g5:3 e5:1 d5:4 | b4:1 d5:1 e5:1 g5:1 a5:2 b5:2 | e5:8 | e5:1 e5:1 -:1 e5:1 g5:2 a5:2 | b5:4 g5:4 | a5:2 g5:1 e5:1 d5:1 b4:1 d5:2 | e5:8'}};
/* 每小節 16 格：O 大鼓、o 小鼓、x 鈸片、. 空 */
const BEAT={soft:'O.......o.....o.',war:'O..oO.o.O..oo.oo',fury:'O.oOo.oOO.oOo.oo'};
const Snd=(()=>{
 let ac=null,ana=null,out,mus,sfx,rev,cfg={m:.55,s:.75,on:true},cur='',timer=0,next=0,bar=0,cache={},last={},muted=false;
 try{Object.assign(cfg,JSON.parse(localStorage.getItem('liubei-snd')||'{}'))}catch{}
 const NOTE={c:0,'c#':1,d:2,'d#':3,e:4,f:5,'f#':6,g:7,'g#':8,a:9,'a#':10,b:11}, hz=n=>{const m=n.match(/^([a-g]#?)(\d)$/);return 440*2**((NOTE[m[1]]+12*(+m[2]+1)-69)/12)};
 const noiseBuf=(s=1)=>{const k='n'+s;if(cache[k])return cache[k];const b=ac.createBuffer(1,ac.sampleRate*s,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return cache[k]=b};
 function setup(ctx){ac=ctx;cache={};const lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.connect(ac.destination);out=ac.createGain();out.connect(lim);mus=ac.createGain();sfx=ac.createGain();mus.connect(out);sfx.connect(out);
  const L=Math.floor(ac.sampleRate*1.8),ir=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3}
  rev=ac.createConvolver();rev.buffer=ir;const g=ac.createGain();g.gain.value=.28;rev.connect(g);g.connect(mus);vol()}
 function vol(){if(!ac)return;out.gain.value=cfg.on?1:0;mus.gain.value=cfg.m*.95;sfx.gain.value=cfg.s*1.5;try{localStorage.setItem('liubei-snd',JSON.stringify(cfg))}catch{}}
 /* ---- 樂器 ---- */
 function env(t,a,peak,d,dst){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(dst);return g}
 function pluck(f,t,v,dst){const k='p'+f.toFixed(1);if(!cache[k]){const sr=ac.sampleRate,n=Math.round(sr/f),len=Math.floor(sr*1.7),b=ac.createBuffer(1,len,sr),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){const r=Math.random()*2-1;p=.55*p+.45*r;d[i]=p*2}for(let i=n;i<len;i++)d[i]=.9965*(.5*d[i-n]+.5*d[i-n+1]);for(let i=0;i<len;i++)d[i]*=Math.min(1,(len-i)/2000);cache[k]=b}
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=cache[k];g.gain.value=v;s.connect(g);g.connect(dst);if(dst==mus)g.connect(rev);s.start(t);s.stop(t+1.7)}
 function flute(f,t,d,v){const o=ac.createOscillator(),o2=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain(),g2=ac.createGain();o.frequency.value=f;o2.frequency.value=f*2;g2.gain.value=.18;l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.009,t+Math.min(.35,d));l.connect(lg);lg.connect(o.frequency);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v*.85,t+Math.max(.07,d-.08));g.gain.linearRampToValueAtTime(.0001,t+d+.05);o.connect(g);o2.connect(g2);g2.connect(g);g.connect(mus);g.connect(rev);
  const n=ac.createBufferSource(),bp=ac.createBiquadFilter(),ng=env(t,.02,v*.12,.12,mus);n.buffer=noiseBuf();bp.type='bandpass';bp.frequency.value=f*2;n.connect(bp);bp.connect(ng);n.start(t);n.stop(t+.2);for(const x of[o,o2,l]){x.start(t);x.stop(t+d+.08)}}
 function bassN(f,t,d,v){const o=ac.createOscillator(),lp=ac.createBiquadFilter(),g=env(t,.01,v,d,mus);o.type='triangle';o.frequency.value=f;lp.frequency.value=500;o.connect(lp);lp.connect(g);o.start(t);o.stop(t+d+.05)}
 function drum(t,v,f=95,d=.32,dst=mus){const o=ac.createOscillator(),g=env(t,.004,v,d,dst);o.frequency.setValueAtTime(f*1.7,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+d);o.connect(g);o.start(t);o.stop(t+d+.05);noise(t,.05,v*.35,900,'lowpass',dst)}
 function noise(t,d,v,f,type='bandpass',dst=sfx,q=1,f2){const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=env(t,.004,v,d,dst);n.buffer=noiseBuf();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);n.connect(b);b.connect(g);n.start(t,Math.random()*.4);n.stop(t+d+.05)}
 function tone(t,f,d,v,type='sine',f2,dst=sfx){const o=ac.createOscillator(),g=env(t,.004,v,d,dst);o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(g);o.start(t);o.stop(t+d+.05)}
 const metal=(t,f,d,v)=>[1,1.51,2.27,3.13,4.21].forEach((r,i)=>tone(t,f*r,d/(1+i*.35),v/(1+i*.6),'sine')), gong=(t,v=.35)=>{[1,1.48,1.93,2.7,3.4].forEach((r,i)=>tone(t,98*r,2.2/(1+i*.3),v/(1+i*.5)));noise(t,.9,v*.25,2400,'bandpass',sfx,.7)};
 /* ---- 音效 ---- */
 const FX={
  tick:t=>tone(t,880,.05,.12,'triangle'),step:t=>drum(t,.16,150,.06,sfx),hoof:t=>{drum(t,.2,190,.05,sfx);drum(t+.05,.14,160,.05,sfx)},
  swing:t=>noise(t,.14,.3,900,'bandpass',sfx,1.2,3200),bow:t=>{tone(t,190,.12,.3,'sawtooth',90);noise(t+.02,.18,.25,3200,'bandpass',sfx,3,900)},
  hit:t=>{noise(t,.12,.6,1800,'lowpass');drum(t,.5,130,.14,sfx);metal(t,1450,.14,.07)},crit:t=>{noise(t,.22,.8,2600,'lowpass');drum(t,.8,85,.35,sfx);metal(t,1100,.45,.16);metal(t+.05,1700,.3,.1)},
  dodge:t=>{noise(t,.13,.22,1500,'bandpass')},block:t=>{metal(t,2100,.3,.16);noise(t,.06,.35,5200,'highpass')},miss:t=>tone(t,340,.2,.18,'triangle',170),
  fire:t=>{noise(t,.75,.7,320,'lowpass',sfx,.6,2200);noise(t+.1,.5,.25,2600,'bandpass',sfx,.6)},rock:t=>{for(let i=0;i<4;i++){drum(t+i*.08,.55-.08*i,70+i*12,.2,sfx);noise(t+i*.08,.1,.3,700,'lowpass')}},water:t=>{noise(t,.9,.55,500,'bandpass',sfx,.8,1600);noise(t+.15,.6,.3,2600,'bandpass',sfx,1,700)},
  charge:t=>{noise(t,.42,.4,500,'bandpass',sfx,1.4,5200);tone(t,260,.42,.16,'triangle',1500);metal(t+.36,2300,.3,.12)},slash:t=>{noise(t,.13,.6,5200,'bandpass',sfx,.9,1100);metal(t+.02,2700,.18,.1)},
  poison:t=>{for(let i=0;i<5;i++)tone(t+i*.07,260+Math.random()*160,.12,.16,'sine',140);noise(t,.6,.2,700,'bandpass',sfx,2)},conf:t=>{for(let i=0;i<4;i++)tone(t+i*.09,520-i*60,.16,.16,'triangle',700-i*90)},
  heal:t=>['g5','b5','d6','g6'].forEach((n,i)=>tone(t+i*.08,hz(n),.4,.17)),level:t=>['d5','g5','b5','d6'].forEach((n,i)=>{pluck(hz(n),t+i*.09,.5,sfx);tone(t+i*.09,hz(n),.35,.1,'triangle')}),
  chest:t=>['e5','a5','c#6','e6','a6'].forEach((n,i)=>tone(t+i*.07,hz(n.replace('c#6','b5')),.35,.16,'triangle')),down:t=>{tone(t,300,.4,.22,'sawtooth',80);drum(t+.12,.5,70,.3,sfx)},
  ult:t=>{gong(t,.42);for(let i=0;i<6;i++)drum(t+.18+i*.09,.3+i*.09,80+i*6,.16,sfx);noise(t+.7,.35,.5,700,'bandpass',sfx,.8,4000)},duel:t=>{gong(t,.35);[.45,.62,.95].forEach(d=>{metal(t+d,1900,.25,.16);noise(t+d,.06,.3,5000,'highpass')})},
  win:t=>{gong(t,.25);['g4','b4','d5','g5','e5','g5','b5'].forEach((n,i)=>{const d=[0,.16,.32,.48,.8,.96,1.12][i];pluck(hz(n),t+d,.6,sfx);tone(t+d,hz(n),.4,.13,'triangle')});for(let i=0;i<5;i++)drum(t+i*.32,.4,90,.2,sfx)},
  lose:t=>['e5','d5','b4','a4','e4'].forEach((n,i)=>tone(t+i*.32,hz(n),.7,.18,'triangle')),turn:t=>{drum(t,.55,85,.3,sfx);drum(t+.16,.4,100,.2,sfx)}};
 function fx(k){if(!ac||!cfg.on||muted||ac.state!='running')return;const t=ac.currentTime;if(t-(last[k]||-1)<.045)return;last[k]=t;FX[k]?.(t+.005)}
 /* ---- 配樂排程 ---- */
 const parsed={};function song(k){if(parsed[k])return parsed[k];const T=TRACKS[k];return parsed[k]={...T,bars:T.mel.split('|').map(b=>{let p=0;return b.trim().split(/\s+/).map(x=>{const[n,d]=x.split(':'),r={n,p,d:+d};p+=+d;return r})}),bs:T.bass.split(' ')}}
 function playBar(T,i,t){const e=60/T.bpm/2,m=T.bars[i%T.bars.length],b=T.bs[i%T.bs.length],bf=hz(b),v=T.gain,war=T.drum=='war'||T.drum=='fury';
  for(const x of m)if(x.n!='-'){const f=hz(x.n),q=t+x.p*e;if(T.lead=='flute')flute(f,q,x.d*e*.95,.2*v);else{pluck(f,q,.62*v,mus);if(x.d>=3)for(let r=1;r<x.d*2;r++)pluck(f,q+r*e/2,.2*v,mus)}}
  if(T.arp)[1,1.5,2,3,2.5,3,2,1.5].forEach((r,j)=>pluck(bf*(r==2.5?2:r),t+j*e,(j?.2:.34)*v,mus));
  if(war)for(let j=0;j<8;j++)bassN(bf*(j%4==3?1.5:1),t+j*e,e*.9,(j%2?.2:.34)*v);else bassN(bf,t,e*7,.26*v);
  if(war&&i%2)[0,3,6].forEach(j=>pluck(bf*4,t+j*e,.18*v,mus));
  if(T.drum)[...BEAT[T.drum]].forEach((c,j)=>{const q=t+j*e/2,k=T.drum=='soft'?.45:1;if(c=='O')drum(q,.55*k*v,72,.34);if(c=='o')drum(q,.3*k*v,125,.16)});
  if(war&&i%8==0)noise(t,.9,.12*v,6000,'highpass',mus);return e*8}
 function tickMusic(){if(!ac||!cur||ac.state!='running')return;while(next<ac.currentTime+.6){if(next<ac.currentTime)next=ac.currentTime+.06;next+=playBar(song(cur),bar++,next)}}
 function track(k){if(k==cur)return;cur=k;bar=0;if(!ac)return;mus.gain.cancelScheduledValues(ac.currentTime);mus.gain.setTargetAtTime(0,ac.currentTime,.12);setTimeout(()=>{if(cur==k&&ac){next=ac.currentTime+.05;mus.gain.cancelScheduledValues(ac.currentTime);mus.gain.setTargetAtTime(cfg.m*.95,ac.currentTime,.1)}},650);next=ac.currentTime+.7}
 function start(){if(ac){if(ac.state=='suspended'&&!document.hidden)ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{setup(new A())}catch{ac=null;return}ac.resume?.();next=ac.currentTime+.1;timer=setInterval(tickMusic,150)}
 return {level(){if(!ac)return -1;if(!ana){ana=ac.createAnalyser();ana.fftSize=8192;out.connect(ana)}const d=new Float32Array(8192);ana.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((q,x)=>q+x*x,0)/8192)},fx,track,start,vol,cfg,get cur(){return cur},hush(b){muted=b},pause(b){if(ac)b?ac.suspend():ac.resume()},
  async test(k,sec){const o=new OfflineAudioContext(2,44100*sec,44100),keep=[ac,out,mus,sfx,rev,cache];setup(o);if(TRACKS[k]){let t=.05,i=0;while(t<sec)t+=playBar(song(k),i++,t)}else FX[k](.02);const r=await o.startRendering();[ac,out,mus,sfx,rev,cache]=keep;const d=r.getChannelData(0);let p=0,s=0;for(const x of d){p=Math.max(p,Math.abs(x));s+=x*x}return {k,peak:+p.toFixed(3),rms:+Math.sqrt(s/d.length).toFixed(4),nan:d.some(isNaN),pcm:Array.from(d.filter((_,i)=>i%4==0),x=>Math.round(x*3e4))}}}})();

/* ===== 接到遊戲上 ===== */
for(const e of['pointerdown','keydown'])addEventListener(e,()=>Snd.start(),true);
document.addEventListener('visibilitychange',()=>Snd.pause(document.hidden));
document.addEventListener('click',e=>{if(e.target.closest('button,.node'))Snd.fx('tick')});
/* 依畫面決定配樂 */
const HARDSONG=['x3','x4','s4','w4','z4','v3','u3','h1','h5'];
setInterval(()=>{const st=S&&STAGES[S.stage];Snd.track(scene=='intro'?Intro.track:scene=='title'?'title':scene=='battle'&&S?S.phase=='over'?'':S.phase=='story'?P?.line>1?'elegy':'story':st.save||HARDSONG.includes(S.stage)?'boss':'battle':'map')},250);
{const loud=()=>speed<50,wrap=(f,b)=>(...a)=>{if(loud())b(...a);return f(...a)};let elem='';
 
 strike=wrap(strike,a=>{elem='';Snd.fx(shoots(a)?'bow':'swing')});
 cast=wrap(cast,(a,t,k)=>{elem=SP[k].heal?'heal':SP[k].el});
 cutin=wrap(cutin,()=>Snd.fx('ult'));
 duel=wrap(duel,()=>Snd.fx('duel'));
 pop=wrap(pop,(u,t,c)=>{t=String(t);Snd.fx(t=='招架'?'block':t=='閃躲'?'dodge':t=='起火'?'fire':t=='失敗'?'miss':t.startsWith('暴擊')?'crit':['混亂','中計','偽報','封計','遲緩'].includes(t)?'conf':t.startsWith('毒')?'poison':/升級|轉職|領悟/.test(t)?'level':c=='#ffe27a'||t=='守住村莊'?'chest':t[0]=='+'||t.endsWith('↑')?'heal':/^-?\d+$/.test(t)?elem||'hit':'tick');if(u.hp<=0)setTimeout(()=>Snd.fx('down'),180)});
 walk=wrap(walk,(u,n)=>{let c=0;for(let k=n;k?.p;k=k.p)c++;const h=['cav'].includes(u.cls)?'hoof':'step';for(let i=0;i<c;i++)setTimeout(()=>Snd.fx(h),i*110/speed)});
 endStage=wrap(endStage,w=>Snd.fx(w?'win':'lose'));
 endTurn=wrap(endTurn,()=>{if(!busy)Snd.fx('turn')});}
/* 聲音設定 */
const sndLabel=()=>{$('sndb').textContent=Snd.cfg.on?'聲音：開':'聲音：關';$('sndon').textContent=Snd.cfg.on?'關閉所有聲音':'開啟聲音';$('volm').value=Math.round(Snd.cfg.m*100);$('vols').value=Math.round(Snd.cfg.s*100)};
$('sndb').onclick=()=>{$('snd').hidden=false;$('sndx').focus()};$('sndx').onclick=()=>{$('snd').hidden=true};
$('sndon').onclick=()=>{Snd.cfg.on=!Snd.cfg.on;Snd.vol();sndLabel()};
$('volm').oninput=e=>{Snd.cfg.m=e.target.value/100;Snd.vol()};$('vols').oninput=e=>{Snd.cfg.s=e.target.value/100;Snd.vol()};$('vols').onchange=()=>Snd.fx('hit');
sndLabel();
