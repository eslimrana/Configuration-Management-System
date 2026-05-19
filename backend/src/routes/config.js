const express = require('express')
const router = express.Router()
const { db } = require('../firebase')

router.get('/', async (req, res) => {
  try {
    const country = req.query.country

    const snapshot = await db.collection('parameters').get()

    const config = {}

    snapshot.docs.forEach(doc => {
      const data = doc.data()

      if (country && data.countryOverrides && data.countryOverrides[country] !== undefined) {
        config[data.key] = data.countryOverrides[country]
      } else {
        config[data.key] = data.value
      }
    })

    res.json(config)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router