'use strict';
/* ===== 關卡難度星號：1～5 顆，關卡之間互相比較，以「普通」難度為準 =====
 先照關卡設計和試玩的感覺給，之後看玩家的實際勝率調整。不要用電腦對打的勝率來定 */
const STARS={
 s1:1, s2:3, zz:4, m:3, s3:4, s4:5,
 a:2, c:4, b:2, h_wolf:4, h_boar:2, h_horse:3, h_tiger:2, drg:5, cv:3, sk:3, sj:3,
 x1:3, x2:3, x3:3, xw:3, x4:5,
 xb:2, xc:3, xa:4, azu:5, bhu:5, xwu:5, zque:5, twn:5, h_yin:4, si:4, h_bear:3, h_snake:3, qyu:4,
 yw:4};
const starOf=id=>{const s=STAGES[id];return s?.story?0:STARS[id]||(s?.kind=='den'?s.big?3:2:0)},
 starH=id=>{const n=starOf(id);return n?`<span class="stars" role="img" aria-label="難度 ${n} 顆星，最多 5 顆">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`:''};

/* 選了火計或火箭，卻點到站在黃土、石地上的敵軍：告訴玩家為什麼不行 */
{const old=tap;tap=async function(x,y){const a=sel,e=!busy&&S&&S.phase=='player'&&unitAt(x,y),f=spell?SP[spell]?.el=='fire':tac=='far';
 const no=f&&a&&e?.side&&shown(e)&&!fireOk(e)&&(spell?dist(a,e)<=srOf(a,spell):can(a,e));const r=await old(x,y);if(no){pop(e,'這裡燒不起來','#ffcf8a');window.Snd?.fx('tick')}return r}}
