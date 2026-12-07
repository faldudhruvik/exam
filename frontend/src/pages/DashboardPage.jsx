import React from 'react';
import Dashboard from '../components/Dashboard';

function DashboardPage({ tasks, loading, error, onRetry, cacheInfo }) {
  return (
    <Dashboard
      tasks={tasks}
      loading={loading}
      error={error}
      onRetry={onRetry}
      cacheInfo={cacheInfo}
    />
  );
}

export default DashboardPage;
