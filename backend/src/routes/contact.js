const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/contactController');

router.post('/', c.create);
router.get('/', auth, c.list);
router.put('/:id/read', auth, c.markRead);
router.delete('/:id', auth, c.remove);

module.exports = router;
