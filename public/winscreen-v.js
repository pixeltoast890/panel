// Pantalla de ganador VERTICAL (1080x1920) para TikTok Live
(function(){
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const n = v => +v || 0;
  const tot = s => n(s.lp) + n(s.hive) + n(s.flower) + n(s.garden) + n(s.foul);
  const a = (x,y,w,h,cls,inner,st) => `<div class="a ${cls||''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st||''}">${inner==null?'':inner}</div>`;
  const AR = {up:'↑', down:'↓', same:'-'};
  const RED = '#e0122b', BLUE = '#1565c0';
  function winner(d){
    let w = d.winner || 'auto';
    if(w === 'auto'){ const r = tot(d.red), b = tot(d.blue); w = r>b?'red':b>r?'blue':'tie'; }
    return w;
  }
  function team(t, x, y, col){
    if(!t || !String(t.num||'').trim()) return '';
    const cd = String(t.num).trim() === '39641';
    return a(x, y, 500, 84, 'tm',
      `<img src="${cd?'/cd.png':'/ftc.png'}" alt="" onerror="this.style.opacity=0"><b>${esc(t.num)}</b>` +
      `<span class="lr">LR<br>${esc(t.lr)}</span><span class="mv">${esc(t.now)} <i>${AR[t.mv]||'-'}</i></span>`, 'background:'+col);
  }
  function rp(x, y, col, s, res){
    const T = (s.rpT == null || s.rpT === 'auto') ? (res==='win'?3:res==='tie'?1:0) : +s.rpT;
    const on = [T>0, T>1, T>2, !!s.robot, !!s.p1, !!s.p2], g = ['🏆','🏆','🏆','🤖','①','②'];
    return a(x, y, 468, 40, 'ctr', 'Ranking Points', 'font-size:30px;font-weight:700') +
      on.map((o,i) => a(x + i*78, y+48, 64, 64, 'tile' + (o?'':' off'), `<span>${g[i]}</span>`, o?'background:'+col:'')).join('');
  }
  function html(d, o){
    const T = o.top, r = d.red, b = d.blue, w = winner(d), tr = tot(r), tb = tot(b);
    const res = k => w==='tie' ? 'tie' : w===k ? 'win' : 'loss';
    const csWins = w!=='tie' && d[w].teams.some(t => String(t.num).trim()==='39641');
    let h = a(0,T,1080,110,'ctr col', `<div style="font-size:48px;font-weight:700">${esc('Qualification '+d.qual+' of '+d.of)}</div><div style="font-size:26px;opacity:.8">${esc(d.event)}</div>`, 'background:#000')
      + a(0,T+110,540,50,'','','background:#d9111e') + a(540,T+110,540,50,'','','background:'+BLUE)
      + (d.high ? a(290,T+110,500,50,'ctr','★ Event High Score ★','background:#ffeb3b;color:#000;font-size:30px;font-weight:700') : '');
    const alliance = w==='tie' ? 'TIE' : (w==='red' ? 'RED ALLIANCE' : 'BLUE ALLIANCE');
    h += a(0,T+160,1080,210,'ctr col',
      `<div style="font-size:104px;font-weight:900;line-height:1"><span style="filter:brightness(0)">🏆</span> ${w==='tie'?'TIE':'WINNER'}</div>`
      + `<div style="font-size:40px;font-weight:700;margin-top:6px">${alliance}</div>`
      + (csWins ? `<div style="font-size:34px;font-weight:800">¡CODESTORM 39641!</div>` : ''),
      'background:#ffeb3b;color:#000;border-bottom:12px solid '+(w==='red'?RED:w==='blue'?BLUE:'#000'));
    h += a(0,T+370,540,270,'ctr col', `<div style="font-size:42px;font-weight:700">Red</div><div style="font-size:170px;font-weight:800;line-height:1">${tr}</div>`, 'background:'+RED)
      + a(540,T+370,540,270,'ctr col', `<div style="font-size:42px;font-weight:700">Blue</div><div style="font-size:170px;font-weight:800;line-height:1">${tb}</div>`, 'background:'+BLUE);
    [['LEAVE & PARK','lp'],['HIVE','hive'],['FLOWER','flower'],['GARDEN','garden'],['FOUL','foul']].forEach((x,i) => {
      h += a(0, T+640+i*76, 1080, 76, 'row', `<b>${n(r[x[1]])}</b><span>${x[0]}</span><b>${n(b[x[1]])}</b>`, 'background:'+(i%2?'#e2e2e2':'#fff'));
    });
    h += team(r.teams[0],20,T+1040,'#d81b2b') + team(r.teams[1],20,T+1136,'#d81b2b')
      + team(b.teams[0],560,T+1040,'#1b66c4') + team(b.teams[1],560,T+1136,'#1b66c4')
      + rp(36, T+1235, RED, r, res('red')) + rp(576, T+1235, BLUE, b, res('blue'))
      + a(40,T+1370,1000,130,'', `<div class="nx"><div class="nt"><small>NEXT MATCH ≈</small><b>${esc(d.next)}</b></div><div class="ne">${esc(d.event)}</div></div>`);
    return `<div class="wv">${h}</div>`;
  }
  function render(root, d, o){
    o = o || {}; if(o.top == null) o.top = 150;
    root.style.aspectRatio = '1080/1920'; root.style.position = 'relative'; root.style.overflow = 'hidden';
    root.innerHTML = html(d, o);
    const fit = () => { const s = root.clientWidth / 1080; if(root.firstChild) root.firstChild.style.transform = `scale(${s})`; };
    root._fit = fit;
    if(!root._ro && window.ResizeObserver){ root._ro = new ResizeObserver(() => root._fit && root._fit()); root._ro.observe(root); }
    fit();
  }
  if(typeof window !== 'undefined') window.renderWinV = render;
  if(typeof module !== 'undefined') module.exports = {html, tot, winner};
})();
