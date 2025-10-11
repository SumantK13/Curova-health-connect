import React, { useEffect, useMemo, useState } from 'react';
import { collection, addDoc, getDocs, query, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';

function ScheduleManager({ currentUser }) {
  const [date, setDate] = useState('');
  const [timeInput, setTimeInput] = useState('09:00');
  const [times, setTimes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [loadingAppts, setLoadingAppts] = useState(false);
  const [doctorDocId, setDoctorDocId] = useState(null);
  const [doctorDoc, setDoctorDoc] = useState(null);

  const addTime = () => {
    if (!timeInput) return;
    if (times.includes(timeInput)) return;
    setTimes([...times, timeInput].sort());
  };

  const removeTime = (t) => {
    setTimes(times.filter((x) => x !== t));
  };

  useEffect(() => {
    if (!currentUser) return;
    let mounted = true;
    async function loadDoctorAndAppts() {
      setLoadingAppts(true);
      try {
        const doctorsSnap = await getDocs(collection(db, 'doctors'));
        const myDoc = doctorsSnap.docs.find((d) => (d.data().uid || d.id) === currentUser.uid);
        if (mounted) {
          setDoctorDocId(myDoc ? myDoc.id : null);
          setDoctorDoc(myDoc ? { id: myDoc.id, ...myDoc.data() } : null);
        }

        const q = query(collection(db, 'appointments'), where('doctorId', '==', myDoc ? myDoc.id : currentUser.uid));
        const snap = await getDocs(q);
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (mounted) setAppointments(list);
      } finally {
        if (mounted) setLoadingAppts(false);
      }
    }
    loadDoctorAndAppts();
    return () => { mounted = false; };
  }, [currentUser]);

  const saveSlots = async () => {
    if (!currentUser || !date || times.length === 0) return;
    setSaving(true);
    try {
      let docId = doctorDocId;
      if (!docId) {
        const created = await addDoc(collection(db, 'doctors'), { 
          uid: currentUser.uid, 
          name: currentUser.displayName || 'Doctor', 
          speciality: 'General Physician',
          slots: [] 
        });
        docId = created.id;
        setDoctorDocId(docId);
      }
      const ref = doc(db, 'doctors', docId);
      const existing = doctorDoc?.slots || [];
      const idx = existing.findIndex((s) => s.date === date);
      if (idx >= 0) existing[idx] = { date, times: Array.from(new Set([...(existing[idx].times || []), ...times])).sort() };
      else existing.push({ date, times: [...times].sort() });
      await updateDoc(ref, { slots: existing });
      setDoctorDoc({ ...(doctorDoc || {}), id: docId, slots: existing });
      setTimes([]);
    } finally {
      setSaving(false);
    }
  };

  const handleReschedule = async (appt, newDate, newTime) => {
    if (!newDate || !newTime) return;
    const ref = doc(db, 'appointments', appt.id);
    await updateDoc(ref, { date: newDate, time: newTime, status: 'rescheduled' });
    setAppointments(appointments.map((a) => a.id === appt.id ? { ...a, date: newDate, time: newTime, status: 'rescheduled' } : a));
  };

  const handleCancel = async (appt) => {
    const ref = doc(db, 'appointments', appt.id);
    await updateDoc(ref, { status: 'cancelled' });
    setAppointments(appointments.map((a) => a.id === appt.id ? { ...a, status: 'cancelled' } : a));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow p-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add/Edit Availability</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
            <input type="time" value={timeInput} onChange={(e) => setTimeInput(e.target.value)} className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex items-end gap-2">
            <button onClick={addTime} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add Slot</button>
            <button disabled={saving || times.length === 0 || !date} onClick={saveSlots} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-60">Save Slots</button>
          </div>
        </div>
        {times.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {times.map((t) => (
              <span key={t} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-sm">
                {t}
                <button onClick={() => removeTime(t)} className="text-blue-700 hover:text-blue-900">×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-5">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Appointments</h3>
        <div className="space-y-3">
          {loadingAppts ? (
            <div className="text-gray-500">Loading...</div>
          ) : appointments.length === 0 ? (
            <div className="text-gray-500">No appointments yet.</div>
          ) : (
            appointments.map((a) => (
              <div key={a.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border rounded-lg p-3">
                <div className="text-sm">
                  <div className="font-medium text-gray-900">Patient: {a.patientId}</div>
                  <div className="text-gray-600">{a.date} at {a.time} • Status: {a.status}</div>
                  <div className="text-gray-500">Room: {a.room}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => window.open(`https://meet.jit.si/${a.room}`, '_blank')} className="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm">Join Call</button>
                  <RescheduleInline onReschedule={(d, t) => handleReschedule(a, d, t)} />
                  <button onClick={() => handleCancel(a)} className="px-3 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm">Cancel</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function RescheduleInline({ onReschedule }) {
  const [d, setD] = useState('');
  const [t, setT] = useState('');
  return (
    <div className="flex items-center gap-2">
      <input type="date" value={d} onChange={(e) => setD(e.target.value)} className="border rounded px-2 py-1 text-sm" />
      <input type="time" value={t} onChange={(e) => setT(e.target.value)} className="border rounded px-2 py-1 text-sm" />
      <button disabled={!d || !t} onClick={() => onReschedule(d, t)} className="px-2.5 py-1 bg-gray-800 text-white rounded-md text-sm disabled:opacity-50">Reschedule</button>
    </div>
  );
}

export default ScheduleManager;


