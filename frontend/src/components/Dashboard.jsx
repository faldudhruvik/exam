import React, { useCallback, useEffect, useState } from 'react';

const EXTERNAL_CAMPUS_FEED_URL =
  'https://jsonplaceholder.typicode.com/posts?_limit=3';

function Dashboard({ tasks, loading, error, onRetry, cacheInfo }) {
  const [announcements, setAnnouncements] = useState([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState('');

  const fetchAnnouncements = useCallback(async () => {
    setFeedLoading(true);
    setFeedError('');
    try {
      const response = await fetch(EXTERNAL_CAMPUS_FEED_URL);
      if (!response.ok) {
        throw new Error(`External API error (${response.status})`);
      }
      const data = await response.json();
      setAnnouncements(data);
    } catch (err) {
      setFeedError(err.message || 'Failed to load campus announcements.');
    } finally {
      setFeedLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === 'Pending').length;
  const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
  const completed = tasks.filter((t) => t.status === 'Completed').length;

  return (
    <div>
      <h2 style={{ marginBottom: '1rem' }}>Campus Dashboard</h2>

      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}

      {cacheInfo && (
        <div className="alert alert-success">
          <span>
            Tasks loaded from <strong>{cacheInfo.source}</strong> in{' '}
            <strong>{cacheInfo.responseTimeMs} ms</strong>
          </span>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value">{loading ? '...' : total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value">{loading ? '...' : pending}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">In Progress</div>
          <div className="stat-value">{loading ? '...' : inProgress}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value">{loading ? '...' : completed}</div>
        </div>
      </div>

      <section className="card">
        <div className="task-header" style={{ marginBottom: '0.75rem' }}>
          <h3>External Campus Announcements</h3>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={fetchAnnouncements}
            disabled={feedLoading}
          >
            {feedLoading ? 'Refreshing...' : 'Refresh Feed'}
          </button>
        </div>

        {feedLoading && <p className="loading-box">Loading campus feed...</p>}

        {feedError && (
          <div className="alert alert-error">
            <span>{feedError}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={fetchAnnouncements}
            >
              Retry
            </button>
          </div>
        )}

        {!feedLoading && !feedError && (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {announcements.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  background: 'var(--surface-alt)',
                }}
              >
                <strong style={{ textTransform: 'capitalize' }}>{item.title}</strong>
                <p className="task-desc">{item.body}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
