import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import navLogo from '../assets/navlogo.jpg';

function Navbar() {
  const { currentUser, logout, role } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  async function handleLogout() {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  }

  function desktopLinkClass(isActive) {
    return isActive
      ? 'text-blue-600 font-semibold transition-colors'
      : 'text-gray-600 hover:text-blue-600 transition-colors';
  }

  function mobileLinkClass(isActive) {
    return (
      'block px-3 py-2 text-base font-medium rounded-md transition-colors ' +
      (isActive
        ? 'text-blue-700 bg-blue-50'
        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50')
    );
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <img src={navLogo} alt="Nabha Health Connect" className="w-8 h-8 rounded-lg object-contain" />
            <span className="text-xl font-bold text-gray-900">Nabha Health Connect</span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <NavLink to="/" className={({ isActive }) => desktopLinkClass(isActive)} end>
              Home
            </NavLink>
            <NavLink to="/consult" className={({ isActive }) => desktopLinkClass(isActive)}>
              {currentUser && role === 'Admin' ? 'Online Consultation' : 'Consult Doctor'}
            </NavLink>
            <NavLink to="/records" className={({ isActive }) => desktopLinkClass(isActive)}>
              Health Records
            </NavLink>
            <NavLink to="/medicines" className={({ isActive }) => desktopLinkClass(isActive)}>
              Medicines
            </NavLink>
            <NavLink to="/symptoms" className={({ isActive }) => desktopLinkClass(isActive)}>
              AI-symptom-checker
            </NavLink>
            <NavLink to="/vaccines-schemes" className={({ isActive }) => desktopLinkClass(isActive)}>
              Vaccines & Schemes
            </NavLink>
            {currentUser && role === 'Admin' && (
              <NavLink to="/admin-dashboard" className={({ isActive }) => desktopLinkClass(isActive)}>
                Dashboard
              </NavLink>
            )}
            {currentUser && (
              <NavLink to="/profile" className={({ isActive }) => desktopLinkClass(isActive)}>
                Profile
              </NavLink>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-600 hover:text-blue-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          <div className="flex items-center space-x-4">
            {currentUser ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-700 hidden md:block">
                  Welcome, {currentUser.displayName || currentUser.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/auth" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile navigation menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <NavLink 
              to="/" 
              className={({ isActive }) => mobileLinkClass(isActive)}
              onClick={() => setIsMobileMenuOpen(false)}
              end
            >
              Home
            </NavLink>
            <NavLink 
              to="/consult" 
              className={({ isActive }) => mobileLinkClass(isActive)}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {currentUser && role === 'Admin' ? 'Online Consultation' : 'Consult Doctor'}
            </NavLink>
            <NavLink 
              to="/records" 
              className={({ isActive }) => mobileLinkClass(isActive)}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Health Records
            </NavLink>
            <NavLink 
              to="/medicines" 
              className={({ isActive }) => mobileLinkClass(isActive)}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Medicines
            </NavLink>
            <NavLink 
              to="/symptoms" 
              className={({ isActive }) => mobileLinkClass(isActive)}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              AI-symptom-checker
            </NavLink>
            <NavLink 
              to="/vaccines-schemes" 
              className={({ isActive }) => mobileLinkClass(isActive)}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Vaccines & Schemes
            </NavLink>
            {currentUser && role === 'Admin' && (
              <NavLink 
                to="/admin-dashboard" 
                className={({ isActive }) => mobileLinkClass(isActive)}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Dashboard
              </NavLink>
            )}
            {currentUser && (
              <NavLink 
                to="/profile" 
                className={({ isActive }) => mobileLinkClass(isActive)}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Profile
              </NavLink>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;