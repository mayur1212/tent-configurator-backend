const { validate } = require('../utils/validation')
const { calculatePrice } = require('../services/pricing.service')
const storage = require('../services/configuration.service')
const shopify = require('../services/shopify.service')

exports.create = async (request, response) => {
  const selection = validate(request.body?.configuration)
  const pdfReference = request.body?.pdfReference
  const record = await storage.save(selection, calculatePrice(selection), pdfReference)
  response.status(201).json(await shopify.add(selection, record, pdfReference))
}
