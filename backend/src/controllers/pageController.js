const { SitePage } = require('../models');

exports.bySlug = async (req, res, next) => {
  try {
    const page = await SitePage.findOne({ where: { slug: req.params.slug } });
    if (!page) return res.status(404).json({ error: 'Página no encontrada.' });
    res.json(page);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { title, body } = req.body;
    const [page, created] = await SitePage.findOrCreate({
      where: { slug: req.params.slug },
      defaults: { title: title || req.params.slug, body: body || '' },
    });
    if (!created) await page.update({ title: title || page.title, body: body || '' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
