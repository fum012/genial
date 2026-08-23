const { Setting } = require('../models');
const HOME_DEFAULTS = require('../data/homeDefaults');
const SITE_DEFAULTS = require('../data/siteDefaults');

const DEFAULTS = { home: HOME_DEFAULTS, site: SITE_DEFAULTS };
const PUBLIC = new Set(['home', 'site']); // 'email' nunca es público

// GET /api/settings/:name (público solo home/site)
exports.get = async (req, res, next) => {
  try {
    if (!PUBLIC.has(req.params.name)) return res.status(404).json({ error: 'No disponible.' });
    const row = await Setting.findByPk(req.params.name);
    const data = row && row.data && Object.keys(row.data).length ? row.data : DEFAULTS[req.params.name] || {};
    res.json(data);
  } catch (err) {
    next(err);
  }
};

// PUT /api/settings/:name (admin)
exports.update = async (req, res, next) => {
  try {
    await Setting.upsert({ name: req.params.name, data: req.body || {} });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
