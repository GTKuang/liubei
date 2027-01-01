'use strict';
/* ===== 帳號：註冊、登入、忘記密碼 ===== */
const Acct=(()=>{let mode='in';
 const d=document.createElement('div');d.id='acc';d.className='over';d.style.zIndex=10;d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','ach');document.body.append(d);
 const F={in:['登入','登入'],up:['註冊','建立帳號'],re:['忘記密碼','設定新密碼']};
 function draw(note=''){const s=WEB.ses;d.innerHTML=`<div style="max-width:480px"><div class="bar2"><h2 id="ach">帳號</h2><button data-x class="quiet">關閉</button></div>${s?`<p>現在的帳號：<b class="nm"></b></p><p>進度會自動存到雲端。換一台裝置時，用同一個帳號登入就能接著玩。</p><button data-out>登出</button>`:
  `<div class="atab">${Object.keys(F).map(k=>`<button data-m="${k}" class="${k==mode?'main':'quiet'}" aria-pressed="${k==mode}">${F[k][0]}</button>`).join('')}</div><form><label>名字<input name="n" maxlength="12" autocomplete="username" required></label>${mode=='re'?'<label>重設碼<input name="c" maxlength="8" autocomplete="off" required></label><p class="dim">在留言區告訴作者你的帳號名字，作者會給你一組重設碼。</p>':''}<label>${mode=='re'?'新密碼':'密碼'}<input name="p" type="password" minlength="6" maxlength="60" autocomplete="${mode=='in'?'current-password':'new-password'}" required></label>${mode=='up'?'<p class="dim">名字 2 到 12 個字，密碼至少 6 個字。請不要用你在其他網站的密碼。</p>':''}<button class="main" type="submit">${F[mode][1]}</button></form>`}<p class="anote" role="status"></p></div>`;
  d.querySelector('.anote').textContent=note;if(s)d.querySelector('.nm').textContent=s.name}
 d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if('x' in b.dataset)d.hidden=true;else if(b.dataset.m){mode=b.dataset.m;draw();d.querySelector('input').focus()}
  else if('out' in b.dataset){b.disabled=true;Cloud.flush();await new Promise(r=>setTimeout(r,1200));const t=WEB.ses?.token;WEB.keep(null);WEB.call('logout',{token:t}).catch(()=>{});Cloud.again();draw('已登出。這台裝置上的進度還在。');paint()}};
 d.onsubmit=async e=>{e.preventDefault();const f=e.target,n=f.n.value.trim(),p=f.p.value,b=f.querySelector('[type=submit]'),note=d.querySelector('.anote');if([...n].length<2){note.textContent='名字至少要 2 個字。';return}b.disabled=true;note.textContent='連線中…';
  try{const r=await WEB.call({in:'login',up:'reg',re:'reset'}[mode],{name:n,hash:await WEB.hash(n,p),code:f.c?.value.trim()});const same=localStorage.getItem('liubei-last')==r.id;try{localStorage.setItem('liubei-last',r.id)}catch{}
   WEB.keep({id:r.id,name:r.name,token:r.token});Cloud.again(!same);draw(mode=='up'?'帳號建立好了，已經登入。':'登入成功。');paint()}catch(x){note.textContent=x.message;b.disabled=false}};
 addEventListener('keydown',e=>{if(e.key=='Escape'&&!d.hidden){e.stopPropagation();d.hidden=true}},true);
 const show=()=>{mode='in';draw();d.hidden=false;d.querySelector('input,button').focus()};
 const mk=(cls,to,how='append')=>{const b=document.createElement('button');b.className=cls;b.onclick=()=>{$('menu').hidden=true;show()};b.dataset.acc='';to[how](b);return b};
 mk('quiet',$('tgu').parentNode);mk('',$('saveb'),'after');mk('quiet',$('filex'),'before');
 function paint(){document.querySelectorAll('[data-acc]').forEach(b=>b.textContent=WEB.ses?'帳號：'+WEB.ses.name:'登入／註冊')}
 paint();if(!WEB.on)document.querySelectorAll('[data-acc]').forEach(b=>b.remove());return {show,paint}})();window.Acct=Acct;
