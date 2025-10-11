import React, { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, getDocs, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { populateInventory, checkInventoryStatus } from '../utils/populateInventory';

function FirebaseConnectionTest() {
  const [connectionStatus, setConnectionStatus] = useState('Testing...');
  const [inventoryStatus, setInventoryStatus] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const runConnectionTests = async () => {
    setLoading(true);
    setTestResults([]);
    
    const tests = [];

    // Test 1: Basic Firestore connection
    try {
      const testRef = collection(db, 'test');
      await getDocs(testRef);
      tests.push({ name: 'Firestore Connection', status: 'success', message: 'Connected to Firestore' });
      setConnectionStatus('Connected');
    } catch (error) {
      tests.push({ name: 'Firestore Connection', status: 'error', message: error.message });
      setConnectionStatus('Failed');
    }

    // Test 2: Check users collection
    try {
      const usersRef = collection(db, 'users');
      const usersSnap = await getDocs(usersRef);
      tests.push({ 
        name: 'Users Collection', 
        status: 'success', 
        message: `Found ${usersSnap.size} users` 
      });
    } catch (error) {
      tests.push({ name: 'Users Collection', status: 'error', message: error.message });
    }

    // Test 3: Check prescriptions collection
    try {
      const prescriptionsRef = collection(db, 'prescriptions');
      const prescriptionsSnap = await getDocs(prescriptionsRef);
      tests.push({ 
        name: 'Prescriptions Collection', 
        status: 'success', 
        message: `Found ${prescriptionsSnap.size} prescriptions` 
      });
    } catch (error) {
      tests.push({ name: 'Prescriptions Collection', status: 'error', message: error.message });
    }

    // Test 4: Check inventory collection
    try {
      const inventoryRef = collection(db, 'inventory');
      const inventorySnap = await getDocs(inventoryRef);
      tests.push({ 
        name: 'Inventory Collection', 
        status: 'success', 
        message: `Found ${inventorySnap.size} medicines` 
      });
    } catch (error) {
      tests.push({ name: 'Inventory Collection', status: 'error', message: error.message });
    }

    setTestResults(tests);
    setLoading(false);
  };

  const populateInventoryData = async () => {
    setLoading(true);
    try {
      const result = await populateInventory();
      setTestResults(prev => [...prev, {
        name: 'Populate Inventory',
        status: result.success ? 'success' : 'error',
        message: result.message
      }]);
      
      // Refresh inventory status
      const status = await checkInventoryStatus();
      setInventoryStatus(status);
    } catch (error) {
      setTestResults(prev => [...prev, {
        name: 'Populate Inventory',
        status: 'error',
        message: error.message
      }]);
    }
    setLoading(false);
  };

  const checkInventory = async () => {
    setLoading(true);
    try {
      const status = await checkInventoryStatus();
      setInventoryStatus(status);
      setTestResults(prev => [...prev, {
        name: 'Check Inventory',
        status: 'success',
        message: `Found ${status.count} medicines`
      }]);
    } catch (error) {
      setTestResults(prev => [...prev, {
        name: 'Check Inventory',
        status: 'error',
        message: error.message
      }]);
    }
    setLoading(false);
  };

  useEffect(() => {
    runConnectionTests();
    checkInventory();
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Firebase Connection Diagnostics</h1>
        
        {/* Connection Status */}
        <div className="mb-6 p-4 rounded-lg border">
          <h2 className="text-lg font-semibold mb-2">Connection Status</h2>
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            connectionStatus === 'Connected' 
              ? 'bg-green-100 text-green-800' 
              : connectionStatus === 'Failed'
              ? 'bg-red-100 text-red-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            {connectionStatus}
          </div>
        </div>

        {/* Test Results */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3">Test Results</h2>
          <div className="space-y-2">
            {testResults.map((test, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <span className="font-medium">{test.name}</span>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    test.status === 'success' 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {test.status}
                  </span>
                  <span className="text-sm text-gray-600">{test.message}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inventory Status */}
        {inventoryStatus && (
          <div className="mb-6 p-4 rounded-lg border">
            <h2 className="text-lg font-semibold mb-3">Inventory Status</h2>
            <p className="text-gray-600 mb-2">Total medicines: {inventoryStatus.count}</p>
            {inventoryStatus.medicines.length > 0 && (
              <div className="max-h-40 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  {inventoryStatus.medicines.map((medicine, index) => (
                    <div key={index} className="p-2 bg-gray-50 rounded">
                      <span className="font-medium">{medicine.name}</span>
                      <span className="text-gray-500 ml-2">(Qty: {medicine.quantity})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={runConnectionTests}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Run Tests'}
          </button>
          
          <button
            onClick={populateInventoryData}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Populating...' : 'Populate Inventory'}
          </button>
          
          <button
            onClick={checkInventory}
            disabled={loading}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
          >
            {loading ? 'Checking...' : 'Check Inventory'}
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Troubleshooting Steps:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>1. If connection fails, check your internet connection</li>
            <li>2. If Firestore rules error, make sure you're logged in</li>
            <li>3. If inventory is empty, click "Populate Inventory" to add medicines</li>
            <li>4. Check browser console for detailed error messages</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default FirebaseConnectionTest;
