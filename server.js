const express = require('express');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const ws = require('ws'); // WebSocket para Node 20 (en Node 22+ ya viene nativo)

const { SUPABASE_URL, SUPABASE_SERVICE_KEY, ADMIN_PIN = '', PORT = 3000 } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Faltan SUPABASE_URL y/o SUPABASE_SERVICE_KEY');
  process.exit(1);
}
const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false }, realtime: { transport: ws } });
const app = express();
const pub = path.join(__dirname, 'public');

app.use(express.json({ limit: '1mb' }));
app.use('/api', (q, r, n) => { r.set('Cache-Control', 'no-store'); n(); });

// Escribir requiere el PIN (header x-pin). Leer es público.
const auth = (q, r, n) => (!ADMIN_PIN || q.get('x-pin') === ADMIN_PIN) ? n() : r.status(401).json({ error: 'pin' });
const wrap = f => (q, r) => f(q, r).catch(e => { console.error(e); r.status(500).json({ error: e.message }); });

// Marcador en vivo (lo escribe /panel, lo lee /resultados)
app.get('/api/live', wrap(async (q, r) => {
  const { data, error } = await sb.from('live_state').select('data,updated_at').eq('id', 'live').maybeSingle();
  if (error) throw error;
  r.json(data || { data: null });
}));
app.post('/api/live', auth, wrap(async (q, r) => {
  const { error } = await sb.from('live_state').upsert({ id: 'live', data: q.body, updated_at: new Date().toISOString() });
  if (error) throw error;
  r.json({ ok: true });
}));

// Pantalla de ganador (la publica /generador, la muestra /ganador). Cada publicación queda en historial.
app.get('/api/win', wrap(async (q, r) => {
  const { data, error } = await sb.from('win_screens').select('id,data,created_at').order('id', { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  r.json(data || { data: null });
}));
app.post('/api/win', auth, wrap(async (q, r) => {
  const { data, error } = await sb.from('win_screens').insert({ data: q.body }).select('id').single();
  if (error) throw error;
  r.json({ ok: true, id: data.id });
}));

app.get('/healthz', (q, r) => r.send('ok'));
['panel', 'resultados', 'generador', 'ganador'].forEach(p =>
  app.get('/' + p, (q, r) => r.sendFile(path.join(pub, p + '.html'))));
app.use(express.static(pub));
app.listen(PORT, () => console.log('Listo en http://localhost:' + PORT));
