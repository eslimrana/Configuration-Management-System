const apiTokenMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization']

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing API token' })
  }

  const token = authHeader.split('Bearer ')[1]

  if (token !== process.env.MOBILE_API_TOKEN) {
    return res.status(403).json({ error: 'Invalid API token' })
  }

  next()
}

module.exports = apiTokenMiddleware