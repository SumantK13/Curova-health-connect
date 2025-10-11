import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, getDocs, orderBy, limit, startAfter } from 'firebase/firestore';

function PharmacistDashboard() {
  const { currentUser, role } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [pageSize] = useState(10);
  const [newPrescriptionCount, setNewPrescriptionCount] = useState(0);

  useEffect(() => {
    if (!currentUser || role !== 'Pharmacist') return;

    // Load users data first
    loadUsers();

    // Load initial prescriptions with pagination
    loadPrescriptions();

    // Set up real-time listener for new prescriptions
    const prescriptionsRef = collection(db, 'prescriptions');
    let realtimeQuery = query(prescriptionsRef, orderBy('createdAt', 'desc'), limit(1));
    
    if (statusFilter !== 'All') {
      realtimeQuery = query(prescriptionsRef, where('status', '==', statusFilter), orderBy('createdAt', 'desc'), limit(1));
    }

    const unsubscribe = onSnapshot(realtimeQuery, (snapshot) => {
      if (!snapshot.empty) {
        const latestPrescription = snapshot.docs[0];
        const latestData = { id: latestPrescription.id, ...latestPrescription.data() };
        
        // Check if this is a new prescription not already in our list
        setPrescriptions(currentPrescriptions => {
          const exists = currentPrescriptions.some(p => p.id === latestData.id);
          if (!exists && latestData.createdAt) {
            // Add new prescription to the beginning of the list
            setNewPrescriptionCount(prev => prev + 1);
            return [latestData, ...currentPrescriptions];
          }
          return currentPrescriptions;
        });
      }
    }, (error) => {
      console.error('Error in real-time listener:', error);
    });

    return () => unsubscribe();
  }, [currentUser, role, statusFilter]);

  // Reset pagination when status filter changes
  useEffect(() => {
    setPrescriptions([]);
    setLastDoc(null);
    setHasMore(true);
    loadPrescriptions();
  }, [statusFilter]);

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

  const loadPrescriptions = async (isLoadMore = false) => {
    try {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const prescriptionsRef = collection(db, 'prescriptions');
      let q = query(
        prescriptionsRef,
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      );

      // Apply status filter
      if (statusFilter !== 'All') {
        q = query(prescriptionsRef, where('status', '==', statusFilter), orderBy('createdAt', 'desc'), limit(pageSize));
      }

      // Apply pagination
      if (isLoadMore && lastDoc) {
        q = query(prescriptionsRef, orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(pageSize));
        if (statusFilter !== 'All') {
          q = query(prescriptionsRef, where('status', '==', statusFilter), orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(pageSize));
        }
      }

      const snapshot = await getDocs(q);
      const prescriptionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      if (isLoadMore) {
        setPrescriptions(prev => [...prev, ...prescriptionsData]);
      } else {
        setPrescriptions(prescriptionsData);
      }

      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === pageSize);

    } catch (error) {
      console.error('Error loading prescriptions:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMorePrescriptions = () => {
    if (hasMore && !loadingMore) {
      loadPrescriptions(true);
    }
  };

  const updatePrescriptionStatus = async (prescriptionId, newStatus) => {
    setUpdating({ ...updating, [prescriptionId]: true });
    
    try {
      const prescriptionRef = doc(db, 'prescriptions', prescriptionId);
      await updateDoc(prescriptionRef, {
        status: newStatus,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error updating prescription:', error);
    } finally {
      setUpdating({ ...updating, [prescriptionId]: false });
    }
  };

  const exportToCSV = (prescription) => {
    const patient = users[prescription.patientId] || {};
    const doctor = users[prescription.doctorId] || {};
    
    const csvContent = [
      ['Prescription ID', 'Patient Name', 'Patient Email', 'Doctor Name', 'Doctor Email', 'Medicine Name', 'Dosage', 'Quantity', 'Duration', 'Notes', 'Status', 'Created Date'],
      ...prescription.medicines.map(medicine => [
        prescription.id,
        patient.name || patient.email || 'Unknown',
        patient.email || '',
        doctor.name || doctor.email || 'Unknown',
        doctor.email || '',
        medicine.name,
        medicine.dosage,
        medicine.quantity || '',
        medicine.duration,
        prescription.notes || '',
        prescription.status,
        formatDate(prescription.createdAt)
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `prescription_${prescription.id}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = (prescription) => {
    const patient = users[prescription.patientId] || {};
    const doctor = users[prescription.doctorId] || {};
    
    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Prescription - ${prescription.id}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
            .section { margin: 20px 0; }
            .medicine { border: 1px solid #ddd; padding: 10px; margin: 10px 0; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>PRESCRIPTION</h1>
            <p>ID: ${prescription.id}</p>
            <p>Date: ${formatDate(prescription.createdAt)}</p>
          </div>
          
          <div class="section">
            <h3>Patient Information</h3>
            <p><strong>Name:</strong> ${patient.name || patient.email || 'Unknown'}</p>
            <p><strong>Email:</strong> ${patient.email || ''}</p>
          </div>
          
          <div class="section">
            <h3>Doctor Information</h3>
            <p><strong>Name:</strong> ${doctor.name || doctor.email || 'Unknown'}</p>
            <p><strong>Email:</strong> ${doctor.email || ''}</p>
          </div>
          
          <div class="section">
            <h3>Medicines</h3>
            ${prescription.medicines.map(medicine => `
              <div class="medicine">
                <p><strong>Medicine:</strong> ${medicine.name}</p>
                <p><strong>Dosage:</strong> ${medicine.dosage}</p>
                <p><strong>Quantity:</strong> ${medicine.quantity || ''}</p>
                <p><strong>Duration:</strong> ${medicine.duration}</p>
              </div>
            `).join('')}
          </div>
          
          ${prescription.notes ? `
            <div class="section">
              <h3>Notes</h3>
              <p>${prescription.notes}</p>
            </div>
          ` : ''}
          
          <div class="section">
            <h3>Status</h3>
            <p><strong>${prescription.status}</strong></p>
          </div>
          
          <div class="footer">
            <p>Generated on ${new Date().toLocaleDateString()}</p>
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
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

  if (role !== 'Pharmacist') {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-600">
          Access denied. Only pharmacists can access this dashboard.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          Loading prescriptions...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0">Prescription Dashboard</h1>
          
          {/* Status Filter */}
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Filter by status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All</option>
              <option value="Pending">Pending</option>
              <option value="Ready">Ready</option>
              <option value="Collected">Collected</option>
            </select>
          </div>
        </div>
        
        {/* New Prescription Notification */}
        {newPrescriptionCount > 0 && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-3 animate-pulse"></div>
              <span className="text-green-800 font-medium">
                {newPrescriptionCount} new prescription{newPrescriptionCount > 1 ? 's' : ''} received!
              </span>
            </div>
            <button
              onClick={() => setNewPrescriptionCount(0)}
              className="text-green-600 hover:text-green-800 text-sm underline"
            >
              Dismiss
            </button>
          </div>
        )}
        
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-yellow-900">Pending</h3>
            <p className="text-2xl font-bold text-yellow-600">
              {prescriptions.filter(p => p.status === 'Pending').length}
            </p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-blue-900">Ready</h3>
            <p className="text-2xl font-bold text-blue-600">
              {prescriptions.filter(p => p.status === 'Ready').length}
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-green-900">Collected</h3>
            <p className="text-2xl font-bold text-green-600">
              {prescriptions.filter(p => p.status === 'Collected').length}
            </p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-gray-900">Total</h3>
            <p className="text-2xl font-bold text-gray-600">{prescriptions.length}</p>
          </div>
        </div>
        
        {prescriptions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {loading ? 'Loading prescriptions...' : 'No prescriptions found.'}
          </div>
        ) : (
          <div className="space-y-4">
            {prescriptions.map((prescription) => {
              // Use patientDetails if available, otherwise fallback to user lookup
              const patientName = prescription.patientDetails?.name || 
                                 (prescription.patientId && users[prescription.patientId]?.name) ||
                                 (prescription.patientId && users[prescription.patientId]?.email) ||
                                 'Unknown Patient';
              const patientEmail = prescription.patientDetails?.email || 
                                  (prescription.patientId && users[prescription.patientId]?.email) ||
                                  '';
              const doctor = users[prescription.doctorId] || {};
              
              return (
                <div key={prescription.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Patient: {patientName}
                      </h3>
                      {patientEmail && (
                        <p className="text-sm text-gray-600">
                          Email: {patientEmail}
                        </p>
                      )}
                      <p className="text-sm text-gray-600">
                        Doctor: {doctor.name || doctor.email || 'Unknown Doctor'}
                      </p>
                      <p className="text-xs text-gray-500">
                        Created: {formatDate(prescription.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={getStatusBadge(prescription.status)}>
                        {prescription.status}
                      </span>
                    </div>
                  </div>

                  {/* Medicines List */}
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-700 mb-2">Medicines:</h4>
                    <div className="bg-gray-50 rounded-lg p-3">
                      {prescription.medicines.map((medicine, index) => (
                        <div key={index} className="py-2 border-b border-gray-200 last:border-b-0">
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-sm">
                            <div>
                              <span className="font-medium text-gray-900">{medicine.name}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">{medicine.dosage}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Qty: {medicine.quantity || 'N/A'}</span>
                            </div>
                            <div>
                              <span className="text-gray-500">{medicine.duration}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  {prescription.notes && (
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-700 mb-1">Notes:</h4>
                      <p className="text-gray-600 text-sm bg-blue-50 p-3 rounded-lg">
                        {prescription.notes}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2">
                    {/* Export Buttons */}
                    <button
                      onClick={() => exportToCSV(prescription)}
                      className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-xs"
                    >
                      Export CSV
                    </button>
                    <button
                      onClick={() => exportToPDF(prescription)}
                      className="px-3 py-1 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-xs"
                    >
                      Export PDF
                    </button>
                    
                    {/* Status Update Buttons */}
                    {prescription.status === 'Pending' && (
                      <button
                        onClick={() => updatePrescriptionStatus(prescription.id, 'Ready')}
                        disabled={updating[prescription.id]}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        {updating[prescription.id] ? 'Updating...' : 'Mark as Ready'}
                      </button>
                    )}
                    
                    {prescription.status === 'Ready' && (
                      <button
                        onClick={() => updatePrescriptionStatus(prescription.id, 'Collected')}
                        disabled={updating[prescription.id]}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        {updating[prescription.id] ? 'Updating...' : 'Mark as Collected'}
                      </button>
                    )}
                    
                    {prescription.status === 'Collected' && (
                      <span className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        
        {/* Pagination Controls */}
        {hasMore && (
          <div className="mt-6 text-center">
            <button
              onClick={loadMorePrescriptions}
              disabled={loadingMore}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingMore ? 'Loading...' : 'Load More Prescriptions'}
            </button>
          </div>
        )}
        
        {!hasMore && prescriptions.length > 0 && (
          <div className="mt-6 text-center text-gray-500 text-sm">
            All prescriptions loaded
          </div>
        )}
      </div>
    </div>
  );
}

export default PharmacistDashboard;