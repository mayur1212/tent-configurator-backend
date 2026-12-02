module.exports = (error, _request, response, _next) => {
  if (error.type === 'entity.too.large') return response.status(413).json({ error: 'Configuration exceeds the request size limit.' })
  if (error.type === 'entity.parse.failed') return response.status(400).json({ error: 'Invalid JSON.' })
  if ([400, 403, 404, 409].includes(error.status)) return response.status(error.status).json({ error: error.message })
  console.error(error)
  return response.status(500).json({ error: 'An internal error occurred.' })
}
