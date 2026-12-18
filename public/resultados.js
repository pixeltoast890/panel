(function(){
  const $ = s => document.querySelector(s);
  const esc = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const teams = (d,k) => { const r=d.roster||{}; return (k==='red'?[r.r1,r.r2]:k==='blue'?[r.b1,r.b2]:[r.solo]).filter(Boolean).join(' · '); };
  const PH = {idle:'Listo', auto:'Autónomo', trans:'Transición', tele:'TeleOp', ended:'Fin'};
  let cur = null, off = 0;

  /* ---- reloj sincronizado con el panel ---- */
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

  /* ---- marcador estilo transmisión ---- */
  const logo = n => `<img src="${String(n)==='39641'?'/cd.png':'/ftc.png'}" alt="" onerror="this.style.visibility='hidden'">`;
  function tmCell(list, k, area){
    const rows = (list.length?list:['—']).slice(0,2).map(n => k==='b'
      ? `<div><span>${esc(n)}</span>${logo(n)}</div>` : `<div>${logo(n)}<span>${esc(n)}</span></div>`).join('');
    return `<div class="tm ${k==='r'||k==='n'?'rt':'bt'}" style="grid-area:${area}">${rows}</div>`;
  }
  function pgCell(d, key, k, area){
    const c = d.res[key], R = d.rules||{};
    const tgt = c.tips >= R.pol1Tips ? R.pol2Tips : R.pol1Tips;
    return `<div class="pg ${k}" style="grid-area:${area}"><div class="hp ${k}"><i>⌂</i><span class="n">${c.tips}</span><span class="of">/${tgt}</span></div>
      <div class="lk ${k}"><span class="lkic">🔒</span><b>${(d.cur[key]||{}).flowerBalls||0}</b></div></div>`;
  }
  function bar(d){
    const solo = d.mode==='solo', ro = d.roster||{};
    const top = `<div class="sb-top"><div class="bx">FIRST® CANOPY</div><div class="t">${esc(d.event||'')}</div>
      <div class="t">${solo?'Práctica':'Qualification '+esc(d.round||'')}</div><div class="bx" style="font-size:clamp(14px,2.8vw,30px)">BIOBUZZ</div></div>`;
    const clock = `<div class="ck" style="grid-area:ck"><small id="ph"></small><b id="tm">0:00</b></div>`;
    let main;
    if(solo){
      main = pgCell(d,'solo','n','rp') + tmCell([ro.solo].filter(Boolean),'n','rt')
        + `<div class="sc n" style="grid-area:rs"><small>Equipo</small><b>${d.res.solo.total}</b></div>` + clock;
    }else{
      main = pgCell(d,'red','r','rp') + tmCell([ro.r1,ro.r2].filter(Boolean),'r','rt')
        + `<div class="sc r" style="grid-area:rs"><small>Red</small><b>${d.res.red.total}</b></div>` + clock
        + `<div class="sc b" style="grid-area:bs"><small>Blue</small><b>${d.res.blue.total}</b></div>`
        + tmCell([ro.b1,ro.b2].filter(Boolean),'b','bt') + pgCell(d,'blue','b','bp');
    }
    return top + `<div class="sb-main ${solo?'solo':''}">${main}</div>`;
  }

  /* ---- tarjetas de detalle ---- */
  function card(d,k,name,lead){
    const c = d.res[k];
    const rows = [['Autónomo',c.auto],['TeleOp + final',c.tele]];
    if(c.adj) rows.push(['Ajuste',(c.adj>0?'+':'')+c.adj]);
    if(c.foulsFor) rows.push(['Faltas del rival','+'+c.foulsFor]);
    if(c.foulsAgainst) rows.push(['Faltas cometidas','−'+c.foulsAgainst]);
    return `<div class="c ${k}"><div class="h"><span>${name}${teams(d,k)?' · '+esc(teams(d,k)):''}</span>${lead?'<span class="lead">va ganando</span>':''}</div>
      <div class="big">${c.total}</div><table>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
      <div class="chips"><span class="chip ${c.bonus.swarm?'on':''}">SWARM</span><span class="chip ${c.bonus.pol1?'on':''}">POLLINATOR 1</span><span class="chip ${c.bonus.pol2?'on':''}">POLLINATOR 2</span><span class="chip">TIPs ${c.tips}</span></div></div>`;
  }
  function draw(j){
    const d = j.data;
    if(!d){ $('#st').textContent='Esperando datos del /panel…'; return; }
    cur = j;
    $('#ev').textContent = 'Resultados en vivo';
    const age = Math.max(0, Math.round((Date.now()+off-new Date(j.updated_at))/1000));
    $('#st').textContent = 'Actualizado hace ' + (age<90 ? age+' s' : Math.round(age/60)+' min');
    $('#sb').hidden = false; $('#sb').innerHTML = bar(d); paintClock();
    if(d.mode==='solo'){ $('#g').innerHTML = card(d,'solo','Mi equipo',false); }
    else{
      const r=d.res.red.total, b=d.res.blue.total;
      $('#g').innerHTML = card(d,'red','Alianza roja',r>b) + card(d,'blue','Alianza azul',b>r);
    }
    const ms = (d.matches||[]).slice().reverse();
    $('#hh').hidden = !ms.length;
    $('#h').innerHTML = ms.map(m => m.mode==='solo'
      ? `<div>${esc((m.solo.teams||[]).join(' · ')||'Equipo')}: <b>${m.solo.r.total}</b> pts</div>`
      : `<div><b style="color:#ff6b7a">Rojo ${m.red.r.total}</b> – <b style="color:#6ab0ff">${m.blue.r.total} Azul</b></div>`).join('');
  }
  async function poll(){
    try{
      const r = await fetch('/api/live',{cache:'no-store'});
      const dh = r.headers.get('date'); if(dh) off = new Date(dh).getTime() + 500 - Date.now();
      draw(await r.json());
    }catch(e){ $('#st').textContent='Sin conexión…'; }
    setTimeout(poll, 1500);
  }
  setInterval(paintClock, 200);
  poll();
})();
