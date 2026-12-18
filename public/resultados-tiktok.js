(function(){
  const $ = s => document.querySelector(s);
  const q = new URLSearchParams(location.search);
  const TOP = q.has('top') ? +q.get('top') : 150, RECT = q.has('rect') ? +q.get('rect') : 600, OF = q.get('of');
  if(q.get('guide') === '1') document.body.classList.add('guide');
  const st = $('#stage');
  st.style.setProperty('--top', TOP+'px'); st.style.setProperty('--rect', RECT+'px');
  const fit = () => st.style.setProperty('--s', Math.min(innerWidth/1080, innerHeight/1920));
  addEventListener('resize', fit); fit();

  const esc = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const PH = {idle:'Listo', auto:'Autónomo', trans:'Transición', tele:'TeleOp', ended:'Fin'};
  let cur = null, off = 0;
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms/1000)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
  function clockInfo(){
    if(!cur || !cur.data) return null;
    const d = cur.data, c = d.clock || {phase:'idle', left:0, running:false}, R = d.rules || {};
    let left = c.left;
    if(c.running) left -= Math.max(0, (Date.now()+off) - new Date(cur.updated_at).getTime());
    left = Math.max(0, left);
    if(c.phase === 'idle') left = (R.autoSec || 30) * 1000;
    return {ph:c.phase, left, R};
  }
  function paintClock(){
    const i = clockInfo(), t = $('#tm'); if(!i || !t) return;
    t.textContent = fmt(i.left); $('#ph').textContent = PH[i.ph] || '';
    const open = i.ph==='tele' && Math.ceil(i.left/1000) <= (i.R.flowerOpenLeft || 60);
    document.querySelectorAll('.lkic').forEach(e => e.textContent = open ? '🔓' : '🔒');
  }
  const logo = n => `<img src="${String(n)==='39641'?'/cd.png':'/ftc.png'}" alt="" onerror="this.style.visibility='hidden'">`;
  function side(d, key, k, label, name, list){
    const c = d.res[key], R = d.rules || {};
    const tgt = c.tips >= R.pol1Tips ? R.pol2Tips : R.pol1Tips;
    const rows = (list.length ? list : ['—']).slice(0,2).map(n => k==='b'
      ? `<div class="tr"><span>${esc(n)}</span>${logo(n)}</div>` : `<div class="tr">${logo(n)}<span>${esc(n)}</span></div>`).join('');
    return `<div class="side ${k}"><div class="lab">${label}</div><div class="tms">${rows}</div>
      <div class="scr"><small>${name}</small><b>${c.total}</b></div>
      <div class="pgs"><span class="hp"><i>⌂</i><em>${c.tips}</em>/${tgt}</span><span class="lk"><u class="lkic">🔒</u>${(d.cur[key]||{}).flowerBalls||0}</span></div></div>`;
  }
  function draw(j){
    const d = j.data; if(!d) return;
    cur = j; const ro = d.roster || {}, solo = d.mode === 'solo';
    const title = solo ? 'Práctica' : 'Qualification ' + esc(d.round||'') + (OF ? ' of ' + esc(OF) : '');
    const clk = `<div class="clk"><small id="ph"></small><b id="tm">0:00</b></div>`;
    $('#app').innerHTML = `<div class="hd"><b>${title}</b><small>${esc(d.event||'')}</small></div>`
      + (solo
        ? side(d,'solo','n','FIRST® CANOPY','Equipo',[ro.solo].filter(Boolean)) + clk + `<div class="rect"><span>PARTIDO</span></div>`
        : side(d,'red','r','FIRST® CANOPY','Red',[ro.r1,ro.r2].filter(Boolean)) + clk + `<div class="rect"><span>PARTIDO</span></div>`
          + side(d,'blue','b','BIOBUZZ','Blue',[ro.b1,ro.b2].filter(Boolean)));
    paintClock();
  }
  async function poll(){
    try{
      const r = await fetch('/api/live', {cache:'no-store'});
      const dh = r.headers.get('date'); if(dh) off = new Date(dh).getTime() + 500 - Date.now();
      draw(await r.json());
    }catch(e){}
    setTimeout(poll, 1500);
  }
  setInterval(paintClock, 200); poll();
})();
