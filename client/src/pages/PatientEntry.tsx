// src/pages/PatientEntry.tsx
import React, { useState } from 'react';
import '../styles/PatientEntry.css';
import Header from '../components/Header';
import Footer from '../components/Footer';

interface PatientFormData {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  phone: string;
  address: string;
  medicalHistory: string;
  emergencyContact: string;
  bloodType: string;
  allergies: string;
}

const PatientEntry: React.FC = () => {
  const [formData, setFormData] = useState<PatientFormData>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    email: '',
    phone: '',
    address: '',
    medicalHistory: '',
    emergencyContact: '',
    bloodType: '',
    allergies: '',
  });

  const [errors, setErrors] = useState<Partial<PatientFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name as keyof PatientFormData]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    // Clear submit error when user makes changes
    if (submitError) {
      setSubmitError(null);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<PatientFormData> = {};
    
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    } else {
      const dob = new Date(formData.dateOfBirth);
      const today = new Date();
      if (dob > today) {
        newErrors.dateOfBirth = 'Date of birth cannot be in the future';
      }
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      setSubmitError(null);
      
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const endpoint = `${API_URL}/api/create-patients`;

         console.log('Submitting to endpoint:', endpoint);
        
        // Prepare the data to match the backend model
        const patientData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          dateOfBirth: formData.dateOfBirth,
          email: formData.email,
          phone: formData.phone,
          address: formData.address || null,
          medicalHistory: formData.medicalHistory || null,
          emergencyContact: formData.emergencyContact || null,
          bloodType: formData.bloodType || null,
          allergies: formData.allergies || null
        };
        
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(patientData),
        });
        
        const result = await response.json();
        
        if (response.ok && result.success) {
          console.log('Patient data submitted successfully:', result.data);
          alert('Patient information saved successfully!');
          
          // Reset form after successful submission
          setFormData({
            firstName: '',
            lastName: '',
            dateOfBirth: '',
            email: '',
            phone: '',
            address: '',
            medicalHistory: '',
            emergencyContact: '',
            bloodType: '',
            allergies: '',
          });
          setErrors({});
        } else {
          throw new Error(result.error || 'Failed to save patient data');
        }
      } catch (error) {
        console.error('Error submitting patient data:', error);
        setSubmitError(error instanceof Error ? error.message : 'An error occurred while saving patient data');
        alert(`Error saving patient information: ${error instanceof Error ? error.message : 'Please try again'}`);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleReset = () => {
    setFormData({
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      email: '',
      phone: '',
      address: '',
      medicalHistory: '',
      emergencyContact: '',
      bloodType: '',
      allergies: '',
    });
    setErrors({});
    setSubmitError(null);
  };

  return (
    <>
      <Header />
        <div className="patient-entry-container">
          <div className="patient-entry-card">
            <h1 className="patient-entry-title">Patient Entry Form</h1>
            {submitError && (
              <div className="error-banner" style={{
                backgroundColor: '#fee',
                border: '1px solid #fcc',
                color: '#c00',
                padding: '10px',
                borderRadius: '4px',
                marginBottom: '20px'
              }}>
                {submitError}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                {/* Personal Information Section */}
                <div className="form-section">
                  <h2 className="section-title">Personal Information</h2>
                  
                  <div className="form-group">
                    <label htmlFor="firstName">First Name *</label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className={errors.firstName ? 'error' : ''}
                      placeholder="Enter first name"
                      disabled={isSubmitting}
                    />
                    {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="lastName">Last Name *</label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className={errors.lastName ? 'error' : ''}
                      placeholder="Enter last name"
                      disabled={isSubmitting}
                    />
                    {errors.lastName && <span className="error-message">{errors.lastName}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="dateOfBirth">Date of Birth *</label>
                    <input
                      type="date"
                      id="dateOfBirth"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      className={errors.dateOfBirth ? 'error' : ''}
                      max={new Date().toISOString().split('T')[0]}
                      disabled={isSubmitting}
                    />
                    {errors.dateOfBirth && <span className="error-message">{errors.dateOfBirth}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="bloodType">Blood Type</label>
                    <select
                      id="bloodType"
                      name="bloodType"
                      value={formData.bloodType}
                      onChange={handleChange}
                      disabled={isSubmitting}
                    >
                      <option value="">Select Blood Type</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                </div>

                {/* Contact Information Section */}
                <div className="form-section">
                  <h2 className="section-title">Contact Information</h2>
                  
                  <div className="form-group">
                    <label htmlFor="email">Email Address *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={errors.email ? 'error' : ''}
                      placeholder="patient@example.com"
                      disabled={isSubmitting}
                    />
                    {errors.email && <span className="error-message">{errors.email}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone Number *</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={errors.phone ? 'error' : ''}
                      placeholder="01700-123456"
                      disabled={isSubmitting}
                    />
                    {errors.phone && <span className="error-message">{errors.phone}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="address">Address</label>
                    <textarea
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Enter complete address"
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="emergencyContact">Emergency Contact</label>
                    <input
                      type="text"
                      id="emergencyContact"
                      name="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={handleChange}
                      placeholder="Name and phone number"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                {/* Medical Information Section */}
                <div className="form-section full-width">
                  <h2 className="section-title">Medical Information</h2>
                  
                  <div className="form-group">
                    <label htmlFor="allergies">Allergies</label>
                    <textarea
                      id="allergies"
                      name="allergies"
                      value={formData.allergies}
                      onChange={handleChange}
                      rows={3}
                      placeholder="List any allergies (medications, food, etc.)"
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="medicalHistory">Medical History</label>
                    <textarea
                      id="medicalHistory"
                      name="medicalHistory"
                      value={formData.medicalHistory}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Previous conditions, surgeries, chronic illnesses, etc."
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Patient'}
                </button>
                <button type="button" onClick={handleReset} className="btn-reset" disabled={isSubmitting}>
                  Reset Form
                </button>
              </div>
            </form>
          </div>
        </div>
      <Footer />
    </>
  );
};

export default PatientEntry;