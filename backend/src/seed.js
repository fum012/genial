// Siembra inicial: catálogo real, configuración por defecto, páginas y admin.
// Se ejecuta automáticamente al arrancar si la base de datos está vacía.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { sequelize, Category, Product, AdminUser, Setting, SitePage } = require('./models');
const catalog = require('./data/catalog.json');
const HOME = require('./data/homeDefaults');
const SITE = require('./data/siteDefaults');
const PAGES = require('./data/pagesDefaults');
const { slugify } = require('./utils');

const NAME_OVERRIDES = {
  'Patinaje Artistico': 'Patinaje Artístico',
  'Packs Iniciacion': 'Packs Iniciación',
  'Pack 2P MAX': 'Pack 2 Piezas MAX',
  'BOLSAS PORTERO': 'Bolsas Porter@',
  'MOCHILAS JUGADOR': 'Mochilas Jugador/a',
  'Bolsas Jugador': 'Bolsas Jugador/a',
  'Guantes Porter': 'Guantes Porter@',
  'Sticks Jugador': 'Sticks',
  Mascaras: 'Máscaras',
};

const ICONS = {
  'Hockey Patines': 'shield', 'Patinaje Artístico': 'sparkles', Botas: 'boot', Sticks: 'stick',
  Cascos: 'helmet', Patines: 'skate', 'Ruedas y Cojinetes': 'wheel', Ruedas: 'wheel', Bolsas: 'bag',
  'Protecciones Jugador': 'shield', 'Protecciones Portero': 'shield',
  'Conjuntos Hockey Patines': 'shirt', Conjuntos: 'shirt', Accesorios: 'box',
};

const FEATURED = new Set([
  'Botas GENIAL Ultra', 'Botas GENIAL Top', 'Botas GENIAL Velvet', 'Botas GENIAL Max',
  'Genial', 'Clyton', 'Guantes', 'Cascos', 'Ruedas GENIAL Top', 'Ruedas GENIAL Supra',
  'Conjuntos Hockey Patines', 'Patines', 'Bolsas Jugador/a', 'Guardas Porter@', 'Máscaras',
  'KOMPLEX FELIX 57 mm',
]);

const displayName = (seg) => {
  const clean = String(seg).replace(/^"+|"+$/g, '').trim();
  return NAME_OVERRIDES[clean] || clean;
};

const brandOf = (name) =>
  /GENIAL/i.test(name) ? 'GENIAL'
  : /CLYTON/i.test(name) ? 'Clyton'
  : /KOMPLEX/i.test(name) ? 'KOMPLEX'
  : /BOIANI/i.test(name) ? 'BOIANI' : null;

async function seedCatalog() {
  const records = [...catalog].sort(
    (a, b) => a.path.split('/').length - b.path.split('/').length || a.path.localeCompare(b.path)
  );
  const idByPath = new Map();
  let pos = 0;
  for (const rec of records) {
    const rawSegs = rec.path.split('/');
    const parentPath = rawSegs.slice(0, -1).join('/');
    const parentId = parentPath ? idByPath.get(parentPath) || null : null;
    const name = displayName(rec.name);
    let slug = slugify(name);
    if (await Category.findOne({ where: { slug } }))
      slug = `${slug}-${slugify(rawSegs[rawSegs.length - 2] || 'cat')}`;
    const cat = await Category.create({ name, slug, parent_id: parentId, icon: ICONS[name] || null, position: pos++ });
    idByPath.set(rec.path, cat.id);
  }

  const seen = new Set();
  let n = 0;
  for (const rec of records) {
    const catId = idByPath.get(rec.path);
    const catName = displayName(rec.name);
    const featuredHere = FEATURED.has(catName);
    let first = true;
    for (const prod of rec.products || []) {
      if (seen.has(prod.code)) continue;
      seen.add(prod.code);
      await Product.create({
        category_id: catId,
        name: prod.name,
        slug: `${slugify(prod.name)}-${slugify(prod.code)}`,
        brand: brandOf(prod.name),
        sku: prod.code,
        short_desc: `${catName} · Genial Solutions`,
        description: `${prod.name}. Producto del catálogo de Genial Solutions (${catName}). Consulta precio y disponibilidad.`,
        images: [prod.image],
        specs: {},
        price: null,
        stock: 10,
        is_featured: featuredHere && first,
      });
      first = false;
      n++;
    }
  }
  console.log(`✓ Catálogo sembrado: ${pos} categorías, ${n} productos.`);
}

async function seedIfEmpty() {
  if ((await Category.count()) === 0) {
    console.log('→ Base de datos vacía: sembrando catálogo real...');
    await seedCatalog();
  }
  // Configuración por defecto (solo si no existe)
  for (const [name, data] of [['home', HOME], ['site', SITE]]) {
    if (!(await Setting.findByPk(name))) await Setting.create({ name, data });
  }
  // Páginas
  for (const p of PAGES) await SitePage.findOrCreate({ where: { slug: p.slug }, defaults: p });
  // Admin inicial
  if ((await AdminUser.count()) === 0) {
    await AdminUser.create({
      name: 'Administrador',
      email: (process.env.ADMIN_EMAIL || 'admin@genialsolutions.net').toLowerCase(),
      password: process.env.ADMIN_PASSWORD || 'genial2024',
    });
    console.log(`✓ Admin creado: ${process.env.ADMIN_EMAIL || 'admin@genialsolutions.net'}`);
  }
}

// Repunta automáticamente las imágenes externas (http) a las locales de /img,
// emparejando por SKU. Idempotente: solo actúa sobre imágenes externas/vacías.
async function relinkLocalImages() {
  const dir = path.resolve(__dirname, '../public/img');
  if (!fs.existsSync(dir)) return;
  const bySku = new Map();
  for (const f of fs.readdirSync(dir)) {
    const b = f.replace(/\.[^.]+$/, '').toLowerCase();
    if (!bySku.has(b)) bySku.set(b, `/img/${f}`);
  }
  if (!bySku.size) return;
  const products = await Product.findAll();
  let n = 0;
  for (const p of products) {
    const cur = Array.isArray(p.images) ? p.images : [];
    const externalOrEmpty = !cur[0] || /^https?:/i.test(cur[0]);
    const local = p.sku ? bySku.get(String(p.sku).toLowerCase()) : null;
    if (local && externalOrEmpty && cur[0] !== local) {
      await p.update({ images: [local] });
      n++;
    }
  }
  if (n) console.log(`✓ Imágenes locales repuntadas en ${n} productos.`);
}

module.exports = { seedIfEmpty, seedCatalog, relinkLocalImages };

// Ejecución directa: node src/seed.js
if (require.main === module) {
  (async () => {
    await sequelize.authenticate();
    await sequelize.sync();
    await seedIfEmpty();
    console.log('✓ Seed completado.');
    await sequelize.close();
  })().catch((e) => {
    console.error('✗ Error en el seed:', e.message);
    process.exit(1);
  });
}
