import React, { useState } from 'react';

const FirebaseTest = () => {
  const [status, setStatus] = useState('Testing Firebase connection...');
  const [error, setError] = useState(null);

  const testFirebase = async () => {
    try {
      setStatus('Testing Firebase connection...');
      setError(null);

      // Test Firebase import
      const { db } = await import('../config/firebase');
      setStatus('✅ Firebase imported successfully');

      // Test Firestore connection
      const { collection, getDocs } = await import('firebase/firestore');
      const testCollection = collection(db, 'test');
      
      // Try to read from Firestore (this will work even if collection doesn't exist)
      await getDocs(testCollection);
      setStatus('✅ Firebase Firestore connection successful');

    } catch (err) {
      console.error('Firebase test error:', err);
      setError(err.message);
      setStatus('❌ Firebase connection failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Firebase Connection Test</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <button
          onClick={testFirebase}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mb-4"
        >
          Test Firebase Connection
        </button>
        
        <div className="mb-4">
          <p className="font-medium">Status:</p>
          <p className="text-gray-700">{status}</p>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p className="font-medium">Error:</p>
            <p>{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FirebaseTest;
