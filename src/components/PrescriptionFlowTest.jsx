import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';

function PrescriptionFlowTest() {
  const { currentUser, role } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [users, setUsers] = useState({});
  const [testResults, setTestResults] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load users for display
        const usersRef = collection(db, 'users');
        const usersSnap = await getDocs(usersRef);
        const usersData = {};
        usersSnap.docs.forEach(doc => {
          usersData[doc.id] = doc.data();
        });
        setUsers(usersData);

        // Load prescriptions
        const prescriptionsRef = collection(db, 'prescriptions');
        const prescriptionsSnap = await getDocs(prescriptionsRef);
        const prescriptionsData = prescriptionsSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setPrescriptions(prescriptionsData);

        // Run tests
        runTests(prescriptionsData, usersData);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, []);

  const runTests = (prescriptionsData, usersData) => {
    const tests = [];

    // Test 1: Check if there are any prescriptions
    tests.push({
      name: 'Prescriptions Exist',
      status: prescriptionsData.length > 0 ? 'success' : 'warning',
      message: prescriptionsData.length > 0 
        ? `Found ${prescriptionsData.length} prescriptions` 
        : 'No prescriptions found in database'
    });

    // Test 2: Check if prescriptions have required fields
    if (prescriptionsData.length > 0) {
      const firstPrescription = prescriptionsData[0];
      const hasRequiredFields = firstPrescription.patientId && 
                               firstPrescription.doctorId && 
                               firstPrescription.medicines &&
                               Array.isArray(firstPrescription.medicines);
      
      tests.push({
        name: 'Prescription Structure',
        status: hasRequiredFields ? 'success' : 'error',
        message: hasRequiredFields 
          ? 'Prescriptions have required fields' 
          : 'Prescriptions missing required fields'
      });
    }

    // Test 3: Check user roles
    const doctors = Object.values(usersData).filter(user => user.role === 'Doctor');
    const pharmacists = Object.values(usersData).filter(user => user.role === 'Pharmacist');
    const patients = Object.values(usersData).filter(user => user.role === 'Patient');

    tests.push({
      name: 'User Roles',
      status: 'success',
      message: `Doctors: ${doctors.length}, Pharmacists: ${pharmacists.length}, Patients: ${patients.length}`
    });

    // Test 4: Check current user access
    tests.push({
      name: 'Current User Access',
      status: currentUser ? 'success' : 'error',
      message: currentUser 
        ? `Logged in as ${role || 'Unknown'} (${currentUser.email})` 
        : 'Not logged in'
    });

    // Test 5: Check prescription visibility
    if (role === 'Pharmacist' && prescriptionsData.length > 0) {
      tests.push({
        name: 'Pharmacist Prescription Access',
        status: 'success',
        message: `Pharmacist can see ${prescriptionsData.length} prescriptions`
      });
    }

    setTestResults(tests);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Prescription Flow Test</h1>
        
        {/* Test Results */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3">Test Results</h2>
          <div className="space-y-2">
            {testResults.map((test, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <span className="font-medium">{test.name}</span>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(test.status)}`}>
                    {test.status}
                  </span>
                  <span className="text-sm text-gray-600">{test.message}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Current User Info */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Current User</h3>
          <p><strong>Role:</strong> {role || 'Not set'}</p>
          <p><strong>Email:</strong> {currentUser?.email || 'Not logged in'}</p>
          <p><strong>UID:</strong> {currentUser?.uid || 'N/A'}</p>
        </div>

        {/* Recent Prescriptions */}
        {prescriptions.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Recent Prescriptions</h3>
            <div className="space-y-2">
              {prescriptions.slice(0, 5).map((prescription) => {
                const patient = users[prescription.patientId] || {};
                const doctor = users[prescription.doctorId] || {};
                const pharmacist = users[prescription.pharmacistId] || {};
                
                return (
                  <div key={prescription.id} className="p-3 border rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-sm">
                      <div>
                        <strong>Patient:</strong> {patient.name || patient.email || 'Unknown'}
                      </div>
                      <div>
                        <strong>Doctor:</strong> {doctor.name || doctor.email || 'Unknown'}
                      </div>
                      <div>
                        <strong>Pharmacist:</strong> {pharmacist.name || pharmacist.email || 'Not assigned'}
                      </div>
                      <div>
                        <strong>Status:</strong> 
                        <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
                          prescription.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                          prescription.status === 'Ready' ? 'bg-blue-100 text-blue-800' :
                          prescription.status === 'Collected' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {prescription.status}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      <strong>Medicines:</strong> {prescription.medicines?.map(m => m.name).join(', ') || 'None'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">How to Test the Flow:</h3>
          <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
            <li>Login as a Doctor and create a prescription</li>
            <li>Login as a Pharmacist and check the prescription dashboard</li>
            <li>Verify the prescription appears in real-time</li>
            <li>Test prescription status updates</li>
            <li>Test export functionality (CSV/PDF)</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

export default PrescriptionFlowTest;
