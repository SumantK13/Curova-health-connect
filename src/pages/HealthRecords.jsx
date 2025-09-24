import React, { useEffect, useMemo, useState } from 'react';
import { db } from '../config/firebase';
import { collection, doc, setDoc, deleteDoc, onSnapshot, query, orderBy, getDocs } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { QRCodeSVG } from 'qrcode.react';
import { Scanner } from '@yudiel/react-qr-scanner';

function HealthRecords() {
  const { currentUser } = useAuth();
  const [showQRCode, setShowQRCode] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [myRecords, setMyRecords] = useState([]);
  const [externalRecords, setExternalRecords] = useState([]);
  const [loadingExternal, setLoadingExternal] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [expandedRecord, setExpandedRecord] = useState(null);
  const [isOwnRecords, setIsOwnRecords] = useState(false);
  
  // Detailed health records form state
  const [detailedForm, setDetailedForm] = useState({
    fullName: '',
    age: '',
    gender: '',
    bloodGroup: '',
    height: '',
    weight: '',
    medicalHistory: '',
    currentMedications: '',
    allergies: '',
    pastSurgeries: '',
    chronicConditions: '',
    vaccinationStatus: '',
    familyMedicalHistory: '',
    smoking: '',
    alcohol: '',
    exerciseHabits: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    primaryPhysicianName: '',
    primaryPhysicianContact: ''
  });
  
  const uid = currentUser?.uid;

  const myRecordsRef = useMemo(() => (uid ? collection(db, 'users', uid, 'records') : null), [uid]);

  useEffect(() => {
    if (!myRecordsRef) return undefined;
    const q = query(myRecordsRef, orderBy('dateCreated', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMyRecords(items);
    });
    return unsub;
  }, [myRecordsRef]);

  useEffect(() => {
    function handleOnline() { setIsOnline(true); }
    function handleOffline() { setIsOnline(false); }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  async function handleSaveRecord(e) {
    e.preventDefault();
    if (!uid || !myRecordsRef) return;
    const now = new Date();
    const newDocRef = doc(myRecordsRef);
    await setDoc(newDocRef, {
      id: newDocRef.id,
      title: title.trim(),
      description: description.trim(),
      dateCreated: now.toISOString(),
    });
    setTitle('');
    setDescription('');
  }

  function handleDetailedFormChange(field, value) {
    setDetailedForm(prev => ({
      ...prev,
      [field]: value
    }));
  }

  async function handleSaveDetailedRecord(e) {
    e.preventDefault();
    if (!uid || !myRecordsRef) return;
    
    // Check if any field has data
    const hasData = Object.values(detailedForm).some(value => value.trim() !== '');
    if (!hasData) {
      alert('Please fill in at least one field before saving.');
      return;
    }

    const now = new Date();
    const newDocRef = doc(myRecordsRef);
    await setDoc(newDocRef, {
      id: newDocRef.id,
      title: 'Detailed Health Record',
      description: `Comprehensive health record saved on ${now.toLocaleDateString()}`,
      dateCreated: now.toISOString(),
      type: 'detailed',
      detailedData: detailedForm
    });
    
    // Reset form after successful save
    setDetailedForm({
      fullName: '',
      age: '',
      gender: '',
      bloodGroup: '',
      height: '',
      weight: '',
      medicalHistory: '',
      currentMedications: '',
      allergies: '',
      pastSurgeries: '',
      chronicConditions: '',
      vaccinationStatus: '',
      familyMedicalHistory: '',
      smoking: '',
      alcohol: '',
      exerciseHabits: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
      primaryPhysicianName: '',
      primaryPhysicianContact: ''
    });
    
    alert('Detailed health record saved successfully!');
  }

  function handleGenerateQR() {
    setShowQRCode((v) => !v);
  }

  function handleScanQR() {
    setScanning(true);
    setExternalRecords([]);
  }

  async function fetchExternalRecords(scannedUid) {
    try {
      console.log('fetchExternalRecords called with UID:', scannedUid);
      console.log('Current user UID:', uid);
      setLoadingExternal(true);
      
      // Check if user is scanning their own QR code
      if (scannedUid === uid) {
        console.log('Scanning own QR code');
        // If scanning own QR, fetch own records and auto-download
        setIsOwnRecords(true);
        const recRef = collection(db, 'users', scannedUid, 'records');
        const q = query(recRef, orderBy('dateCreated', 'desc'));
        const snap = await getDocs(q);
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        console.log('Found own records:', items.length);
        setExternalRecords(items);
        
        // Auto-download own records
        if (items.length > 0) {
          setTimeout(() => {
            downloadHealthRecords(items, true);
            alert('You scanned your own QR code! Your health records have been downloaded automatically.');
          }, 1000);
        } else {
          alert('You scanned your own QR code, but you have no health records yet.');
        }
      } else {
        console.log('Scanning external QR code');
        // Normal external record fetching
        setIsOwnRecords(false);
        const recRef = collection(db, 'users', scannedUid, 'records');
        const q = query(recRef, orderBy('dateCreated', 'desc'));
        const snap = await getDocs(q);
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        console.log('Found external records:', items.length);
        setExternalRecords(items);
        
        if (items.length === 0) {
          alert('No health records found for this QR code.');
        }
      }
    } catch (error) {
      console.error('Error fetching external records:', error);
      alert('Error fetching records. Please try again.');
    } finally {
      setLoadingExternal(false);
    }
  }

  async function handleDeleteRecord(recordId) {
    if (!uid) return;
    try {
      await deleteDoc(doc(db, 'users', uid, 'records', recordId));
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert('Failed to delete record.');
    }
  }

  function downloadQr() {
    const svg = document.querySelector('#user-uid-qr svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'my-health-id-qr.svg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function downloadHealthRecords(records, isMyRecords = true) {
    if (!records || records.length === 0) {
      alert('No records to download.');
      return;
    }

    const timestamp = new Date().toISOString().split('T')[0];
    const filename = isMyRecords ? `my-health-records-${timestamp}.txt` : `shared-health-records-${timestamp}.txt`;
    
    let content = `HEALTH RECORDS EXPORT\n`;
    content += `Generated on: ${new Date().toLocaleString()}\n`;
    content += `Total Records: ${records.length}\n`;
    content += `${'='.repeat(50)}\n\n`;

    records.forEach((record, index) => {
      content += `RECORD ${index + 1}\n`;
      content += `${'-'.repeat(20)}\n`;
      content += `Title: ${record.title}\n`;
      content += `Description: ${record.description}\n`;
      content += `Date Created: ${new Date(record.dateCreated).toLocaleString()}\n`;
      
      if (record.type === 'detailed' && record.detailedData) {
        content += `Type: Detailed Health Record\n`;
        content += `\nDETAILED INFORMATION:\n`;
        
        const data = record.detailedData;
        if (data.fullName) content += `Full Name: ${data.fullName}\n`;
        if (data.age) content += `Age: ${data.age}\n`;
        if (data.gender) content += `Gender: ${data.gender}\n`;
        if (data.bloodGroup) content += `Blood Group: ${data.bloodGroup}\n`;
        if (data.height) content += `Height: ${data.height} cm\n`;
        if (data.weight) content += `Weight: ${data.weight} kg\n`;
        if (data.medicalHistory) content += `Medical History: ${data.medicalHistory}\n`;
        if (data.currentMedications) content += `Current Medications: ${data.currentMedications}\n`;
        if (data.allergies) content += `Allergies: ${data.allergies}\n`;
        if (data.pastSurgeries) content += `Past Surgeries: ${data.pastSurgeries}\n`;
        if (data.chronicConditions) content += `Chronic Conditions: ${data.chronicConditions}\n`;
        if (data.vaccinationStatus) content += `Vaccination Status: ${data.vaccinationStatus}\n`;
        if (data.familyMedicalHistory) content += `Family Medical History: ${data.familyMedicalHistory}\n`;
        if (data.smoking) content += `Smoking: ${data.smoking}\n`;
        if (data.alcohol) content += `Alcohol: ${data.alcohol}\n`;
        if (data.exerciseHabits) content += `Exercise Habits: ${data.exerciseHabits}\n`;
        if (data.emergencyContactName) content += `Emergency Contact: ${data.emergencyContactName}\n`;
        if (data.emergencyContactNumber) content += `Emergency Contact Number: ${data.emergencyContactNumber}\n`;
        if (data.primaryPhysicianName) content += `Primary Physician: ${data.primaryPhysicianName}\n`;
        if (data.primaryPhysicianContact) content += `Primary Physician Contact: ${data.primaryPhysicianContact}\n`;
      } else {
        content += `Type: Quick Record\n`;
      }
      
      content += `\n${'='.repeat(50)}\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function downloadSingleRecord(record) {
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `health-record-${timestamp}.txt`;
    
    let content = `HEALTH RECORD EXPORT\n`;
    content += `Generated on: ${new Date().toLocaleString()}\n`;
    content += `${'='.repeat(50)}\n\n`;
    
    content += `Title: ${record.title}\n`;
    content += `Description: ${record.description}\n`;
    content += `Date Created: ${new Date(record.dateCreated).toLocaleString()}\n`;
    
    if (record.type === 'detailed' && record.detailedData) {
      content += `Type: Detailed Health Record\n`;
      content += `\nDETAILED INFORMATION:\n`;
      
      const data = record.detailedData;
      if (data.fullName) content += `Full Name: ${data.fullName}\n`;
      if (data.age) content += `Age: ${data.age}\n`;
      if (data.gender) content += `Gender: ${data.gender}\n`;
      if (data.bloodGroup) content += `Blood Group: ${data.bloodGroup}\n`;
      if (data.height) content += `Height: ${data.height} cm\n`;
      if (data.weight) content += `Weight: ${data.weight} kg\n`;
      if (data.medicalHistory) content += `Medical History: ${data.medicalHistory}\n`;
      if (data.currentMedications) content += `Current Medications: ${data.currentMedications}\n`;
      if (data.allergies) content += `Allergies: ${data.allergies}\n`;
      if (data.pastSurgeries) content += `Past Surgeries: ${data.pastSurgeries}\n`;
      if (data.chronicConditions) content += `Chronic Conditions: ${data.chronicConditions}\n`;
      if (data.vaccinationStatus) content += `Vaccination Status: ${data.vaccinationStatus}\n`;
      if (data.familyMedicalHistory) content += `Family Medical History: ${data.familyMedicalHistory}\n`;
      if (data.smoking) content += `Smoking: ${data.smoking}\n`;
      if (data.alcohol) content += `Alcohol: ${data.alcohol}\n`;
      if (data.exerciseHabits) content += `Exercise Habits: ${data.exerciseHabits}\n`;
      if (data.emergencyContactName) content += `Emergency Contact: ${data.emergencyContactName}\n`;
      if (data.emergencyContactNumber) content += `Emergency Contact Number: ${data.emergencyContactNumber}\n`;
      if (data.primaryPhysicianName) content += `Primary Physician: ${data.primaryPhysicianName}\n`;
      if (data.primaryPhysicianContact) content += `Primary Physician Contact: ${data.primaryPhysicianContact}\n`;
    } else {
      content += `Type: Quick Record\n`;
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-7xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Health Records</h1>
        {/* Offline Badge */}
        <div className="flex items-center justify-end mb-6">
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${isOnline ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-800'}`}>
            {isOnline ? 'Online - Offline mode enabled' : 'Offline mode enabled'}
          </span>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Left Column - Detailed Health Records Form (3/4 width) */}
          <div className="md:col-span-3">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">Detailed Health Records</h2>
              <div>
                <form onSubmit={handleSaveDetailedRecord} className="space-y-4">
                  {/* Personal Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        value={detailedForm.fullName}
                        onChange={(e) => handleDetailedFormChange('fullName', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Enter full name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                      <input
                        type="number"
                        value={detailedForm.age}
                        onChange={(e) => handleDetailedFormChange('age', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Enter age"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                      <select
                        value={detailedForm.gender}
                        onChange={(e) => handleDetailedFormChange('gender', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="">Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                      <select
                        value={detailedForm.bloodGroup}
                        onChange={(e) => handleDetailedFormChange('bloodGroup', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="">Select blood group</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
                      <input
                        type="number"
                        value={detailedForm.height}
                        onChange={(e) => handleDetailedFormChange('height', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Enter height in cm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                      <input
                        type="number"
                        value={detailedForm.weight}
                        onChange={(e) => handleDetailedFormChange('weight', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Enter weight in kg"
                      />
                    </div>
                  </div>

                  {/* Medical Information */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Medical History</label>
                    <textarea
                      value={detailedForm.medicalHistory}
                      onChange={(e) => handleDetailedFormChange('medicalHistory', e.target.value)}
                      rows={3}
                      className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Enter medical history"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Medications</label>
                    <textarea
                      value={detailedForm.currentMedications}
                      onChange={(e) => handleDetailedFormChange('currentMedications', e.target.value)}
                      rows={3}
                      className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="List current medications"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
                    <textarea
                      value={detailedForm.allergies}
                      onChange={(e) => handleDetailedFormChange('allergies', e.target.value)}
                      rows={2}
                      className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="List known allergies"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Past Surgeries</label>
                    <textarea
                      value={detailedForm.pastSurgeries}
                      onChange={(e) => handleDetailedFormChange('pastSurgeries', e.target.value)}
                      rows={2}
                      className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="List past surgeries"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Chronic Conditions</label>
                    <textarea
                      value={detailedForm.chronicConditions}
                      onChange={(e) => handleDetailedFormChange('chronicConditions', e.target.value)}
                      rows={2}
                      className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="List chronic conditions"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Vaccination Status</label>
                    <textarea
                      value={detailedForm.vaccinationStatus}
                      onChange={(e) => handleDetailedFormChange('vaccinationStatus', e.target.value)}
                      rows={2}
                      className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="List vaccination status"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Family Medical History</label>
                    <textarea
                      value={detailedForm.familyMedicalHistory}
                      onChange={(e) => handleDetailedFormChange('familyMedicalHistory', e.target.value)}
                      rows={2}
                      className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="List family medical history"
                    />
                  </div>

                  {/* Lifestyle Information */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Smoking</label>
                      <select
                        value={detailedForm.smoking}
                        onChange={(e) => handleDetailedFormChange('smoking', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="">Select</option>
                        <option value="never">Never</option>
                        <option value="former">Former</option>
                        <option value="current">Current</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Alcohol</label>
                      <select
                        value={detailedForm.alcohol}
                        onChange={(e) => handleDetailedFormChange('alcohol', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="">Select</option>
                        <option value="never">Never</option>
                        <option value="occasional">Occasional</option>
                        <option value="regular">Regular</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Exercise Habits</label>
                      <select
                        value={detailedForm.exerciseHabits}
                        onChange={(e) => handleDetailedFormChange('exerciseHabits', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="">Select</option>
                        <option value="sedentary">Sedentary</option>
                        <option value="light">Light</option>
                        <option value="moderate">Moderate</option>
                        <option value="active">Active</option>
                      </select>
                    </div>
                  </div>

                  {/* Emergency Contact */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact Name</label>
                      <input
                        type="text"
                        value={detailedForm.emergencyContactName}
                        onChange={(e) => handleDetailedFormChange('emergencyContactName', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Emergency contact name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact Number</label>
                      <input
                        type="tel"
                        value={detailedForm.emergencyContactNumber}
                        onChange={(e) => handleDetailedFormChange('emergencyContactNumber', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Emergency contact number"
                      />
                    </div>
                  </div>

                  {/* Primary Physician */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Primary Physician Name</label>
                      <input
                        type="text"
                        value={detailedForm.primaryPhysicianName}
                        onChange={(e) => handleDetailedFormChange('primaryPhysicianName', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Primary physician name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Primary Physician Contact</label>
                      <input
                        type="tel"
                        value={detailedForm.primaryPhysicianContact}
                        onChange={(e) => handleDetailedFormChange('primaryPhysicianContact', e.target.value)}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Primary physician contact"
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                    >
                      Save Detailed Records
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Right Column - Existing Content (1/4 width) */}
          <div className="md:col-span-1">
            <div className="space-y-6">
              {/* Add Record Form */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Record</h3>
                <form onSubmit={handleSaveRecord} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <button
                    type="submit"
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                    disabled={!uid}
                  >
                    Save Record
                  </button>
                </form>
              </div>
              
              {/* QR Code Section */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-green-900 mb-4">Digital Health ID</h3>
                  <button
                    onClick={handleGenerateQR}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg mb-4"
                  >
                    Generate QR Code
                  </button>
                  
                  {showQRCode && uid && (
                    <div className="bg-white border border-green-300 rounded-lg p-4" id="user-uid-qr">
                      <div className="text-center">
                        <QRCodeSVG value={uid} size={128} className="mx-auto" />
                        <p className="text-xs text-gray-500 mt-2 break-all">UID: {uid}</p>
                        <button
                          onClick={downloadQr}
                          className="mt-3 bg-gray-800 hover:bg-gray-900 text-white text-sm font-medium py-2 px-4 rounded-lg"
                        >
                          Download QR
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Scan QR Section */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-blue-900 mb-4">Scan QR Code</h3>
                  {!scanning ? (
                    <div className="space-y-2">
                      <button
                        onClick={handleScanQR}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
                      >
                        Scan QR Code
                      </button>
                      {uid && (
                        <button
                          onClick={() => {
                            console.log('Testing with own UID:', uid);
                            fetchExternalRecords(uid);
                          }}
                          className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 text-sm"
                        >
                          Test with My QR Code
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="max-w-full">
                        <Scanner
                          onDecode={(result) => {
                            console.log('QR Code scanned:', result);
                            if (!result) {
                              console.log('No result from QR scan');
                              return;
                            }
                            const scanned = String(result).trim();
                            console.log('Processed QR result:', scanned);
                            if (!scanned || scanned.length < 8) {
                              // eslint-disable-next-line no-alert
                              alert('Invalid QR code. Please scan a valid health record QR code.');
                              return;
                            }
                            setScanning(false);
                            console.log('Fetching records for UID:', scanned);
                            fetchExternalRecords(scanned);
                          }}
                          onError={(error) => {
                            console.error('QR Scanner error:', error);
                            // eslint-disable-next-line no-alert
                            alert('Failed to access camera or read QR. Please ensure camera permissions are granted.');
                          }}
                          constraints={{
                            facingMode: 'environment'
                          }}
                          styles={{
                            container: {
                              width: '100%',
                              height: '300px'
                            }
                          }}
                        />
                      </div>
                      <button
                        onClick={() => setScanning(false)}
                        className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  <p className="text-blue-700 mt-3 text-xs">
                    Scan other patients' QR codes to view their health records (with permission)
                  </p>
                </div>
              </div>

              {/* Records Sections */}
              <div className="space-y-4">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">My Records</h3>
                    {myRecords.length > 0 && (
                      <button
                        onClick={() => downloadHealthRecords(myRecords, true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 px-3 rounded-lg transition-colors duration-200"
                      >
                        Download All
                      </button>
                    )}
                  </div>
                  <div className="space-y-3 max-h-48 overflow-y-auto">
                    {myRecords.length === 0 && (
                      <p className="text-sm text-gray-500">No records yet. Add one above.</p>
                    )}
                    {myRecords.map((record) => (
                      <div key={record.id} className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow duration-200">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-gray-900 text-sm">{record.title}</h4>
                              {record.type === 'detailed' && (
                                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Detailed</span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600">{record.description}</p>
                            <p className="text-xs text-gray-500 mt-1">{new Date(record.dateCreated).toLocaleString()}</p>
                            
                            {record.type === 'detailed' && record.detailedData && (
                              <div className="mt-2">
                                <button
                                  onClick={() => setExpandedRecord(expandedRecord === record.id ? null : record.id)}
                                  className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                                >
                                  {expandedRecord === record.id ? 'Hide Details' : 'View Details'}
                                </button>
                                
                                {expandedRecord === record.id && (
                                  <div className="mt-3 p-3 bg-gray-50 rounded-lg text-xs">
                                    <div className="grid grid-cols-1 gap-2">
                                      {record.detailedData.fullName && (
                                        <div><span className="font-medium">Name:</span> {record.detailedData.fullName}</div>
                                      )}
                                      {record.detailedData.age && (
                                        <div><span className="font-medium">Age:</span> {record.detailedData.age}</div>
                                      )}
                                      {record.detailedData.gender && (
                                        <div><span className="font-medium">Gender:</span> {record.detailedData.gender}</div>
                                      )}
                                      {record.detailedData.bloodGroup && (
                                        <div><span className="font-medium">Blood Group:</span> {record.detailedData.bloodGroup}</div>
                                      )}
                                      {record.detailedData.height && (
                                        <div><span className="font-medium">Height:</span> {record.detailedData.height} cm</div>
                                      )}
                                      {record.detailedData.weight && (
                                        <div><span className="font-medium">Weight:</span> {record.detailedData.weight} kg</div>
                                      )}
                                      {record.detailedData.medicalHistory && (
                                        <div><span className="font-medium">Medical History:</span> {record.detailedData.medicalHistory}</div>
                                      )}
                                      {record.detailedData.currentMedications && (
                                        <div><span className="font-medium">Current Medications:</span> {record.detailedData.currentMedications}</div>
                                      )}
                                      {record.detailedData.allergies && (
                                        <div><span className="font-medium">Allergies:</span> {record.detailedData.allergies}</div>
                                      )}
                                      {record.detailedData.pastSurgeries && (
                                        <div><span className="font-medium">Past Surgeries:</span> {record.detailedData.pastSurgeries}</div>
                                      )}
                                      {record.detailedData.chronicConditions && (
                                        <div><span className="font-medium">Chronic Conditions:</span> {record.detailedData.chronicConditions}</div>
                                      )}
                                      {record.detailedData.vaccinationStatus && (
                                        <div><span className="font-medium">Vaccination Status:</span> {record.detailedData.vaccinationStatus}</div>
                                      )}
                                      {record.detailedData.familyMedicalHistory && (
                                        <div><span className="font-medium">Family Medical History:</span> {record.detailedData.familyMedicalHistory}</div>
                                      )}
                                      {record.detailedData.smoking && (
                                        <div><span className="font-medium">Smoking:</span> {record.detailedData.smoking}</div>
                                      )}
                                      {record.detailedData.alcohol && (
                                        <div><span className="font-medium">Alcohol:</span> {record.detailedData.alcohol}</div>
                                      )}
                                      {record.detailedData.exerciseHabits && (
                                        <div><span className="font-medium">Exercise Habits:</span> {record.detailedData.exerciseHabits}</div>
                                      )}
                                      {record.detailedData.emergencyContactName && (
                                        <div><span className="font-medium">Emergency Contact:</span> {record.detailedData.emergencyContactName}</div>
                                      )}
                                      {record.detailedData.emergencyContactNumber && (
                                        <div><span className="font-medium">Emergency Number:</span> {record.detailedData.emergencyContactNumber}</div>
                                      )}
                                      {record.detailedData.primaryPhysicianName && (
                                        <div><span className="font-medium">Primary Physician:</span> {record.detailedData.primaryPhysicianName}</div>
                                      )}
                                      {record.detailedData.primaryPhysicianContact && (
                                        <div><span className="font-medium">Physician Contact:</span> {record.detailedData.primaryPhysicianContact}</div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2 ml-2">
                            <button
                              onClick={() => downloadSingleRecord(record)}
                              className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                            >
                              Download
                            </button>
                            <button
                              onClick={() => handleDeleteRecord(record.id)}
                              className="text-red-600 hover:text-red-700 text-xs font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-gray-900">Shared Records</h3>
                      {isOwnRecords && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                          Your Own Records
                        </span>
                      )}
                    </div>
                    {externalRecords.length > 0 && (
                      <button
                        onClick={() => downloadHealthRecords(externalRecords, isOwnRecords)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 px-3 rounded-lg transition-colors duration-200"
                      >
                        Download All
                      </button>
                    )}
                  </div>
                  {loadingExternal && <p className="text-sm text-gray-500">Loading...</p>}
                  {isOwnRecords && externalRecords.length > 0 && (
                    <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-800 font-medium">
                        🎉 You scanned your own QR code! Your health records have been automatically downloaded.
                      </p>
                    </div>
                  )}
                  <div className="space-y-3 max-h-48 overflow-y-auto">
                    {!loadingExternal && externalRecords.length === 0 && !isOwnRecords && (
                      <p className="text-sm text-gray-500">Scan a QR to view their records.</p>
                    )}
                    {!loadingExternal && externalRecords.length === 0 && isOwnRecords && (
                      <p className="text-sm text-gray-500">You have no health records yet. Create some using the form above.</p>
                    )}
                    {externalRecords.map((record) => (
                      <div key={record.id} className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow duration-200">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-gray-900 text-sm">{record.title}</h4>
                              {record.type === 'detailed' && (
                                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Detailed</span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600">{record.description}</p>
                            <p className="text-xs text-gray-500 mt-1">{new Date(record.dateCreated).toLocaleString()}</p>
                            
                            {record.type === 'detailed' && record.detailedData && (
                              <div className="mt-2">
                                <button
                                  onClick={() => setExpandedRecord(expandedRecord === record.id ? null : record.id)}
                                  className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                                >
                                  {expandedRecord === record.id ? 'Hide Details' : 'View Details'}
                                </button>
                                
                                {expandedRecord === record.id && (
                                  <div className="mt-3 p-3 bg-gray-50 rounded-lg text-xs">
                                    <div className="grid grid-cols-1 gap-2">
                                      {record.detailedData.fullName && (
                                        <div><span className="font-medium">Name:</span> {record.detailedData.fullName}</div>
                                      )}
                                      {record.detailedData.age && (
                                        <div><span className="font-medium">Age:</span> {record.detailedData.age}</div>
                                      )}
                                      {record.detailedData.gender && (
                                        <div><span className="font-medium">Gender:</span> {record.detailedData.gender}</div>
                                      )}
                                      {record.detailedData.bloodGroup && (
                                        <div><span className="font-medium">Blood Group:</span> {record.detailedData.bloodGroup}</div>
                                      )}
                                      {record.detailedData.height && (
                                        <div><span className="font-medium">Height:</span> {record.detailedData.height} cm</div>
                                      )}
                                      {record.detailedData.weight && (
                                        <div><span className="font-medium">Weight:</span> {record.detailedData.weight} kg</div>
                                      )}
                                      {record.detailedData.medicalHistory && (
                                        <div><span className="font-medium">Medical History:</span> {record.detailedData.medicalHistory}</div>
                                      )}
                                      {record.detailedData.currentMedications && (
                                        <div><span className="font-medium">Current Medications:</span> {record.detailedData.currentMedications}</div>
                                      )}
                                      {record.detailedData.allergies && (
                                        <div><span className="font-medium">Allergies:</span> {record.detailedData.allergies}</div>
                                      )}
                                      {record.detailedData.pastSurgeries && (
                                        <div><span className="font-medium">Past Surgeries:</span> {record.detailedData.pastSurgeries}</div>
                                      )}
                                      {record.detailedData.chronicConditions && (
                                        <div><span className="font-medium">Chronic Conditions:</span> {record.detailedData.chronicConditions}</div>
                                      )}
                                      {record.detailedData.vaccinationStatus && (
                                        <div><span className="font-medium">Vaccination Status:</span> {record.detailedData.vaccinationStatus}</div>
                                      )}
                                      {record.detailedData.familyMedicalHistory && (
                                        <div><span className="font-medium">Family Medical History:</span> {record.detailedData.familyMedicalHistory}</div>
                                      )}
                                      {record.detailedData.smoking && (
                                        <div><span className="font-medium">Smoking:</span> {record.detailedData.smoking}</div>
                                      )}
                                      {record.detailedData.alcohol && (
                                        <div><span className="font-medium">Alcohol:</span> {record.detailedData.alcohol}</div>
                                      )}
                                      {record.detailedData.exerciseHabits && (
                                        <div><span className="font-medium">Exercise Habits:</span> {record.detailedData.exerciseHabits}</div>
                                      )}
                                      {record.detailedData.emergencyContactName && (
                                        <div><span className="font-medium">Emergency Contact:</span> {record.detailedData.emergencyContactName}</div>
                                      )}
                                      {record.detailedData.emergencyContactNumber && (
                                        <div><span className="font-medium">Emergency Number:</span> {record.detailedData.emergencyContactNumber}</div>
                                      )}
                                      {record.detailedData.primaryPhysicianName && (
                                        <div><span className="font-medium">Primary Physician:</span> {record.detailedData.primaryPhysicianName}</div>
                                      )}
                                      {record.detailedData.primaryPhysicianContact && (
                                        <div><span className="font-medium">Physician Contact:</span> {record.detailedData.primaryPhysicianContact}</div>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => downloadSingleRecord(record)}
                            className="text-blue-600 hover:text-blue-700 text-xs font-medium ml-2"
                          >
                            Download
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HealthRecords; 