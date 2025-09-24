import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../config/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

function ScheduleSlots() {
  const { currentUser, role } = useAuth();
  const normalizedRole = useMemo(() => (role || '').toLowerCase(), [role]);

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [times, setTimes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const isAllowed = normalizedRole === 'doctor' || normalizedRole === 'admin';

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!currentUser) return;
      setLoading(true);
      try {
        const ref = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(ref);
        const data = snap.exists() ? snap.data() : {};
        const existing = Array.isArray(data.slots) ? data.slots : [];
        if (mounted) setSlots(existing);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [currentUser]);

  const addTime = () => {
    if (!time) return;
    if (times.includes(time)) return;
    setTimes([...times, time].sort());
  };

  const removeTime = (t) => setTimes(times.filter((x) => x !== t));

  const saveSlots = async () => {
    if (!currentUser || !date || times.length === 0) return;
    setSaving(true);
    setMessage('');
    try {
      const ref = doc(db, 'users', currentUser.uid);
      const snap = await getDoc(ref);
      const data = snap.exists() ? snap.data() : { role: 'doctor', slots: [] };
      const existing = Array.isArray(data.slots) ? data.slots : [];

      // Build new slot objects and de-duplicate by date+time
      const newSlots = times.map((t) => ({ date, time: t, booked: false }));
      const merged = [...existing];
      for (const s of newSlots) {
        const dup = merged.find((m) => m.date === s.date && m.time === s.time);
        if (!dup) merged.push(s);
      }

      if (snap.exists()) await updateDoc(ref, { slots: merged });
      else await setDoc(ref, { ...data, slots: merged });

      setSlots(merged);
      setTimes([]);
      setMessage('Slots added successfully');
    } finally {
      setSaving(false);
    }
  };

  if (!isAllowed) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-lg shadow p-6 text-center text-gray-600">Access denied.</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Schedule Slots</h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-2">
            <button onClick={addTime} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Add Time</button>
            <button disabled={!date || times.length === 0 || saving} onClick={saveSlots} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">Add Slot</button>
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

        {message && (
          <div className="mt-3 text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2 text-sm">{message}</div>
        )}

        <div className="mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Your Slots</h2>
          <div className="space-y-2">
            {loading ? (
              <div className="text-gray-500">Loading...</div>
            ) : slots.length === 0 ? (
              <div className="text-gray-500">No slots yet.</div>
            ) : (
              slots
                .slice()
                .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
                .map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between border rounded-lg px-3 py-2 text-sm">
                    <div className="text-gray-800">{s.date} at {s.time}</div>
                    <span className={"px-2 py-0.5 rounded text-xs " + (s.booked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700')}>
                      {s.booked ? 'Booked' : 'Available'}
                    </span>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ScheduleSlots;


