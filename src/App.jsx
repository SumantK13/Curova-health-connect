import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import ConsultDoctor from './pages/ConsultDoctor';
import HealthRecords from './pages/HealthRecords';
import Medicines from './pages/Medicines';

import PatientManager from './components/PatientManager';
import FirebaseTest from './components/FirebaseTest';
import FirestoreRealtimeTest from './components/FirestoreRealtimeTest';
import ErrorBoundary from './components/ErrorBoundary';
import PrivateRoute from './components/PrivateRoute';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminRecords from './pages/AdminRecords';
import AdminConsultDoctor from './pages/AdminConsultDoctor';
import VaccineAndSchemes from './components/VaccineAndSchemes';
import DoctorPrescription from './pages/DoctorPrescription';
import PharmacistDashboard from './pages/PharmacistDashboard';
import MyPrescriptions from './pages/MyPrescriptions';
import DoctorDashboard from './pages/DoctorDashboard';
import ScheduleSlots from './pages/Admin/ScheduleSlots';
import './App.css';
import { useEffect, useState } from 'react';
import { db } from './config/firebase';
import { doc, getDoc } from 'firebase/firestore';

function AppRoutes() {
  const { currentUser, role } = useAuth();
  const [loadingRole, setLoadingRole] = useState(false);

  // If AuthContext already provides role, no need to refetch each time; keep a small loading guard
  useEffect(() => {
    setLoadingRole(false);
  }, [currentUser, role]);

  function DashboardRedirect() {
    if (loadingRole) {
      return <div className="p-6 text-center">Loading...</div>;
    }
    if (role === 'Admin') return <AdminDashboard />;
    // No patient dashboard; non-admin users land on Home
    return <Home />;
  }

  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/consult" element={<ConsultDoctor />} />
        <Route path="/records" element={<HealthRecords />} />
        <Route path="/medicines" element={<Medicines />} />

        <Route path="/vaccines-schemes" element={<VaccineAndSchemes />} />
        <Route path="/patients" element={<PatientManager />} />
        <Route path="/prescriptions" element={<DoctorPrescription />} />
        <Route path="/pharmacy" element={<PharmacistDashboard />} />
        <Route path="/my-prescriptions" element={<MyPrescriptions />} />
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/schedule-slots" element={<ScheduleSlots />} />
        <Route path="/firebase-test" element={<FirebaseTest />} />
        <Route path="/firestore-test" element={<FirestoreRealtimeTest />} />
        <Route 
          path="/dashboard" 
          element={
            <PrivateRoute>
              <DashboardRedirect />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          } 
        />
        {/* Removed patient dashboard route */}
        <Route 
          path="/admin-dashboard" 
          element={
            <PrivateRoute requiredRole="Admin">
              <AdminDashboard />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/admin/users" 
          element={
            <PrivateRoute requiredRole="Admin">
              <AdminUsers />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/admin/records" 
          element={
            <PrivateRoute requiredRole="Admin">
              <AdminRecords />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/admin/consult" 
          element={
            <PrivateRoute requiredRole="Admin">
              <AdminConsultDoctor />
            </PrivateRoute>
          } 
        />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
