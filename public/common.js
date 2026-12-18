// Helper compartido: llamadas a la API con PIN de administrador
(function(){
  function pin(){
    let p = localStorage.getItem('pin');
    if(!p && !sessionStorage.getItem('nopin')){
      p = prompt('PIN de administrador (para guardar cambios)');
      if(p) localStorage.setItem('pin', p); else sessionStorage.setItem('nopin','1');
    }
    return p || '';
  }
  window.api = async function(url, body){
    const o = {headers:{'content-type':'application/json'}};
    if(body !== undefined){ o.method='POST'; o.headers['x-pin']=pin(); o.body=JSON.stringify(body); }
    const r = await fetch(url, o);
    if(r.status === 401){ localStorage.removeItem('pin'); sessionStorage.removeItem('nopin'); throw new Error('PIN incorrecto'); }
    if(!r.ok) throw new Error('Error '+r.status);
    return r.json();
  };
})();
