#!/usr/bin/env node
const models = require('./models/models');
const MigrationManager = require('./migrations/MigrationManager');
const { testConnection } = require('./config/db');

console.log('Available models are:', Object.keys(models));

async function main() {
    const command = process.argv[2];
    const args = process.argv.slice(3);
    
    console.log('\n🏥 Hospital Management System - Database CLI Tool\n');
    
    // Test database connection
    const isConnected = await testConnection();
    if (!isConnected) {
        console.error('❌ Cannot connect to database. Please check your configuration.');
        process.exit(1);
    }
    
    switch(command) {
        case 'migrate':
            console.log('📦 Running all migrations...\n');
            await MigrationManager.migrate();
            break;
            
        case 'migrate-single':
            const singleModel = args[0];
            if (!singleModel) {
                console.error('❌ Please provide model name: npm run migrate-single Patient');
                console.log('Available models are found:', Object.keys(models));
                process.exit(1);
            }
            await MigrationManager.migrateSingle(singleModel);
            break;
            
        case 'create-table':
            const createModel = args[0];
            if (!createModel) {
                console.error('❌ Please provide model name: npm run create-table Patient');
                process.exit(1);
            }
            await MigrationManager.createTableOnly(createModel);
            break;
            
        case 'rollback':
            const modelName = args[0];
            if (!modelName) {
                console.error('❌ Please provide model name: npm run rollback Patient');
                process.exit(1);
            }
            await MigrationManager.rollback(modelName);
            break;
            
        case 'rollback-all':
            await MigrationManager.rollbackAll();
            break;
            
        case 'reset':
            console.log('⚠️  This will delete ALL data in the database!\n');
            const confirm = args[0] === '--force';
            if (!confirm && process.env.NODE_ENV !== 'production') {
                console.log('To confirm, run: npm run reset -- --force');
                process.exit(0);
            }
            await MigrationManager.reset();
            break;
            
        case 'status':
            await MigrationManager.status();
            break;
            
        case 'show':
            const showModel = args[0];
            if (!showModel) {
                console.error('❌ Please provide model name: npm run show Patient');
                process.exit(1);
            }
            await MigrationManager.showModelDetails(showModel);
            break;
            
        case 'seed':
            console.log('🌱 Seeding database with sample data...\n');
            await seedDatabase();
            break;
            
        default:
            showHelp();
    }
    
    process.exit(0);
}

async function seedDatabase() {
    const { Patient, Doctor, Appointment } = require('./models/models');
    
    try {
        // Check if we already have data
        const existingPatients = await Patient.findAll();
        if (existingPatients.length > 0) {
            console.log('📊 Database already has data. Skipping seed.\n');
            return;
        }
        
        // Sample Patients
        const patients = [
            {
                firstName: 'John',
                lastName: 'Doe',
                dateOfBirth: '1985-06-15',
                email: 'john.doe@example.com',
                phone: '+1234567890',
                address: '123 Main St, New York, NY 10001',
                medicalHistory: 'No significant history',
                emergencyContact: 'Jane Doe: +1234567890',
                bloodType: 'O+',
                allergies: 'None',
                isActive: true
            },
            {
                firstName: 'Jane',
                lastName: 'Smith',
                dateOfBirth: '1990-03-22',
                email: 'jane.smith@example.com',
                phone: '+1234567891',
                address: '456 Oak Ave, Los Angeles, CA 90001',
                medicalHistory: 'Asthma',
                emergencyContact: 'Bob Smith: +1234567891',
                bloodType: 'A-',
                allergies: 'Penicillin',
                isActive: true
            }
        ];
        
        // Sample Doctors
        const doctors = [
            {
                firstName: 'Sarah',
                lastName: 'Williams',
                specialization: 'Cardiology',
                email: 'sarah.williams@hospital.com',
                phone: '+1987654321',
                licenseNumber: 'MD12345',
                yearsOfExperience: 10,
                qualification: 'MD, FACC',
                consultationFee: 150.00,
                isAvailable: true
            },
            {
                firstName: 'Michael',
                lastName: 'Brown',
                specialization: 'Neurology',
                email: 'michael.brown@hospital.com',
                phone: '+1987654322',
                licenseNumber: 'MD12346',
                yearsOfExperience: 8,
                qualification: 'MD, PhD',
                consultationFee: 175.00,
                isAvailable: true
            }
        ];
        
        // Insert patients
        console.log('📝 Inserting sample patients...');
        for (const patient of patients) {
            const existing = await Patient.findByEmail(patient.email);
            if (!existing) {
                await Patient.create(patient);
                console.log(`   ✅ Added patient: ${patient.firstName} ${patient.lastName}`);
            }
        }
        
        // Insert doctors
        console.log('\n📝 Inserting sample doctors...');
        for (const doctor of doctors) {
            const existing = await Doctor.findByEmail(doctor.email);
            if (!existing) {
                await Doctor.create(doctor);
                console.log(`   ✅ Added doctor: Dr. ${doctor.firstName} ${doctor.lastName} (${doctor.specialization})`);
            }
        }
        
        console.log('\n🌱 Database seeded successfully!\n');
        
    } catch (error) {
        console.error('❌ Error seeding database:', error.message);
    }
}

function showHelp() {
    console.log(`
📋 Available Commands:
  ================================================
  npm run migrate              - Create/update ALL tables
  npm run migrate:single <Model> - Create/update a SINGLE table
  npm run create-table <Model>    - Force create table for a model
  npm run rollback <Model>        - Drop a specific model's table
  npm run rollback-all            - Drop ALL tables
  npm run reset                   - Drop ALL tables and re-migrate
  npm run status                  - Show migration status
  npm run show <Model>            - Show model details
  npm run seed                    - Seed database with sample data

📁 Models Available:
  - Patient
  - Doctor
  - Appointment
  - Prescription

💡 Examples:
  # Fix migrations table structure first
  npm run migrate
  
  # Then create single model
  npm run migrate:single Doctor
  
  # Force create table
  npm run create-table Patient
  
  # Check status
  npm run status
    `);
}

// Handle uncaught errors
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled rejection:', err.message);
    process.exit(1);
});

main().catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
});