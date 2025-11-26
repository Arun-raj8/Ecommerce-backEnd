const jwt = require('jsonwebtoken');

const checkToken = (req, res, next) => {
  try {
    const bearerToken = req.headers.authorization;
    if (!bearerToken) {
      return res.status(403).json({ message: 'Authentication is invalid' });
    }
    const token = bearerToken.split(' ')[1];

    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    req.check = decoded.id;

    next();
  } catch (e) {
    res.status(403).json({ message: 'Authentication  invalid' });
  }
};

module.exports = checkToken;
