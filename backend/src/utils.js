// Utilidades compartidas.

function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[@]/g, 'a')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 200);
}

// Normaliza un producto Sequelize para enviarlo al cliente.
function mapProduct(p) {
  const o = p.toJSON ? p.toJSON() : p;
  return {
    ...o,
    price: o.price != null ? Number(o.price) : null,
    old_price: o.old_price != null ? Number(o.old_price) : null,
    is_featured: !!o.is_featured,
    is_active: !!o.is_active,
    images: Array.isArray(o.images) ? o.images : [],
    specs: o.specs && typeof o.specs === 'object' ? o.specs : {},
    category_name: o.category ? o.category.name : o.category_name,
    category_slug: o.category ? o.category.slug : o.category_slug,
  };
}

module.exports = { slugify, mapProduct };
