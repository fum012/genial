# Genial Solutions — Tienda Catálogo

Versión moderna y actualizada de la web de **Genial Solutions - Distribuciones Deportivas**
(hockey sobre patines y patinaje artístico), en un único proyecto:

- **Frontend:** React 18 + Vite + Tailwind CSS + React Router
- **Backend:** Node.js + Express (API REST)
- **Base de datos:** MariaDB (driver `mysql2`)

Catálogo navegable por categorías (árbol real de la tienda original), fichas de producto,
buscador, formulario de contacto y **panel de administración** para gestionar productos,
categorías y mensajes. Pedido por contacto/WhatsApp (sin pago online).

---

## 1. Requisitos

- Node.js 18+ (probado con Node 24)
- MariaDB 10.4+ (o MySQL 8)

## 2. Instalar MariaDB (macOS)

Este equipo no tenía MariaDB. Pasos para instalarla con Homebrew:

```bash
# Instalar Homebrew (si no lo tienes). Pedirá tu contraseña de administrador.
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Añadir brew al PATH (Apple Silicon)
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv)"

# Instalar y arrancar MariaDB
brew install mariadb
brew services start mariadb
```

Por defecto el usuario es `root` sin contraseña en local. Si pusiste contraseña,
edita `server/.env` con tus credenciales.

## 3. Instalar dependencias

```bash
cd "/Users/felipe/Documents/GENIAL"
npm install
```

## 4. Crear y poblar la base de datos

```bash
npm run db:setup     # crea la BD + tablas y carga el catálogo real
```

Esto crea la base de datos `genial_solutions`, todas las tablas y carga:
las categorías reales, productos de ejemplo realistas, las páginas de información
y el usuario administrador.

## 5. Arrancar en desarrollo

```bash
npm run dev          # arranca API (puerto 4100) y frontend (puerto 5175) a la vez
```

> Puertos 4100 / 5175 para no chocar con otros proyectos que ya usan 4000 y 5173.

- Tienda: <http://localhost:5175>
- Panel admin: <http://localhost:5175/admin>
  - Email: `admin@genialsolutions.net`
  - Contraseña: `genial2024`
- API: <http://localhost:4100/api/health>

---

## Estructura

```
GENIAL/
├── package.json          # workspaces + scripts (dev, db:setup…)
├── server/               # API Express + MariaDB
│   ├── .env              # configuración (BD, JWT, admin)
│   └── src/
│       ├── index.js      # servidor Express
│       ├── config.js     # carga de configuración
│       ├── db/           # pool, esquema SQL, init y seed
│       │   ├── schema.sql
│       │   ├── catalog.js  # catálogo real (categorías + productos)
│       │   ├── init.js     # crea BD + tablas
│       │   └── seed.js     # carga datos
│       ├── routes/       # categorías, productos, auth, contacto, páginas
│       └── middleware/   # auth JWT
└── client/               # frontend React + Vite + Tailwind
    └── src/
        ├── pages/        # Home, Categoría, Producto, Búsqueda, Contacto…
        │   └── admin/    # panel de administración
        ├── components/   # Header (mega-menú), Footer, ProductCard…
        └── context/      # categorías y autenticación
```

## Comandos útiles

| Comando | Descripción |
|---|---|
| `npm run dev` | Arranca backend + frontend |
| `npm run db:init` | Crea base de datos y tablas |
| `npm run db:migrate` | Añade columnas nuevas (p. ej. SEO) sin borrar datos |
| `npm run db:seed` | Carga el catálogo |
| `npm run db:setup` | init + seed |
| `npm run build` | Compila el frontend para producción |

## Notas

- El catálogo es **real**: categorías, nombres de producto e **imágenes** extraídos de
  genialsolutions.net (`server/src/db/catalog_real.json`, cargado por `seed_real.js`).
  109 productos con foto real del CDN de la marca. Los **precios no son públicos** en la web
  original (distribuidor B2B), por lo que aparecen como "Consultar" y se fijan desde el admin.
- `npm run db:seed:demo` carga en su lugar un catálogo de ejemplo con precios inventados y
  placeholders (la versión anterior), por si prefieres trabajar con precios de prueba.
- Las imágenes adicionales se añaden **subiendo archivo** (se guardan en `server/uploads/` y se
  sirven en `/uploads`) o **por URL** desde el admin; si un producto no tiene imagen se muestra un
  placeholder de marca. La primera imagen es la principal (arrastrable con "Principal").
- **SEO**: productos (slug único, meta título/descripción/keywords + vista previa Google) y
  categorías (meta título/descripción). Se aplican en las páginas públicas (`<title>`,
  `meta description`, `keywords`, Open Graph, `canonical`). La home también tiene SEO propio.
- **`/sitemap.xml`** (generado dinámicamente con todas las categorías y productos) y
  **`/robots.txt`** servidos por el backend. En producción define `SITE_URL` con tu dominio.
- **Datos estructurados JSON-LD (Schema.org)** para rich snippets en Google: `Product` +
  `BreadcrumbList` en producto, `BreadcrumbList` en categoría, y `Organization` + `WebSite`
  (con buscador) en la home.
- Para producción: configura `server/.env` con credenciales seguras y un `JWT_SECRET` largo,
  ejecuta `npm run build` y sirve el `client/dist` tras un proxy a la API.

## Base de datos: nota sobre el entorno

La app usa el driver `mysql2`, **compatible con MariaDB y MySQL**. En este equipo se verificó
contra un servidor MySQL 8.4 ya en marcha en el puerto 3306 (la base de datos `genial_solutions`
es independiente y no afecta a otros proyectos). Si quieres un MariaDB dedicado, sigue el paso 2
(Homebrew) y `server/.env` ya apunta a `127.0.0.1:3306`.
