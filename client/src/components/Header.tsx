// components/Header.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, LayoutDashboard, ChevronDown, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext'; // Import the auth hook

const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth(); // Get auth state from context
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(); // Use context logout instead of direct localStorage manipulation
    setIsUserDropdownOpen(false);
    navigate('/');
  };

  const menuItems = [
    { label: 'Home', href: '/' },
    { label: 'Organizations', href: '/organizations' },
    {
      label: 'Committees',
      dropdown: [
        { label: 'Technical Committee', href: '/committees/technical' },
        { label: 'Executive Committee', href: '/committees/executive' },
      ],
    },
    {
      label: 'Tools',
      dropdown: [
        { label: 'Geoportal Map', href: '/geoportal-map' },
        { label: 'Geocode Tabular', href: '/geocode-tabular' },
        { label: 'Time Series Analysis', href: '/time-series-analysis' },
      ],
    },
    { label: 'Others', href: '/patient-entry' },
  ];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.user-dropdown')) {
        setIsUserDropdownOpen(false);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo - Left side */}
          <div className="flex items-center">
            <a href="/" className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              BGISP
            </a>
          </div>

          {/* Desktop Navigation & User Menu - Right side */}
          <div className="hidden md:flex items-center space-x-6">
            {/* Navigation Menu */}
            <nav className="flex items-center space-x-6">
              {menuItems.map((item, idx) => (
                <div key={idx} className="relative group">
                  {item.dropdown ? (
                    <>
                      <button className="text-gray-700 hover:text-indigo-600 font-medium py-2 flex items-center whitespace-nowrap">
                        {item.label}
                        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                        <div className="py-1">
                          {item.dropdown.map((subItem, subIdx) => (
                            <a
                              key={subIdx}
                              href={subItem.href}
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 text-left"
                            >
                              {subItem.label}
                            </a>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <a href={item.href} className="text-gray-700 hover:text-indigo-600 font-medium py-2 whitespace-nowrap">
                      {item.label}
                    </a>
                  )}
                </div>
              ))}
            </nav>

            {/* User Section - Shows different based on authentication */}
            {isAuthenticated && user ? (
              <div className="relative user-dropdown">
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center space-x-2 bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 px-4 py-2 rounded-full transition-all duration-200 border border-indigo-200"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-semibold text-gray-800">
                    {user.username || user.email?.split('@')[0]}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-gray-600 transition-transform duration-200 ${isUserDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {isUserDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden animate-slide-down">
                    {/* User Info */}
                    <div className="px-4 py-3 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-100">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                          <UserCircle className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          {/* <p className="font-semibold text-gray-800">{user.username}</p> */}
                          <p className="text-xs text-gray-500">{user.email}</p>
                          {user.role && (
                            <span className="inline-block mt-1 px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded-full">
                              User role : {user.role}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                      <button
                        onClick={() => {
                          navigate('/admin/dashboard');
                          setIsUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors duration-150"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        <span>Dashboard</span>
                      </button>
                      
                      <button
                        onClick={() => {
                          navigate('/profile');
                          setIsUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors duration-150"
                      >
                        <User className="w-4 h-4" />
                        <span>My Profile</span>
                      </button>
                      
                      <div className="border-t border-gray-100 my-1"></div>
                      
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors duration-150"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button 
                className="bg-indigo-600 text-white px-5 py-2 rounded-full font-semibold hover:bg-indigo-700 transition transform hover:scale-105 whitespace-nowrap"
                onClick={() => navigate('/signin')}
              >
                Sign In
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-700 hover:text-indigo-600 focus:outline-none"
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
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            {menuItems.map((item, idx) => (
              <div key={idx}>
                {item.dropdown ? (
                  <div>
                    <div className="text-gray-700 font-medium py-2">{item.label}</div>
                    <div className="pl-4">
                      {item.dropdown.map((subItem, subIdx) => (
                        <a
                          key={subIdx}
                          href={subItem.href}
                          className="block py-2 text-sm text-gray-600 hover:text-indigo-600 text-left"
                        >
                          {subItem.label}
                        </a>
                      ))}
                    </div>
                  </div>
                ) : (
                  <a href={item.href} className="block py-2 text-gray-700 hover:text-indigo-600 font-medium text-left">
                    {item.label}
                  </a>
                )}
              </div>
            ))}
            
            {/* Mobile User Section */}
            {isAuthenticated && user ? (
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{user.username}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    navigate('/dashboard');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-gray-700 hover:bg-indigo-50 rounded-lg mb-1"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => {
                    navigate('/profile');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-gray-700 hover:bg-indigo-50 rounded-lg mb-1"
                >
                  My Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button 
                className="mt-4 w-full bg-indigo-600 text-white px-5 py-2 rounded-full font-semibold hover:bg-indigo-700"
                onClick={() => {
                  navigate('/signin');
                  setIsMobileMenuOpen(false);
                }}
              >
                Sign In
              </button>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slide-down {
          animation: slide-down 0.2s ease-out;
        }
      `}</style>
    </header>
  );
};

export default Header;