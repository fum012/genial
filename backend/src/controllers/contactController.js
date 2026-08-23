const { ContactMessage } = require('../models');
const { notifyContact } = require('../services/mailer');

exports.create = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message)
      return res.status(400).json({ error: 'Nombre, email y mensaje son obligatorios.' });
    await ContactMessage.create({ name, email, phone: phone || null, subject: subject || null, message });
    notifyContact({ name, email, phone, subject, message }); // best-effort
    res.status(201).json({ ok: true, message: 'Mensaje enviado correctamente.' });
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const rows = await ContactMessage.findAll({ order: [['created_at', 'DESC']] });
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.markRead = async (req, res, next) => {
  try {
    await ContactMessage.update({ is_read: true }, { where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await ContactMessage.destroy({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};
