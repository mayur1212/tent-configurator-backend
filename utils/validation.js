const products = require('../data/products.json')

function fail(status, message) {
  throw Object.assign(new Error(message), { status })
}

const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const color = /^#[a-f0-9]{6}$/i
const fonts = ['Arial', 'Georgia', 'Courier New', 'Verdana']
const inRange = (value, min, max) => Number.isFinite(value) && value >= min && value <= max

function placement(value, label) {
  if (!object(value) || !inRange(value.x, 0, 100) || !inRange(value.y, 0, 100) ||
      !inRange(value.size, 3, 80) || !inRange(value.rotation ?? 0, 0, 360)) {
    fail(400, `Invalid ${label} placement.`)
  }
  return { x: value.x, y: value.y, size: value.size, rotation: value.rotation ?? 0 }
}

function design(value, key) {
  if (!object(value) || typeof value.color !== 'string' || !color.test(value.color) ||
      typeof value.ink !== 'string' || !color.test(value.ink) ||
      typeof value.text !== 'string' || value.text.length > 160 ||
      !fonts.includes(value.font ?? 'Arial') || !['left', 'center', 'right'].includes(value.align ?? 'center') ||
      typeof value.image !== 'string' || value.image.length > 2000000 ||
      (value.image && !/^data:image\/(webp|png|jpeg);base64,[a-z0-9+/]+={0,2}$/i.test(value.image))) {
    fail(400, `Invalid customization for ${key}.`)
  }
  return {
    color: value.color.toLowerCase(), ink: value.ink.toLowerCase(), text: value.text,
    font: value.font ?? 'Arial', align: value.align ?? 'center', image: value.image,
    label: placement(value.label, 'text'), logo: placement(value.logo, 'artwork'),
  }
}

function validate(input) {
  if (!object(input) || input.version !== 1 || typeof input.id !== 'string' || !uuid.test(input.id)) fail(400, 'A version 1 configuration with a draft UUID is required.')
  const product = products.find(item => item.id === input.product)
  if (!product) fail(404, 'Product not found.')
  if (input.variant !== product.sizeId || typeof input.frame !== 'boolean' ||
      (input.light !== undefined && typeof input.light !== 'boolean') || (input.light && !input.frame)) fail(400, 'Invalid product variant.')
  if (!['none', 'back', 'three'].includes(input.walls) || (input.double !== undefined && typeof input.double !== 'boolean')) fail(400, 'Invalid side wall option.')
  const sideWallId = input.walls === 'none' ? 'none' : `${input.walls}-${input.double ? 'double' : 'single'}`
  const half = input.half ?? 'none'
  const sideWalls = product.sideWalls.find(item => item.id === sideWallId)
  const halfWalls = product.halfWalls.find(item => item.id === half)
  if (!sideWalls || !halfWalls) fail(400, 'Invalid wall option.')
  const quantity = input.quantity ?? 1
  const notes = input.notes ?? ''
  if (!Number.isInteger(quantity) || !inRange(quantity, 1, 99)) fail(400, 'Choose a quantity from 1 to 99.')
  if (typeof notes !== 'string' || notes.length > 800) fail(400, 'Design notes must contain at most 800 characters.')
  if (!object(input.designs)) fail(400, 'Section designs are required.')
  const entries = Object.entries(input.designs).sort(([a], [b]) => a.localeCompare(b))
  if (entries.length > 13 || entries.some(([key]) => !/^(?:(?:roof|valance)-[0-3]|wall-[1-3]|half-[13])$/.test(key))) fail(400, 'Invalid design section.')
  const designs = Object.fromEntries(entries.map(([key, value]) => [key, design(value, key)]))
  const variant = product.variants.find(item => item.id === (input.light ? 'light' : input.frame ? 'frame' : 'none'))
  return {
    product, variant, sideWalls, halfWalls,
    configuration: {
      version: 1, id: input.id, product: product.id, variant: product.sizeId,
      frame: input.frame, light: Boolean(input.light), walls: input.walls,
      double: Boolean(input.double && input.walls !== 'none'), half, quantity, notes, designs,
    },
  }
}

function printedSections({ configuration, sideWalls, halfWalls }) {
  return Object.entries(configuration.designs).filter(([key]) => {
    const [panel, side] = key.split('-')
    return panel === 'wall' ? sideWalls.sides.includes(Number(side)) :
      panel === 'half' ? halfWalls.sides.includes(Number(side)) : true
  })
}

module.exports = { validate, fail, uuid, printedSections }
