require('dotenv').config()

const express = require('express')
const cors = require('cors')

const authMiddleware = require('./middleware/authMiddleware')
const apiTokenMiddleware = require('./middleware/apiTokenMiddleware')
const parametersRouter = require('./routes/parameters')
const configRouter = require('./routes/config')

require('./firebase')

const app = express()

app.use(cors())

app.use(express.json())

app.use('/parameters', authMiddleware, parametersRouter)

app.use('/config', apiTokenMiddleware, configRouter)

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`)
})