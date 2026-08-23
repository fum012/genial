const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/categoryController');

router.get('/', c.tree);
router.get('/flat', c.flat);
router.get('/:slug', c.bySlug);
router.post('/', auth, c.create);
router.put('/:id', auth, c.update);
router.delete('/:id', auth, c.remove);

module.exports = router;
