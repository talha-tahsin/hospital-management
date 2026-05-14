// server/models/BaseModel.js
const { pool } = require('../config/db');

class BaseModel {
    static tableName = '';
    static fields = {};
    static indexes = [];

    // Create table from model definition
    static async migrate() {
        try {
            // Build CREATE TABLE SQL
            const fieldDefinitions = [];
            for (const [fieldName, fieldConfig] of Object.entries(this.fields)) {
                let definition = `${fieldName} ${fieldConfig.type}`;
                
                if (fieldConfig.primaryKey) {
                    definition += ' PRIMARY KEY';
                }
                if (fieldConfig.notNull) {
                    definition += ' NOT NULL';
                }
                if (fieldConfig.unique) {
                    definition += ' UNIQUE';
                }
                if (fieldConfig.defaultValue !== undefined) {
                    definition += ` DEFAULT ${fieldConfig.defaultValue}`;
                }
                if (fieldConfig.check) {
                    definition += ` CHECK (${fieldConfig.check})`;
                }
                
                fieldDefinitions.push(definition);
            }
            
            // Add foreign key constraints
            for (const [fieldName, fieldConfig] of Object.entries(this.fields)) {
                if (fieldConfig.foreignKey) {
                    const { table, column } = fieldConfig.foreignKey;
                    fieldDefinitions.push(
                        `FOREIGN KEY (${fieldName}) REFERENCES ${table}(${column})`
                    );
                }
            }
            
            const createTableSQL = `
                CREATE TABLE IF NOT EXISTS ${this.tableName} (
                    ${fieldDefinitions.join(',\n                    ')}
                )
            `;
            
            await pool.query(createTableSQL);
            console.log(`✅ Table '${this.tableName}' migrated successfully`);
            
            // Create indexes
            for (const index of this.indexes) {
                const indexName = `idx_${this.tableName}_${index.field}`;
                const createIndexSQL = `
                    CREATE INDEX IF NOT EXISTS ${indexName} 
                    ON ${this.tableName}(${index.field})
                `;
                await pool.query(createIndexSQL);
                console.log(`   Index '${indexName}' created`);
            }
            
        } catch (error) {
            console.error(`❌ Error migrating table '${this.tableName}':`, error);
            throw error;
        }
    }

    // Find all records with optional where clause
    static async findAll(where = {}) {
        try {
            let sql = `SELECT * FROM ${this.tableName}`;
            const values = [];
            
            if (Object.keys(where).length > 0) {
                const conditions = [];
                let index = 1;
                for (const [key, value] of Object.entries(where)) {
                    conditions.push(`${this.toSnakeCase(key)} = $${index}`);
                    values.push(value);
                    index++;
                }
                sql += ` WHERE ${conditions.join(' AND ')}`;
            }
            
            sql += ` ORDER BY id DESC`;
            
            const result = await pool.query(sql, values);
            return result.rows.map(row => this.formatResult(row));
        } catch (error) {
            console.error(`Error in findAll for ${this.tableName}:`, error);
            throw error;
        }
    }

    // Find one record by conditions
    static async findOne(where) {
        try {
            let sql = `SELECT * FROM "${this.tableName}"`;
            const values = [];
            
            if (where && Object.keys(where).length > 0) {
                const conditions = [];
                let index = 1;
                for (const [key, value] of Object.entries(where)) {
                    // Convert camelCase to snake_case for column names
                    const columnName = this.toSnakeCase(key);
                    conditions.push(`"${columnName}" = $${index}`);
                    values.push(value);
                    index++;
                }
                sql += ` WHERE ${conditions.join(' AND ')}`;
            }
            
            sql += ` LIMIT 1`;
            
            console.log('SQL Query:', sql); // Debug log
            console.log('Values:', values); // Debug log
            
            const result = await pool.query(sql, values);
            return result.rows.length > 0 ? this.formatResult(result.rows[0]) : null;
        } catch (error) {
            console.error(`Error in findOne for ${this.tableName}:`, error);
            throw error;
        }
    }

    // Find by ID
    static async findById(id) {
        try {
            const sql = `SELECT * FROM ${this.tableName} WHERE id = $1`;
            const result = await pool.query(sql, [id]);
            return result.rows.length > 0 ? this.formatResult(result.rows[0]) : null;
        } catch (error) {
            console.error(`Error in findById for ${this.tableName}:`, error);
            throw error;
        }
    }

    // Create new record
    static async create(data) {
        try {
            const fields = [];
            const values = [];
            const placeholders = [];
            let index = 1;
            
            for (const [key, value] of Object.entries(data)) {
                const snakeKey = this.toSnakeCase(key);
                fields.push(snakeKey);
                values.push(value);
                placeholders.push(`$${index}`);
                index++;
            }
            
            const sql = `
                INSERT INTO ${this.tableName} (${fields.join(', ')})
                VALUES (${placeholders.join(', ')})
                RETURNING *
            `;
            
            const result = await pool.query(sql, values);
            return this.formatResult(result.rows[0]);
        } catch (error) {
            console.error(`Error in create for ${this.tableName}:`, error);
            throw error;
        }
    }

    // Update record by ID
    static async update(id, data) {
        try {
            const updates = [];
            const values = [];
            let index = 1;
            
            for (const [key, value] of Object.entries(data)) {
                updates.push(`${this.toSnakeCase(key)} = $${index}`);
                values.push(value);
                index++;
            }
            
            values.push(id);
            
            const sql = `
                UPDATE ${this.tableName}
                SET ${updates.join(', ')}
                WHERE id = $${index}
                RETURNING *
            `;
            
            const result = await pool.query(sql, values);
            return result.rows.length > 0 ? this.formatResult(result.rows[0]) : null;
        } catch (error) {
            console.error(`Error in update for ${this.tableName}:`, error);
            throw error;
        }
    }

    // Delete record by ID
    static async delete(id) {
        try {
            const sql = `DELETE FROM ${this.tableName} WHERE id = $1 RETURNING id`;
            const result = await pool.query(sql, [id]);
            return result.rows.length > 0;
        } catch (error) {
            console.error(`Error in delete for ${this.tableName}:`, error);
            throw error;
        }
    }

    // Format result (convert snake_case to camelCase)
    static formatResult(row) {
        if (!row) return null;
        
        const formatted = {};
        for (const [key, value] of Object.entries(row)) {
            const camelKey = this.toCamelCase(key);
            formatted[camelKey] = value;
        }
        return formatted;
    }

    // Convert camelCase to snake_case
    static toSnakeCase(str) {
        return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    }

    // Convert snake_case to camelCase
    static toCamelCase(str) {
        return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    }

    // Execute raw query
    static async query(sql, params = []) {
        try {
            const result = await pool.query(sql, params);
            return result.rows;
        } catch (error) {
            console.error(`Error in query for ${this.tableName}:`, error);
            throw error;
        }
    }
}

module.exports = BaseModel;