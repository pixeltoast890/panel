(function(){
  const $ = s => document.querySelector(s);
  const KEY = 'biobuzz-win-draft';
  const esc = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const tm = () => ({num:'', lr:'', now:'', mv:'same'});
  const side = () => ({lp:0, hive:0, flower:0, garden:0, foul:0, rpT:'auto', robot:false, p1:false, p2:false, teams:[tm(), tm()]});
  const fresh = () => ({qual:'1', of:'22', event:'Silicon Forest League Meet 2', next:'', high:false, winner:'auto', cs:'red', red:side(), blue:side()});
  let V = false;
  let D = fresh();
  try{ const o = JSON.parse(localStorage.getItem(KEY)); if(o && o.red && o.blue) D = o; }catch(e){}

  const get = p => p.split('.').reduce((o,k) => o[k], D);
  const set = (p,v) => { const ks = p.split('.'), l = ks.pop(); ks.reduce((o,k) => o[k], D)[l] = v; };
  const f = (p,l,t,x) => { t = t||'number'; return `<label>${l}<input data-p="${p}" type="${t}" value="${esc(get(p))}" ${x||''}></label>`; };
  const ck = (p,l) => `<label class="ck"><input type="checkbox" data-p="${p}" ${get(p)?'checked':''}> ${l}</label>`;
  const sel = (p,l,o) => `<label>${l}<select data-p="${p}">${o.map(x => `<option value="${x[0]}" ${String(get(p))===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></label>`;
  const MV = [['up','↑ sube'],['same','- igual'],['down','↓ baja']];

  function fixCs(){
    ['red','blue'].forEach(k => { const t = D[k].teams[0]; if(k===D.cs) t.num = '39641'; else if(t.num==='39641') t.num = ''; });
  }
  function sideForm(k, name){
    const cs = D.cs === k;
    return `<fieldset class="${k}"><legend>${name}${cs?' · CodeStorm 39641':''}</legend>
      <div class="g5">${f(k+'.lp','Leave&Park')}${f(k+'.hive','Hive')}${f(k+'.flower','Flower')}${f(k+'.garden','Garden')}${f(k+'.foul','Foul')}</div>
      ${[0,1].map(i => `<div class="g4">${f(`${k}.teams.${i}.num`,'Equipo #','text',cs&&i===0?'disabled':'')}${f(`${k}.teams.${i}.lr`,'LR (ranking previo)','text')}${f(`${k}.teams.${i}.now`,'Ranking ahora','text')}${sel(`${k}.teams.${i}.mv`,'Cambio',MV)}</div>`).join('')}
      <div class="g4">${sel(k+'.rpT','Trofeos RP',[['auto','Auto'],['0','0'],['1','1'],['2','2'],['3','3']])}${ck(k+'.robot','🤖 SWARM')}${ck(k+'.p1','① POLL. 1')}${ck(k+'.p2','② POLL. 2')}</div></fieldset>`;
  }
  function build(){
    $('#form').innerHTML = `<fieldset><legend>Partida</legend>
      <div class="g2">${f('qual','Qualification #','text')}${f('of','de (total)','text')}</div>
      ${f('event','Evento / liga (barra inferior)','text')}
      <div class="g2" style="margin-top:8px">${f('next','Próxima partida aprox. (editable)','text','placeholder="20:46 ó ~12 min"')}
      ${sel('winner','Ganador',[['auto','Auto (mayor puntaje)'],['red','Rojo'],['blue','Azul'],['tie','Empate']])}</div>
      <div class="g2">${sel('cs','CodeStorm está en',[['red','Alianza roja'],['blue','Alianza azul']])}${ck('high','★ Event High Score')}</div></fieldset>`
      + sideForm('red','Alianza roja') + sideForm('blue','Alianza azul');
  }
  function paint(){
    fixCs();
    $('#pv').style.maxWidth = V ? '380px' : '';
    V ? renderWinV($('#pv'), D, {top:150}) : renderWin($('#pv'), D);
    const t = window.renderWin && require_tot();
    $('#sum').textContent = `Rojo ${t[0]} – ${t[1]} Azul`;
    try{ localStorage.setItem(KEY, JSON.stringify(D)); }catch(e){}
  }
  const require_tot = () => ['red','blue'].map(k => ['lp','hive','flower','garden','foul'].reduce((a,x) => a + (+D[k][x]||0), 0));
  function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(toast.id); toast.id=setTimeout(()=>t.classList.remove('on'),2200); }

  $('#form').addEventListener('input', e => {
    const t = e.target, p = t.dataset.p; if(!p) return;
    set(p, t.type==='checkbox' ? t.checked : t.type==='number' ? (t.value===''?0:+t.value) : t.value);
    if(p==='cs'){ fixCs(); build(); }
    paint();
  });
  $('#vt').onclick = () => { V = !V; $('#vt').textContent = V ? '🖥 Vista normal' : '📱 Vista TikTok'; paint(); };
  $('#pub').onclick = async () => {
    try{ fixCs(); await api('/api/win', D); toast('Publicado ✓ ya se ve en /ganador'); }
    catch(e){ toast(e.message); }
  };
  $('#reset').onclick = () => { if(confirm('¿Reiniciar todo?')){ D = fresh(); build(); paint(); } };
  $('#load').onclick = async () => {
    try{
      const j = await api('/api/live'), d = j.data;
      if(!d || d.mode==='solo' || !d.cur.blue){ toast('El /panel no tiene una partida de 2 alianzas'); return; }
      const r = d.rules;
      ['red','blue'].forEach(k => {
        const c = d.cur[k], s = d.res[k];
        Object.assign(D[k], {
          lp: s.leavePark,
          hive: (c.autoTips+c.teleTips)*r.hiveTip + c.cellBalls*r.cellBall + (c.adj||0),
          flower: c.flowerBalls*r.flowerBall + c.flowersOwned*r.flowerOwnerBonus,
          garden: c.gardenBalls*r.gardenBall,
          foul: s.foulsFor, robot: !!s.bonus.swarm, p1: !!s.bonus.pol1, p2: !!s.bonus.pol2
        });
      });
      const ro = d.roster||{}, ok = v => v && !/^9990\d$/.test(v);
      [['red',ro.r1,ro.r2],['blue',ro.b1,ro.b2]].forEach(x => [x[1],x[2]].forEach((v,i) => { if(ok(v)) D[x[0]].teams[i].num = v; }));
      D.winner = 'auto'; fixCs(); build(); paint(); toast('Puntos cargados del /panel');
    }catch(e){ toast(e.message); }
  };
  fixCs(); build(); paint();
})();
