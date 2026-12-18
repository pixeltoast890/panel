(function(){
  const $ = s => document.querySelector(s);
  const esc = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const teams = (d,k) => { const r=d.roster||{}; return (k==='red'?[r.r1,r.r2]:k==='blue'?[r.b1,r.b2]:[r.solo]).filter(Boolean).join(' · '); };
  function card(d,k,name,lead){
    const c = d.res[k];
    const rows = [['Autónomo',c.auto],['TeleOp + final',c.tele]];
    if(c.adj) rows.push(['Ajuste',(c.adj>0?'+':'')+c.adj]);
    if(c.foulsFor) rows.push(['Faltas del rival','+'+c.foulsFor]);
    if(c.foulsAgainst) rows.push(['Faltas cometidas','−'+c.foulsAgainst]);
    const R = d.rules||{};
    return `<div class="c ${k}"><div class="h"><span>${name}${teams(d,k)?' · '+esc(teams(d,k)):''}</span>${lead?'<span class="lead">va ganando</span>':''}</div>
      <div class="big">${c.total}</div><table>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
      <div class="chips"><span class="chip ${c.bonus.swarm?'on':''}">SWARM</span><span class="chip ${c.bonus.pol1?'on':''}">POLLINATOR 1</span><span class="chip ${c.bonus.pol2?'on':''}">POLLINATOR 2</span><span class="chip">TIPs ${c.tips}</span></div></div>`;
  }
  function draw(j){
    const d = j.data;
    if(!d){ $('#st').textContent='Esperando datos del /panel…'; return; }
    $('#ev').textContent = d.event || 'Resultados en vivo';
    const age = Math.max(0, Math.round((Date.now()-new Date(j.updated_at))/1000));
    $('#st').textContent = 'Actualizado hace ' + (age<90 ? age+' s' : Math.round(age/60)+' min');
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
    try{ draw(await (await fetch('/api/live',{cache:'no-store'})).json()); }
    catch(e){ $('#st').textContent='Sin conexión…'; }
    setTimeout(poll, 1500);
  }
  poll();
})();
