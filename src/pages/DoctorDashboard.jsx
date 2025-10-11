import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

function DoctorDashboard() {
  const { currentUser, role } = useAuth();
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser || (role !== 'Doctor' && role !== 'Admin')) return;

    loadUsers();

    const prescriptionsRef = collection(db, 'prescriptions');
    const q = query(prescriptionsRef, where('doctorId', '==', currentUser.uid));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const prescriptionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      prescriptionsData.sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return b.createdAt.toMillis() - a.createdAt.toMillis();
        }
        return 0;
      });
      
      setPrescriptions(prescriptionsData);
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

  if (role !== 'Doctor' && role !== 'Admin') {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-600">
          Access denied. Only doctors can access this dashboard.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0">Doctor Dashboard</h1>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/prescriptions')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-lg"
            >
              + Create Prescription
            </button>
            <button
              onClick={() => navigate('/consult')}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
            >
              Consult Patients
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900">Total Prescriptions</h3>
            <p className="text-2xl font-bold text-blue-600">{prescriptions.length}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-yellow-900">Pending</h3>
            <p className="text-2xl font-bold text-yellow-600">
              {prescriptions.filter(p => p.status === 'Pending').length}
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-green-900">Completed</h3>
            <p className="text-2xl font-bold text-green-600">
              {prescriptions.filter(p => p.status === 'Collected').length}
            </p>
          </div>
        </div>

        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Prescriptions</h2>
        
        {prescriptions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No prescriptions created yet.
          </div>
        ) : (
          <div className="space-y-4">
            {prescriptions.slice(0, 10).map((prescription) => {
              // Use patientDetails if available, otherwise fallback to user lookup
              const patientName = prescription.patientDetails?.name || 
                                 (prescription.patientId && users[prescription.patientId]?.name) ||
                                 (prescription.patientId && users[prescription.patientId]?.email) ||
                                 'Unknown Patient';
              const patientEmail = prescription.patientDetails?.email || 
                                  (prescription.patientId && users[prescription.patientId]?.email) ||
                                  '';
              const pharmacist = users[prescription.pharmacistId] || {};
              
              return (
                <div key={prescription.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Patient: {patientName}
                      </h3>
                      {patientEmail && (
                        <p className="text-sm text-gray-600">
                          Email: {patientEmail}
                        </p>
                      )}
                      <p className="text-sm text-gray-600">
                        Pharmacist: {pharmacist.name || pharmacist.email || 'Not assigned'}
                      </p>
                      <p className="text-xs text-gray-500">
                        Created: {formatDate(prescription.createdAt)}
                      </p>
                    </div>
                    <span className={getStatusBadge(prescription.status)}>
                      {prescription.status}
                    </span>
                  </div>

                  <div className="text-sm text-gray-600">
                    <strong>Medicines:</strong> {prescription.medicines.map(m => m.name).join(', ')}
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

export default DoctorDashboard;