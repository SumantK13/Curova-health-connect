import { db } from '../config/firebase';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import medicinesData from '../data/medicines.json';

export const populateInventory = async () => {
  try {
    console.log('Starting to populate inventory...');
    
    // Check if inventory already has data
    const inventoryRef = collection(db, 'inventory');
    const snapshot = await getDocs(inventoryRef);
    
    if (snapshot.empty) {
      console.log('Inventory is empty, populating with medicines data...');
      
      // Add each medicine to the inventory collection
      const promises = medicinesData.map(async (medicine) => {
        const nameLower = medicine.name.toLowerCase();
        
        // Check if medicine already exists
        const q = query(inventoryRef, where('nameLower', '==', nameLower));
        const existingSnap = await getDocs(q);
        
        if (existingSnap.empty) {
          await addDoc(inventoryRef, {
            name: medicine.name,
            nameLower: nameLower,
            quantity: medicine.quantity,
            price: medicine.price,
            available: medicine.available,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          console.log(`Added ${medicine.name} to inventory`);
        } else {
          console.log(`${medicine.name} already exists in inventory`);
        }
      });
      
      await Promise.all(promises);
      console.log('Inventory population completed successfully!');
      return { success: true, message: 'Inventory populated successfully' };
    } else {
      console.log('Inventory already has data, skipping population');
      return { success: true, message: 'Inventory already populated' };
    }
  } catch (error) {
    console.error('Error populating inventory:', error);
    return { success: false, message: error.message };
  }
};

// Function to check inventory status
export const checkInventoryStatus = async () => {
  try {
    const inventoryRef = collection(db, 'inventory');
    const snapshot = await getDocs(inventoryRef);
    
    console.log(`Inventory contains ${snapshot.size} medicines`);
    
    const medicines = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    console.log('Current inventory:', medicines);
    
    return {
      count: snapshot.size,
      medicines: medicines
    };
  } catch (error) {
    console.error('Error checking inventory status:', error);
    return { count: 0, medicines: [], error: error.message };
  }
};
