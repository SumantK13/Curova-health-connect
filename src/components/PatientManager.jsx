import React, { useState, useEffect } from 'react';
import { 
  addPatient, 
  getAllPatients, 
  updatePatient, 
  deletePatient,
  subscribeToPatients 
} from '../services/patientService';

const PatientManager = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    symptoms: '',
    phone: '',
    email: ''
  });

  // Load patients on component mount
  useEffect(() => {
    const initializePatients = async () => {
      try {
        await loadPatients();
        
        // Subscribe to real-time updates
        const unsubscribe = subscribeToPatients((updatedPatients) => {
          setPatients(updatedPatients);
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
      } catch (error) {
        console.error('Error initializing patients:', error);
        setError('Failed to initialize patient data. Please check your Firebase configuration.');
      }
    };

    initializePatients();
  }, []);

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError(null);
      const patientsData = await getAllPatients();
      setPatients(patientsData);
    } catch (err) {
      setError('Failed to load patients: ' + err.message);
      console.error('Error loading patients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.age || !formData.symptoms) {
      setError('Please fill in all required fields (Name, Age, Symptoms)');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      await addPatient(formData);
      
      // Reset form
      setFormData({
        name: '',
        age: '',
        symptoms: '',
        phone: '',
        email: ''
      });
      
      console.log('✅ Patient added successfully!');
      // Note: The real-time subscription will automatically update the patients list
      
    } catch (err) {
      setError('Failed to add patient: ' + err.message);
      console.error('Error adding patient:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePatient = async (patientId) => {
    if (!window.confirm('Are you sure you want to delete this patient?')) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await deletePatient(patientId);
      console.log('✅ Patient deleted successfully!');
      // Note: The real-time subscription will automatically update the patients list
    } catch (err) {
      setError('Failed to delete patient: ' + err.message);
      console.error('Error deleting patient:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Patient Management</h1>
      
      {/* Add Patient Form */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Add New Patient</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter patient name"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Age *
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter age"
                min="0"
                max="150"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Symptoms *
            </label>
            <textarea
              name="symptoms"
              value={formData.symptoms}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Describe patient symptoms"
              rows="3"
              required
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter phone number"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter email address"
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Adding Patient...' : 'Add Patient'}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Patients List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">
          Patients ({patients.length})
        </h2>
        
        {loading && patients.length === 0 ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading patients...</p>
          </div>
        ) : patients.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No patients found. Add your first patient above.
          </div>
        ) : (
          <div className="space-y-4">
            {patients.map((patient) => (
              <div key={patient.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {patient.name}
                    </h3>
                    <p className="text-gray-600">Age: {patient.age}</p>
                    <p className="text-gray-700 mt-2">
                      <span className="font-medium">Symptoms:</span> {patient.symptoms}
                    </p>
                    {patient.phone && (
                      <p className="text-gray-600">Phone: {patient.phone}</p>
                    )}
                    {patient.email && (
                      <p className="text-gray-600">Email: {patient.email}</p>
                    )}
                    <p className="text-sm text-gray-500 mt-2">
                      Added: {new Date(patient.createdAt?.toDate?.() || patient.createdAt).toLocaleString()}
                    </p>
                  </div>
                  
                  <button
                    onClick={() => handleDeletePatient(patient.id)}
                    className="ml-4 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Offline Status Indicator */}
      <div className="mt-6 text-center">
        <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
          Offline Support Enabled - Data syncs automatically when online
        </div>
      </div>
    </div>
  );
};

export default PatientManager;
