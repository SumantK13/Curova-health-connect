import { useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDocs(collection(db, 'users'));
        setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function updateUser(id, changes) {
    await updateDoc(doc(db, 'users', id), changes);
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...changes } : u));
  }

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Manage Users</h1>
      <div className="bg-white rounded-lg shadow border border-gray-100 overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-xs font-medium text-gray-500">Name/Email</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500">Role</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500">Disabled</th>
              <th className="px-4 py-3 text-xs font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-3 text-sm text-gray-800">{u.name || u.email} <span className="text-gray-500">({u.email})</span></td>
                <td className="px-4 py-3">
                  <select className="border rounded px-2 py-1 text-sm" value={u.role || 'patient'} onChange={e=>updateUser(u.id,{ role: e.target.value })}>
                    <option value="patient">patient</option>
                    <option value="doctor">doctor</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <input type="checkbox" checked={!!u.disabled} onChange={e=>updateUser(u.id,{ disabled: e.target.checked })} />
                </td>
                <td className="px-4 py-3 text-sm">
                  <button className="px-3 py-1 bg-gray-100 rounded" onClick={()=>updateUser(u.id, {})}>Refresh</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminUsers;



