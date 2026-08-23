const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/settingsController');

router.get('/:name', c.get);
router.put('/:name', auth, c.update);

module.exports = router;
