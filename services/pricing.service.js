const rules = require('../data/pricing.json')
const { printedSections } = require('../utils/validation')

function calculatePrice(selection) {
  const { configuration, variant, sideWalls, halfWalls } = selection
  const { quantity } = configuration
  const basePrice = rules.base[variant.id]
  const sideWallCharges = sideWalls.count
    ? rules.sideWalls[sideWalls.count] + sideWalls.count * rules.printPerWall[sideWalls.print] : 0
  const halfWallCharges = halfWalls.count
    ? rules.halfWalls[halfWalls.count] + halfWalls.count * rules.printPerHalfWall[halfWalls.print] : 0
  const lines = [{ label: variant.label, cents: basePrice }]
  if (sideWallCharges) lines.push({ label: 'Side walls and printing', cents: sideWallCharges })
  if (halfWallCharges) lines.push({ label: 'Half walls and printing', cents: halfWallCharges })
  const print = []
  const sides = ['Front', 'Right', 'Back', 'Left']
  const panels = { roof: 'canopy', valance: 'valance', wall: 'side wall', half: 'half wall' }
  for (const [key, design] of printedSections(selection)) {
    const [panel, side] = key.split('-')
    const name = `${sides[side]} ${panels[panel]}`
    if (design.text.trim()) print.push({ label: `${name} text`, cents: rules.customization.text })
    if (design.image) print.push({ label: `${name} artwork`, cents: rules.customization.image })
    if (design.color !== '#efaf32') print.push({ label: `${name} fabric color`, cents: rules.customization.customColor })
  }
  const customizationCharges = print.reduce((sum, line) => sum + line.cents, 0)
  const additionalCosts = sideWallCharges + halfWallCharges
  const unitPrice = basePrice + additionalCosts + customizationCharges
  return {
    mock: true, currency: rules.currency, basePrice, sideWallCharges, halfWallCharges,
    additionalCosts, customizationCharges, unitPrice, quantity, total: quantity * unitPrice,
    lines: [...lines, ...print],
  }
}

module.exports = { rules, calculatePrice }
