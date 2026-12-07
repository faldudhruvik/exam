import React from 'react';

function TaskCard({ task, onEdit, onDelete, deletingId }) {
  const priorityClass = `badge-${(task.priority || 'medium').toLowerCase()}`;
  const statusClass = `badge-${(task.status || 'pending').toLowerCase().replace(/\s+/g, '-')}`;
  const formattedDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString()
    : 'No due date';

  return (
    <article className="card task-card">
      <div>
        <div className="task-header">
          <h3 className="task-title">{task.title}</h3>
          <span className={`badge ${priorityClass}`}>{task.priority}</span>
        </div>
        <p className="task-desc">{task.description}</p>
      </div>

      <div>
        <div className="task-meta">
          <span className={`badge ${statusClass}`}>{task.status}</span>
          <span>Due: {formattedDate}</span>
        </div>
        <div className="task-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEdit(task)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={deletingId === task._id}
            onClick={() => onDelete(task._id)}
          >
            {deletingId === task._id ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
