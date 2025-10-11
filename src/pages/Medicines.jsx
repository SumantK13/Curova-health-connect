import React, { useEffect, useMemo, useState } from 'react';
import { db } from '../config/firebase';
import { collection, onSnapshot, orderBy, query, getDocs } from 'firebase/firestore';
import medicinesData from '../data/medicines.json';

function Medicines() {
  const [searchTerm, setSearchTerm] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    const loadMedicines = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Try to load from Firestore first
        const q = query(collection(db, 'inventory'), orderBy('nameLower'));
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
          console.log('No medicines found in Firestore, using fallback data');
          setUsingFallback(true);
          setMedicines(medicinesData.map((med, index) => ({
            id: `fallback-${index}`,
            name: med.name,
            quantity: med.quantity,
            price: med.price,
            expiry: null,
          })));
        } else {
          setUsingFallback(false);
          const items = snapshot.docs.map((d) => {
            const data = d.data() || {};
            return {
              id: d.id,
              name: data.name || 'Unknown',
              quantity: typeof data.quantity === 'number' ? data.quantity : 0,
              price: typeof data.price === 'number' ? data.price : 0,
              expiry: data.expiry || null,
            };
          });
          setMedicines(items);
        }
      } catch (firestoreError) {
        console.error('Error loading from Firestore:', firestoreError);
        console.log('Falling back to static data');
        setUsingFallback(true);
        setError('Firebase connection issue, using cached data');
        setMedicines(medicinesData.map((med, index) => ({
          id: `fallback-${index}`,
          name: med.name,
          quantity: med.quantity,
          price: med.price,
        })));
      } finally {
        setLoading(false);
      }
    };

    loadMedicines();
  }, []);

  const filteredMedicines = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return medicines;
    return medicines.filter((m) => m.name.toLowerCase().includes(term));
  }, [medicines, searchTerm]);

  const getAvailabilityStatus = (medicine) => {
    const isExpired = medicine.expiry && new Date(medicine.expiry) < new Date();
    if (isExpired) {
      return { text: 'Expired', class: 'bg-red-100 text-red-800' };
    } else if (!medicine.quantity || medicine.quantity === 0) {
      return { text: 'Out of Stock', class: 'bg-red-100 text-red-800' };
    } else if (medicine.quantity <= 30) {
      return { text: 'Low Stock', class: 'bg-yellow-100 text-yellow-800' };
    } else {
      return { text: 'Available', class: 'bg-green-100 text-green-800' };
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading medicines...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Medicines</h1>
          <div className="flex items-center space-x-2">
            {usingFallback && (
              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                Using cached data
              </span>
            )}
            {error && (
              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">
                Connection issue
              </span>
            )}
          </div>
        </div>

        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by medicine name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price (₹)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expiry
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Availability
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMedicines.map((m) => {
                const availability = getAvailabilityStatus(m);
                return (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {m.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {m.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {m.price && m.price > 0 ? `₹${m.price.toFixed(2)}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {m.expiry ? new Date(m.expiry).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${availability.class}`}>
                        {availability.text}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filteredMedicines.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-6 text-center text-gray-500">
                    No medicines found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Medicines; 