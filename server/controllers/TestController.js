// server/controllers/patientController.js
const { Patient } = require('../models/models');

exports.createPatient = async (req, res) => {
    try {
        const patient = await Patient.create(req.body);
        res.status(201).json({
            success: true,
            data: patient
        });
    } catch (error) {
        console.error('Error creating patient:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getAllPatients = async (req, res) => {
    try {
        const patients = await Patient.findAll();
        res.status(200).json({
            success: true,
            data: patients
        });
    } catch (error) {
        console.error('Error fetching patients:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.searchPatients = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ success: false, error: 'Search term required' });
        }
        const patients = await Patient.search(q);
        res.status(200).json({
            success: true,
            data: patients
        });
    } catch (error) {
        console.error('Error searching patients:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);
        if (!patient) {
            return res.status(404).json({ success: false, error: 'Patient not found' });
        }
        res.status(200).json({
            success: true,
            data: patient
        });
    } catch (error) {
        console.error('Error fetching patient:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.updatePatient = async (req, res) => {
    try {
        const patient = await Patient.update(req.params.id, req.body);
        if (!patient) {
            return res.status(404).json({ success: false, error: 'Patient not found' });
        }
        res.status(200).json({
            success: true,
            data: patient
        });
    } catch (error) {
        console.error('Error updating patient:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.deletePatient = async (req, res) => {
    try {
        const result = await Patient.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ success: false, error: 'Patient not found' });
        }
        res.status(200).json({
            success: true,
            message: 'Patient deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting patient:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};