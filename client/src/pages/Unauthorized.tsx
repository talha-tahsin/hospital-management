// client/src/pages/Unauthorized.tsx
import React from 'react';
import { AlertTriangle } from 'lucide-react';

const Unauthorized: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
        <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Unauthorized Access</h1>
        <p className="text-gray-600 mb-4">You do not have permission to view this page.</p>
        <a href="/" className="text-blue-500 hover:underline">Go back to Home</a>
    </div>
  );
};

export default Unauthorized;