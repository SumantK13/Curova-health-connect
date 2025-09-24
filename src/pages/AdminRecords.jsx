import { useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';

function AdminRecords() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const q = query(collection(db, 'inventory'), orderBy('updatedAt', 'desc'));
        const snap = await getDocs(q);
        setRows(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Inventory Records</h1>
      <div className="bg-white rounded-lg shadow border border-gray-100 overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-xs font-medium text-gray-500">Medicine</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500">Quantity</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500">Expiry</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500">Updated At</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} className="border-t">
                <td className="px-4 py-3 text-sm text-gray-800">{r.name}</td>
                <td className="px-4 py-3 text-sm">{r.quantity}</td>
                <td className="px-4 py-3 text-sm">{r.expiryDate || '-'}</td>
                <td className="px-4 py-3 text-sm">{r.updatedAt?.toDate ? r.updatedAt.toDate().toLocaleString() : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminRecords;



