import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import { authApi, taskApi } from './api/apiClient';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const TasksPage = lazy(() => import('./pages/TasksPage'));

function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('theme') === 'dark'
  );
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(localStorage.getItem('token'))
  );
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [cacheInfo, setCacheInfo] = useState(null);
  const [notification, setNotification] = useState(null);

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  };

  const showNotification = useCallback((type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
    setTasks([]);
    setCacheInfo(null);
    setTasksError('');
    showNotification('success', 'Logged out successfully.');
  }, [showNotification]);

  const fetchTasks = useCallback(async () => {
    setTasksLoading(true);
    setTasksError('');
    try {
      const data = await taskApi.getAll();
      setTasks(data.tasks || []);
      if (data.source) {
        setCacheInfo({
          source: data.source,
          responseTimeMs: data.responseTimeMs,
        });
      }
    } catch (err) {
      if (err.status === 401) {
        localStorage.removeItem('token');
        setUser(null);
        showNotification('error', err.message || 'Session expired. Please log in again.');
        return;
      }
      setTasksError(err.message || 'Failed to load tasks.');
    } finally {
      setTasksLoading(false);
    }
  }, [showNotification]);

  // Preserve login state across browser refresh
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const data = await authApi.me();
        if (!cancelled) {
          setUser(data.user);
          fetchTasks();
        }
      } catch (err) {
        if (!cancelled) {
          if (err.status === 401) {
            localStorage.removeItem('token');
            setUser(null);
          } else {
            // Backend unreachable while token exists: keep token and surface error
            setTasksError(err.message);
          }
        }
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchTasks]);

  const handleLogin = async (credentials) => {
    const data = await authApi.login(credentials);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    showNotification('success', `Welcome back, ${data.user.name}!`);
    await fetchTasks();
  };

  const handleRegister = async (payload) => {
    const data = await authApi.register(payload);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    showNotification('success', 'Account created successfully!');
    await fetchTasks();
  };

  const handleCreateTask = async (formData) => {
    setSubmitting(true);
    try {
      await taskApi.create(formData);
      showNotification('success', 'Task created successfully.');
      await fetchTasks();
      return true;
    } catch (err) {
      showNotification('error', err.message || 'Failed to create task.');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateTask = async (id, formData) => {
    setSubmitting(true);
    try {
      await taskApi.update(id, formData);
      showNotification('success', 'Task updated successfully.');
      await fetchTasks();
      return true;
    } catch (err) {
      showNotification('error', err.message || 'Failed to update task.');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTask = async (id) => {
    setDeletingId(id);
    try {
      await taskApi.remove(id);
      showNotification('success', 'Task deleted successfully.');
      await fetchTasks();
    } catch (err) {
      showNotification('error', err.message || 'Failed to delete task.');
    } finally {
      setDeletingId(null);
    }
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
              onRetry={fetchTasks}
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
              onRetry={fetchTasks}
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
