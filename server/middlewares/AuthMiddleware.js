// server/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const BlacklistedToken = require('../models/BlacklistedToken');

const authMiddleware = async (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({ 
            message: 'Access denied. No token provided.' 
        });
    }
    
    try {
        // Check if token is blacklisted
        const blacklistedToken = await BlacklistedToken.findOne({ token });
        
        if (blacklistedToken) {
            return res.status(401).json({ 
                message: 'Token has been revoked. Please login again.' 
            });
        }
        
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                message: 'Token has expired. Please login again.' 
            });
        }
        return res.status(401).json({ 
            message: 'Invalid token.' 
        });
    }
};

module.exports = authMiddleware;

// 21-09-2024: Old code - before implementing token blacklisting
// const jwt = require('jsonwebtoken');

// const authMiddleware = (req, res, next) => {
//     const token = req.header('Authorization')?.replace('Bearer ', '');
    
//     if (!token) {
//         return res.status(401).json({ 
//             message: 'Access denied. No token provided.' 
//         });
//     }
    
//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         req.user = decoded;
//         next();
//     } catch (error) {
//         if (error.name === 'TokenExpiredError') {
//             return res.status(401).json({ 
//                 message: 'Token has expired. Please login again.' 
//             });
//         }
//         return res.status(401).json({ 
//             message: 'Invalid token.' 
//         });
//     }
// };

// module.exports = authMiddleware;