import React, { useState, useEffect } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

function ConsultDoctor() {
  const { role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (role === 'Admin') {
      navigate('/admin/consult');
    }
  }, [role, navigate]);

  const [doctors, setDoctors] = useState([]);

  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    try {
      const doctorsSnap = await getDocs(collection(db, 'doctors'));
      const doctorsList = doctorsSnap.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name || 'Doctor',
        speciality: doc.data().speciality || 'General Physician',
        slots: doc.data().slots || []
      }));
      setDoctors(doctorsList);
    } catch (error) {
      console.error('Error loading doctors:', error);
    }
  };
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');

  const sanitize = (str) => (str || '').replace(/\s+/g, '').replace(/[^A-Za-z0-9_-]/g, '');
  const jitsiRoom =
    selectedDoctor && selectedTime
      ? `Telemed_${sanitize(selectedDoctor.name)}_${sanitize(selectedTime)}`
      : null;

  const handleSearch = () => {
    if (!selectedDate) return;
    setLoading(true);
    setTimeout(() => {
      const list = doctors.filter((d) => {
        const daySlot = d.slots.find(slot => slot.date === selectedDate);
        return daySlot && daySlot.times && daySlot.times.length > 0;
      });
      setFilteredDoctors(list);
      setSelectedDoctor(null);
      setSelectedTime('');
      setLoading(false);
    }, 200);
  };

  const handleSelectSlot = (doctor, time) => {
    setSelectedDoctor(doctor);
    setSelectedTime(time);
  };

  const joinVideo = () => {
    if (!selectedDoctor || !selectedTime) return;
    const doctorNameNoSpaces = selectedDoctor.name.replace(/\s+/g, '');
    const timeNoSpaces = selectedTime.replace(/\s+/g, '');
    const room = `Telemed_${doctorNameNoSpaces}_${timeNoSpaces}`;
    window.open(`https://meet.jit.si/${room}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex justify-center items-start py-10 px-4">
      <div className="w-full max-w-5xl bg-white shadow-2xl rounded-3xl overflow-hidden border border-gray-200">
        <div className="bg-gradient-to-r from-emerald-600 to-green-400 p-8 text-center text-white">
          <h1 className="text-4xl font-bold mb-2">Consult a Doctor</h1>
          <p className="text-blue-100 text-sm font-medium">Book an appointment or join an online consultation</p>
        </div>

        <div className="p-8 space-y-10">
          {/* Appointment Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 shadow-inner">
            <h2 className="text-2xl font-semibold text-zinc-900 mb-4">Book an Appointment</h2>
            <div className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={!selectedDate || loading}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold rounded-lg transition-all shadow"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>

          {/* Doctors List */}
          {selectedDate && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Available Doctors for <span className="text-green-700">{selectedDate}</span>
              </h3>

              {filteredDoctors.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center text-gray-500 italic">
                  No available slots for the selected date.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDoctors.map((doctor) => (
                    <div
                      key={doctor.id}
                      className="border border-gray-200 rounded-xl shadow hover:shadow-lg transition-shadow duration-300 p-5"
                    >
                      <div className="mb-3">
                        <h4 className="text-lg font-semibold text-gray-900">{doctor.name}</h4>
                        <p className="text-sm text-green-600">{doctor.speciality}</p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {(() => {
                          const daySlot = doctor.slots.find(slot => slot.date === selectedDate);
                          return (daySlot?.times || []).map((time) => {
                            const isSelected = selectedDoctor?.id === doctor.id && selectedTime === time;
                            return (
                              <button
                                key={time}
                                onClick={() => handleSelectSlot(doctor, time)}
                                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 
                                  ${isSelected
                                    ? 'bg-green-600 text-white shadow-md'
                                    : 'bg-gray-100 hover:bg-blue-100 text-gray-700'
                                  }`}
                              >
                                {time}
                              </button>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Appointment Ready */}
          {selectedDoctor && selectedTime && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 shadow-inner">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-green-900 mb-1">Appointment Confirmed</h2>
                  <p className="text-green-800 text-sm">
                    {selectedDate} at {selectedTime} with <span className="font-semibold">{selectedDoctor.name}</span>
                  </p>
                </div>
                <button
                  onClick={joinVideo}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-5 rounded-lg shadow transition-transform hover:scale-105"
                >
                  Join Video Call
                </button>
              </div>

              {jitsiRoom && (
                <div className="mt-6 w-full h-[450px] rounded-xl overflow-hidden border border-green-300 shadow-lg">
                  <JitsiMeeting
                    domain="meet.jit.si"
                    roomName={jitsiRoom}
                    getIFrameRef={(node) => {
                      if (node) node.style.height = '100%';
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Chat Consultation */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Chat Consultation</h2>
            <div className="bg-white border border-gray-300 rounded-lg p-4 h-64 overflow-y-auto shadow-inner">
              <div className="text-center text-gray-500 mt-20">
                <div className="text-6xl mb-4 animate-bounce">💬</div>
                <p className="text-lg font-medium">Start chatting with a doctor</p>
                <p className="text-sm text-gray-400">Type your message below to begin the conversation</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Type your message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <button className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-5 rounded-lg transition-all shadow">
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConsultDoctor;