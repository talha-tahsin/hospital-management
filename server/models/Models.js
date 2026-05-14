
// server/models/models.js
const { pool } = require('../config/db');
const BaseModel = require('./BaseModel');

// ============= USER MODEL =============
class User extends BaseModel {
    static tableName = 'users';
    static fields = {
        id: { type: 'SERIAL', primaryKey: true },
        username: { type: 'VARCHAR(100)', notNull: true, unique: true },
        email: { type: 'VARCHAR(255)', notNull: true, unique: true },
        password: { type: 'VARCHAR(255)', notNull: true },
        role: { type: 'VARCHAR(50)', notNull: true, defaultValue: 'user' }, // user, moderator, editor, admin
        isActive: { type: 'BOOLEAN', notNull: true, defaultValue: true },
        lastLogin: { type: 'TIMESTAMP' },
        createdAt: { type: 'TIMESTAMP', notNull: true, defaultValue: 'CURRENT_TIMESTAMP' },
        updatedAt: { type: 'TIMESTAMP', notNull: true, defaultValue: 'CURRENT_TIMESTAMP' }
    };

    static indexes = [
        { field: 'username' },
        { field: 'email' },
        { field: 'role' }
    ];
}

// ============= PATIENT MODEL =============
class Patient extends BaseModel {
    static tableName = 'patients';
    
    static fields = {
        id: { type: 'SERIAL', primaryKey: true },
        firstName: { type: 'VARCHAR(100)', notNull: true },
        lastName: { type: 'VARCHAR(100)', notNull: true },
        dateOfBirth: { type: 'DATE', notNull: true },
        email: { type: 'VARCHAR(255)', notNull: true, unique: true },
        phone: { type: 'VARCHAR(20)', notNull: true },
        address: { type: 'TEXT' },
        medicalHistory: { type: 'TEXT' },
        emergencyContact: { type: 'VARCHAR(255)' },
        bloodType: { 
            type: 'VARCHAR(5)',
            check: "blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')"
        },
        allergies: { type: 'TEXT' },
        isActive: { type: 'BOOLEAN', default: true },
        createdAt: { type: 'TIMESTAMP', default: 'CURRENT_TIMESTAMP' },
        updatedAt: { type: 'TIMESTAMP', default: 'CURRENT_TIMESTAMP' }
    };
    
    static indexes = [
        { field: 'email' },
        { field: 'phone' },
        { field: 'lastName' },
        { field: 'isActive' }
    ];
    
    // Custom methods
    static async search(searchTerm) {
        const sql = `
            SELECT * FROM ${this.tableName}
            WHERE first_name ILIKE $1 
            OR last_name ILIKE $1 
            OR email ILIKE $1
            OR phone ILIKE $1
            ORDER BY created_at DESC
        `;
        const result = await pool.query(sql, [`%${searchTerm}%`]);
        return result.rows.map(row => this.formatResult(row));
    }
    
    static async findByEmail(email) {
        const result = await this.findAll({ email });
        return result[0] || null;
    }
    
    static async getActivePatients() {
        return await this.findAll({ isActive: true });
    }
}

// ============= DOCTOR MODEL =============
class Doctor extends BaseModel {
    static tableName = 'doctors';
    
    static fields = {
        id: { type: 'SERIAL', primaryKey: true },
        firstName: { type: 'VARCHAR(100)', notNull: true },
        lastName: { type: 'VARCHAR(100)', notNull: true },
        specialization: { type: 'VARCHAR(100)', notNull: true },
        email: { type: 'VARCHAR(255)', notNull: true, unique: true },
        phone: { type: 'VARCHAR(20)', notNull: true },
        licenseNumber: { type: 'VARCHAR(50)', notNull: true, unique: true },
        yearsOfExperience: { type: 'INTEGER' },
        qualification: { type: 'TEXT' },
        consultationFee: { type: 'DECIMAL(10,2)' },
        isAvailable: { type: 'BOOLEAN', default: true },
        createdAt: { type: 'TIMESTAMP', default: 'CURRENT_TIMESTAMP' },
        updatedAt: { type: 'TIMESTAMP', default: 'CURRENT_TIMESTAMP' }
    };
    
    static indexes = [
        { field: 'email' },
        { field: 'licenseNumber' },
        { field: 'specialization' },
        { field: 'isAvailable' }
    ];
    
    // Custom methods
    static async findBySpecialization(specialization) {
        return await this.findAll({ 
            specialization, 
            isAvailable: true 
        });
    }
    
    static async findByLicense(licenseNumber) {
        const result = await this.findAll({ licenseNumber });
        return result[0] || null;
    }
    
    static async getAvailableDoctors() {
        return await this.findAll({ isAvailable: true });
    }
}

// ============= APPOINTMENT MODEL =============
class Appointment extends BaseModel {
    static tableName = 'appointments';
    
    static fields = {
        id: { type: 'SERIAL', primaryKey: true },
        patientId: { 
            type: 'INTEGER', 
            notNull: true,
            foreignKey: { table: 'patients', column: 'id' }
        },
        doctorId: { 
            type: 'INTEGER', 
            notNull: true,
            foreignKey: { table: 'doctors', column: 'id' }
        },
        appointmentDate: { type: 'TIMESTAMP', notNull: true },
        status: { 
            type: 'VARCHAR(20)', 
            notNull: true,
            default: "'scheduled'"
        },
        symptoms: { type: 'TEXT' },
        notes: { type: 'TEXT' },
        createdAt: { type: 'TIMESTAMP', default: 'CURRENT_TIMESTAMP' },
        updatedAt: { type: 'TIMESTAMP', default: 'CURRENT_TIMESTAMP' }
    };
    
    static indexes = [
        { field: 'patientId' },
        { field: 'doctorId' },
        { field: 'appointmentDate' },
        { field: 'status' }
    ];
    
    // Custom methods
    static async getAppointmentsWithDetails() {
        const sql = `
            SELECT 
                a.*,
                p.first_name as patient_first_name,
                p.last_name as patient_last_name,
                p.email as patient_email,
                p.phone as patient_phone,
                d.first_name as doctor_first_name,
                d.last_name as doctor_last_name,
                d.specialization,
                d.consultation_fee
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            JOIN doctors d ON a.doctor_id = d.id
            ORDER BY a.appointment_date DESC
        `;
        const result = await pool.query(sql);
        return result.rows.map(row => this.formatResult(row));
    }
    
    static async getPatientAppointments(patientId) {
        const sql = `
            SELECT 
                a.*,
                d.first_name as doctor_first_name,
                d.last_name as doctor_last_name,
                d.specialization
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.patient_id = $1
            ORDER BY a.appointment_date DESC
        `;
        const result = await pool.query(sql, [patientId]);
        return result.rows.map(row => this.formatResult(row));
    }
    
    static async getDoctorAppointments(doctorId, date = null) {
        let sql = `
            SELECT 
                a.*,
                p.first_name as patient_first_name,
                p.last_name as patient_last_name,
                p.email as patient_email,
                p.phone as patient_phone
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            WHERE a.doctor_id = $1
        `;
        const values = [doctorId];
        
        if (date) {
            sql += ` AND DATE(a.appointment_date) = $2`;
            values.push(date);
        }
        
        sql += ` ORDER BY a.appointment_date DESC`;
        
        const result = await pool.query(sql, values);
        return result.rows.map(row => this.formatResult(row));
    }
}

// ============= PRESCRIPTION MODEL =============
class Prescription extends BaseModel {
    static tableName = 'prescriptions';
    
    static fields = {
        id: { type: 'SERIAL', primaryKey: true },
        appointmentId: { 
            type: 'INTEGER', 
            notNull: true,
            foreignKey: { table: 'appointments', column: 'id' }
        },
        patientId: { 
            type: 'INTEGER', 
            notNull: true,
            foreignKey: { table: 'patients', column: 'id' }
        },
        doctorId: { 
            type: 'INTEGER', 
            notNull: true,
            foreignKey: { table: 'doctors', column: 'id' }
        },
        medications: { type: 'TEXT', notNull: true },
        dosage: { type: 'TEXT' },
        instructions: { type: 'TEXT' },
        followUpDate: { type: 'DATE' },
        createdAt: { type: 'TIMESTAMP', default: 'CURRENT_TIMESTAMP' },
        updatedAt: { type: 'TIMESTAMP', default: 'CURRENT_TIMESTAMP' }
    };
    
    static indexes = [
        { field: 'appointmentId' },
        { field: 'patientId' },
        { field: 'doctorId' }
    ];
}

// Export all models
module.exports = {
    User,
    Patient,
    Doctor,
    Appointment,
    Prescription,
    BaseModel // Export BaseModel for custom model creation if needed
};