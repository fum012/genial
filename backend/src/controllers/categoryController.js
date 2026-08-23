const { Category, Product } = require('../models');
const { slugify } = require('../utils');

// Mapa id -> nº de productos activos directos.
async function directCounts() {
  const rows = await Product.findAll({
    attributes: ['category_id', [Product.sequelize.fn('COUNT', '*'), 'c']],
    where: { is_active: true },
    group: ['category_id'],
    raw: true,
  });
  const map = new Map();
  rows.forEach((r) => map.set(Number(r.category_id), Number(r.c)));
  return map;
}

// Conteo de subárbol (categoría + descendientes) por id.
function subtreeCounts(cats, direct) {
  const childrenOf = new Map();
  cats.forEach((c) => {
    const k = c.parent_id || 0;
    if (!childrenOf.has(k)) childrenOf.set(k, []);
    childrenOf.get(k).push(c.id);
  });
  const totals = new Map();
  const compute = (id) => {
    let sum = direct.get(id) || 0;
    (childrenOf.get(id) || []).forEach((ch) => (sum += compute(ch)));
    totals.set(id, sum);
    return sum;
  };
  cats.filter((c) => !c.parent_id).forEach((c) => compute(c.id));
  return totals;
}

function buildTree(rows) {
  const byId = new Map();
  rows.forEach((r) => byId.set(r.id, { ...r, children: [] }));
  const roots = [];
  byId.forEach((n) => {
    if (n.parent_id && byId.has(n.parent_id)) byId.get(n.parent_id).children.push(n);
    else roots.push(n);
  });
  return roots;
}

// GET /api/categories  → árbol con conteo de subárbol
exports.tree = async (req, res, next) => {
  try {
    const cats = await Category.findAll({
      where: { is_active: true },
      order: [['position', 'ASC'], ['name', 'ASC']],
      raw: true,
    });
    const totals = subtreeCounts(cats, await directCounts());
    cats.forEach((c) => (c.product_count = totals.get(c.id) || 0));
    res.json(buildTree(cats));
  } catch (err) {
    next(err);
  }
};

// GET /api/categories/flat
exports.flat = async (req, res, next) => {
  try {
    const cats = await Category.findAll({ order: [['position', 'ASC'], ['name', 'ASC']], raw: true });
    res.json(cats);
  } catch (err) {
    next(err);
  }
};

// GET /api/categories/:slug
exports.bySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({ where: { slug: req.params.slug }, raw: true });
    if (!category) return res.status(404).json({ error: 'Categoría no encontrada.' });

    const all = await Category.findAll({ where: { is_active: true }, raw: true });
    const totals = subtreeCounts(all, await directCounts());

    // Migas de pan (ancestros)
    const byId = new Map(all.map((c) => [c.id, c]));
    const breadcrumb = [];
    let cur = category;
    while (cur) {
      breadcrumb.unshift({ id: cur.id, name: cur.name, slug: cur.slug });
      cur = cur.parent_id ? byId.get(cur.parent_id) : null;
    }

    const children = all
      .filter((c) => c.parent_id === category.id)
      .sort((a, b) => a.position - b.position || a.name.localeCompare(b.name))
      .map((c) => ({ ...c, product_count: totals.get(c.id) || 0 }));

    res.json({ category, breadcrumb, children });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const b = req.body;
    if (!b.name) return res.status(400).json({ error: 'El nombre es obligatorio.' });
    const slug = slugify(b.slug || b.name);
    const c = await Category.create({
      name: b.name,
      slug,
      parent_id: b.parent_id || null,
      description: b.description || null,
      image_url: b.image_url || null,
      icon: b.icon || null,
      meta_title: b.meta_title || null,
      meta_description: b.meta_description || null,
      position: b.position || 0,
      is_active: b.is_active === false ? false : true,
    });
    res.status(201).json({ id: c.id, slug });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const c = await Category.findByPk(req.params.id);
    if (!c) return res.status(404).json({ error: 'Categoría no encontrada.' });
    const b = req.body;
    await c.update({
      name: b.name ?? c.name,
      slug: b.slug ? slugify(b.slug) : c.slug,
      parent_id: b.parent_id || null,
      description: b.description ?? null,
      image_url: b.image_url ?? null,
      icon: b.icon ?? null,
      meta_title: b.meta_title ?? null,
      meta_description: b.meta_description ?? null,
      position: b.position ?? c.position,
      is_active: b.is_active == null ? c.is_active : !!b.is_active,
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Category.destroy({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
