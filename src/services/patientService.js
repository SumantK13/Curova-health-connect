import { 
  collection, 
  addDoc, 
  getDocs, 
  getDoc,
  doc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Collection name for patients
const PATIENTS_COLLECTION = 'patients';

/**
 * Add a new patient record to Firestore
 * @param {Object} patientData - Patient information
 * @param {string} patientData.name - Patient's name
 * @param {number} patientData.age - Patient's age
 * @param {string} patientData.symptoms - Patient's symptoms
 * @param {string} [patientData.phone] - Patient's phone number (optional)
 * @param {string} [patientData.email] - Patient's email (optional)
 * @returns {Promise<string>} - Document ID of the created patient
 */
export const addPatient = async (patientData) => {
  try {
    const { name, age, symptoms, phone, email } = patientData;
    
    // Validate required fields
    if (!name || !age || !symptoms) {
      throw new Error('Name, age, and symptoms are required fields');
    }

    // Create patient document
    const patientDoc = {
      name: name.trim(),
      age: parseInt(age),
      symptoms: symptoms.trim(),
      phone: phone ? phone.trim() : '',
      email: email ? email.trim() : '',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Add document to Firestore
    const docRef = await addDoc(collection(db, PATIENTS_COLLECTION), patientDoc);
    
    console.log('Patient added successfully with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error adding patient:', error);
    throw error;
  }
};

/**
 * Get all patients from Firestore
 * @returns {Promise<Array>} - Array of patient documents with IDs
 */
export const getAllPatients = async () => {
  try {
    // Create query to order patients by creation date (newest first)
    const q = query(
      collection(db, PATIENTS_COLLECTION),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const patients = [];

    querySnapshot.forEach((doc) => {
      patients.push({
        id: doc.id,
        ...doc.data()
      });
    });

    console.log(`Retrieved ${patients.length} patients`);
    return patients;
  } catch (error) {
    console.error('Error getting patients:', error);
    throw error;
  }
};

/**
 * Get a single patient by ID
 * @param {string} patientId - Patient document ID
 * @returns {Promise<Object>} - Patient document with ID
 */
export const getPatientById = async (patientId) => {
  try {
    const patientDoc = doc(db, PATIENTS_COLLECTION, patientId);
    const patientSnapshot = await getDoc(patientDoc);
    
    if (patientSnapshot.exists()) {
      return {
        id: patientSnapshot.id,
        ...patientSnapshot.data()
      };
    } else {
      throw new Error('Patient not found');
    }
  } catch (error) {
    console.error('Error getting patient:', error);
    throw error;
  }
};

/**
 * Update a patient record
 * @param {string} patientId - Patient document ID
 * @param {Object} updateData - Fields to update
 * @returns {Promise<void>}
 */
export const updatePatient = async (patientId, updateData) => {
  try {
    const patientRef = doc(db, PATIENTS_COLLECTION, patientId);
    
    const updatedData = {
      ...updateData,
      updatedAt: new Date()
    };

    await updateDoc(patientRef, updatedData);
    console.log('Patient updated successfully');
  } catch (error) {
    console.error('Error updating patient:', error);
    throw error;
  }
};

/**
 * Delete a patient record
 * @param {string} patientId - Patient document ID
 * @returns {Promise<void>}
 */
export const deletePatient = async (patientId) => {
  try {
    const patientRef = doc(db, PATIENTS_COLLECTION, patientId);
    await deleteDoc(patientRef);
    console.log('Patient deleted successfully');
  } catch (error) {
    console.error('Error deleting patient:', error);
    throw error;
  }
};

/**
 * Listen to real-time updates for all patients
 * @param {Function} callback - Function to call when data changes
 * @returns {Function} - Unsubscribe function
 */
export const subscribeToPatients = (callback) => {
  const q = query(
    collection(db, PATIENTS_COLLECTION),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (querySnapshot) => {
    const patients = [];
    querySnapshot.forEach((doc) => {
      patients.push({
        id: doc.id,
        ...doc.data()
      });
    });
    callback(patients);
  }, (error) => {
    console.error('Error in patients subscription:', error);
  });
};

/**
 * Example usage function demonstrating offline capabilities
 */
export const demonstrateOfflineCapabilities = async () => {
  console.log('=== Demonstrating Firestore Offline Capabilities ===');
  
  try {
    // Add a patient (works offline - data is cached locally)
    const patientId = await addPatient({
      name: 'John Doe',
      age: 35,
      symptoms: 'Fever and headache',
      phone: '+1234567890',
      email: 'john@example.com'
    });
    
    console.log('✅ Patient added (works offline):', patientId);
    
    // Read patients (works offline - reads from local cache)
    const patients = await getAllPatients();
    console.log('✅ Patients retrieved (works offline):', patients.length, 'patients');
    
    // When online, data will automatically sync with Firestore
    console.log('✅ When online, all changes will sync automatically');
    
  } catch (error) {
    console.error('❌ Error in offline demonstration:', error);
  }
};
