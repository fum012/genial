const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/emailController');

router.get('/config', auth, c.getConfig);
router.put('/config', auth, c.updateConfig);
router.post('/test', auth, c.test);

module.exports = router;
