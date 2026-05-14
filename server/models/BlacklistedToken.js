// server/models/BlacklistedToken.js
const BaseModel = require('./BaseModel');

class BlacklistedToken extends BaseModel {
    static tableName = 'blacklisted_tokens';
    
    static fields = {
        id: { type: 'SERIAL', primaryKey: true },
        token: { type: 'TEXT', notNull: true, unique: true },
        expiresAt: { type: 'TIMESTAMP', notNull: true },
        createdAt: { type: 'TIMESTAMP', notNull: true, defaultValue: 'CURRENT_TIMESTAMP' }
    };
    
    static indexes = [
        { field: 'token' },
        { field: 'expiresAt' }
    ];
}

module.exports = BlacklistedToken;