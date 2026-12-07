import React, { useState } from 'react';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';

function TasksPage({
  tasks,
  loading,
  error,
  onRetry,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  submitting,
  deletingId,
  cacheInfo,
}) {
  const [editingTask, setEditingTask] = useState(null);

  const handleFormSubmit = async (formData) => {
    if (editingTask) {
      const ok = await onUpdateTask(editingTask._id, formData);
      if (ok) setEditingTask(null);
    } else {
      await onCreateTask(formData);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="task-header">
        <h2>Campus Tasks &amp; Events</h2>
        {cacheInfo && (
          <span className="badge badge-in-progress">
            Source: {cacheInfo.source} ({cacheInfo.responseTimeMs} ms)
          </span>
        )}
      </div>

      <TaskForm
        initialTask={editingTask}
        onSubmit={handleFormSubmit}
        onCancel={() => setEditingTask(null)}
        submitting={submitting}
      />

      <TaskList
        tasks={tasks}
        loading={loading}
        error={error}
        onRetry={onRetry}
        onEdit={(task) => setEditingTask(task)}
        onDelete={onDeleteTask}
        deletingId={deletingId}
      />
    </div>
  );
}

export default TasksPage;
