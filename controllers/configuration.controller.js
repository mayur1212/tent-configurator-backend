const { validate, fail, uuid } = require('../utils/validation')
const { calculatePrice } = require('../services/pricing.service')
const storage = require('../services/configuration.service')

exports.create = async (request, response) => {
  const selection = validate(request.body)
  const record = await storage.save(selection, calculatePrice(selection))
  response.status(201).json(record)
}

exports.get = async (request, response) => {
  if (!uuid.test(request.params.id)) fail(400, 'Invalid configuration ID.')
  const record = await storage.find(request.params.id)
  if (!record) fail(404, 'Configuration not found.')
  response.json(record)
}
