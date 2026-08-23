const router = require('express').Router();
const { Category, Product } = require('../models');

const SITE_URL = (process.env.SITE_URL || process.env.CLIENT_ORIGIN || 'http://localhost:5175').replace(/\/$/, '');

const esc = (s) =>
  String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const cats = await Category.findAll({ where: { is_active: true }, attributes: ['slug'], raw: true });
    const prods = await Product.findAll({ where: { is_active: true }, attributes: ['slug', 'updated_at'], raw: true });

    const urls = [
      { loc: `${SITE_URL}/`, priority: '1.0' },
      { loc: `${SITE_URL}/contacto`, priority: '0.5' },
      ...['informacion-general', 'condiciones-generales', 'derecho-de-retirada', 'politica-de-privacidad'].map((s) => ({
        loc: `${SITE_URL}/pagina/${s}`,
        priority: '0.3',
      })),
      ...cats.map((c) => ({ loc: `${SITE_URL}/categoria/${encodeURIComponent(c.slug)}`, priority: '0.7' })),
      ...prods.map((p) => ({
        loc: `${SITE_URL}/producto/${encodeURIComponent(p.slug)}`,
        priority: '0.6',
        lastmod: p.updated_at ? new Date(p.updated_at).toISOString().slice(0, 10) : undefined,
      })),
    ];

    const body =
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls
        .map(
          (u) =>
            `  <url><loc>${esc(u.loc)}</loc>` +
            (u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : '') +
            `<priority>${u.priority}</priority></url>`
        )
        .join('\n') +
      `\n</urlset>\n`;
    res.set('Content-Type', 'application/xml; charset=utf-8').send(body);
  } catch (err) {
    next(err);
  }
});

router.get('/robots.txt', (req, res) => {
  res
    .set('Content-Type', 'text/plain; charset=utf-8')
    .send(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
});

module.exports = router;
