const { validate } = require('../utils/validation')
const { rules, calculatePrice } = require('../services/pricing.service')

exports.get = (_request, response) => response.json(rules)
exports.calculate = (request, response) => response.json(calculatePrice(validate(request.body)))
