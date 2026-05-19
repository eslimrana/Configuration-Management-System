// This is exactly like a Spring HandlerInterceptor
// It runs before the route handler and either lets the request
// through or rejects it with 401

const { auth } = require('../firebase')

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers['authorization']

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid authorization header' })
  }

  const token = authHeader.split('Bearer ')[1]

  try {
    const decodedToken = await auth.verifyIdToken(token)
    req.user = decodedToken

    next()
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

module.exports = authMiddleware