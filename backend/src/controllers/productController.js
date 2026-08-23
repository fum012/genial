const { Op } = require('sequelize');
const { Product, Category, sequelize } = require('../models');
const { slugify, mapProduct } = require('../utils');

const catInclude = { model: Category, as: 'category', attributes: ['name', 'slug'] };

async function descendants(categoryId) {
  const cats = await Category.findAll({ attributes: ['id', 'parent_id'], raw: true });
  const childrenOf = new Map();
  cats.forEach((c) => {
    const k = c.parent_id || 0;
    if (!childrenOf.has(k)) childrenOf.set(k, []);
    childrenOf.get(k).push(c.id);
  });
  const ids = [];
  const stack = [Number(categoryId)];
  while (stack.length) {
    const id = stack.pop();
    ids.push(id);
    (childrenOf.get(id) || []).forEach((c) => stack.push(c));
  }
  return ids;
}

async function uniqueSlug(base, excludeId) {
  let slug = slugify(base) || 'producto';
  let candidate = slug;
  let i = 2;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const where = { slug: candidate };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    const found = await Product.findOne({ where });
    if (!found) return candidate;
    candidate = `${slug}-${i++}`;
  }
}

function payload(b) {
  return {
    category_id: b.category_id,
    name: b.name,
    brand: b.brand || null,
    sku: b.sku || null,
    short_desc: b.short_desc || null,
    description: b.description || null,
    specs: b.specs || {},
    images: Array.isArray(b.images) ? b.images : [],
    meta_title: b.meta_title || null,
    meta_description: b.meta_description || null,
    meta_keywords: b.meta_keywords || null,
    video_url: b.video_url || null,
    price: b.price === '' || b.price == null ? null : Number(b.price),
    old_price: b.old_price === '' || b.old_price == null ? null : Number(b.old_price),
    stock: Number(b.stock) || 0,
    is_featured: !!b.is_featured,
    is_active: b.is_active === false ? false : true,
  };
}

// GET /api/products
exports.list = async (req, res, next) => {
  try {
    const { category, search, featured, sort } = req.query;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 24));

    const where = { is_active: true };
    if (category) {
      const cat = await Category.findOne({ where: { slug: category } });
      where.category_id = cat ? { [Op.in]: await descendants(cat.id) } : -1;
    }
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { brand: { [Op.like]: `%${search}%` } },
        { short_desc: { [Op.like]: `%${search}%` } },
      ];
    }
    if (featured === '1' || featured === 'true') where.is_featured = true;

    let order = [['is_featured', 'DESC'], ['created_at', 'DESC']];
    if (sort === 'price_asc') order = [[sequelize.literal('price IS NULL'), 'ASC'], ['price', 'ASC']];
    else if (sort === 'price_desc') order = [['price', 'DESC']];
    else if (sort === 'name') order = [['name', 'ASC']];

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [catInclude],
      order,
      limit,
      offset: (page - 1) * limit,
      distinct: true,
    });

    res.json({
      items: rows.map(mapProduct),
      total: count,
      page,
      limit,
      pages: Math.ceil(count / limit),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:slug
exports.bySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ where: { slug: req.params.slug }, include: [catInclude] });
    if (!product) return res.status(404).json({ error: 'Producto no encontrado.' });
    const related = await Product.findAll({
      where: { category_id: product.category_id, is_active: true, id: { [Op.ne]: product.id } },
      include: [catInclude],
      order: sequelize.random(),
      limit: 4,
    });
    res.json({ product: mapProduct(product), related: related.map(mapProduct) });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const p = payload(req.body);
    if (!p.name || !p.category_id) return res.status(400).json({ error: 'Nombre y categoría son obligatorios.' });
    p.slug = await uniqueSlug(req.body.slug || p.name);
    const created = await Product.create(p);
    res.status(201).json({ id: created.id, slug: created.slug });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Producto no encontrado.' });
    const p = payload(req.body);
    p.slug = await uniqueSlug(req.body.slug || p.name, product.id);
    await product.update(p);
    res.json({ ok: true, slug: p.slug });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Product.destroy({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
