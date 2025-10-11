import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import registerImg from '../assets/register.jpg';

function Auth() {
  const [activeTab, setActiveTab] = useState('login');
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Patient'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup, login, updateUserProfile, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError('');
    setFormData({
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'Patient'
    });
  };

  async function handleEmailSubmit(e) {
    e.preventDefault();
    console.log('Form submitted:', { activeTab, formData });

    if (activeTab === 'register' && formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    try {
      setError('');
      setLoading(true);

      if (activeTab === 'login') {
        console.log('Attempting login...');
        await login(formData.email, formData.password);
        console.log('Login successful!');
        navigate('/');
      } else {
        console.log('Attempting signup...');
        const userCredential = await signup(formData.email, formData.password);
        const { user } = userCredential;
        if (formData.displayName) {
          await updateUserProfile(formData.displayName);
        }
        const roleToSave = formData.role || 'Patient';
        try {
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: user.email,
            name: formData.displayName || '',
            role: roleToSave,
            createdAt: serverTimestamp()
          });
        } catch (firestoreError) {
          console.error('Firestore error:', firestoreError);
          // Account created but profile save failed - still allow login
        }
        console.log('Signup successful!');
        navigate('/');
      }
    } catch (error) {
      console.error('Auth error details:', error);
      setError(activeTab === 'login' 
        ? 'Failed to sign in. Please check your credentials.' 
        : 'Failed to create an account. ' + error.message
      );
      console.error('Auth error:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    try {
      setError('');
      setLoading(true);
      await signInWithGoogle();
      const authModule = await import('firebase/auth');
      const uid = authModule.getAuth().currentUser?.uid;
      if (uid) {
        const snap = await getDoc(doc(db, 'users', uid));
        if (!snap.exists()) {
          try {
            await setDoc(doc(db, 'users', uid), {
              uid,
              email: authModule.getAuth().currentUser?.email || '',
              name: authModule.getAuth().currentUser?.displayName || '',
              role: 'Patient',
              createdAt: serverTimestamp()
            });
          } catch (firestoreError) {
            console.error('Firestore error during Google sign-in:', firestoreError);
            // Account created but profile save failed - still allow login
          }
        }
      }
      navigate('/');
    } catch (error) {
      setError('Failed to sign in with Google. Please try again.');
      console.error('Google sign-in error:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen md:h-screen w-screen overflow-x-hidden grid grid-cols-1 md:grid-cols-2">
      {/* Left: Form */}
      <div className="flex items-center justify-center bg-white py-10 px-6 sm:px-10">
        <div className="w-full max-w-md">
          {/* Branding */}
          <div className="mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 18a6 6 0 0 1 12 0" />
                  <circle cx="12" cy="8" r="3" />
                </svg>
              </div>
              <div className="text-xl font-semibold">Telemedicine</div>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900">
              {activeTab === 'login' ? 'Welcome Back!' : 'Create Your Account'}
            </h2>
            <p className="mt-2 text-gray-500 text-sm">Login to access the platform</p>
          </div>

          {/* Tab Navigation */}
          <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
            <button
              onClick={() => handleTabChange('login')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'login'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => handleTabChange('register')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'register'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Register
            </button>
          </div>

          {/* Google Sign-in Button */}
          <div>
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {loading ? 'Signing in...' : 'Continue with Google'}
            </button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or continue with email</span>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleEmailSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {activeTab === 'register' && (
              <div>
                <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  id="displayName"
                  name="displayName"
                  type="text"
                  autoComplete="name"
                  required={activeTab === 'register'}
                  value={formData.displayName}
                  onChange={handleChange}
                  className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Enter your full name"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder={activeTab === 'login' ? 'Enter your password' : 'Create a password'}
              />
              {activeTab === 'login' && (
                <div className="mt-2 text-right">
                  <button type="button" className="text-xs text-indigo-600 hover:underline">Forgot your password?</button>
                </div>
              )}
            </div>

            {activeTab === 'register' && (
              <>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required={activeTab === 'register'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Confirm your password"
                  />
                </div>
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full rounded-md border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  >
                    <option value="Patient">Patient</option>
                    <option value="Doctor">Doctor</option>
                    <option value="Pharmacist">Pharmacist</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 text-white rounded-lg py-2 font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading 
                  ? (activeTab === 'login' ? 'Signing in...' : 'Creating account...')
                  : (activeTab === 'login' ? 'Login' : 'Create Account')
                }
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => handleTabChange(activeTab === 'login' ? 'register' : 'login')}
              className="text-sm text-indigo-600 hover:underline"
            >
              {activeTab === 'login' 
                ? "Don’t have an account? Register" 
                : "Already have an account? Login"
              }
            </button>
          </div>
        </div>
      </div>

      {/* Right: Image (hidden on mobile) */}
      <div className="hidden md:block relative w-full h-full">
        <img
          src={registerImg}
          alt="Doctor at desk"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
    </div>
  );
}

export default Auth; 