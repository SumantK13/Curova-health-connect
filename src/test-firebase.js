// Test file to verify Firebase Firestore setup
// Run this in your browser console to test the functionality

import { addPatient, getAllPatients, demonstrateOfflineCapabilities } from './services/patientService';

// Test function that you can call from browser console
window.testFirebase = async () => {
  console.log('🧪 Testing Firebase Firestore setup...');
  
  try {
    // Test 1: Add a patient
    console.log('\n1️⃣ Testing addPatient...');
    const patientId = await addPatient({
      name: 'Test Patient',
      age: 30,
      symptoms: 'Testing Firebase integration',
      phone: '+1234567890',
      email: 'test@example.com'
    });
    console.log('✅ Patient added with ID:', patientId);
    
    // Test 2: Get all patients
    console.log('\n2️⃣ Testing getAllPatients...');
    const patients = await getAllPatients();
    console.log('✅ Retrieved patients:', patients.length);
    console.log('Patients:', patients);
    
    // Test 3: Demonstrate offline capabilities
    console.log('\n3️⃣ Testing offline capabilities...');
    await demonstrateOfflineCapabilities();
    
    console.log('\n🎉 All tests passed! Firebase is working correctly.');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
};

// Auto-run test when this file is imported
console.log('📋 Firebase test functions loaded. Run window.testFirebase() in console to test.');

