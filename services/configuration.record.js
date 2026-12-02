const { fail } = require('../utils/validation')

function makeRecord(selection, price, pdfReference, id, existing) {
  const { configuration } = selection
  if (existing && JSON.stringify(existing.configuration) !== JSON.stringify(configuration)) {
    fail(409, 'This draft ID already belongs to a different configuration.')
  }
  if (pdfReference !== undefined && (!existing || pdfReference !== `tent-${id}.pdf`)) {
    fail(400, 'The PDF filename must match the saved configuration ID.')
  }
  const now = new Date().toISOString()
  return {
    id, draftId: configuration.id, configuration,
    variantId: selection.variant.id, sideWallId: selection.sideWalls.id, halfWallId: selection.halfWalls.id,
    price, createdAt: existing?.createdAt ?? now, updatedAt: now,
  }
}

module.exports = { makeRecord }
