import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StatCard from "../components/StatCard";
import BarChart from "../components/BarChart";
import PieChart from "../components/PieChart";
import RecentTable from "../components/RecentTable";
import { db } from "../config/firebase";
import { collection, addDoc, query, where, getDocs, doc, updateDoc, serverTimestamp, onSnapshot, orderBy, limit } from "firebase/firestore";

function AdminDashboard() {
  const stats = [
    { title: "Total Patients", value: "12,361", subtext: "+2.1% vs last month" },
    { title: "Total Doctors", value: "124", subtext: "+4 new this week" },
    { title: "Appointments (30d)", value: "2,441", subtext: "+5% vs previous" },
  ];

  // ✅ Updated to registered + consulted per month
  const monthlyPatientCounts = [
    [200, 120],
    [180, 100],
    [250, 100],
    [300, 110],
    [280, 100],
    [300, 120],
    [330, 130],
    [310, 130],
    [340, 130],
    [360, 150],
    [350, 140],
    [380, 150],
  ];

  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const colors = ["bg-blue-500", "bg-green-500"]; // registered = blue, consulted = green

  const [recentRows, setRecentRows] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'inventory'), orderBy('updatedAt', 'desc'), limit(6));
    const unsub = onSnapshot(q, (snap) => {
      const rows = snap.docs.map((d) => {
        const data = d.data() || {};
        const name = data.name || 'Unknown';
        const qty = typeof data.quantity === 'number' ? data.quantity : '-';
        const updatedAt = data.updatedAt?.toDate?.() || null;
        const time = updatedAt ? updatedAt.toLocaleString() : '—';
        return {
          time,
          item: name,
          change: `Qty: ${qty}`,
          status: 'Completed'
        };
      });
      setRecentRows(rows);
    });
    return () => unsub();
  }, []);

  const doctorPieData = [
    { label: "General", value: 45 },
    { label: "Pediatrics", value: 25 },
    { label: "Cardiology", value: 15 },
    { label: "Orthopedics", value: 10 },
    { label: "ENT", value: 5 },
  ];
  const patientPieData = [
    { label: "OPD", value: 40 },
    { label: "Telemedicine", value: 35 },
    { label: "Emergency", value: 10 },
    { label: "Diagnostics", value: 15 },
  ];
  const pieColors = ["#2563eb", "#16a34a", "#f59e0b", "#ef4444", "#8b5cf6"];
  const patientColors = ["#0ea5e9", "#22c55e", "#f97316", "#a855f7"];

  const navigate = useNavigate();
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showMedicineModal, setShowMedicineModal] = useState(false);
  const [showRemoveMedicineModal, setShowRemoveMedicineModal] = useState(false);
  const [doctorForm, setDoctorForm] = useState({ name: "", specialization: "", email: "", phone: "" });
  const [medicineForm, setMedicineForm] = useState({ name: "", quantity: "", expiryDate: "" });
  const [removeMedicineForm, setRemoveMedicineForm] = useState({ name: "", quantity: "" });
  const [saving, setSaving] = useState(false);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h2>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <StatCard key={idx} title={stat.title} value={stat.value} subtext={stat.subtext} />
        ))}
      </div>

      {/* Charts + Recent */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-white rounded-lg shadow border border-gray-100 p-5 flex flex-col">
            <h3 className="text-lg font-semibold text-gray-900">Monthly Patient Count</h3>
            <div className="flex-1 flex items-center justify-center">
              <BarChart data={monthlyPatientCounts} labels={months} colors={colors} />
            </div>
          </div>

          <RecentTable rows={recentRows} />
        </div>

        {/* Right side pie charts */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-white rounded-lg shadow border border-gray-100 p-5 flex flex-col">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Doctors by Specialization</h3>
            <div className="flex-1 flex items-center justify-center">
              <PieChart data={doctorPieData} colors={pieColors} size={200} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow border border-gray-100 p-5 flex flex-col">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Patients by Department</h3>
            <div className="flex-1 flex items-center justify-center">
              <PieChart data={patientPieData} colors={patientColors} size={200} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow border border-gray-100 p-5 mt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700" onClick={()=>setShowDoctorModal(true)}>Add Doctor</button>
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700" onClick={()=>setShowMedicineModal(true)}>Add Medicine Stock</button>
          <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700" onClick={()=>setShowRemoveMedicineModal(true)}>Remove Medicine Stock</button>
          <button className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700" onClick={()=>navigate('/admin/users')}>Manage Users</button>
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700" onClick={()=>navigate('/admin/records')}>View Records</button>
          {/* Online Consultation hidden */}
        </div>
      </div>

      {/* Add Doctor Modal */}
      {showDoctorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md bg-white rounded-lg shadow p-5">
            <h3 className="text-lg font-semibold text-gray-900">Add Doctor</h3>
            <div className="mt-4 space-y-3">
              <input className="w-full border rounded px-3 py-2" placeholder="Name" value={doctorForm.name} onChange={(e)=>setDoctorForm({...doctorForm,name:e.target.value})} />
              <input className="w-full border rounded px-3 py-2" placeholder="Specialization" value={doctorForm.specialization} onChange={(e)=>setDoctorForm({...doctorForm,specialization:e.target.value})} />
              <input className="w-full border rounded px-3 py-2" placeholder="Email" type="email" value={doctorForm.email} onChange={(e)=>setDoctorForm({...doctorForm,email:e.target.value})} />
              <input className="w-full border rounded px-3 py-2" placeholder="Phone" value={doctorForm.phone} onChange={(e)=>setDoctorForm({...doctorForm,phone:e.target.value})} />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button className="px-3 py-2 rounded bg-gray-100" onClick={()=>setShowDoctorModal(false)}>Cancel</button>
              <button className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60" disabled={saving} onClick={async()=>{
                if(!doctorForm.name||!doctorForm.specialization||!doctorForm.email) return;
                setSaving(true);
                try{
                  await addDoc(collection(db,'users'),{
                    name: doctorForm.name,
                    specialization: doctorForm.specialization,
                    email: doctorForm.email,
                    phone: doctorForm.phone||'',
                    role: 'doctor',
                    createdAt: serverTimestamp(),
                    disabled: false
                  });
                  setShowDoctorModal(false);
                  setDoctorForm({name:'',specialization:'',email:'',phone:''});
                }catch(err){
                  console.error('Add doctor failed', err);
                }finally{setSaving(false)}
              }}>{saving? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Medicine Stock Modal */}
      {showMedicineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md bg-white rounded-lg shadow p-5">
            <h3 className="text-lg font-semibold text-gray-900">Add Medicine Stock</h3>
            <div className="mt-4 space-y-3">
              <input className="w-full border rounded px-3 py-2" placeholder="Medicine Name" value={medicineForm.name} onChange={(e)=>setMedicineForm({...medicineForm,name:e.target.value})} />
              <input className="w-full border rounded px-3 py-2" placeholder="Quantity" type="number" value={medicineForm.quantity} onChange={(e)=>setMedicineForm({...medicineForm,quantity:e.target.value})} />
              <input className="w-full border rounded px-3 py-2" placeholder="Expiry Date" type="date" value={medicineForm.expiryDate} onChange={(e)=>setMedicineForm({...medicineForm,expiryDate:e.target.value})} />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button className="px-3 py-2 rounded bg-gray-100" onClick={()=>setShowMedicineModal(false)}>Cancel</button>
              <button className="px-4 py-2 rounded bg-green-600 text-white disabled:opacity-60" disabled={saving} onClick={async()=>{
                if(!medicineForm.name||!medicineForm.quantity) return;
                setSaving(true);
                try{
                  const nameLower = medicineForm.name.trim().toLowerCase();
                  const qRef = query(collection(db,'inventory'), where('nameLower','==',nameLower));
                  const snap = await getDocs(qRef);
                  if(!snap.empty){
                    const ref = doc(db,'inventory', snap.docs[0].id);
                    await updateDoc(ref,{
                      quantity: Number(medicineForm.quantity),
                      expiryDate: medicineForm.expiryDate || null,
                      updatedAt: serverTimestamp()
                    });
                  }else{
                    await addDoc(collection(db,'inventory'),{
                      name: medicineForm.name,
                      nameLower,
                      quantity: Number(medicineForm.quantity),
                      expiryDate: medicineForm.expiryDate || null,
                      createdAt: serverTimestamp(),
                      updatedAt: serverTimestamp()
                    });
                  }
                  setShowMedicineModal(false);
                  setMedicineForm({name:'',quantity:'',expiryDate:''});
                }catch(err){
                  console.error('Add inventory failed', err);
                }finally{setSaving(false)}
              }}>{saving? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Medicine Stock Modal */}
      {showRemoveMedicineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md bg-white rounded-lg shadow p-5">
            <h3 className="text-lg font-semibold text-gray-900">Remove Medicine Stock</h3>
            <div className="mt-4 space-y-3">
              <input className="w-full border rounded px-3 py-2" placeholder="Medicine Name" value={removeMedicineForm.name} onChange={(e)=>setRemoveMedicineForm({...removeMedicineForm,name:e.target.value})} />
              <input className="w-full border rounded px-3 py-2" placeholder="Quantity to Remove" type="number" value={removeMedicineForm.quantity} onChange={(e)=>setRemoveMedicineForm({...removeMedicineForm,quantity:e.target.value})} />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button className="px-3 py-2 rounded bg-gray-100" onClick={()=>setShowRemoveMedicineModal(false)}>Cancel</button>
              <button className="px-4 py-2 rounded bg-red-600 text-white disabled:opacity-60" disabled={saving} onClick={async()=>{
                const name = removeMedicineForm.name?.trim();
                const qtyToRemove = Number(removeMedicineForm.quantity);
                if(!name || !qtyToRemove || qtyToRemove <= 0) return;
                setSaving(true);
                try{
                  const nameLower = name.toLowerCase();
                  const qRef = query(collection(db,'inventory'), where('nameLower','==',nameLower));
                  const snap = await getDocs(qRef);
                  if(!snap.empty){
                    const docSnap = snap.docs[0];
                    const ref = doc(db,'inventory', docSnap.id);
                    const currentQty = typeof docSnap.data().quantity === 'number' ? docSnap.data().quantity : 0;
                    const newQty = Math.max(0, currentQty - qtyToRemove);
                    await updateDoc(ref,{
                      quantity: newQty,
                      updatedAt: serverTimestamp()
                    });
                  }
                  setShowRemoveMedicineModal(false);
                  setRemoveMedicineForm({name:'',quantity:''});
                }catch(err){
                  console.error('Remove inventory failed', err);
                }finally{setSaving(false)}
              }}>{saving? 'Saving...' : 'Remove'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
