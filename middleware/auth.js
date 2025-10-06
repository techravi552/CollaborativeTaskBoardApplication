const jwt = require('jsonwebtoken');
const User = require('../models/User');


const auth = async (req, res, next) => {
const authHeader = req.headers.authorization;
if (!authHeader || !authHeader.startsWith('Bearer ')) {
return res.status(401).json({ message: 'Authorization token missing' });
}
const token = authHeader.split(' ')[1];
try {
const payload = jwt.verify(token, process.env.JWT_SECRET);
// attach user id & role
req.user = { id: payload.id, role: payload.role };
next();
} catch (err) {
return res.status(401).json({ message: 'Invalid token' });
}
};


const requireRole = (role) => (req, res, next) => {
if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
if (req.user.role !== role) return res.status(403).json({ message: 'Forbidden' });
next();
};


module.exports = { auth, requireRole };