const router = require('express').Router()
const controller = require('../controllers/cart.controller')

router.post('/', controller.create)

module.exports = router
