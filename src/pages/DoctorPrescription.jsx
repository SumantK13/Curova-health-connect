import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { collection, addDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore';

function DoctorPrescription() {
  console.log('DoctorPrescription component loaded');
  
  const { currentUser, role } = useAuth();
  const [pharmacists, setPharmacists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    patientDetails: {
      name: '',
      email: '',
      age: '',
      gender: '',
      diagnosis: '',
      nextAppointmentDate: ''
    },
    pharmacistId: '',
    notes: '',
    medicines: [{ name: '', dosage: '', duration: '', quantity: '' }]
  });

  // Simple render test
  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6">
          <h1>Please login first</h1>
        </div>
      </div>
    );
  }

  useEffect(() => {
    console.log('useEffect running, currentUser:', currentUser?.email, 'role:', role);
    if (currentUser) {
      loadPharmacistsData();
    }
  }, [currentUser]);

  const loadPharmacistsData = async () => {
    try {
      console.log('Loading pharmacists data...');
      const usersRef = collection(db, 'users');
      
      // Get pharmacists
      const pharmacistsQuery = query(usersRef, where('role', '==', 'Pharmacist'));
      const pharmacistsSnap = await getDocs(pharmacistsQuery);
      const pharmacistsData = pharmacistsSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      console.log('Pharmacists found:', pharmacistsData.length);
      
      setPharmacists(pharmacistsData);
    } catch (error) {
      console.error('Error loading pharmacists:', error);
      setError('Error loading pharmacists: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const addMedicine = () => {
    setFormData({
      ...formData,
      medicines: [...formData.medicines, { name: '', dosage: '', duration: '', quantity: '' }]
    });
  };

  const removeMedicine = (index) => {
    const newMedicines = formData.medicines.filter((_, i) => i !== index);
    setFormData({ ...formData, medicines: newMedicines });
  };

  const updateMedicine = (index, field, value) => {
    const newMedicines = [...formData.medicines];
    newMedicines[index][field] = value;
    setFormData({ ...formData, medicines: newMedicines });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate patient details
    if (!formData.patientDetails.name.trim()) {
      setMessage('Please enter patient name');
      return;
    }
    if (!formData.patientDetails.email.trim()) {
      setMessage('Please enter patient email');
      return;
    }
    if (!formData.patientDetails.age.trim()) {
      setMessage('Please enter patient age');
      return;
    }
    if (!formData.patientDetails.gender.trim()) {
      setMessage('Please select patient gender');
      return;
    }
    if (!formData.patientDetails.diagnosis.trim()) {
      setMessage('Please enter diagnosis');
      return;
    }
    if (!formData.patientDetails.nextAppointmentDate.trim()) {
      setMessage('Please select next appointment date');
      return;
    }
    
    const validMedicines = formData.medicines.filter(med => 
      med.name.trim() && med.dosage.trim() && med.duration.trim() && med.quantity.trim()
    );
    
    if (validMedicines.length === 0) {
      setMessage('Please add at least one complete medicine entry');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      // Use selected pharmacist or auto-assign first available
      const pharmacistId = formData.pharmacistId || (pharmacists.length > 0 ? pharmacists[0].id : '');
      
      await addDoc(collection(db, 'prescriptions'), {
        patientDetails: formData.patientDetails,
        doctorId: currentUser.uid,
        pharmacistId,
        medicines: validMedicines,
        notes: formData.notes.trim(),
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setMessage('Prescription created successfully!');
      setFormData({
        patientDetails: {
          name: '',
          email: '',
          age: '',
          gender: '',
          diagnosis: '',
          nextAppointmentDate: ''
        },
        pharmacistId: '',
        notes: '',
        medicines: [{ name: '', dosage: '', duration: '', quantity: '' }]
      });
    } catch (error) {
      console.error('Error creating prescription:', error);
      setMessage('Error creating prescription. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Debug: Show current role
  console.log('Current role:', role, 'User:', currentUser?.email);
  
  if (role !== 'Doctor' && role !== 'Admin') {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-600">
          <p>Access denied. Only doctors can create prescriptions.</p>
          <p className="text-sm mt-2">Your current role: {role || 'Not set'}</p>
          <p className="text-sm">Email: {currentUser?.email}</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          Loading...
        </div>
      </div>
    );
  }


  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Prescription</h1>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        
        <div className="mb-4 text-sm text-gray-600">
          <p>Role: {role}</p>
          <p>Email: {currentUser?.email}</p>
          <p>Pharmacists: {pharmacists.length}</p>
          <p>Loading: {loading ? 'Yes' : 'No'}</p>
        </div>
        
        {message && (
          <div className={`mb-4 p-3 rounded-lg ${
            message.includes('Error') || message.includes('Please') 
              ? 'bg-red-50 text-red-700 border border-red-200' 
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Details Form */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patient Name *
                </label>
                <input
                  type="text"
                  value={formData.patientDetails.name}
                  onChange={(e) => setFormData({
                    ...formData,
                    patientDetails: { ...formData.patientDetails, name: e.target.value }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter patient's full name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.patientDetails.email}
                  onChange={(e) => setFormData({
                    ...formData,
                    patientDetails: { ...formData.patientDetails, email: e.target.value }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter patient's email address"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age *
                </label>
                <input
                  type="number"
                  value={formData.patientDetails.age}
                  onChange={(e) => setFormData({
                    ...formData,
                    patientDetails: { ...formData.patientDetails, age: e.target.value }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter age"
                  min="1"
                  max="120"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender *
                </label>
                <select
                  value={formData.patientDetails.gender}
                  onChange={(e) => setFormData({
                    ...formData,
                    patientDetails: { ...formData.patientDetails, gender: e.target.value }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Next Appointment Date *
                </label>
                <input
                  type="date"
                  value={formData.patientDetails.nextAppointmentDate}
                  onChange={(e) => setFormData({
                    ...formData,
                    patientDetails: { ...formData.patientDetails, nextAppointmentDate: e.target.value }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Diagnosis *
              </label>
              <textarea
                value={formData.patientDetails.diagnosis}
                onChange={(e) => setFormData({
                  ...formData,
                  patientDetails: { ...formData.patientDetails, diagnosis: e.target.value }
                })}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Enter diagnosis details"
                required
              />
            </div>
          </div>

          {/* Pharmacist Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assign Pharmacist (Optional)
            </label>
            <select
              value={formData.pharmacistId}
              onChange={(e) => setFormData({ ...formData, pharmacistId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Auto-assign pharmacist...</option>
              {pharmacists.map(pharmacist => (
                <option key={pharmacist.id} value={pharmacist.id}>
                  {pharmacist.name || pharmacist.email} ({pharmacist.email})
                </option>
              ))}
            </select>
          </div>

          {/* Medicines */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Medicines *
              </label>
              <button
                type="button"
                onClick={addMedicine}
                className="px-3 py-1 bg-emerald-600 text-white rounded-md text-sm hover:bg-emerald-700"
              >
                Add Medicine
              </button>
            </div>
            
            <div className="space-y-3">
              {formData.medicines.map((medicine, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-700">Medicine {index + 1}</h4>
                    {formData.medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedicine(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Medicine Name
                      </label>
                      <input
                        type="text"
                        value={medicine.name}
                        onChange={(e) => updateMedicine(index, 'name', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g., Paracetamol"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Dosage
                      </label>
                      <input
                        type="text"
                        value={medicine.dosage}
                        onChange={(e) => updateMedicine(index, 'dosage', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g., 500mg twice daily"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Quantity
                      </label>
                      <input
                        type="text"
                        value={medicine.quantity}
                        onChange={(e) => updateMedicine(index, 'quantity', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g., 20 tablets"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Duration
                      </label>
                      <input
                        type="text"
                        value={medicine.duration}
                        onChange={(e) => updateMedicine(index, 'duration', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g., 7 days"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Any additional instructions or notes..."
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Creating...' : 'Submit Prescription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DoctorPrescription;