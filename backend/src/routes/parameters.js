const express = require('express')
const router = express.Router()
const { db } = require('../firebase')

const parametersCollection = () => db.collection('parameters')

router.get('/', async (req, res) => {
  try {
    const snapshot = await parametersCollection().orderBy('createdAt', 'desc').get()

    const parameters = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    res.json(parameters)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post('/', async (req, res) => {
  try {
    const { key, value, description } = req.body

    if (!key || value === undefined || !description) {
      return res.status(400).json({ error: 'key, value and description are required' })
    }

    const existing = await parametersCollection().where('key', '==', key).get()
    if (!existing.empty) {
      return res.status(409).json({ error: 'A parameter with this key already exists' })
    }

    const now = new Date().toISOString()

    const docRef = await parametersCollection().add({
      key,
      value,
      description,
      createdAt: now,
      updatedAt: now,
      version: 1, 
      countryOverrides: {}
    })

    res.status(201).json({ id: docRef.id, message: 'Parameter created' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params 
    const { value, description, countryOverrides, version } = req.body

    if (version === undefined) {
      return res.status(400).json({ error: 'version is required for updates' })
    }

    const docRef = parametersCollection().doc(id)

    await db.runTransaction(async (transaction) => {
      const doc = await transaction.get(docRef)

      if (!doc.exists) {
        throw new Error('NOT_FOUND')
      }

      const currentData = doc.data()

       if (currentData.version !== version) {
        throw new Error('CONFLICT')
      }

      transaction.update(docRef, {
        ...(value !== undefined && { value }),
        ...(description !== undefined && { description }),
        ...(countryOverrides !== undefined && { countryOverrides }),
        updatedAt: new Date().toISOString(),
        version: version + 1 
      })
    })

    res.json({ message: 'Parameter updated' })
  } catch (error) {
    if (error.message === 'NOT_FOUND') {
      return res.status(404).json({ error: 'Parameter not found' })
    }
    if (error.message === 'CONFLICT') {
      return res.status(409).json({ error: 'Parameter was modified by someone else. Please refresh and try again.' })
    }
    res.status(500).json({ error: error.message })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const docRef = parametersCollection().doc(id)

    const doc = await docRef.get()
    if (!doc.exists) {
      return res.status(404).json({ error: 'Parameter not found' })
    }

    await docRef.delete()
    res.json({ message: 'Parameter deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router