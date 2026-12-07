import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ user, authLoading, children }) {
  if (authLoading) {
    return <div className="loading-box">Verifying session...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
