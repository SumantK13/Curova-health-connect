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
      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600 pb-1'
      : 'text-gray-700 hover:text-emerald-600 hover:border-b-2 hover:border-emerald-400 pb-1 transition-all duration-200';
  }

  function mobileLinkClass(isActive) {
    return (
      'block px-3 py-2 rounded-md text-base font-medium transition-colors ' +
      (isActive
        ? 'bg-emerald-50 text-emerald-700 font-semibold'
        : 'text-gray-700 hover:text-emerald-700 hover:bg-emerald-50')
    );
  }

  return (
    <nav className="backdrop-blur-md bg-white/90 shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo + Brand */}
          <Link to="/" className="flex items-center space-x-2 group">
            <img
              src={navLogo}
              alt="Curova Health"
              className="w-9 h-9 rounded-lg object-cover group-hover:scale-105 transition-transform"
            />
            <span className="text-2xl font-bold text-emerald-700 tracking-tight">
              Curova <span className="text-gray-900">Health</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-6">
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
              AI Symptom Checker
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

          {/* Right Section (Auth Buttons) */}
          <div className="flex items-center space-x-4">
            {currentUser ? (
              <>
                <span className="hidden md:block text-sm text-gray-700">
                  Welcome,&nbsp;
                  <span className="font-medium text-emerald-700">
                    {currentUser.displayName || currentUser.email}
                  </span>
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-all"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-all"
              >
                Sign In
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-gray-700 hover:text-emerald-700 transition-colors"
            >
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-inner animate-slideDown">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <NavLink to="/" className={({ isActive }) => mobileLinkClass(isActive)} onClick={() => setIsMobileMenuOpen(false)} end>
              Home
            </NavLink>
            <NavLink to="/consult" className={({ isActive }) => mobileLinkClass(isActive)} onClick={() => setIsMobileMenuOpen(false)}>
              {currentUser && role === 'Admin' ? 'Online Consultation' : 'Consult Doctor'}
            </NavLink>
            <NavLink to="/records" className={({ isActive }) => mobileLinkClass(isActive)} onClick={() => setIsMobileMenuOpen(false)}>
              Health Records
            </NavLink>
            <NavLink to="/medicines" className={({ isActive }) => mobileLinkClass(isActive)} onClick={() => setIsMobileMenuOpen(false)}>
              Medicines
            </NavLink>
            <NavLink to="/symptoms" className={({ isActive }) => mobileLinkClass(isActive)} onClick={() => setIsMobileMenuOpen(false)}>
              AI Symptom Checker
            </NavLink>
            <NavLink to="/vaccines-schemes" className={({ isActive }) => mobileLinkClass(isActive)} onClick={() => setIsMobileMenuOpen(false)}>
              Vaccines & Schemes
            </NavLink>
            {currentUser && role === 'Admin' && (
              <NavLink to="/admin-dashboard" className={({ isActive }) => mobileLinkClass(isActive)} onClick={() => setIsMobileMenuOpen(false)}>
                Dashboard
              </NavLink>
            )}
            {currentUser && (
              <NavLink to="/profile" className={({ isActive }) => mobileLinkClass(isActive)} onClick={() => setIsMobileMenuOpen(false)}>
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