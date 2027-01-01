'use strict';
/* ===== 選單「回標題畫面」：先存自動存檔再回去，可以選繼續或開新遊戲 ===== */
{const b=document.createElement('button');b.id='homeb';b.textContent='回標題畫面';$('menu').append(b);let t=0;
 const ready=()=>!busy&&!moving&&$('talk').hidden&&(scene=='map'||scene=='battle'&&(S?.phase=='player'||S?.phase=='deploy'));
 b.onclick=e=>{if(!ready()){e.stopPropagation();b.textContent='等我軍行動時再按';clearTimeout(t);t=setTimeout(()=>b.textContent='回標題畫面',1600);return}
  if(S?.phase=='deploy')dpQuit();
  for(let i=0;i<8&&scene=='battle'&&mode!='idle';i++)back(); // 走到一半還沒確定的，先退回原位再存
  save();if(scene=='battle')rSave();if(TestReal)testBack();Cloud.flush();clearTimeout(rTimer);rTimer=0;
  S=null;sel=reach=aim=null;mode='idle';els.forEach(x=>x.remove());els.clear();scene='title';document.body.dataset.scene='map';$('title').hidden=false;$('title').scrollTop=0;Cloud.paint();rPaint();scrollTo(0,0)}}
