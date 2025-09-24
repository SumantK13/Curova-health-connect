import React, { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

const FirestoreRealtimeTest = () => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('Connecting...');

  useEffect(() => {
    // Test real-time connection
    const messagesRef = collection(db, 'realtime-test');
    
    const unsubscribe = onSnapshot(
      messagesRef,
      (snapshot) => {
        const newMessages = [];
        snapshot.forEach((doc) => {
          newMessages.push({ id: doc.id, ...doc.data() });
        });
        setMessages(newMessages);
        setIsConnected(true);
        setConnectionStatus('✅ Connected - Real-time updates working!');
      },
      (error) => {
        console.error('Real-time connection error:', error);
        setIsConnected(false);
        setConnectionStatus('❌ Connection failed: ' + error.message);
      }
    );

    return () => unsubscribe();
  }, []);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const messagesRef = collection(db, 'realtime-test');
      await addDoc(messagesRef, {
        text: newMessage,
        timestamp: serverTimestamp(),
        sender: 'Test User'
      });
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message: ' + error.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Firestore Real-time Connection Test</h1>
      
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-2">Connection Status</h2>
          <div className={`p-3 rounded ${isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {connectionStatus}
          </div>
        </div>

        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-2">Send Test Message</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a test message..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button
              onClick={sendMessage}
              disabled={!newMessage.trim()}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">Real-time Messages ({messages.length})</h2>
          <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-md p-3">
            {messages.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No messages yet. Send a test message above!</p>
            ) : (
              messages.map((message) => (
                <div key={message.id} className="mb-2 p-2 bg-gray-50 rounded">
                  <div className="text-sm font-medium text-gray-700">{message.sender}</div>
                  <div className="text-gray-900">{message.text}</div>
                  <div className="text-xs text-gray-500">
                    {message.timestamp ? new Date(message.timestamp.toDate()).toLocaleString() : 'Just now'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">How to Test:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Send a message using the form above</li>
          <li>• Open this page in another browser tab/window</li>
          <li>• Send a message from the other tab - it should appear here instantly</li>
          <li>• This proves real-time synchronization is working</li>
        </ul>
      </div>
    </div>
  );
};

export default FirestoreRealtimeTest;

