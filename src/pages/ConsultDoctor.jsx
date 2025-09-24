import React, { useState } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

function ConsultDoctor() {
  const { role } = useAuth();
  const navigate = useNavigate();

  // Redirect admins to the admin consultation page
  React.useEffect(() => {
    if (role === 'Admin') {
      navigate('/admin/consult');
    }
  }, [role, navigate]);

  // Demo-only hardcoded doctors with date->times mapping
  const doctors = [
    {
      id: 1,
      name: 'Dr. Amandeep Singh',
      speciality: 'General Physician',
      slots: {
        '2025-09-18': ['10:00 AM', '11:30 AM'],
        '2025-09-19': ['09:30 AM', '12:00 PM']
      }
    },
    {
      id: 2,
      name: 'Dr. Neha Sharma',
      speciality: 'Pediatrician',
      slots: {
        '2025-09-18': ['02:00 PM', '03:00 PM'],
        '2025-09-19': ['11:00 AM', '01:00 PM']
      }
    }
  ];

  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const sanitize = (str) => (str || '').replace(/\s+/g, '').replace(/[^A-Za-z0-9_-]/g, '');
  const jitsiRoom = selectedDoctor && selectedTime
    ? `Telemed_${sanitize(selectedDoctor.name)}_${sanitize(selectedTime)}`
    : null;

  const handleSearch = () => {
    if (!selectedDate) return;
    setLoading(true);
    setTimeout(() => {
      const list = doctors.filter((d) => d.slots && d.slots[selectedDate] && d.slots[selectedDate].length > 0);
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
    <div className="max-w-6xl mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Consult a Doctor</h1>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Book an Appointment (Demo)</h2>
            <div className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={!selectedDate || loading}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
              >
                {loading ? 'Loading...' : 'Search'}
              </button>
            </div>
          </div>

          {selectedDate && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Available Doctors for {selectedDate}</h3>
              {filteredDoctors.length === 0 ? (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center text-gray-500">
                  No slots available.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredDoctors.map((doctor) => (
                    <div key={doctor.id} className="border rounded shadow p-4">
                      <div className="mb-2">
                        <div className="text-base font-semibold text-gray-900">{doctor.name}</div>
                        <div className="text-sm text-gray-600">{doctor.speciality}</div>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {doctor.slots[selectedDate].map((time) => {
                          const isSelected = selectedDoctor?.id === doctor.id && selectedTime === time;
                          return (
                            <button
                              key={time}
                              onClick={() => handleSelectSlot(doctor, time)}
                              className={
                                'px-3 py-1.5 rounded-full text-sm transition ' +
                                (isSelected ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200')
                              }
                            >
                              {time}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedDoctor && selectedTime && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-green-900">Appointment Ready</h2>
                  <p className="text-green-800 text-sm">
                    {selectedDate} at {selectedTime} with {selectedDoctor.name}
                  </p>
                </div>
                <button
                  onClick={joinVideo}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-5 rounded-lg transition-colors duration-200 shadow"
                >
                  Join Video Call
                </button>
              </div>
              {jitsiRoom && (
                <div className="mt-4 w-full h-[500px] border rounded overflow-hidden">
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

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Chat Consultation</h2>
            <div className="bg-white border border-gray-300 rounded-lg p-4 h-64 overflow-y-auto">
              <div className="text-center text-gray-500 mt-20">
                <div className="text-6xl mb-4">💬</div>
                <p className="text-lg">Chat consultation area</p>
                <p className="text-sm">Type your message below to start chatting</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Type your message here..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200">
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