// Repunta las imágenes de los productos a las locales de backend/public/img,
// emparejando por SKU con el nombre de archivo (p. ej. sku "1guagenrev" -> /img/1guagenrev.png).
// No borra datos. Ejecutar: npm run relink  (o en Plesk: Ejecutar Script → relink)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { sequelize, Product } = require('./models');

const IMG_DIR = path.resolve(__dirname, '../public/img');

(async () => {
  try {
    await sequelize.authenticate();

    // Mapa: sku (minúsculas) -> /img/archivo
    const bySku = new Map();
    if (fs.existsSync(IMG_DIR)) {
      for (const file of fs.readdirSync(IMG_DIR)) {
        const base = file.replace(/\.[^.]+$/, '').toLowerCase();
        if (!bySku.has(base)) bySku.set(base, `/img/${file}`);
      }
    } else {
      console.error('✗ No existe la carpeta de imágenes:', IMG_DIR);
      process.exit(1);
    }
    console.log(`→ ${bySku.size} imágenes locales encontradas en /img.`);

    const products = await Product.findAll();
    let updated = 0;
    for (const prod of products) {
      const local = prod.sku ? bySku.get(String(prod.sku).toLowerCase()) : null;
      if (local) {
        const current = Array.isArray(prod.images) ? prod.images : [];
        if (current[0] !== local) {
          await prod.update({ images: [local] });
          updated++;
        }
      }
    }
    console.log(`✓ Imágenes repuntadas a local en ${updated} productos.`);
    await sequelize.close();
  } catch (e) {
    console.error('✗ Error en relink:', e.message);
    process.exit(1);
  }
})();
