# Guía de Despliegue: Frontend en Vercel + Backend & PostgreSQL en Render / Railway

Esta arquitectura mantiene el **Monolito Modular** intacto y hace que Vercel actúe como proxy de `/api/*` hacia el backend, garantizando que las cookies `HttpOnly` + `SameSite=Lax` + `Secure` del refresh token funcionen en el **mismo origen** bajo HTTPS.

---

## Paso 1: Subir el repositorio a GitHub

1. Crea un repositorio privado o público en GitHub (sin README ni `.gitignore`, ya existen localmente).
2. Conecta tu repositorio local y sube `main`:

```powershell
git remote add origin https://github.com/TU_USUARIO/crmVentas.git
git push -u origin main
```

---

## Paso 2: Desplegar Backend + PostgreSQL (Render o Railway)

### Opción A — Render (1 clic con `render.yaml`)
1. Entra a [render.com](https://render.com) → **New +** → **Blueprint**.
2. Selecciona tu repositorio `crmVentas` (detectará automáticamente `render.yaml`).
3. Render creará `crm-ventas-db` (PostgreSQL) y `crm-ventas-backend` (NestJS).
4. Completa las variables solicitadas:
   - `FRONTEND_URL`: `https://tu-proyecto.vercel.app` *(puedes actualizarla al terminar el Paso 3)*
   - `SMTP_HOST`: tu servidor SMTP real (ej. `smtp.resend.com` o `smtp-relay.brevo.com`)
5. Al terminar el deploy, copia la URL pública del backend (ej. `https://crm-ventas-backend.onrender.com`) y verifica:
   `GET https://crm-ventas-backend.onrender.com/api/v1/health` → `{"data":{"status":"ok","database":"up"}}`.
6. Abre la **Shell** del servicio en Render y siembra roles, permisos y tu administrador inicial:
   ```bash
   SEED_ADMIN_EMAIL=admin@tu-dominio.com SEED_ADMIN_PASSWORD="TuClaveFuerte2026!" npm run prisma:seed
   ```

### Opción B — Railway
1. Crea un nuevo proyecto en [railway.app](https://railway.app) y añade **PostgreSQL**.
2. Añade un servicio desde GitHub con **Root Directory:** `backend` (detectará `backend/railway.json`).
3. Configura las variables:
   - `NODE_ENV=production`
   - `PORT=3000`
   - `DATABASE_URL=${{Postgres.DATABASE_URL}}`
   - `FRONTEND_URL=https://tu-proyecto.vercel.app`
   - `JWT_ACCESS_SECRET` *(genera uno con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) *
   - `SMTP_HOST`, `SMTP_PORT=587`, `SMTP_FROM`
4. Genera el dominio público del backend en **Settings → Networking** y ejecuta el seed inicial.

---

## Paso 3: Configurar `frontend/vercel.json` y desplegar en Vercel

1. Edita `frontend/vercel.json` y reemplaza `YOUR_BACKEND_DOMAIN_HERE` por el dominio real de tu backend (sin `https://` duplicado ni barra final):
   ```json
   {
     "source": "/api/:path*",
     "destination": "https://crm-ventas-backend.onrender.com/api/:path*"
   }
   ```
2. Haz commit y push del cambio a `main`:
   ```powershell
   git add frontend/vercel.json
   git commit -m "chore(deploy): set production backend URL in vercel.json"
   git push
   ```
3. Entra a [vercel.com](https://vercel.com) → **Add New → Project** → importa tu repo `crmVentas`.
4. Configura:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variable:** `VITE_API_BASE_URL=/api/v1` *(opcional, ya es el valor por defecto)*
5. Haz clic en **Deploy**.
6. Copia tu URL final de Vercel (`https://tu-proyecto.vercel.app`) y asegúrate de que coincida exactamente con `FRONTEND_URL` en el backend (Render/Railway).

---

## Checklist de verificación post-deploy

- [ ] `https://tu-proyecto.vercel.app/api/v1/health` responde `200 OK` con `database: "up"`.
- [ ] Recargar rutas privadas como `/login` o `/admin/reports` no devuelve `404` (SPA fallback activo).
- [ ] Iniciar sesión con tu cuenta `ADMIN` crea la cookie `HttpOnly` + `Secure` y persiste al recargar (`F5`).
- [ ] El correo de recuperación de contraseña llega vía tu proveedor SMTP configurado.
