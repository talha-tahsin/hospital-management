// client/src/pages/auth/SignOut.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Signout: React.FC = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const logout = async () => {
      try {
        // Get token from localStorage
        const token = localStorage.getItem('authToken');
        
        // Call logout API if token exists
        if (token) {
          await axios.post(`${API_BASE_URL}/api/auth/logout`, {}, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
        }
        
        // Clear all auth data from localStorage
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        
        // Clear axios default header
        delete axios.defaults.headers.common['Authorization'];
        
        setStatus('success');
        
        // Redirect to home page after 2 seconds
        setTimeout(() => {
          navigate('/', { replace: true });
        }, 2000);
        
      } catch (error: any) {
        console.error('Error logging out:', error);
        
        // Even if API call fails, clear local data
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
        
        setStatus('error');
        setErrorMessage(error.response?.data?.message || 'Failed to logout properly, but you have been logged out locally.');
        
        // Redirect after 3 seconds even on error
        setTimeout(() => {
          navigate('/', { replace: true });
        }, 3000);
      }
    };

    logout();
  }, [navigate]);

  // Show loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <Loader className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Logging out...</h2>
          <p className="text-purple-200">Please wait while we sign you out.</p>
        </div>
      </div>
    );
  }

  // Show success state
  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-scale-up">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Logged Out Successfully!</h2>
          <p className="text-purple-200 mb-4">You have been signed out of your account.</p>
          <p className="text-purple-300 text-sm">Redirecting to home page...</p>
          <div className="mt-4 w-48 h-1 bg-purple-700 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-purple-400 rounded-full animate-progress"></div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
      <div className="text-center max-w-md mx-auto p-6">
        <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Logout Issue</h2>
        <p className="text-red-200 mb-4">{errorMessage}</p>
        <p className="text-purple-200 text-sm">You have been logged out locally. Redirecting to home page...</p>
        <button
          onClick={() => navigate('/', { replace: true })}
          className="mt-6 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          Go to Home Now
        </button>
      </div>
    </div>
  );
};

// Add CSS animations
const styles = `
  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  
  @keyframes scale-up {
    from {
      transform: scale(0);
      opacity: 0;
    }
    to {
      transform: scale(1);
      opacity: 1;
    }
  }
  
  @keyframes progress {
    from {
      width: 0%;
    }
    to {
      width: 100%;
    }
  }
  
  .animate-fade-in {
    animation: fade-in 0.5s ease-out;
  }
  
  .animate-scale-up {
    animation: scale-up 0.4s ease-out;
  }
  
  .animate-progress {
    animation: progress 2s linear forwards;
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}

export default Signout;