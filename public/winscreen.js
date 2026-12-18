// Dibuja la pantalla de ganador (lienzo fijo 1325x748 escalado al contenedor)
(function(){
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const n = v => +v || 0;
  const tot = s => n(s.lp) + n(s.hive) + n(s.flower) + n(s.garden) + n(s.foul);
  const a = (x,y,w,h,cls,inner,st) => `<div class="a ${cls||''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st||''}">${inner==null?'':inner}</div>`;
  const AR = {up:'↑', down:'↓', same:'-'};
  const RED = '#e0122b', BLUE = '#1565c0';

  function team(t, x, w, i, col){
    if(!t || !String(t.num||'').trim()) return '';
    const cd = String(t.num).trim() === '39641';
    return a(x, [322,385][i], w, 52, 'tm',
      `<img src="${cd?'/cd.png':'/ftc.png'}" alt="" onerror="this.style.opacity=0"><b>${esc(t.num)}</b>` +
      `<span class="lr">LR<br>${esc(t.lr)}</span><span class="mv">${esc(t.now)} <i>${AR[t.mv]||'-'}</i></span>`, 'background:'+col);
  }
  function rp(x, col, s, res){
    const T = (s.rpT == null || s.rpT === 'auto') ? (res==='win'?3:res==='tie'?1:0) : +s.rpT;
    const on = [T>0, T>1, T>2, !!s.robot, !!s.p1, !!s.p2], g = ['🏆','🏆','🏆','🤖','①','②'];
    return a(x, 547, 440, 32, 'ctr', 'Ranking Points', 'font-size:24px;font-weight:700') +
      on.map((o,i) => a(x + i*76.5, 585, 56, 56, 'tile' + (o?'':' off'), `<span>${g[i]}</span>`, o?'background:'+col:'')).join('');
  }
  function winner(d){
    let w = d.winner || 'auto';
    if(w === 'auto'){ const r = tot(d.red), b = tot(d.blue); w = r>b?'red':b>r?'blue':'tie'; }
    return w;
  }
  function html(d){
    const r = d.red, b = d.blue, w = winner(d);
    const res = k => w==='tie' ? 'tie' : w===k ? 'win' : 'loss';
    const banner = txt => `<span style="filter:brightness(0)">🏆</span>&nbsp;${txt}`;
    const wb = 'background:#ffeb3b;color:#000;font-size:70px;font-weight:900;gap:6px';
    let h = a(0,0,1325,62,'','', 'background:#000')
      + a(0,0,217,62,'ctr wbox','FIRST® CANOPY','font-size:27px')
      + a(217,0,853,62,'ctr', esc(`Qualification ${d.qual} of ${d.of}`), 'font-size:30px;font-weight:700')
      + a(1070,0,255,62,'ctr wbox','BIOBUZZ','font-size:36px')
      + a(0,62,662,28,'','','background:#d9111e') + a(662,62,663,28,'','','background:'+BLUE)
      + (d.high ? a(412,62,250,28,'ctr','★ Event High Score ★','background:#ffeb3b;color:#000;font-size:19px;font-weight:700') : '');
    if(w==='red' || w==='tie') h += a(0,90,412,138,'ctr', banner(w==='tie'?'TIE':'WINNER'), wb);
    if(w==='blue' || w==='tie') h += a(912,90,413,138,'ctr', banner(w==='tie'?'TIE':'WINNER'), wb);
    h += a(412,90,250,138,'ctr col', `<div style="font-size:28px;font-weight:700">Red</div><div style="font-size:104px;font-weight:800;line-height:1">${tot(r)}</div>`, 'background:'+RED)
      + a(662,90,250,138,'ctr col', `<div style="font-size:28px;font-weight:700">Blue</div><div style="font-size:104px;font-weight:800;line-height:1">${tot(b)}</div>`, 'background:'+BLUE);
    [['LEAVE & PARK','lp'],['HIVE','hive'],['FLOWER','flower'],['GARDEN','garden'],['FOUL','foul']].forEach((r_,i) => {
      h += a(412, 228+i*45, 500, 45, 'row', `<b>${n(r[r_[1]])}</b><span>${r_[0]}</span><b>${n(b[r_[1]])}</b>`, 'background:'+(i%2?'#e2e2e2':'#fff'));
    });
    h += team(r.teams[0],30,340,0,'#d81b2b') + team(r.teams[1],30,340,1,'#d81b2b')
      + team(b.teams[0],955,338,0,'#1b66c4') + team(b.teams[1],955,338,1,'#1b66c4')
      + rp(20, RED, r, res('red')) + rp(872, BLUE, b, res('blue'))
      + a(0,680,1325,68,'','','background:#fff')
      + a(0,680,230,68,'ctr','<span style="font-size:20px;font-weight:800;font-style:italic;line-height:1.05">FIRST<br>TECH CHALLENGE</span>','background:#000')
      + a(238,686,144,56,'ctr col', `<small style="font-size:11px;font-weight:700;letter-spacing:.05em">NEXT MATCH ≈</small><b style="font-size:30px;line-height:1">${esc(d.next)}</b>`, 'background:#fff;border:3px solid #000;color:#000')
      + a(400,680,900,68,'', `<div style="display:flex;align-items:center;height:100%;color:#000;font-size:30px;font-weight:600">${esc(d.event)}</div>`);
    return `<div class="ws">${h}</div>`;
  }
  function render(root, d){
    root.innerHTML = html(d);
    const fit = () => { const s = root.clientWidth / 1325; if(root.firstChild) root.firstChild.style.transform = `scale(${s})`; };
    root.style.aspectRatio = '1325/748';
    root._fit = fit;
    if(!root._ro && window.ResizeObserver){ root._ro = new ResizeObserver(() => root._fit && root._fit()); root._ro.observe(root); }
    fit();
  }
  if(typeof window !== "undefined") window.renderWin = render;
  if(typeof module !== 'undefined') module.exports = {html, tot, winner};
})();
