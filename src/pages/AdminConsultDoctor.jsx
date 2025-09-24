import { useState, useEffect } from 'react';

function AdminConsultDoctor() {
  const [slots, setSlots] = useState([
    { date: "2025-09-18", time: "02:00 PM", room: "telemed-room-1" },
    { date: "2025-09-18", time: "03:00 PM", room: "telemed-room-2" }
  ]);
  const [activeRoom, setActiveRoom] = useState('');
  const [newSlot, setNewSlot] = useState({
    date: '',
    time: '',
    room: ''
  });

  // Generate unique room name for new slots
  const generateRoomName = () => {
    return `telemed-room-${Date.now()}`;
  };

  // Handle adding new slot
  const handleAddSlot = () => {
    if (newSlot.date && newSlot.time) {
      const roomName = generateRoomName();
      const newSlotData = {
        date: newSlot.date,
        time: newSlot.time,
        room: roomName
      };
      setSlots([...slots, newSlotData]);
      setNewSlot({ date: '', time: '', room: '' });
    }
  };

  // Handle starting video call
  const handleStartCall = (room) => {
    setActiveRoom(room);
  };

  // Jitsi integration
  useEffect(() => {
    if (activeRoom && window.JitsiMeetExternalAPI) {
      const domain = "meet.jit.si";
      const options = {
        roomName: activeRoom,
        width: "100%",
        height: 500,
        parentNode: document.getElementById("jitsi-container"),
        configOverwrite: {
          startWithAudioMuted: true,
          startWithVideoMuted: false,
        },
        interfaceConfigOverwrite: {
          TOOLBAR_BUTTONS: [
            'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
            'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
            'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
            'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
            'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone', 'security'
          ],
        }
      };
      
      const api = new window.JitsiMeetExternalAPI(domain, options);
      
      return () => {
        if (api) {
          api.dispose();
        }
      };
    }
  }, [activeRoom]);

  // Format time for display
  const formatTime = (time) => {
    return time;
  };

  // Format date for display
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Online Consultation</h1>
          <p className="mt-2 text-gray-600">Admin portal for managing doctor consultation sessions and video calls</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Slot Management */}
          <div className="space-y-6">
            {/* Add New Slot Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Schedule New Consultation</h2>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    id="date"
                    type="date"
                    value={newSlot.date}
                    onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">
                    Time
                  </label>
                  <input
                    id="time"
                    type="time"
                    value={newSlot.time}
                    onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <button
                  onClick={handleAddSlot}
                  disabled={!newSlot.date || !newSlot.time}
                  className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Add Slot
                </button>
              </div>
            </div>

            {/* Available Slots Section */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Doctor's Consultation Schedule</h2>
              
              <div className="space-y-3">
                {slots.map((slot, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {formatDate(slot.date)}
                      </div>
                      <div className="text-sm text-gray-600">
                        {formatTime(slot.time)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Room: {slot.room}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleStartCall(slot.room)}
                      className="bg-green-600 text-white px-4 py-2 rounded-md font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
                    >
                      Start Video Call
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Video Call */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Live Video Session</h2>
              
              {activeRoom ? (
                <div>
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                    <p className="text-green-800 font-medium">
                      Active Room: {activeRoom}
                    </p>
                    <p className="text-green-600 text-sm mt-1">
                      Live consultation session is active. Manage the session using the video interface controls.
                    </p>
                  </div>
                  
                  <div id="jitsi-container" className="rounded-lg overflow-hidden border border-gray-300"></div>
                  
                  <button
                    onClick={() => setActiveRoom('')}
                    className="mt-4 w-full bg-red-600 text-white py-2 px-4 rounded-md font-medium hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                  >
                    End Call
                  </button>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Session</h3>
                  <p className="text-gray-600">
                    Click "Start Video Call" on any consultation slot to begin a live consultation session.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminConsultDoctor;