# CodeStorm 39641 · FTC BIOBUZZ

| Ruta | Qué hace |
|---|---|
| `/panel` | Tu simulador: suma puntos (se guarda en Supabase en cada cambio) |
| `/resultados` | Marcador en vivo (se actualiza solo cada 1.5 s) |
| `/generador` | Crea la pantalla de ganador: ganador, puntos, fouls, equipos, próxima partida (editable) |
| `/ganador` | Muestra la última pantalla publicada (ideal como Browser Source en OBS) |

## 1. Supabase
1. Crea un proyecto en supabase.com.
2. SQL Editor → pega `supabase.sql` → Run.
3. Settings → API: copia **Project URL** y la clave **service_role** (secreta, solo va en Render).

## 2. Imágenes
Pon en `public/`: `cd.png` (logo CodeStorm) y `ftc.png` (logo para los demás equipos).

## 3. GitHub
```bash
git init && git add . && git commit -m "primer commit"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/ftc-biobuzz.git
git push -u origin main
```

## 4. Render
New → Blueprint (usa `render.yaml`) o New → Web Service con Build `npm install` y Start `npm start`.
Variables de entorno: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `ADMIN_PIN` (el PIN que te pedirá /panel y /generador para guardar).

## Local
```bash
cp .env.example .env   # rellena los valores
npm install && npm run dev
```
Nota: el plan gratis de Render se duerme tras 15 min sin visitas; abre la página unos minutos antes del evento.
