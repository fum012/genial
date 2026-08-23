require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { sequelize } = require('./models');
const { seedIfEmpty, relinkLocalImages } = require('./seed');
const uploadRouter = require('./routes/upload');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Imágenes/vídeos subidos
app.use('/uploads', express.static(uploadRouter.UPLOAD_DIR));

// SEO: sitemap.xml y robots.txt
app.use('/', require('./routes/sitemap'));

// Healthcheck
app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', db: 'disconnected', message: err.message });
  }
});

// API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/products', require('./routes/products'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/pages', require('./routes/pages'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/email', require('./routes/email'));
app.use('/api/upload', uploadRouter);

app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint no encontrado.' }));

// Frontend compilado (SPA)
const publicDir = path.join(__dirname, '../public');
if (fs.existsSync(path.join(publicDir, 'index.html'))) {
  app.use(express.static(publicDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(publicDir, 'index.html'));
  });
}

// Errores
app.use((err, req, res, next) => {
  console.error('API error:', err);
  res.status(500).json({ error: 'Error interno del servidor.' });
});

const PORT = process.env.PORT || 4100;

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: false });
    await seedIfEmpty();
    await relinkLocalImages(); // repunta imágenes externas a /img si existen localmente
    app.listen(PORT, () => console.log(`🚀 Genial Solutions en el puerto ${PORT}`));
  } catch (err) {
    console.error('❌ Error al iniciar:', err.message);
    process.exit(1);
  }
})();
