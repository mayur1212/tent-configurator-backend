const { createHash } = require('node:crypto')
const { fail } = require('../utils/validation')
const { makeRecord } = require('./configuration.record')

function configurationId(draftId) {
  const hash = createHash('sha256').update('canopy-configuration:' + draftId).digest('hex')
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-8${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`
}

function createBlobStorage(getStore) {
  return {
    async save(selection, price, pdfReference) {
      const id = configurationId(selection.configuration.id)
      const store = getStore()
      for (let attempt = 0; attempt < 5; attempt++) {
        const entry = await store.getWithMetadata(id, { type: 'json' })
        const record = makeRecord(selection, price, pdfReference, id, entry?.data)
        const condition = entry ? { onlyIfMatch: entry.etag } : { onlyIfNew: true }
        const result = await store.setJSON(id, record, condition)
        if (result.modified) return record
      }
      fail(409, 'Configuration was updated concurrently. Please retry.')
    },
    find(id) {
      return getStore().get(id, { type: 'json' })
    },
  }
}

module.exports = { createBlobStorage }
