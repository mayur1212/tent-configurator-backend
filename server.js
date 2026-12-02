require('dotenv').config({ path: require('node:path').join(__dirname, '.env'), quiet: true })
const express = require('express')
const cors = require('cors')
const { fail } = require('./utils/validation')

const app = express()
const origins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173,https://capable-cranachan-673a1a.netlify.app').split(',').map(origin => origin.trim())
app.disable('x-powered-by')
app.use(cors({
  origin(origin, callback) {
    if (!origin || origins.includes(origin)) return callback(null, true)
    return callback(Object.assign(new Error('Origin is not allowed.'), { status: 403 }))
  },
}))
app.use(express.json({ limit: '26mb' }))
app.get(['/', '/api/health'], (_request, response) => response.json({ status: 'ok' }))
app.use('/api/products', require('./routes/product.routes'))
app.use('/api/pricing', require('./routes/pricing.routes'))
app.use('/api/configurations', require('./routes/configuration.routes'))
app.use('/api/cart', require('./routes/cart.routes'))
app.use((_request, _response) => fail(404, 'Endpoint not found.'))
app.use(require('./middleware/error.middleware'))

if (require.main === module) {
  const port = Number(process.env.PORT || 5000)
  const host = process.env.HOST || '127.0.0.1'
  app.listen(port, host, () => console.log(`Canopy API listening on http://${host}:${port}/api`))
}

module.exports = app
