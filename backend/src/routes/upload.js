const path = require('path');
const fs = require('fs');
const multer = require('multer');
const router = require('express').Router();
const auth = require('../middleware/auth');

// Dentro de la raíz del documento (backend/public) para que el servidor web
// (nginx/Plesk) sirva las imágenes subidas directamente en /uploads/...
const UPLOAD_DIR = path.resolve(__dirname, '../../public/uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED = [
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
  'video/mp4', 'video/webm', 'video/quicktime',
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const base =
      path
        .basename(file.originalname, ext)
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || 'img';
    cb(null, `${base}-${Date.now().toString(36)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 60 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    ALLOWED.includes(file.mimetype)
      ? cb(null, true)
      : cb(new Error('Formato no permitido. Usa imágenes o vídeo (MP4, WEBM).')),
});

router.post('/', auth, (req, res) => {
  upload.array('files', 8)(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    res.status(201).json({ urls: (req.files || []).map((f) => `/uploads/${f.filename}`) });
  });
});

module.exports = router;
module.exports.UPLOAD_DIR = UPLOAD_DIR;
