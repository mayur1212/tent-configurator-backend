const { randomUUID } = require('node:crypto')
const { printedSections } = require('../utils/validation')

async function add(selection, record, pdfReference) {
  const { product, variant, sideWalls, halfWalls } = selection
  const { configuration, price } = record
  const customized = printedSections(selection).map(([key]) => key).join(', ')
  return {
    success: true, mock: true, id: randomUUID(), configurationId: record.id,
    product: { id: product.id, name: product.name, variantId: variant.id },
    quantity: price.quantity, finalPrice: price.total, currency: price.currency, price,
    items: [{
      id: variant.merchandiseId,
      quantity: price.quantity,
      properties: {
        'Configuration reference': record.id,
        'Quoted total': new Intl.NumberFormat('en-IN', { style: 'currency', currency: price.currency }).format(price.total / 100),
        'Side walls': sideWalls.id,
        'Half walls': halfWalls.id,
        'Customized sections': customized,
        'Design notes': configuration.notes,
        ...(pdfReference ? { 'Production PDF filename': pdfReference } : {}),
      },
    }],
    message: 'Added to the mock Shopify cart.',
  }
}

module.exports = { add }
