/* ===== 對話 ===== */
function talk(u,name,text,btns=['繼續'],scene=''){if(speed>50)return Promise.resolve(0);return new Promise(r=>{$('talk').hidden=false;const box=$('face');
 $('say').className=scene||!u?'wide':'';box.style.display=u||scene?'':'none';box.id='face';
 if(scene){box.setAttribute('viewBox','0 0 192 64');box.style.cssText='grid-column:1/-1;width:100%;height:auto;aspect-ratio:3/1';box.innerHTML=scene}else{box.setAttribute('viewBox',u?faceBox(u):'0 0 1 1');box.style.cssText=u?'':'display:none';box.innerHTML=u?face(u):''}
 $('who').textContent=name;$('line').textContent=text;$('btns').innerHTML=btns.map((b,i)=>`<button data-i="${i}">${b}</button>`).join('');{const d=$('talk').firstElementChild;d.scrollTop=0;d.classList.toggle('scr',d.scrollHeight>d.clientHeight+2)}$('btns').firstChild.focus({preventScroll:true});
 $('btns').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('talk').hidden=true;$('btns').onclick=null;r(+b.dataset.i)}})}
