const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/pageController');

router.get('/:slug', c.bySlug);
router.put('/:slug', auth, c.update);

module.exports = router;
