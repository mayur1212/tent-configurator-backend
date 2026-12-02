const { readFile, writeFile, rename, unlink } = require('node:fs/promises')
const { randomUUID } = require('node:crypto')
const { resolve } = require('node:path')
const { fail } = require('../utils/validation')

const file = process.env.CONFIG_STORAGE_PATH
  ? resolve(process.env.CONFIG_STORAGE_PATH)
  : resolve(__dirname, '../data/configurations.json')
let pending = Promise.resolve()

async function read() {
  try {
    const records = JSON.parse(await readFile(file, 'utf8'))
    if (!Array.isArray(records)) throw new Error('Invalid configuration store')
    return records
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

function save(selection, price, pdfReference) {
  const operation = pending.then(async () => {
    const records = await read()
    const { configuration } = selection
    const existing = records.find(item => item.draftId === configuration.id)
    if (existing && JSON.stringify(existing.configuration) !== JSON.stringify(configuration)) {
      fail(409, 'This draft ID already belongs to a different configuration.')
    }
    const id = existing?.id ?? randomUUID()
    if (pdfReference !== undefined && (!existing || pdfReference !== `tent-${id}.pdf`)) {
      fail(400, 'The PDF filename must match the saved configuration ID.')
    }
    const now = new Date().toISOString()
    const record = {
      id, draftId: configuration.id, configuration,
      variantId: selection.variant.id, sideWallId: selection.sideWalls.id, halfWallId: selection.halfWalls.id,
      price, createdAt: existing?.createdAt ?? now, updatedAt: now,
    }
    if (existing) records[records.indexOf(existing)] = record
    else records.push(record)
    const temporary = `${file}.${randomUUID()}.tmp`
    try {
      await writeFile(temporary, JSON.stringify(records), { flag: 'wx', mode: 0o600 })
      await rename(temporary, file)
    } finally {
      await unlink(temporary).catch(() => {})
    }
    return record
  })
  pending = operation.catch(() => {})
  return operation
}

async function find(id) {
  return (await read()).find(record => record.id === id)
}

module.exports = { save, find }
