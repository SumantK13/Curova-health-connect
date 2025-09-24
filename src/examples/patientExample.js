// Example usage of Firebase Firestore with offline persistence
// This file demonstrates how to use the patient service functions

import { 
  addPatient, 
  getAllPatients, 
  demonstrateOfflineCapabilities 
} from '../services/patientService';

/**
 * Example: Add a new patient
 */
export const exampleAddPatient = async () => {
  try {
    console.log('=== Adding a new patient ===');
    
    const patientData = {
      name: 'Alice Johnson',
      age: 28,
      symptoms: 'Chest pain and shortness of breath',
      phone: '+1234567890',
      email: 'alice.johnson@email.com'
    };

    const patientId = await addPatient(patientData);
    console.log('✅ Patient added with ID:', patientId);
    
    return patientId;
  } catch (error) {
    console.error('❌ Error adding patient:', error);
    throw error;
  }
};

/**
 * Example: Read all patients
 */
export const exampleGetAllPatients = async () => {
  try {
    console.log('=== Getting all patients ===');
    
    const patients = await getAllPatients();
    console.log(`✅ Retrieved ${patients.length} patients:`);
    
    patients.forEach((patient, index) => {
      console.log(`${index + 1}. ${patient.name} (Age: ${patient.age})`);
      console.log(`   Symptoms: ${patient.symptoms}`);
      console.log(`   Created: ${new Date(patient.createdAt?.toDate?.() || patient.createdAt).toLocaleString()}`);
      console.log('---');
    });
    
    return patients;
  } catch (error) {
    console.error('❌ Error getting patients:', error);
    throw error;
  }
};

/**
 * Example: Complete workflow demonstration
 */
export const exampleCompleteWorkflow = async () => {
  try {
    console.log('🚀 Starting complete patient management workflow...\n');
    
    // Step 1: Add a patient
    const patientId = await exampleAddPatient();
    
    // Step 2: Get all patients
    await exampleGetAllPatients();
    
    // Step 3: Demonstrate offline capabilities
    await demonstrateOfflineCapabilities();
    
    console.log('\n✅ Complete workflow finished successfully!');
    console.log('💡 Try disconnecting from the internet and running these functions again - they will work offline!');
    
  } catch (error) {
    console.error('❌ Workflow failed:', error);
  }
};

/**
 * Example: Offline testing
 * Run this function while offline to test offline persistence
 */
export const testOfflineFunctionality = async () => {
  try {
    console.log('📱 Testing offline functionality...');
    console.log('💡 Make sure you are offline or have disabled network access');
    
    // This should work even when offline
    const patients = await getAllPatients();
    console.log(`✅ Retrieved ${patients.length} patients while offline`);
    
    // This should also work offline (data will be cached locally)
    const newPatientId = await addPatient({
      name: 'Offline Test Patient',
      age: 25,
      symptoms: 'Testing offline functionality',
      phone: '+0987654321'
    });
    
    console.log('✅ Added patient while offline with ID:', newPatientId);
    console.log('🔄 When you go back online, this data will sync automatically!');
    
  } catch (error) {
    console.error('❌ Offline test failed:', error);
  }
};

// Export all examples for easy importing
export default {
  exampleAddPatient,
  exampleGetAllPatients,
  exampleCompleteWorkflow,
  testOfflineFunctionality,
  demonstrateOfflineCapabilities
};

