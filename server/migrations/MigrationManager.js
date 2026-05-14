const { pool } = require('../config/db');
const { Patient, Doctor, Appointment, Prescription } = require('../models/models');

class MigrationManager {
    constructor() {
        // Define models in correct order (based on dependencies/foreign keys)
        this.models = [
            Patient,    // No foreign keys
            Doctor,     // No foreign keys  
            Appointment, // Depends on Patient and Doctor
            Prescription // Depends on Appointment, Patient, Doctor
        ];
        this.migrationsTable = 'migrations';
    }
    
    async initialize() {
        // Check if migrations table exists
        const tableExists = await this.tableExists(this.migrationsTable);
        
        if (!tableExists) {
            // Create new migrations table with all columns
            const query = `
                CREATE TABLE ${this.migrationsTable} (
                    id SERIAL PRIMARY KEY,
                    model_name VARCHAR(100) NOT NULL UNIQUE,
                    table_name VARCHAR(100) NOT NULL,
                    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    migration_hash VARCHAR(255)
                )
            `;
            await pool.query(query);
            console.log('✅ Migrations table created');
        } else {
            // Get current columns in migrations table
            const columns = await this.getTableColumns(this.migrationsTable);
            const columnNames = columns.map(c => c.column_name);
            
            // Add missing columns
            if (!columnNames.includes('table_name')) {
                console.log('📝 Adding table_name column...');
                await pool.query(`ALTER TABLE ${this.migrationsTable} ADD COLUMN table_name VARCHAR(100)`);
                // Update existing records with table name based on model_name
                await pool.query(`
                    UPDATE ${this.migrationsTable} 
                    SET table_name = LOWER(model_name) || 's'
                    WHERE table_name IS NULL
                `);
                console.log('✅ table_name column added');
            }
            
            if (!columnNames.includes('migration_hash')) {
                console.log('📝 Adding migration_hash column...');
                await pool.query(`ALTER TABLE ${this.migrationsTable} ADD COLUMN migration_hash VARCHAR(255)`);
                console.log('✅ migration_hash column added');
            }
            
            if (!columnNames.includes('executed_at')) {
                console.log('📝 Adding executed_at column...');
                await pool.query(`ALTER TABLE ${this.migrationsTable} ADD COLUMN executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);
                console.log('✅ executed_at column added');
            }
            
            console.log('✅ Migrations table verified');
        }
    }
    
    async getTableColumns(tableName) {
        const result = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = $1
            ORDER BY ordinal_position
        `, [tableName]);
        return result.rows;
    }
    
    async tableExists(tableName) {
        const result = await pool.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_name = $1
            )
        `, [tableName]);
        return result.rows[0].exists;
    }
    
    async columnExists(tableName, columnName) {
        const result = await pool.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.columns 
                WHERE table_name = $1 AND column_name = $2
            )
        `, [tableName, columnName]);
        return result.rows[0].exists;
    }
    
    async getExecutedModels() {
        // Ensure table_name column exists before selecting
        const hasTableNameColumn = await this.columnExists(this.migrationsTable, 'table_name');
        const hasHashColumn = await this.columnExists(this.migrationsTable, 'migration_hash');
        
        if (hasTableNameColumn && hasHashColumn) {
            const result = await pool.query(`SELECT model_name, table_name, migration_hash FROM ${this.migrationsTable}`);
            return result.rows;
        } else if (hasTableNameColumn) {
            const result = await pool.query(`SELECT model_name, table_name, NULL as migration_hash FROM ${this.migrationsTable}`);
            return result.rows;
        } else {
            const result = await pool.query(`SELECT model_name, NULL as table_name, NULL as migration_hash FROM ${this.migrationsTable}`);
            return result.rows;
        }
    }
    
    // Generate a hash of model schema to detect changes
    static generateModelHash(Model) {
        const schemaString = JSON.stringify({
            tableName: Model.tableName,
            fields: Model.fields,
            indexes: Model.indexes
        });
        const crypto = require('crypto');
        return crypto.createHash('md5').update(schemaString).digest('hex');
    }
    
    async migrate() {
        await this.initialize();
        console.log('\n🚀 Starting migrations...\n');
        
        const executedModels = await this.getExecutedModels();
        const executedMap = new Map(executedModels.map(m => [m.model_name, m]));
        
        for (const Model of this.models) {
            const modelName = Model.name;
            const currentHash = MigrationManager.generateModelHash(Model);
            
            if (!executedMap.has(modelName)) {
                // New model - create table
                console.log(`📦 Creating table for: ${modelName} (${Model.tableName})`);
                try {
                    await Model.createTable();
                    
                    await pool.query(
                        `INSERT INTO ${this.migrationsTable} (model_name, table_name, migration_hash) VALUES ($1, $2, $3)
                         ON CONFLICT (model_name) DO UPDATE SET table_name = $2, migration_hash = $3`,
                        [modelName, Model.tableName, currentHash]
                    );
                    
                    console.log(`✅ ${modelName} migrated successfully\n`);
                } catch (error) {
                    console.error(`❌ Failed to migrate ${modelName}:`, error.message);
                    throw error;
                }
            } else {
                console.log(`⏭️  Skipping ${modelName} (already migrated)\n`);
            }
        }
        
        console.log('🎉 All migrations completed successfully!');
        await this.printSummary();
    }
    
    async migrateSingle(modelName) {
        await this.initialize();
        console.log(`\n🚀 Migrating single model: ${modelName}\n`);
        
        // Find the model
        const Model = this.models.find(m => m.name === modelName);
        
        if (!Model) {
            console.error(`❌ Model '${modelName}' not found`);
            console.log(`Available models: ${this.models.map(m => m.name).join(', ')}`);
            return;
        }
        
        const currentHash = MigrationManager.generateModelHash(Model);
        
        // Check if table exists
        const tableExists = await this.tableExists(Model.tableName);
        
        if (!tableExists) {
            console.log(`📦 Creating table for: ${modelName} (${Model.tableName})`);
            try {
                await Model.createTable();
                
                await pool.query(
                    `INSERT INTO ${this.migrationsTable} (model_name, table_name, migration_hash) VALUES ($1, $2, $3)
                     ON CONFLICT (model_name) DO UPDATE SET table_name = $2, migration_hash = $3`,
                    [modelName, Model.tableName, currentHash]
                );
                
                console.log(`✅ ${modelName} migrated successfully\n`);
            } catch (error) {
                console.error(`❌ Failed to migrate ${modelName}:`, error.message);
                throw error;
            }
        } else {
            console.log(`📝 Table '${Model.tableName}' already exists`);
            console.log(`   Skipping creation.\n`);
            
            // Update migration record
            await pool.query(
                `INSERT INTO ${this.migrationsTable} (model_name, table_name, migration_hash) VALUES ($1, $2, $3)
                 ON CONFLICT (model_name) DO UPDATE SET table_name = $2, migration_hash = $3`,
                [modelName, Model.tableName, currentHash]
            );
        }
        
        await this.printSummary();
    }
    
    async createTableOnly(modelName) {
        await this.initialize();
        console.log(`\n🔨 Force creating table for: ${modelName}\n`);
        
        const Model = this.models.find(m => m.name === modelName);
        
        if (!Model) {
            console.error(`❌ Model '${modelName}' not found`);
            return;
        }
        
        try {
            // Drop if exists
            const tableExists = await this.tableExists(Model.tableName);
            if (tableExists) {
                await Model.dropTable();
                console.log(`   Dropped existing table`);
            }
            
            // Create fresh
            await Model.createTable();
            console.log(`   Created fresh table`);
            
            const currentHash = MigrationManager.generateModelHash(Model);
            await pool.query(
                `INSERT INTO ${this.migrationsTable} (model_name, table_name, migration_hash) VALUES ($1, $2, $3)
                 ON CONFLICT (model_name) DO UPDATE SET table_name = $2, migration_hash = $3`,
                [modelName, Model.tableName, currentHash]
            );
            
            console.log(`\n✅ Table '${Model.tableName}' created successfully!\n`);
        } catch (error) {
            console.error(`❌ Failed to create table:`, error.message);
        }
    }
    
    async rollback(modelName) {
        await this.initialize();
        
        const Model = this.models.find(m => m.name === modelName);
        
        if (!Model) {
            console.error(`❌ Model '${modelName}' not found`);
            console.log(`Available models: ${this.models.map(m => m.name).join(', ')}`);
            return;
        }
        
        console.log(`🗑️  Dropping table for: ${modelName} (${Model.tableName})`);
        
        try {
            await Model.dropTable();
            
            await pool.query(
                `DELETE FROM ${this.migrationsTable} WHERE model_name = $1`,
                [modelName]
            );
            
            console.log(`✅ Rollback completed for ${modelName}\n`);
        } catch (error) {
            console.error(`❌ Failed to rollback ${modelName}:`, error.message);
        }
    }
    
    async rollbackAll() {
        await this.initialize();
        console.log('⚠️  WARNING: This will delete ALL tables!\n');
        
        if (process.env.NODE_ENV === 'production') {
            console.log('Production environment detected. Use --force to override.');
            return;
        }
        
        // Rollback in reverse order (dependencies first)
        for (const Model of [...this.models].reverse()) {
            console.log(`🗑️  Dropping: ${Model.name}`);
            try {
                await Model.dropTable();
            } catch (error) {
                console.error(`   Failed to drop ${Model.name}:`, error.message);
            }
        }
        
        await pool.query(`DROP TABLE IF EXISTS ${this.migrationsTable}`);
        console.log('\n✅ All tables dropped successfully!\n');
    }
    
    async reset() {
        console.log('🔄 Resetting database...\n');
        await this.rollbackAll();
        await this.migrate();
    }
    
    async printSummary() {
        const executedModels = await this.getExecutedModels();
        
        console.log('\n📊 Current Migration Status:');
        console.log('='.repeat(70));
        console.log('Model Name          | Table Name        | Status');
        console.log('-'.repeat(70));
        
        for (const Model of this.models) {
            const executed = executedModels.find(m => m.model_name === Model.name);
            const status = executed ? '✅ Migrated' : '⏳ Pending';
            const tableName = executed?.table_name || Model.tableName;
            console.log(`${Model.name.padEnd(20)} | ${tableName.padEnd(18)} | ${status}`);
        }
        console.log('='.repeat(70) + '\n');
    }
    
    async showModelDetails(modelName) {
        const Model = this.models.find(m => m.name === modelName);
        
        if (!Model) {
            console.error(`❌ Model '${modelName}' not found`);
            return;
        }
        
        console.log(`\n📋 Model Details: ${Model.name}`);
        console.log('='.repeat(50));
        console.log(`Table Name: ${Model.tableName}`);
        console.log(`\nFields:`);
        
        for (const [field, def] of Object.entries(Model.fields)) {
            console.log(`  - ${field}: ${def.type} ${def.notNull ? 'NOT NULL' : ''} ${def.unique ? 'UNIQUE' : ''} ${def.primaryKey ? 'PRIMARY KEY' : ''}`);
        }
        
        if (Model.indexes && Model.indexes.length > 0) {
            console.log(`\nIndexes:`);
            Model.indexes.forEach(idx => {
                console.log(`  - ${idx.field}`);
            });
        }
        
        console.log();
    }
    
    async status() {
        await this.printSummary();
    }
}

module.exports = new MigrationManager();