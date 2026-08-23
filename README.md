# GENIAL Solutions — Tienda catálogo

Tienda web de **Genial Solutions · Distribuciones Deportivas**: material de **hockey
sobre patines** y **patinaje artístico** (marca propia GENIAL: botas, ruedas, sticks,
protecciones, bolsas…). Catálogo navegable, fichas de producto con galería/zoom/vídeo y
panel de administración. Pedido por contacto/WhatsApp (sin pago online).

🌐 **En producción:** https://genial.q2bstudio.com · **Panel:** `/admin`

---

## ✨ Características

- **Catálogo** por categorías (árbol real: Hockey Patines + Patinaje Artístico) con
  buscador, subcategorías y paginación.
- **Ficha de producto**: galería de imágenes con miniaturas, **zoom (lightbox)**,
  **vídeo** (YouTube/Vimeo/MP4), beneficios, tarjetas de pedido y productos relacionados.
- **Panel de administración**:
  - Productos (CRUD, **subida de imágenes**, SEO, destacados).
  - Categorías (árbol, SEO).
  - Mensajes de contacto.
  - **Configuración → Web** (logo, contacto, redes, footer, contenido de la home).
  - **Configuración → Email** (envío por Microsoft Graph al recibir contactos).
- **SEO**: meta tags dinámicos, Open Graph, `canonical`, **JSON-LD (Schema.org)**,
  `sitemap.xml` y `robots.txt`.
- **Diseño** blanco y negro (marca *GENIAL Authentic Hockey*), **responsive** en tienda y admin.
- **Siembra automática** del catálogo (52 categorías, 109 productos) en el primer arranque.

## 🧱 Stack

| Capa | Tecnología |
|---|---|
| **Frontend** | React 18 · Vite · Tailwind CSS · React Router |
| **Backend** | Node.js · Express · **Sequelize** (MVC) |
| **Base de datos** | MySQL / MariaDB (`mysql2`) |
| **Email** | Microsoft Graph API |

El backend sirve también el frontend compilado (`backend/public`), por lo que en
producción funciona como **un único proceso** (ideal para Plesk/Passenger).

## 📁 Estructura

```
GENIAL/
├── app.js                    # arranque (Plesk/Passenger)
├── backend/
│   ├── .env                  # configuración (no versionado)
│   ├── public/               # frontend compilado + /img (fotos) + /uploads
│   └── src/
│       ├── config/database.js    # Sequelize
│       ├── models/               # Category, Product, AdminUser, ContactMessage, Setting, SitePage
│       ├── controllers/          # lógica de negocio
│       ├── routes/               # endpoints de la API
│       ├── middleware/           # auth JWT
│       ├── services/mailer.js    # Microsoft Graph
│       ├── data/                 # catálogo + valores por defecto
│       ├── seed.js               # siembra automática
│       └── index.js              # servidor
└── frontend/
    └── src/
        ├── pages/                # Home, Categoría, Producto, Buscar, Contacto…
        │   └── admin/            # panel de administración
        ├── components/           # Header (mega-menú), Footer, ProductCard…
        └── context/              # categorías, auth, configuración del sitio
```

## 🚀 Puesta en marcha (local)

**Requisitos:** Node 18+ (para compilar), MySQL o MariaDB.

```bash
git clone https://github.com/fum012/genial.git
cd genial
npm install

# 1) Crea backend/.env (ver .env.production.example)
#    con DB_HOST/PORT/USER/PASSWORD/NAME, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD

# 2) Arranca en desarrollo (backend + frontend con recarga)
npm run dev
```

- Tienda (dev): http://localhost:5175
- Admin (dev): http://localhost:5175/admin
- API: http://localhost:4100/api/health

Las **tablas se crean solas** (Sequelize `sync`) y el **catálogo se siembra**
automáticamente en el primer arranque si la base de datos está vacía.

### Variables de entorno (`backend/.env`)

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=usuario
DB_PASSWORD=contraseña
DB_NAME=genial
SITE_URL=http://localhost:5175
CLIENT_ORIGIN=http://localhost:5175
JWT_SECRET=clave-larga-y-secreta
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@genialsolutions.net
ADMIN_PASSWORD=tu-contraseña
```

## 📜 Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Backend (4100) + frontend (5175) con recarga |
| `npm run build` | Compila el frontend en `backend/public` |
| `npm start` | Arranca en producción (`node app.js`) |
| `npm run seed --workspace backend` | Siembra el catálogo manualmente |

## 🔐 Administración

Por defecto (según `backend/.env`): `admin@genialsolutions.net`. La contraseña es la que
definas en `ADMIN_PASSWORD` (el usuario admin se crea en el primer arranque).

## ☁️ Despliegue

Guía paso a paso para **Plesk (Node 16)** en [`DEPLOY-PLESK.md`](DEPLOY-PLESK.md).
Resumen: compila en local (`npm run build`), sube el proyecto, `NPM install`, crea
`backend/.env`, y **Reiniciar app** (las tablas y el catálogo se crean solos).

## 📝 Notas

- Los **precios** no son públicos (distribuidor B2B) → se muestran como "Consultar" y se
  fijan desde el admin.
- Las imágenes del catálogo se sirven en `/img`; las subidas desde el admin en `/uploads`.
- Proyecto privado de Genial Solutions. Todos los derechos reservados.
