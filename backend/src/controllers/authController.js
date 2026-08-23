const jwt = require('jsonwebtoken');
const { AdminUser } = require('../models');

const sign = (u) =>
  jwt.sign({ id: u.id, email: u.email, name: u.name }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email y contraseña son obligatorios.' });
    const user = await AdminUser.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user || !(await user.validatePassword(password)))
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    res.json({ token: sign(user), user: { id: user.id, email: user.email, name: user.name } });
  } catch (err) {
    next(err);
  }
};

exports.me = (req, res) => res.json({ user: req.user });
