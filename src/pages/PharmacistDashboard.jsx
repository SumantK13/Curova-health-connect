import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, getDocs } from 'firebase/firestore';

function PharmacistDashboard() {
  const { currentUser, role } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});

  useEffect(() => {
    if (!currentUser || role !== 'Pharmacist') return;

    // Load users data first
    loadUsers();

    // Set up real-time listener for prescriptions
    const prescriptionsRef = collection(db, 'prescriptions');
    // Show all prescriptions if no pharmacist assigned, or assigned to current user
    const q = query(prescriptionsRef);
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const prescriptionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort by creation date (newest first)
      prescriptionsData.sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return b.createdAt.toMillis() - a.createdAt.toMillis();
        }
        return 0;
      });
      
      setPrescriptions(prescriptionsData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching prescriptions:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser, role]);

  const loadUsers = async () => {
    try {
      const usersRef = collection(db, 'users');
      const snapshot = await getDocs(usersRef);
      const usersData = {};
      
      snapshot.docs.forEach(doc => {
        usersData[doc.id] = doc.data();
      });
      
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const updatePrescriptionStatus = async (prescriptionId, newStatus) => {
    setUpdating({ ...updating, [prescriptionId]: true });
    
    try {
      const prescriptionRef = doc(db, 'prescriptions', prescriptionId);
      await updateDoc(prescriptionRef, {
        status: newStatus
      });
    } catch (error) {
      console.error('Error updating prescription:', error);
    } finally {
      setUpdating({ ...updating, [prescriptionId]: false });
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case 'Pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'Ready':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'Collected':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown date';
    return timestamp.toDate().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (role !== 'Pharmacist') {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-600">
          Access denied. Only pharmacists can access this dashboard.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          Loading prescriptions...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Prescription Dashboard</h1>
        
        {prescriptions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No prescriptions assigned to you yet.
          </div>
        ) : (
          <div className="space-y-4">
            {prescriptions.map((prescription) => {
              const patient = users[prescription.patientId] || {};
              const doctor = users[prescription.doctorId] || {};
              
              return (
                <div key={prescription.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Patient: {patient.name || patient.email || 'Unknown Patient'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Doctor: {doctor.name || doctor.email || 'Unknown Doctor'}
                      </p>
                      <p className="text-xs text-gray-500">
                        Created: {formatDate(prescription.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={getStatusBadge(prescription.status)}>
                        {prescription.status}
                      </span>
                    </div>
                  </div>

                  {/* Medicines List */}
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-700 mb-2">Medicines:</h4>
                    <div className="bg-gray-50 rounded-lg p-3">
                      {prescription.medicines.map((medicine, index) => (
                        <div key={index} className="flex items-center justify-between py-2 border-b border-gray-200 last:border-b-0">
                          <div>
                            <span className="font-medium text-gray-900">{medicine.name}</span>
                            <span className="text-gray-600 ml-2">- {medicine.dosage}</span>
                          </div>
                          <span className="text-sm text-gray-500">{medicine.duration}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  {prescription.notes && (
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-700 mb-1">Notes:</h4>
                      <p className="text-gray-600 text-sm bg-blue-50 p-3 rounded-lg">
                        {prescription.notes}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    {prescription.status === 'Pending' && (
                      <button
                        onClick={() => updatePrescriptionStatus(prescription.id, 'Ready')}
                        disabled={updating[prescription.id]}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        {updating[prescription.id] ? 'Updating...' : 'Mark as Ready'}
                      </button>
                    )}
                    
                    {prescription.status === 'Ready' && (
                      <button
                        onClick={() => updatePrescriptionStatus(prescription.id, 'Collected')}
                        disabled={updating[prescription.id]}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        {updating[prescription.id] ? 'Updating...' : 'Mark as Collected'}
                      </button>
                    )}
                    
                    {prescription.status === 'Collected' && (
                      <span className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default PharmacistDashboard;