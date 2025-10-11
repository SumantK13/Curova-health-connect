import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';

function MyPrescriptions() {
  const { currentUser, role } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser || role !== 'Patient') return;

    // Load users data first
    loadUsers();

    // Set up real-time listener for prescriptions
    const prescriptionsRef = collection(db, 'prescriptions');
    const q = query(prescriptionsRef, where('patientId', '==', currentUser.uid));
    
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

  const getStatusBadge = (status) => {
    const baseClasses = "px-3 py-1 rounded-full text-sm font-medium";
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending':
        return (
          <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'Ready':
        return (
          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'Collected':
        return (
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      default:
        return null;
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

  if (role !== 'Patient') {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-600">
          Access denied. Only patients can view prescriptions.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          Loading your prescriptions...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Prescriptions</h1>
        
        {prescriptions.length === 0 ? (
          <div className="text-center py-12">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-gray-500 text-lg">No prescriptions found</p>
            <p className="text-gray-400 text-sm mt-2">Your prescriptions will appear here once a doctor creates them for you.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {prescriptions.map((prescription) => {
              const doctor = users[prescription.doctorId] || {};
              const pharmacist = users[prescription.pharmacistId] || {};
              
              return (
                <div key={prescription.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">
                          Prescription #{prescription.id.slice(-6)}
                        </h3>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(prescription.status)}
                          <span className={getStatusBadge(prescription.status)}>
                            {prescription.status}
                          </span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>
                          <span className="font-medium">Doctor:</span> {doctor.name || doctor.email || 'Unknown Doctor'}
                        </p>
                        <p>
                          <span className="font-medium">Pharmacist:</span> {pharmacist.name || pharmacist.email || 'Not assigned'}
                        </p>
                        <p>
                          <span className="font-medium">Created:</span> {formatDate(prescription.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Medicines List */}
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                      <svg className="w-5 h-5 text-emerald-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.78 0-2.678-2.153-1.415-3.414l5-5A2 2 0 009 9.172V5L8 4z" />
                      </svg>
                      Prescribed Medicines
                    </h4>
                    <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-lg p-4">
                      <div className="space-y-3">
                        {prescription.medicines.map((medicine, index) => (
                          <div key={index} className="bg-white rounded-lg p-3 shadow-sm">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h5 className="font-semibold text-gray-900 text-lg">{medicine.name}</h5>
                                <p className="text-gray-600 mt-1">
                                  <span className="font-medium">Dosage:</span> {medicine.dosage}
                                </p>
                              </div>
                              <div className="text-right">
                                <span className="inline-block bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm font-medium">
                                  {medicine.duration}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  {prescription.notes && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                        <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Doctor's Notes
                      </h4>
                      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                        <p className="text-gray-700 italic">"{prescription.notes}"</p>
                      </div>
                    </div>
                  )}

                  {/* Status Information */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        {prescription.status === 'Pending' && (
                          <p>📋 Your prescription is being prepared by the pharmacy.</p>
                        )}
                        {prescription.status === 'Ready' && (
                          <p>✅ Your prescription is ready for pickup at the pharmacy!</p>
                        )}
                        {prescription.status === 'Collected' && (
                          <p>🎉 You have successfully collected this prescription.</p>
                        )}
                      </div>
                    </div>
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

export default MyPrescriptions;