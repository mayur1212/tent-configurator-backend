const router = require('express').Router()
const controller = require('../controllers/pricing.controller')

router.get('/', controller.get)
router.post('/calculate', controller.calculate)

module.exports = router
