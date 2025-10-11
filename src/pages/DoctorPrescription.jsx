import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { collection, addDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore';

function DoctorPrescription() {
  console.log('DoctorPrescription component loaded');
  
  const { currentUser, role } = useAuth();
  const [patients, setPatients] = useState([]);
  const [pharmacists, setPharmacists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    patientId: '',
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
      loadUsersData();
    }
  }, [currentUser]);

  const loadUsersData = async () => {
    try {
      console.log('Loading users data...');
      const usersRef = collection(db, 'users');
      
      // Get patients
      const patientsQuery = query(usersRef, where('role', '==', 'Patient'));
      const patientsSnap = await getDocs(patientsQuery);
      const patientsData = patientsSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      console.log('Patients found:', patientsData.length);
      
      // Get pharmacists
      const pharmacistsQuery = query(usersRef, where('role', '==', 'Pharmacist'));
      const pharmacistsSnap = await getDocs(pharmacistsQuery);
      const pharmacistsData = pharmacistsSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      console.log('Pharmacists found:', pharmacistsData.length);
      
      setPatients(patientsData);
      setPharmacists(pharmacistsData);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Error loading users: ' + error.message);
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
    
    if (!formData.patientId) {
      setMessage('Please select a patient');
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
        patientId: formData.patientId,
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
        patientId: '',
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

  if (patients.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Prescription</h1>
          <div className="text-center py-8 text-gray-500">
            <p className="text-lg mb-2">No patients found</p>
            <p className="text-sm">Please register at least one patient account first.</p>
          </div>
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
          <p>Patients: {patients.length}</p>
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
          {/* Patient Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Patient *
            </label>
            <select
              value={formData.patientId}
              onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            >
              <option value="">Choose a patient...</option>
              {patients.map(patient => (
                <option key={patient.id} value={patient.id}>
                  {patient.name || patient.email} ({patient.email})
                </option>
              ))}
            </select>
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