const jwt = require('jsonwebtoken');


const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1];

    console.log('Auth check:', {
      path: req.path,
      hasToken: !!token,
      authHeader: authHeader ? 'Present' : 'Missing'
    });

    if (!token) {
      return res.status(401).json({ 
        message: 'No token provided',
        details: 'Please login to access this resource'
      });
    }

    jwt.verify(token, 'myfirstproject', (err, user) => {
      if (err) {
        console.log('Token verification failed:', err.message);
        return res.status(403).json({ 
          message: 'Invalid token',
          details: err.message
        });
      }

      console.log('Auth successful:', {
        userId: user.id,
        userRole: user.role,
        userEmail: user.email
      });

      req.user = user;
      next();
    });
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(500).json({ 
      message: 'Authentication error',
      details: error.message
    });
  }
};

module.exports = { authenticateToken };