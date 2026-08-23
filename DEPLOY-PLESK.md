# Despliegue en Plesk (Node 16)

Arquitectura tipo GM Nutrición: **`backend/`** (Express + Sequelize, CommonJS) y
**`frontend/`** (React + Vite). El backend sirve la API **y** el frontend ya compilado
(`backend/public`) en un **único proceso** (Passenger).

> ✅ **Ventaja clave:** las tablas se crean **automáticamente** con Sequelize (`sync`) al
> arrancar, dentro de la base de datos que ya tengas en Plesk. **No hace falta** crear
> tablas a mano ni permisos de "CREATE DATABASE". En el primer arranque también se
> **siembra el catálogo** (52 categorías, 109 productos) y el usuario admin.

> ⚠️ El *build* de Vite necesita **Node 18+**, pero el servidor solo lo **ejecuta**
> (Node 16 vale). **Compila en tu equipo** y sube `backend/public`.

---

## 1. En tu equipo (Node 18+)
```bash
cd "/Users/felipe/Documents/GENIAL"
npm install
npm run build        # genera backend/public  (¡imprescindible!)
```
Sube TODO el proyecto **incluyendo `backend/public`**, pero **sin**: `node_modules/`,
`backend/uploads/*` y `backend/.env`.

Estructura en el servidor:
```
/genial.q2bstudio.com/
├── backend/     ← RAÍZ DE LA APLICACIÓN en Plesk
│   ├── src/index.js   ← Archivo de inicio
│   ├── .env           ← credenciales
│   └── public/        ← frontend compilado (RAÍZ DEL DOCUMENTO)
└── frontend/    (código fuente; no se ejecuta en el servidor)
```

## 2. Base de datos (Plesk → Bases de datos)
Crea una MariaDB/MySQL y un usuario. Anota **nombre, usuario y contraseña**.
(No necesitas crear ninguna tabla: se crean solas.)

## 3. Node.js en Plesk
> Importante con **Node 16**: la app debe ser la carpeta **`backend`**, así Plesk solo
> instala las dependencias del servidor (Vite/React del frontend exigen Node 18+ y NO se
> instalan en el servidor; el frontend ya va compilado en `backend/public`).

| Campo | Valor |
|---|---|
| Versión | 16.x |
| Modo | production |
| **Raíz de la aplicación** | `/genial.q2bstudio.com/backend` |
| **Raíz del documento** | `/genial.q2bstudio.com/backend/public` |
| **Archivo de inicio** | `src/index.js` |

Pulsa **NPM install** (instala solo las dependencias del backend, compatibles con Node 16).

## 4. Credenciales → crea el archivo `backend/.env`
**Administrador de archivos** → carpeta `backend` → crea **`.env`** con:
```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=tu_usuario_db
DB_PASSWORD=tu_password_db
DB_NAME=admin_genial
SITE_URL=http://genial.q2bstudio.com
CLIENT_ORIGIN=http://genial.q2bstudio.com
JWT_SECRET=clave-larga-y-secreta
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@genialsolutions.net
ADMIN_PASSWORD=tu-contraseña-admin
```
(La contraseña va tal cual, sin comillas. No definas `PORT`: lo gestiona Passenger.)

## 5. Reiniciar la app
Pulsa **Reiniciar app**. En el primer arranque verás en el log:
`✓ Catálogo sembrado: 52 categorías, 109 productos` y `✓ Admin creado`.

Listo:
- Web: `http://genial.q2bstudio.com`
- Admin: `http://genial.q2bstudio.com/admin`

---

## Notas
- **Subidas** de imágenes/vídeo → `backend/uploads/` (dale permisos de escritura; no la borres al actualizar).
- **Email** (Microsoft Graph): se configura en *Admin → Configuración → Email*. En Node 16 usa `node-fetch` (incluido).
- **Actualizar**: en tu equipo `npm run build`, sube el nuevo `backend/public` (y cambios de `backend/`), `npm install` si cambiaron dependencias, y **Reiniciar app**. Los datos existentes se conservan (el seed solo actúa si la BD está vacía).
- **SSL**: activa Let's Encrypt y cambia `SITE_URL`/`CLIENT_ORIGIN` a `https://…`.
- Re-sembrar desde cero (opcional, BORRA datos): en *Ejecutar Script* → `seed` tras vaciar las tablas.
