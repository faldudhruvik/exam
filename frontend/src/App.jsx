import React, { Suspense, lazy, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const TasksPage = lazy(() => import('./pages/TasksPage'));

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [cacheInfo, setCacheInfo] = useState(null);
  const [notification, setNotification] = useState(null);

  const toggleTheme = () => setDarkMode((prev) => !prev);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Placeholder handlers before backend integration in Step 7
  const handleLogin = async ({ email }) => {
    setUser({ name: email.split('@')[0], email });
    showNotification('success', 'Logged in successfully.');
  };

  const handleRegister = async ({ name, email }) => {
    setUser({ name, email });
    showNotification('success', 'Registered successfully.');
  };

  const handleLogout = () => {
    setUser(null);
    setTasks([]);
    setCacheInfo(null);
    showNotification('success', 'Logged out successfully.');
  };

  const handleCreateTask = async (formData) => {
    setSubmitting(true);
    const newTask = { ...formData, _id: Date.now().toString() };
    setTasks((prev) => [newTask, ...prev]);
    setSubmitting(false);
    showNotification('success', 'Task created.');
    return true;
  };

  const handleUpdateTask = async (id, formData) => {
    setSubmitting(true);
    setTasks((prev) => prev.map((t) => (t._id === id ? { ...t, ...formData } : t)));
    setSubmitting(false);
    showNotification('success', 'Task updated.');
    return true;
  };

  const handleDeleteTask = async (id) => {
    setDeletingId(id);
    setTasks((prev) => prev.filter((t) => t._id !== id));
    setDeletingId(null);
    showNotification('success', 'Task deleted.');
  };

  const ProtectedLayout = ({ children }) => (
    <ProtectedRoute user={user} authLoading={authLoading}>
      <div className="app-shell" data-theme={darkMode ? 'dark' : 'light'}>
        <Header
          user={user}
          darkMode={darkMode}
          onToggleTheme={toggleTheme}
          onLogout={handleLogout}
        />
        <div className="app-body">
          <Sidebar />
          <main className="main-content">
            {notification && (
              <div
                className={`alert ${
                  notification.type === 'error' ? 'alert-error' : 'alert-success'
                }`}
              >
                <span>{notification.message}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setNotification(null)}
                >
                  Dismiss
                </button>
              </div>
            )}
            <Suspense fallback={<div className="card loading-box">Loading page...</div>}>
              {children}
            </Suspense>
          </main>
        </div>
        <Footer />
      </div>
    </ProtectedRoute>
  );

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage
              onLogin={handleLogin}
              darkMode={darkMode}
              onToggleTheme={toggleTheme}
            />
          )
        }
      />
      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <RegisterPage
              onRegister={handleRegister}
              darkMode={darkMode}
              onToggleTheme={toggleTheme}
            />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedLayout>
            <DashboardPage
              tasks={tasks}
              loading={tasksLoading}
              error={tasksError}
              onRetry={() => {}}
              cacheInfo={cacheInfo}
            />
          </ProtectedLayout>
        }
      />
      <Route
        path="/tasks"
        element={
          <ProtectedLayout>
            <TasksPage
              tasks={tasks}
              loading={tasksLoading}
              error={tasksError}
              onRetry={() => {}}
              onCreateTask={handleCreateTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              submitting={submitting}
              deletingId={deletingId}
              cacheInfo={cacheInfo}
            />
          </ProtectedLayout>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
