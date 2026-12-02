const serverless = require('serverless-http')
const { connectLambda, getStore } = require('@netlify/blobs')
const app = require('../../server')
const configuration = require('../../services/configuration.service')
const { createBlobStorage } = require('../../services/configuration.blobs')

configuration.setStorage(createBlobStorage(() => getStore({
  name: 'canopy-configurations',
  consistency: 'strong',
})))

const invoke = serverless(app)
const prefix = '/.netlify/functions/api'

exports.handler = (event, context) => {
  if (event.blobs) connectLambda(event)
  const original = event.path || '/'
  const path = original === prefix || original.startsWith(prefix + '/')
    ? '/api' + original.slice(prefix.length)
    : original
  return invoke({ ...event, path }, context)
}
