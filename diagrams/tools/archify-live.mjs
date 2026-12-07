#!/usr/bin/env node
// Hoàn thiện HTML của archify `system`: thay ô chữ cái bằng icon tự vẽ (trường `iconSvg` của node, viewBox 24)
// và thêm thanh công cụ tương tác (phóng to, kéo, sáng/tối, chuyển động, chạy từng luồng, tìm).
// Dùng: node diagrams/tools/archify-live.mjs <spec.system.json> <in.html> <out.html>
import { readFileSync, writeFileSync } from 'node:fs';
const [specPath, inPath, outPath] = process.argv.slice(2);
if (!outPath) { console.error('usage: archify-live.mjs <spec.json> <in.html> <out.html>'); process.exit(2); }
const injectIcons = (html, spec) => {
    let out = html;
    for (const n of spec.nodes.filter((n) => (n.iconSvg))) {
      const start = out.indexOf(`<g class="node" data-id="${n.id}">`);
      if (start < 0)
        continue;
      const end = out.indexOf("</g>", start);
      const seg = out.slice(start, end);
      const re = /<rect x="([\d.-]+)" y="([\d.-]+)" width="(\d+)" height="\d+" rx="4" fill="#e5e9f0"\/><text[^>]*>[^<]*<\/text>/;
      const m = seg.match(re);
      if (!m)
        continue;
      const s = +m[3] / 24;
      out = out.slice(0, start) + seg.replace(re, `<g transform="translate(${m[1]} ${m[2]}) scale(${s})">${n.iconSvg}</g>`) + out.slice(end);
    }
    return out;
  };
const enhance = (html, spec) => {
    const edges = spec.edges.filter((e) => (e.flow)).map((e) => (({ f: e.flow, n: e.n, from: e.from, to: e.to, l: e.label || "" })));
    const flows = spec.flows.map((f) => (({ id: f.id, l: f.label })));
    const css = `<style>
.bar{flex-wrap:wrap;align-items:center}.bar input{border:1px solid #cfd5de;border-radius:6px;padding:4px 8px;min-width:180px}
.bar .on{background:#1f2937;color:#fff;border-color:#1f2937}#cap{font-weight:600;color:#111827;margin-left:8px}
.wrap{cursor:grab;touch-action:none}.wrap.drag{cursor:grabbing}
svg.flowing .edge:not([data-flow=""]){stroke-dasharray:7 5;animation:hf-dash 1.1s linear infinite}
@keyframes hf-dash{to{stroke-dashoffset:-24}}
svg .hit{opacity:1!important}svg .edge.hit{stroke-width:3.2!important}
svg .node.match>rect:first-of-type{stroke:#e11d48!important;stroke-width:2.6!important}
html.dark body{background:#0f1218}html.dark .bar{background:#161a22;border-color:#2a303b;color:#cbd2dc}
html.dark .bar button,html.dark .bar input{background:#1f2430;color:#e5e7eb;border-color:#3a4150}html.dark .bar .on{background:#e5e7eb;color:#111}
html.dark #cap{color:#f3f4f6}html.dark .wrap svg{filter:invert(.9) hue-rotate(180deg);box-shadow:none}
@media (prefers-reduced-motion:reduce){svg.flowing .edge{animation:none}}
</style>`;
    const bar = `<div class="bar"><button id="fit">Kích thước thật</button><button id="zreset">Đặt lại khung</button><button id="tlight">☀ Sáng</button><button id="tdark">☾ Tối</button><button id="anim">Bật chuyển động</button><button id="play">▶ Chạy từng luồng</button><input id="q" type="search" placeholder="Tìm thành phần… (Enter để phóng tới)" aria-label="Tìm thành phần"><button id="dsvg">Tải SVG</button><button id="dpng">Tải PNG</button><span id="cap"></span><span>Cuộn để phóng to · kéo để di chuyển · rê chuột lên ô để xem liên kết · bấm một luồng trong chú giải để lọc</span></div>`;
    const js = `<script>(()=>{
const EDGES=${JSON.stringify(edges)},FLOWS=${JSON.stringify(flows)};
const svg=document.querySelector('#wrap svg'),wrap=document.getElementById('wrap'),cap=document.getElementById('cap');
const vb0=svg.viewBox.baseVal,orig=[vb0.x,vb0.y,vb0.width,vb0.height];let vb=[...orig];
const setVB=()=>svg.setAttribute('viewBox',vb.join(' '));
const pt=e=>{const r=svg.getBoundingClientRect();return[vb[0]+(e.clientX-r.left)/r.width*vb[2],vb[1]+(e.clientY-r.top)/r.height*vb[3]]};
wrap.addEventListener('wheel',e=>{e.preventDefault();const[p,q]=pt(e),k=Math.exp(e.deltaY*0.0015),w=Math.min(orig[2]*1.5,Math.max(orig[2]/12,vb[2]*k)),s=w/vb[2];
vb=[p-(p-vb[0])*s,q-(q-vb[1])*s,w,vb[3]*s];setVB()},{passive:false});
let drag=null;wrap.addEventListener('pointerdown',e=>{if(e.target.closest('input,button'))return;drag=[e.clientX,e.clientY,vb[0],vb[1]];wrap.classList.add('drag');wrap.setPointerCapture(e.pointerId)});
wrap.addEventListener('pointermove',e=>{if(!drag)return;const r=svg.getBoundingClientRect();vb[0]=drag[2]-(e.clientX-drag[0])/r.width*vb[2];vb[1]=drag[3]-(e.clientY-drag[1])/r.height*vb[3];setVB()});
wrap.addEventListener('pointerup',()=>{drag=null;wrap.classList.remove('drag')});
const reset=()=>{vb=[...orig];setVB()};document.getElementById('zreset').onclick=reset;
const tl=document.getElementById('tlight'),td=document.getElementById('tdark');
const applyTheme=(d,save)=>{document.documentElement.classList.toggle('dark',d);tl.classList.toggle('on',!d);td.classList.toggle('on',d);if(save)try{localStorage.setItem('hanas-theme-v2',d?'dark':'light')}catch(_){}};
let saved=null;try{saved=new URLSearchParams(location.search).get('theme')||localStorage.getItem('hanas-theme-v2')}catch(_){};const embedded=window.self!==window.top;applyTheme(saved?saved==='dark':embedded&&matchMedia('(prefers-color-scheme: dark)').matches,false);
tl.onclick=()=>applyTheme(false,true);td.onclick=()=>applyTheme(true,true);
const ab=document.getElementById('anim');const setAnim=on=>{svg.classList.toggle('flowing',on);ab.classList.toggle('on',on);ab.textContent=on?'Tắt chuyển động':'Bật chuyển động'};
setAnim(!matchMedia('(prefers-reduced-motion: reduce)').matches);ab.onclick=()=>setAnim(!svg.classList.contains('flowing'));
const all=()=>[...svg.querySelectorAll('.edge,.edeco,.node')];
const clear=()=>{all().forEach(x=>x.classList.remove('dim','hit','match'));cap.textContent=''};
const sel=(f,t,fl)=>[...svg.querySelectorAll('.edge,.edeco')].filter(x=>x.dataset.from===f&&x.dataset.to===t&&(!fl||!x.dataset.flow||x.dataset.flow===fl));
let timer=null;const stop=()=>{clearTimeout(timer);timer=null;document.getElementById('play').textContent='▶ Chạy từng luồng';clear()};
document.getElementById('play').onclick=()=>{if(timer){stop();return}
const seq=[];FLOWS.forEach(fl=>EDGES.filter(e=>e.f===fl.id).sort((a,b)=>a.n-b.n).forEach((e,i,arr)=>seq.push({...e,fl:fl.l,first:i===0})));
document.getElementById('play').textContent='■ Dừng';let i=0,curFlow=null;
const step=()=>{if(i>=seq.length){stop();return}const e=seq[i++];
if(e.f!==curFlow){curFlow=e.f;all().forEach(x=>{x.classList.add('dim');x.classList.remove('hit')})}
sel(e.from,e.to,e.f).forEach(x=>{x.classList.remove('dim');x.classList.add('hit')});
[e.from,e.to].forEach(id=>{const n=svg.querySelector('.node[data-id="'+id+'"]');if(n){n.classList.remove('dim');n.classList.add('hit')}});
cap.textContent=e.fl+' · '+e.f+e.n+(e.l?' · '+e.l:'');timer=setTimeout(step,e.first?1600:1200)};step()};
const q=document.getElementById('q');q.addEventListener('input',()=>{clear();const v=q.value.trim().toLowerCase();if(!v)return;
const ms=[...svg.querySelectorAll('.node')].filter(n=>n.textContent.toLowerCase().includes(v));
svg.querySelectorAll('.node').forEach(n=>n.classList.toggle('dim',!ms.includes(n)));ms.forEach(n=>n.classList.add('match'));
svg.querySelectorAll('.edge,.edeco').forEach(x=>x.classList.add('dim'));cap.textContent=ms.length+' kết quả'});
q.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const n=svg.querySelector('.node.match');if(!n)return;const b=n.getBBox(),w=Math.max(b.width*3,500),h=w*orig[3]/orig[2];vb=[b.x+b.width/2-w/2,b.y+b.height/2-h/2,w,h];setVB()});
const dl=(id)=>{const b=document.getElementById(id),f=b.onclick;b.onclick=ev=>{const keep=svg.getAttribute('viewBox');reset();f&&f(ev);svg.setAttribute('viewBox',keep);vb=keep.split(' ').map(Number)}};
setTimeout(()=>{dl('dsvg');dl('dpng')},0);
})();</script>`;
    return html.replace(/<div class="bar">[\s\S]*?<\/div>/, bar).replace("</head>", css + "</head>").replace("</body>", js + "</body>");
  };
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
// Chữ trên thanh công cụ theo meta.lang của spec (mặc định tiếng Việt).
const UI_EN = {
 "Kích thước thật": "Actual size",
 "Đặt lại khung": "Reset view",
 "☀ Sáng": "☀ Light",
 "☾ Tối": "☾ Dark",
 "Tắt chuyển động": "Stop motion",
 "Bật chuyển động": "Start motion",
 "▶ Chạy từng luồng": "▶ Play flows",
 "■ Dừng": "■ Stop",
 "Tìm thành phần… (Enter để phóng tới)": "Find a component… (Enter to zoom)",
 "Tìm thành phần": "Find a component",
 "Tải SVG": "Download SVG",
 "Tải PNG": "Download PNG",
 "Cuộn để phóng to · kéo để di chuyển · rê chuột lên ô để xem liên kết · bấm một luồng trong chú giải để lọc": "Scroll to zoom · drag to pan · hover a box to trace its links · click a flow in the legend to isolate it",
 "' kết quả'": "' results'"
};
let html = enhance(injectIcons(readFileSync(inPath, 'utf8'), spec), spec);
if (spec.meta?.lang === 'en') for (const [vi, en] of Object.entries(UI_EN)) html = html.split(vi).join(en);
writeFileSync(outPath, html);
