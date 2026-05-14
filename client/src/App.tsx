// src/App.tsx
import { Routes, Route, BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import './App.css';

// Pages 
import Home from './pages/Home';
import Organizations from './pages/Organizations';
import GeoportalMap from './pages/GeoportalMap';
import GeocodeTabular from './pages/GeocodeTabular';

// Auth 
import SignIn from './pages/auth/SignIn';
import SignUp from './pages/auth/SingUp';
import SignOut from './pages/auth/SignOut';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/administrative/UserManagement';
import EntryPatient from './pages/admin/entry-form/EntryPatient';

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  
  return (
    <div className={isAdminRoute ? "" : "app-container"}>
      <AuthProvider>
        <Routes>
          {/* ========== PUBLIC ROUTES (No Authentication Required) ========== */}
          <Route path="/" element={<Home />} />
          {/* Auth Routes */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signout" element={<SignOut />} />

          {/* Main Routes */}
          <Route path="/organizations" element={<Organizations />} />
          <Route path="/geoportal-map" element={<GeoportalMap />} />


          {/* ========== PROTECTED ROUTES (Authentication Required) ========== */}
          <Route path="/geocode-tabular" element={<GeocodeTabular />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/entry-patient" element={<EntryPatient />} />

        </Routes>
      </AuthProvider>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;