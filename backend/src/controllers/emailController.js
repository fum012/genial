const { Setting } = require('../models');
const { getEmailConfig, sendMail } = require('../services/mailer');

function pick(b = {}) {
  const { senderEmail, senderAlias, recipientEmail, tenant, clientId, secretId } = b;
  return { senderEmail, senderAlias, recipientEmail, tenant, clientId, secretId };
}

exports.getConfig = async (req, res, next) => {
  try {
    res.json(await getEmailConfig());
  } catch (err) {
    next(err);
  }
};

exports.updateConfig = async (req, res, next) => {
  try {
    await Setting.upsert({ name: 'email', data: pick(req.body) });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

exports.test = async (req, res) => {
  try {
    const stored = await getEmailConfig();
    const config = { ...stored, ...pick(req.body) };
    await sendMail(config, {
      subject: 'Email de prueba — Genial Solutions',
      html: '<p>Este es un <b>email de prueba</b> desde el panel de Genial Solutions. ¡La configuración funciona! ✅</p>',
      to: config.recipientEmail,
    });
    res.json({ ok: true, message: `Email de prueba enviado a ${config.recipientEmail}.` });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
