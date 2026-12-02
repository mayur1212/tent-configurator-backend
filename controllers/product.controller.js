const products = require('../data/products.json')
const { fail } = require('../utils/validation')

exports.list = (_request, response) => response.json(products)
exports.get = (request, response) => {
  const product = products.find(item => item.id === request.params.id)
  if (!product) fail(404, 'Product not found.')
  response.json(product)
}
